
import { getDatabase } from "../database";

export interface Student {
  student_id: string;
  year: number | null;
  full_name: string;
  department: string;
  course: string;
  section: string;
  updated_at: string;
}

export async function getAllStudents(): Promise<Student[]> {
  const db = await getDatabase();

  return db.getAllAsync<Student>(`
    SELECT
      student_id,
      year,
      full_name,
      department,
      course,
      section,
      updated_at
    FROM students
    ORDER BY full_name COLLATE NOCASE ASC
  `);
}

export async function getStudentsById(
  studentIds: string[],
): Promise<Student[]> {
  if (studentIds.length === 0) return [];

  const db = await getDatabase();
  const placeholders = studentIds.map(() => "?").join(", ");

  return db.getAllAsync<Student>(
    `SELECT
      student_id,
      year,
      full_name,
      department,
      course,
      section,
      updated_at
    FROM students
    WHERE student_id IN (${placeholders})
    ORDER BY full_name COLLATE NOCASE ASC`,
    studentIds,
  );
}

export async function getStudentsCount(): Promise<number> {
  const db = await getDatabase();

  const result = await db.getFirstAsync<{ total: number }>(
    "SELECT COUNT(*) AS total FROM students",
  );

  return result?.total ?? 0;
}

export async function upsertStudents(
  students: Student[],
): Promise<void> {
  if (students.length === 0) return;

  const db = await getDatabase();

  await db.withExclusiveTransactionAsync(async (transaction) => {
    for (const student of students) {
      await transaction.runAsync(
        `INSERT INTO students (
          student_id,
          year,
          full_name,
          department,
          course,
          section,
          updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(student_id) DO UPDATE SET
          year = excluded.year,
          full_name = excluded.full_name,
          department = excluded.department,
          course = excluded.course,
          section = excluded.section,
          updated_at = excluded.updated_at
        WHERE excluded.updated_at >= students.updated_at`,
        [
          student.student_id,
          student.year,
          student.full_name,
          student.department,
          student.course,
          student.section,
          student.updated_at,
        ],
      );
    }
  });
}
