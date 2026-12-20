import { getDatabase } from './database';

export async function initializeDatabase() {
  const db = await getDatabase();

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY,
      academic_period_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS flag_ceremony (
      id INTEGER PRIMARY KEY,
      academic_period_id INTEGER NOT NULL,
      ceremony_date TEXT NOT NULL,
      UNIQUE (ceremony_date)
    );

    CREATE TABLE IF NOT EXISTS students (
      student_id TEXT PRIMARY KEY,
      year INTEGER NOT NULL,
      full_name TEXT NOT NULL,
      department TEXT NOT NULL,
      course TEXT NOT NULL,
      section TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS stamping_records (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      stamping_type TEXT NOT NULL CHECK (stamping_type IN ('EVENT', 'FLAG_CEREMONY')),
      event_id INTEGER,
      ceremony_date_id INTEGER,
      stamp_date TEXT NOT NULL,
  
      morning_in TEXT,
      morning_in_sync_status TEXT NOT NULL DEFAULT 'PENDING',

      morning_out TEXT,
      morning_out_sync_status TEXT NOT NULL DEFAULT 'PENDING',
  
      afternoon_in TEXT,
      afternoon_in_sync_status TEXT NOT NULL DEFAULT 'PENDING',
  
      afternoon_out TEXT,
      afternoon_out_sync_status TEXT NOT NULL DEFAULT 'PENDING',
  
      sync_status TEXT NOT NULL DEFAULT 'PENDING',
  
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
  
      CHECK (
          (stamping_type = 'EVENT'
              AND event_id IS NOT NULL
              AND ceremony_date_id IS NULL)
          OR
          (stamping_type = 'FLAG_CEREMONY'
              AND ceremony_date_id IS NOT NULL
              AND event_id IS NULL)
      )
    );

    CREATE TABLE IF NOT EXISTS sync_metadata (
      key TEXT PRIMARY KEY,
      last_synced_at TEXT
    );

    CREATE UNIQUE INDEX IF NOT EXISTS
        uq_event_stamping
    ON stamping_records (
        student_id,
        event_id,
        stamp_date
    )
    WHERE stamping_type = 'EVENT';


    CREATE UNIQUE INDEX IF NOT EXISTS
        uq_flag_ceremony_stamping
    ON stamping_records (
        student_id,
        ceremony_date_id
    )
    WHERE stamping_type = 'FLAG_CEREMONY';

    CREATE INDEX IF NOT EXISTS idx_stamping_student
    ON stamping_records (student_id);

    CREATE INDEX IF NOT EXISTS idx_stamping_sync_status
    ON stamping_records (sync_status);
  `);

}