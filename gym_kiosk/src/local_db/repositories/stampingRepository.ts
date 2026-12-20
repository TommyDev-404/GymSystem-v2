
import { randomUUID } from 'expo-crypto';
import { getDatabase } from '../database';

export type StampColumn =
  | 'morning_in'
  | 'morning_out'
  | 'afternoon_in'
  | 'afternoon_out';

export type StampingRecord = {
  id: string;
  student_id: string;
  stamping_type: "EVENT" | "FLAG_CEREMONY";
  event_id: number | null;
  ceremony_date_id: number | null;
  stamp_date: string;

  morning_in: string | null;
  morning_in_sync_status: "PENDING" | "SYNCED";

  morning_out: string | null;
  morning_out_sync_status: "PENDING" | "SYNCED";

  afternoon_in: string | null;
  afternoon_in_sync_status: "PENDING" | "SYNCED";

  afternoon_out: string | null;
  afternoon_out_sync_status: "PENDING" | "SYNCED";

  sync_status: "PENDING" | "SYNCED";
};

type SaveStampResult =
  | { status: 'SAVED' }
  | { status: 'ALREADY_STAMPED' };

  
type SaveStampInput = {
  studentId: string;
  stampDate: string;
  column: StampColumn;
  timestamp: string;
} & (
  | {
      stampingType: "EVENT";
      eventId: number;
      ceremonyDateId?: never;
    }
  | {
      stampingType: "FLAG_CEREMONY";
      ceremonyDateId: number;
      eventId?: never;
    }
);

export type RecentActivity = {
  id: string;
  student_id: string;
  full_name: string;
  department: string;
  course: string;
  section: string;
  year: number;
  stamping_type: "EVENT" | "FLAG_CEREMONY";
  stamp_date: string;
  stamp_type: string;
  stamped_at: string;
  sync_status: "SYNCED" | "PENDING";
};

export async function getRecentActivities(): Promise<RecentActivity[]> {
  const db = await getDatabase();

  return db.getAllAsync<RecentActivity>(`
    SELECT
      sr.id,
      sr.student_id,
      s.full_name,
      s.department,
      s.course,
      s.section,
      s.year,
      sr.stamping_type,
      sr.stamp_date,

      CASE
        WHEN sr.afternoon_out IS NOT NULL THEN 'Afternoon Out'
        WHEN sr.afternoon_in IS NOT NULL THEN 'Afternoon In'
        WHEN sr.morning_out IS NOT NULL THEN 'Morning Out'
        WHEN sr.morning_in IS NOT NULL THEN 'Morning In'
      END AS stamp_type,

      COALESCE(
        sr.afternoon_out,
        sr.afternoon_in,
        sr.morning_out,
        sr.morning_in
      ) AS stamped_at,

      CASE
        WHEN sr.afternoon_out IS NOT NULL
          THEN sr.afternoon_out_sync_status
        WHEN sr.afternoon_in IS NOT NULL
          THEN sr.afternoon_in_sync_status
        WHEN sr.morning_out IS NOT NULL
          THEN sr.morning_out_sync_status
        WHEN sr.morning_in IS NOT NULL
          THEN sr.morning_in_sync_status
      END AS sync_status

    FROM stamping_records sr

    INNER JOIN students s
      ON s.student_id = sr.student_id

    WHERE
      sr.morning_in IS NOT NULL
      OR sr.morning_out IS NOT NULL
      OR sr.afternoon_in IS NOT NULL
      OR sr.afternoon_out IS NOT NULL

    ORDER BY
      sr.stamp_date DESC,
      stamped_at DESC

    LIMIT 5
  `);
}

export async function getStampingRecord(
  studentId: string,
  eventId: number,
  stampDate: string,
): Promise<StampingRecord | null> {
  const db = await getDatabase();

  return db.getFirstAsync<StampingRecord>(
    `SELECT *
     FROM stamping_records
     WHERE student_id = ?
       AND event_id = ?
       AND stamp_date = ?`,
    studentId,
    eventId,
    stampDate,
  );
}

