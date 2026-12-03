import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { db } from '@/lib/server/db';
import { generateSecret } from './totp';
export async function logSecurityEvent(input:{userId?:string|null;eventType:string;severity?:'info'|'warning'|'critical';ip?:string|null;userAgent?:string|null;metadata?:unknown}){await db.query('INSERT INTO security_events(user_id,event_type,severity,ip_address,user_agent,metadata) VALUES($1,$2,$3,$4,$5,$6)',[input.userId||null,input.eventType,input.severity||'info',input.ip||null,input.userAgent||null,input.metadata||{}]);}
export async function beginTotpEnrollment(userId:string,email:string){const secret=generateSecret();await db.query('UPDATE users SET totp_secret=$1, totp_enabled=FALSE, security_updated_at=NOW() WHERE id=$2',[secret,userId]);return {secret,otpauth:`otpauth://totp/AshkanHost:${encodeURIComponent(email)}?secret=${secret}&issuer=AshkanHost&algorithm=SHA1&digits=6&period=30`};}
export function hashRecoveryCode(code:string){return createHash('sha256').update(code).digest('hex');}
export async function issueRecoveryCodes(userId:string){const codes=Array.from({length:8},()=>randomBytes(5).toString('hex').toUpperCase());await db.query('DELETE FROM user_recovery_codes WHERE user_id=$1',[userId]);for(const code of codes)await db.query('INSERT INTO user_recovery_codes(user_id,code_hash) VALUES($1,$2)',[userId,hashRecoveryCode(code)]);return codes;}
