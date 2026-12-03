import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { verifyTotp } from '@/lib/server/security/totp';
import { issueRecoveryCodes, logSecurityEvent } from '@/lib/server/security/service';
export async function POST(req:Request){try{const u=await requireSession();const {code}=await req.json();const r=await db.query('SELECT totp_secret FROM users WHERE id=$1',[u.id]);const secret=r.rows[0]?.totp_secret;if(!secret||!/^\\d{6}$/.test(String(code))||!verifyTotp(secret,String(code)))return NextResponse.json({success:false,error:'INVALID_TOTP'},{status:400});await db.query('UPDATE users SET totp_enabled=TRUE, security_updated_at=NOW() WHERE id=$1',[u.id]);const recovery=await issueRecoveryCodes(u.id);await logSecurityEvent({userId:u.id,eventType:'two_factor_enabled',severity:'info'});return NextResponse.json({success:true,recoveryCodes:recovery});}catch(e){return NextResponse.json({success:false,error:String(e)},{status:401});}}
