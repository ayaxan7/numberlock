sed: --: No such file or directory
import pg from 'pg'; import fs from 'node:fs/promises';
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized:false } : false });
await client.connect(); await client.query(await fs.readFile(new URL('../migrations/001_init.sql',import.meta.url),'utf8')); await client.end(); console.log('Database migrated');
