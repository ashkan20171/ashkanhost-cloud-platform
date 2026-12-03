import 'server-only';
import { db } from './db';

const DEFAULT_LIMIT = 1000;
const WINDOW_MS = 60 * 60 * 1000;

function limitValue() {
  const parsed = Number(process.env.API_RATE_LIMIT_PER_HOUR || DEFAULT_LIMIT);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : DEFAULT_LIMIT;
}

export async function consumeApiRateLimit(apiKeyId: string) {
  const limit = limitValue();
  const now = new Date();
  const windowStartMs = Math.floor(now.getTime() / WINDOW_MS) * WINDOW_MS;
  const windowStart = new Date(windowStartMs);
  const windowEnd = new Date(windowStartMs + WINDOW_MS);
  const r = await db.query(
    `INSERT INTO api_rate_limit_windows(api_key_id,window_start,request_count)
     VALUES($1,$2,1)
     ON CONFLICT(api_key_id,window_start)
     DO UPDATE SET request_count=api_rate_limit_windows.request_count+1
     RETURNING request_count`,
    [apiKeyId, windowStart],
  );
  const count = Number(r.rows[0].request_count);
  return { allowed: count <= limit, limit, remaining: Math.max(0, limit - count), resetAt: windowEnd.toISOString() };
}

export function rateLimitHeaders(result: { limit: number; remaining: number; resetAt: string }) {
  return {
    'X-RateLimit-Limit': String(result.limit),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': result.resetAt,
  };
}

export async function recordApiUsage(apiKeyId: string, userId: string, request: Request, statusCode: number, durationMs: number) {
  const url = new URL(request.url);
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || null;
  await db.query(`INSERT INTO api_usage_events(api_key_id,user_id,method,path,status_code,duration_ms,ip_address) VALUES($1,$2,$3,$4,$5,$6,$7)`, [apiKeyId,userId,request.method,url.pathname,statusCode,durationMs,forwarded]);
}
