
import NetInfo from "@react-native-community/netinfo";
import FaceRecognitionModule from "../../modules/face-recognition/src/FaceRecognitionModule";
import {
  fetchSyncEvents,
  fetchSyncFlagCeremony,
  fetchSyncScannerData,
} from "@/api/syncApi";
import {
  getPendingRecords,
  markStampingRecordSynced,
} from "@/local_db/repositories/stampingRepository";
import { insertEvents } from "@/local_db/repositories/eventRepository";
import {
  getLastSyncedAt,
  updateLastSyncedAt,
} from "@/local_db/repositories/syncMetadataRepository";
import { API_URL } from "@/lib/apiURL";
import {  upsertStudents } from "@/local_db/repositories/studentsRepository";
import { insertFlagCeremonies } from "@/local_db/repositories/flagCeremonyRepository";

type SyncedRecord = {
  student_id: string;
  event_id: number;
  stamp_date: string;
  stamping_type: "EVENT" | "FLAG_CEREMONY";
  ceremony_date_id: number | null;

  morning_in?: string | null;
  morning_out?: string | null;
  afternoon_in?: string | null;
  afternoon_out?: string | null;
}

type StampingSyncResponse = {
  success: boolean;
  synced_records: SyncedRecord[];
};

type StampColumn =
  | "morning_in"
  | "morning_out"
  | "afternoon_in"
  | "afternoon_out";

let activeSync: Promise<void> | null = null;
let syncRequested = false;

export function syncDataFromCloud(): Promise<void> {
  syncRequested = true;

  if (activeSync) {
    return activeSync;
  }

  activeSync = runSyncLoop().finally(() => {
    activeSync = null;
  });

  return activeSync;
}

// run both cloud-to-local and local-to-cloud syncing
async function runSyncLoop(): Promise<void> {
  try {
    do {
      syncRequested = false;

      const network = await NetInfo.fetch();

      /*
      if (
        !network.isConnected ||
        network.isInternetReachable === false
      ) {
        console.log("[Sync] No internet connection. Sync postponed.");
        break;
      }
      */
      try {
        await syncEvents();
      } catch (error) {
        console.error("[Sync] Event download failed:", error);
      }

      try {
        await syncFlagCeremony();
      } catch (error) {
        console.error("[Sync] Flag Ceremony download failed:", error);
      }

      try {
        await syncStudents();
      } catch (error) {
        console.error("[Sync] Student download failed:", error);
      }

      /*
      try {
        await syncStampingRecords();
      } catch (error) {
        console.error("[Sync] Stamping upload failed:", error);
      }
      */
    } while (syncRequested);
  } finally {
    console.log("[Sync] Sync process ended.");
  }
}

// Cloud -> Expo SQLite - based on the last sync table in expo
async function syncEvents(): Promise<void> {
  const lastSyncedAt = await getLastSyncedAt("events");
  const response = await fetchSyncEvents(lastSyncedAt, 1);

  await insertEvents(response.events);

  if (response.synced_at) {
    await updateLastSyncedAt("events", response.synced_at);
  }

  console.log("[Expo sync] Events synchronized successfully.");
}

// Cloud -> Expo SQLite - based on the last sync table in expo
async function syncFlagCeremony(): Promise<void> {
  const lastSyncedAt = await getLastSyncedAt("flag-ceremony");
  const response = await fetchSyncFlagCeremony(lastSyncedAt, 1);

  await insertFlagCeremonies(response.flag_ceremony);

  if (response.synced_at) {
    await updateLastSyncedAt("flag-ceremony", response.synced_at);
  }

  console.log("[Expo sync] Flag Ceremony Dates synchronized successfully.");
}

// Cloud -> Native and Expo SQLite - based on the last sync table in native
let isSyncingStudents = false;
async function syncStudents(): Promise<void> {
  if (isSyncingStudents) return;

  isSyncingStudents = true;

  try {
    const lastSyncedAt = FaceRecognitionModule.getLastSyncAt();
    const response = await fetchSyncScannerData(lastSyncedAt);

    const success = FaceRecognitionModule.syncDatabase(
      JSON.stringify(response),
    );

    if (!success) {
      throw new Error("Failed to update the native scanner database.");
    }

    // update also the students db in the expo
    await upsertStudents(response.students ?? []);

    console.log("[Sync] Students synchronized successfully.");
  } finally {
    isSyncingStudents = false;
  }
}

// Expo SQLite -> Cloud
export async function syncStampingRecords(): Promise<void> {
  const STAMP_COLUMNS: StampColumn[] = [
    "morning_in",
    "morning_out",
    "afternoon_in",
    "afternoon_out",
  ];

  const records = await getPendingRecords();

  if (records.length === 0) {
    console.log("[Stamping sync] No pending records.");
    return;
  }

  const recordsToSend = records.map((r) => ({
    student_id: r.student_id,
    stamping_type: r.stamping_type,
    event_id: r.stamping_type === "EVENT" ? r.event_id : null,
    ceremony_date_id:
      r.stamping_type === "FLAG_CEREMONY" ? r.ceremony_date_id : null,
    stamp_date: r.stamp_date,
    morning_in: r.morning_in,
    morning_out: r.morning_out,
    afternoon_in: r.afternoon_in,
    afternoon_out: r.afternoon_out,
  }));

  const response = await fetch(`${API_URL}/sync/stamping-records`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(recordsToSend),
  });

  if (!response.ok) {
    const error = await response.text();

    console.error("[Stamping sync] Backend error:", error);

    throw new Error(`Sync failed with HTTP ${response.status}: ${error}`);
  }

  const result: StampingSyncResponse = await response.json();

  if (
    result.success !== true ||
    !Array.isArray(result.synced_records)
  ) {
    throw new Error("Invalid sync confirmation from server.");
  }

  let markedSynced = 0;

  for (const synced of recordsToSend) {
    const record = records.find((item) => {
      const sameStudent = item.student_id === synced.student_id;
      const sameType = item.stamping_type === synced.stamping_type;
      const sameDate = item.stamp_date === synced.stamp_date;

      const sameReference = item.stamping_type === "EVENT"
          ? Number(item.event_id) === Number(synced.event_id)
          : Number(item.ceremony_date_id) ===
            Number(synced.ceremony_date_id);

      return sameStudent && sameType && sameDate && sameReference;
    });

    if (!record) {
      console.warn(
        "[Stamping sync] Server confirmed an unknown record:",
        synced,
      );
      continue;
    }

    for (const column of STAMP_COLUMNS) {
      const confirmedTimestamp = record[column];

      if (confirmedTimestamp === null) continue;

      const statusColumn = `${column}_sync_status` as const;

      if (record[statusColumn] === "SYNCED") continue;

      await markStampingRecordSynced(
        record.id
      );

      markedSynced++;
    }
  }

  console.log(
    `[Stamping sync] Completed. ${markedSynced} stamp(s) marked SYNCED.`,
  );
}

