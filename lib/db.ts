sed: --: No such file or directory
import { Db, MongoClient } from 'mongodb';

const globalMongo = globalThis as unknown as { mongoClient?: Promise<MongoClient> };
function uri() { const value = process.env.MONGODB_URI; if (!value) throw new Error('MONGODB_URI is required'); return value; }
export async function client() { if (!globalMongo.mongoClient) globalMongo.mongoClient = new MongoClient(uri(), { maxPoolSize: 10, minPoolSize: 0, retryWrites: true }).connect(); return globalMongo.mongoClient; }
export async function db(): Promise<Db> { return (await client()).db(process.env.MONGODB_DB || 'numberlock'); }
