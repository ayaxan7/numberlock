sed: --: No such file or directory
import { NextResponse } from 'next/server'; import { clearSession } from '@/lib/auth'; export async function POST(){await clearSession();return NextResponse.json({ok:true});}
