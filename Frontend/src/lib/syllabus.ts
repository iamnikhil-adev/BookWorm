import { auth } from "@clerk/nextjs/server";
import type { RowDataPacket } from "mysql2";
import { getPool, initDb } from "@/lib/db";
import type { Syllabus } from "@/types";

/** Fetch the signed-in user's most recently uploaded syllabus from MySQL. */
export async function fetchLatestSyllabus(): Promise<Syllabus | null> {
  const { userId } = await auth();
  if (!userId) return null;

  await initDb();
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT parsed_json FROM syllabi WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`,
    [userId],
  );
  const row = rows[0];
  return row ? (JSON.parse(row.parsed_json) as Syllabus) : null;
}
