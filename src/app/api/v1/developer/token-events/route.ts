import { db } from '@/lib/server/db';
import { requireSession } from '@/lib/server/auth';
import { apiError, apiOk } from '@/lib/server/http';
export const dynamic='force-dynamic';
export async function GET(){try{const u=await requireSession();const r=await db.query(`SELECT id,token_type,event_type,created_at FROM oauth_token_events WHERE user_id=$1 ORDER BY created_at DESC LIMIT 100`,[u.id]);return apiOk(r.rows);}catch{return apiError('UNAUTHENTICATED','ورود لازم است.',401);}}
