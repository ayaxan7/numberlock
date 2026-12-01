sed: --: No such file or directory
import { cookies } from 'next/headers';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { ObjectId } from 'mongodb';
import { db } from '@/lib/db';

const COOKIE = 'numberlock_session';
const secret = () => { const value = process.env.AUTH_SECRET; if (!value || value.length < 32) throw new Error('AUTH_SECRET must be at least 32 characters'); return value; };
export function hashPassword(password: string) { const salt = randomBytes(16).toString('hex'); return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`; }
export function verifyPassword(password: string, stored: string) { const [salt, hash] = stored.split(':'); if (!salt || !hash) return false; return timingSafeEqual(Buffer.from(hash, 'hex'), scryptSync(password, salt, 64)); }
export function createSessionToken(userId: string) { const payload = `${userId}.${Date.now() + 1000 * 60 * 60 * 24 * 14}`; return `${payload}.${createHmac('sha256', secret()).update(payload).digest('hex')}`; }
export function readSessionToken(token?: string) { if (!token) return null; const [userId, expires, signature] = token.split('.'); if (!userId || !expires || !signature || Number(expires) < Date.now()) return null; const expected = createHmac('sha256', secret()).update(`${userId}.${expires}`).digest('hex'); return timingSafeEqual(Buffer.from(signature), Buffer.from(expected)) ? userId : null; }
export async function setSession(userId: string) { (await cookies()).set(COOKIE, createSessionToken(userId), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 14 }); }
export async function clearSession() { (await cookies()).delete(COOKIE); }
export async function currentUser() { const id = readSessionToken((await cookies()).get(COOKIE)?.value); if (!id || !ObjectId.isValid(id)) return null; const database=await db(); const user=await database.collection('users').findOne({_id:new ObjectId(id)}); if(!user)return null; const org=await database.collection('organizations').findOne({_id:user.organizationId}); if(!org)return null; return {id:String(user._id),name:String(user.name),email:String(user.email),organization_id:String(user.organizationId),organization_name:String(org.name)}; }