// every new stamp recorded, sync status become pending making it simpler to sync the record to cloud
export async function saveStamp({
  studentId,
  stampingType,
  eventId,
  ceremonyDateId,
  stampDate,
  column,
  timestamp,
}: SaveStampInput): Promise<SaveStampResult> {
  const db = await getDatabase();
  const now = new Date().toISOString();

  const syncStatusColumns: Record<StampColumn, string> = {
    morning_in: "morning_in_sync_status",
    morning_out: "morning_out_sync_status",
    afternoon_in: "afternoon_in_sync_status",
    afternoon_out: "afternoon_out_sync_status",
  };

  const statusColumn = syncStatusColumns[column];

  const conflictTarget =
    stampingType === "EVENT"
      ? `ON CONFLICT(student_id, event_id, stamp_date)
         WHERE stamping_type = 'EVENT'`
      : `ON CONFLICT(student_id, ceremony_date_id)
         WHERE stamping_type = 'FLAG_CEREMONY'`;

  const result = await db.runAsync(
    `INSERT INTO stamping_records (
      id,
      student_id,
      stamping_type,
      event_id,
      ceremony_date_id,
      stamp_date,
      ${column},
      ${statusColumn},
      sync_status,
      created_at,
      updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING', 'PENDING', ?, ?)
    ${conflictTarget}
    DO UPDATE SET
      ${column} = excluded.${column},
      ${statusColumn} = 'PENDING',
      sync_status = 'PENDING',
      updated_at = excluded.updated_at
    WHERE stamping_records.${column} IS NULL`,
    randomUUID(),
    studentId,
    stampingType,
    eventId ?? null,
    ceremonyDateId ?? null,
    stampDate,
    timestamp,
    now,
    now,
  );

  if (result.changes === 0) {
    return { status: "ALREADY_STAMPED" };
  }

  return { status: "SAVED" };
}

export async function getPendingRecords(): Promise<StampingRecord[]> {
  const db = await getDatabase();

  return db.getAllAsync<StampingRecord>(
    `SELECT
      id,
      student_id,
      stamping_type,
      event_id,
      ceremony_date_id,
      stamp_date,

      morning_in,
      morning_in_sync_status,

      morning_out,
      morning_out_sync_status,

      afternoon_in,
      afternoon_in_sync_status,

      afternoon_out,
      afternoon_out_sync_status,

      sync_status
    FROM stamping_records
    WHERE sync_status = 'PENDING'
    ORDER BY created_at ASC`,
  );
}

export async function getPendingRecordCount(): Promise<number> {
  const db = await getDatabase();

  const result = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count
     FROM stamping_records
     WHERE sync_status = 'PENDING'`,
  );

  return result?.count ?? 0;
}

export async function getTotalScanCount(): Promise<number> {
  const db = await getDatabase();

  const result = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(DISTINCT student_id) AS count FROM stamping_records `,
  );

  return result?.count ?? 0;
}

export async function markStampingRecordSynced(
  id: string,
): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    `UPDATE stamping_records
     SET
       morning_in_sync_status = CASE
         WHEN morning_in IS NOT NULL THEN 'SYNCED'
         ELSE morning_in_sync_status
       END,
       morning_out_sync_status = CASE
         WHEN morning_out IS NOT NULL THEN 'SYNCED'
         ELSE morning_out_sync_status
       END,
       afternoon_in_sync_status = CASE
         WHEN afternoon_in IS NOT NULL THEN 'SYNCED'
         ELSE afternoon_in_sync_status
       END,
       afternoon_out_sync_status = CASE
         WHEN afternoon_out IS NOT NULL THEN 'SYNCED'
         ELSE afternoon_out_sync_status
       END,
       sync_status = 'SYNCED'
     WHERE id = ?
       AND sync_status = 'PENDING'`,
    id,
  );
}

export async function deleteStampingRecord(id: string): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    `DELETE FROM stamping_records WHERE id = ?`,
    id,
  );
}


/*
export async function saveStamp(
  studentId: string,
  eventId: number,
  stampDate: string,
  column: StampColumn,
  timestamp: string,
): Promise<SaveStampResult> {
  const db = await getDatabase();
  const now = new Date().toISOString();

  const syncStatusColumns: Record<StampColumn, string> = {
    morning_in: "morning_in_sync_status",
    morning_out: "morning_out_sync_status",
    afternoon_in: "afternoon_in_sync_status",
    afternoon_out: "afternoon_out_sync_status",
  };

  const statusColumn = syncStatusColumns[column];

  const result = await db.runAsync(
    `INSERT INTO stamping_records (
      id,
      student_id,
      event_id,
      stamp_date,
      ${column},
      ${statusColumn},
      sync_status,
      created_at,
      updated_at
    )
    VALUES (?, ?, ?, ?, ?, 'PENDING', 'PENDING', ?, ?)
    ON CONFLICT(student_id, event_id, stamp_date)
    DO UPDATE SET
      ${column} = excluded.${column},
      ${statusColumn} = 'PENDING',
      sync_status = 'PENDING',
      updated_at = excluded.updated_at
    WHERE stamping_records.${column} IS NULL`,
    randomUUID().split('-')[0],
    studentId,
    eventId,
    stampDate,
    timestamp,
    now,
    now,
  );

  if (result.changes === 0) {
    return { status: "ALREADY_STAMPED" };
  }

  return { status: "SAVED" };
}
*/
