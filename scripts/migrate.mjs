import { MongoClient } from 'mongodb';
if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
const client = new MongoClient(process.env.MONGODB_URI); await client.connect(); const db=client.db(process.env.MONGODB_DB||'numberlock');
await Promise.all([
  db.collection('users').createIndex({email:1},{unique:true}),
  db.collection('customers').createIndex({organizationId:1,name:1},{unique:true}),
  db.collection('products').createIndex({organizationId:1,name:1},{unique:true}),
  db.collection('ledgerEntries').createIndex({organizationId:1,occurredAt:-1}),
  db.collection('idempotencyKeys').createIndex({organizationId:1,key:1},{unique:true}),
  db.collection('auditLogs').createIndex({organizationId:1,createdAt:-1})
]); await client.close(); console.log('MongoDB indexes ready');
sed: --: No such file or directory
