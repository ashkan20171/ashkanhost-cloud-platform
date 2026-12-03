import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { headers } from 'next/headers';
import { db } from './db';

function hashKey(value: string) { return createHash('sha256').update(value).digest('hex'); }
function makeKey() { return `ah_live_${randomBytes(32).toString('base64url')}`; }

export async function createApiKey(userId: string, name: string, scopes: string[], expiresAt?: string | null) {
  const key = makeKey();
  const prefix = key.slice(0, 15);
  const r = await db.query(`INSERT INTO api_keys(user_id,name,key_prefix,key_hash,scopes,expires_at) VALUES($1,$2,$3,$4,$5,$6) RETURNING id,name,key_prefix,scopes,enabled,expires_at,created_at`, [userId,name.trim(),prefix,hashKey(key),scopes,expiresAt || null]);
  await db.query(`INSERT INTO api_key_events(api_key_id,user_id,event_type) VALUES($1,$2,'created')`, [r.rows[0].id,userId]);
  return { ...r.rows[0], secret: key };
}

export async function authenticateApiKey(request: Request) {
  const auth = request.headers.get('authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const raw = auth.slice(7).trim();
  if (!raw.startsWith('ah_live_')) return null;
  const r = await db.query(`SELECT k.id,k.user_id,k.name,k.scopes,k.expires_at,u.email,u.name AS user_name,u.status FROM api_keys k JOIN users u ON u.id=k.user_id WHERE k.key_hash=$1 AND k.enabled=TRUE AND k.revoked_at IS NULL`, [hashKey(raw)]);
  if (!r.rowCount || r.rows[0].status !== 'active') return null;
  const row = r.rows[0];
  if (row.expires_at && new Date(row.expires_at) <= new Date()) {
    await db.query(`UPDATE api_keys SET enabled=FALSE,revoked_at=COALESCE(revoked_at,NOW()) WHERE id=$1`, [row.id]);
    await db.query(`INSERT INTO api_key_events(api_key_id,user_id,event_type) VALUES($1,$2,'expired')`, [row.id,row.user_id]);
    return null;
  }
  const h = await headers();
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || null;
  const ua = h.get('user-agent') || null;
  await db.query(`UPDATE api_keys SET last_used_at=NOW() WHERE id=$1`, [row.id]);
  await db.query(`INSERT INTO api_key_events(api_key_id,user_id,event_type,ip_address,user_agent) VALUES($1,$2,'used',$3,$4)`, [row.id,row.user_id,ip,ua]);
  return { id: String(row.id), userId: String(row.user_id), name: row.name, scopes: row.scopes as string[], email: row.email, userName: row.user_name };
}
