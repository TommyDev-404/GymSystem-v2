import { API_URL } from "../lib/apiURL";

export type SyncStudent = {
  student_id: string;
  face_id: number;
  full_name: string;
  year: number;
  section: string;
  course: string;
  department: string;
  updated_at: string;
};

export type SyncEvent = {
  id: number;
  academic_period_id: number;
  name: string;
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  morning_in: string | null;
  morning_out: string | null;
  afternoon_in: string | null;
  afternoon_out: string | null;
};

export type SyncFlagCeremony = {
  id: number,
  academic_period_id: number,
  ceremony_date: string
}

export type SyncFaceEmbedding = {
  id: number;
  embedding: number[];
};

export type SyncEventsResponse = {
  events: SyncEvent[];
  synced_at: string;
};

export type SyncFlagCeremonyResponse = {
  flag_ceremony: SyncFlagCeremony[];
  synced_at: string;
};

export type SyncScannerResponse = {
  students: SyncStudent[];
  face_embeddings: SyncFaceEmbedding[];
  synced_at: string;
};

async function fetchSyncEndpoint<T>(
  endpoint: string,
  lastSyncedAt?: string | null,
  academicPeriodId?: number,
): Promise<T> {
  const url = new URL(`${API_URL}/sync/${endpoint}`);

  if (lastSyncedAt) {
    url.searchParams.set("last_synced_at", lastSyncedAt);
  }

  if (academicPeriodId !== undefined) {
    url.searchParams.set("academicPeriodId", String(academicPeriodId));
  }

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(
      `Sync failed for ${endpoint}: ${response.status}`,
    );
  }

  return response.json() as Promise<T>;
}

export function fetchSyncEvents(lastSyncedAt: string | null, academicPeriodId: number): Promise<SyncEventsResponse> {
  return fetchSyncEndpoint<SyncEventsResponse>(
    "events",
    lastSyncedAt,
    academicPeriodId,
  );
}

export function fetchSyncFlagCeremony(lastSyncedAt: string | null, academicPeriodId: number): Promise<SyncFlagCeremonyResponse> {
  return fetchSyncEndpoint<SyncFlagCeremonyResponse>(
    "flag-ceremony",
    lastSyncedAt,
    academicPeriodId,
  );
}

export function fetchSyncScannerData(lastSyncedAt: string | null): Promise<SyncScannerResponse> {
  return fetchSyncEndpoint<SyncScannerResponse>(
    "students",
    lastSyncedAt,
  );
}