
import { getDatabase } from "../database";

export type FlagCeremony = {
  id: number;
  academic_period_id: number;
  ceremony_date: string;
};

export async function insertFlagCeremonies(ceremonies: FlagCeremony[]) {
  const db = await getDatabase();

  await db.withTransactionAsync(async () => {
    for (const ceremony of ceremonies) {
      await db.runAsync(
        `
          INSERT INTO flag_ceremony (
            id,
            academic_period_id,
            ceremony_date
          )
          VALUES (?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            academic_period_id = excluded.academic_period_id,
            ceremony_date = excluded.ceremony_date
        `,
        ceremony.id,
        ceremony.academic_period_id,
        ceremony.ceremony_date,
      );
    }
  });
}

export async function getFlagCeremonyById(
  ceremonyId: number,
): Promise<FlagCeremony | null> {
  const db = await getDatabase();

  return db.getFirstAsync<FlagCeremony>(
    `
      SELECT *
      FROM flag_ceremony
      WHERE id = ?
    `,
    ceremonyId,
  );
}

export async function getAllFlagCeremonies(
  academicPeriodId: number,
): Promise<FlagCeremony[]> {
  const db = await getDatabase();

  return db.getAllAsync<FlagCeremony>(
    `
      SELECT *
      FROM flag_ceremony
      WHERE academic_period_id = ?
      ORDER BY ceremony_date ASC
    `,
    academicPeriodId,
  );
}

export async function getActiveFlagCeremonies(date: string) {
  const db = await getDatabase();

  const result = await db.getAllAsync<FlagCeremony>(
    `SELECT *
     FROM flag_ceremony
     WHERE DATE(ceremony_date) = DATE(?)`,
    [date],
  );

  return result;
}

export async function deleteAllFlagCeremonies() {
  const db = await getDatabase();

  await db.runAsync(`
    DELETE FROM flag_ceremony
  `);
}
