import pg from "pg";

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL || "";

export const pool = new Pool({
  connectionString,
});

export async function query<T>(text: string, params?: unknown[]): Promise<T[]> {
  const result = await pool.query(text, params);
  return result.rows as T[];
}
