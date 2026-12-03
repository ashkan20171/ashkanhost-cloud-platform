import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/server/auth';
import { beginTotpEnrollment } from '@/lib/server/security/service';
export async function POST(){try{const u=await requireSession();const x=await beginTotpEnrollment(u.id,u.email);return NextResponse.json({success:true,...x});}catch(e){return NextResponse.json({success:false,error:String(e)}, {status:401});}}
