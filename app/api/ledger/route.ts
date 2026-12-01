sed: --: No such file or directory
import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { currentUser } from '@/lib/auth';
import { client, db } from '@/lib/db';
import { entrySchema } from '@/lib/schemas';

export async function GET(request:Request){
  const user=await currentUser(); if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
  const database=await db(),organizationId=new ObjectId(user.organization_id),search=new URL(request.url).searchParams.get('q')?.trim()||'';
  const filter:any={organizationId}; if(search)filter.$or=[{customerName:{$regex:search,$options:'i'}},{note:{$regex:search,$options:'i'}}];
  const [entries,customers,totals]=await Promise.all([
    database.collection('ledgerEntries').find(filter).sort({occurredAt:-1}).limit(100).toArray(),
    database.collection('customers').find({organizationId}).sort({name:1}).limit(100).toArray(),
    database.collection('ledgerEntries').aggregate([{$match:{organizationId}},{$group:{_id:null,sales:{$sum:{$cond:[{$eq:['$type','sale']},'$amount',0]}},payments:{$sum:{$cond:[{$eq:['$type','payment']},'$amount',0]}},receivables:{$sum:{$switch:{branches:[{case:{$eq:['$type','sale']},then:'$amount'},{case:{$eq:['$type','payment']},then:{$multiply:['$amount',-1]}}],default:0}}}}}]).toArray()
  ]);
  const summary=totals[0]||{sales:0,payments:0,receivables:0};
  return NextResponse.json({entries:entries.map(e=>({id:String(e._id),type:e.type,amount:e.amount,note:e.note,occurred_at:e.occurredAt,customer_name:e.customerName})),customers:customers.map(c=>({id:String(c._id),name:c.name,phone:c.phone,balance:c.balance})),summary});
}

export async function POST(request:Request){
  const user=await currentUser(); if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
  try{
    const input=entrySchema.parse(await request.json()),database=await db(),organizationId=new ObjectId(user.organization_id),actorId=new ObjectId(user.id),session=(await client()).startSession(); let response:any;
    await session.withTransaction(async()=>{
      const prior=await database.collection('idempotencyKeys').findOne({organizationId,key:input.idempotencyKey},{session}); if(prior){response=prior.response;return;}
      let customerId=input.customerId?new ObjectId(input.customerId):null,customerName=input.customerName||null;
      if(!customerId&&customerName){const result=await database.collection('customers').findOneAndUpdate({organizationId,name:customerName},{$setOnInsert:{organizationId,name:customerName,balance:0,createdAt:new Date()}},{upsert:true,returnDocument:'after',session});customerId=result!._id||null;}
      if(customerId&&!customerName){const c=await database.collection('customers').findOne({_id:customerId,organizationId},{session});customerName=c?.name||null;}
      const entry={organizationId,customerId,customerName,createdBy:actorId,type:input.type,amount:input.amount,note:input.note,occurredAt:input.occurredAt?new Date(input.occurredAt):new Date(),createdAt:new Date()};
      const inserted=await database.collection('ledgerEntries').insertOne(entry,{session});
      if(customerId&&(input.type==='sale'||input.type==='payment'))await database.collection('customers').updateOne({_id:customerId,organizationId},{$inc:{balance:input.type==='sale'?input.amount:-input.amount}},{session});
      response={entry:{id:String(inserted.insertedId),type:entry.type,amount:entry.amount,note:entry.note,occurred_at:entry.occurredAt,customer_name:customerName}};
      await database.collection('auditLogs').insertOne({organizationId,actorId,action:'ledger.created',entityType:'ledgerEntry',entityId:String(inserted.insertedId),metadata:{type:input.type,amount:input.amount},createdAt:new Date()},{session});
      await database.collection('idempotencyKeys').insertOne({organizationId,key:input.idempotencyKey,response,createdAt:new Date()},{session});
    }); await session.endSession(); return NextResponse.json(response,{status:201});
  }catch(error){return NextResponse.json({error:error instanceof Error?error.message:'Unable to save entry'},{status:400});}
}
