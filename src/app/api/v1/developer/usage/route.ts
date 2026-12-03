import { apiError, apiOk } from '@/lib/server/http';
import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function GET(){
  try {
    const user=await requireSession();
    const r=await db.query(`SELECT COUNT(*)::int AS requests, COUNT(DISTINCT api_key_id)::int AS active_keys, COUNT(*) FILTER (WHERE created_at >= NOW()-INTERVAL '1 hour')::int AS last_hour, COUNT(*) FILTER (WHERE created_at >= NOW()-INTERVAL '24 hours')::int AS last_day FROM api_usage_events WHERE user_id=$1`,[user.id]);
    const top=await db.query(`SELECT k.id,k.name,k.key_prefix,COUNT(e.id)::int AS requests FROM api_keys k LEFT JOIN api_usage_events e ON e.api_key_id=k.id AND e.created_at>=NOW()-INTERVAL '24 hours' WHERE k.user_id=$1 GROUP BY k.id,k.name,k.key_prefix ORDER BY requests DESC,k.created_at DESC`,[user.id]);
    return apiOk({summary:r.rows[0],keys:top.rows,rateLimitPerHour:Number(process.env.API_RATE_LIMIT_PER_HOUR||1000)});
  } catch { return apiError('UNAUTHENTICATED','ورود الزامی است.',401); }
}
