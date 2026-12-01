sed: --: No such file or directory
import { Pool, PoolClient, QueryResultRow } from 'pg';

const globalDb = globalThis as unknown as { pool?: Pool };
export const pool = globalDb.pool ?? new Pool({ connectionString: process.env.DATABASE_URL, max: 10, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false });
if (process.env.NODE_ENV !== 'production') globalDb.pool = pool;

export async function query<T extends QueryResultRow>(text: string, values: unknown[] = []) { return pool.query<T>(text, values); }
export async function transaction<T>(fn: (client: PoolClient) => Promise<T>) { const client = await pool.connect(); try { await client.query('BEGIN'); const result = await fn(client); await client.query('COMMIT'); return result; } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); } }
