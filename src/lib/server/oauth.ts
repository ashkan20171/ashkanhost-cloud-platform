import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { db } from './db';

const hash = (value:string) => createHash('sha256').update(value).digest('hex');
const secret = (prefix:string) => `${prefix}_${randomBytes(32).toString('base64url')}`;

export function createClientCredentials(){
  const clientId = `ah_app_${randomBytes(18).toString('base64url')}`;
  const clientSecret = secret('ah_secret');
  return { clientId, clientSecret, clientSecretHash: hash(clientSecret) };
}

export function createAuthorizationCode(){
  const code = secret('ah_code');
  return { code, codeHash: hash(code) };
}

export function createAccessToken(){
  const token = secret('ah_at');
  return { token, tokenHash: hash(token) };
}

export function createRefreshToken(){
  const token = secret('ah_rt');
  return { token, tokenHash: hash(token) };
}

export function hashToken(value:string){ return hash(value); }

export function validRedirect(redirectUris:unknown, redirectUri:string){
  return Array.isArray(redirectUris) && redirectUris.includes(redirectUri);
}

export function validScopes(requested:unknown, allowed:unknown){
  const req = typeof requested === 'string' ? requested.split(/\s+/).filter(Boolean) : [];
  const allow = Array.isArray(allowed) ? allowed.map(String) : [];
  return req.length > 0 && req.every((scope)=>allow.includes(scope)) ? req : [];
}

export function verifyPkce(verifier:string, challenge:string){
  return createHash('sha256').update(verifier).digest('base64url') === challenge;
}

export async function resolveBearerToken(token:string){
  const tokenHash = hash(token);
  const r = await db.query(`SELECT t.id,t.user_id,t.app_id,t.scope,t.expires_at,t.revoked_at,a.enabled AS app_enabled
    FROM oauth_access_tokens t JOIN developer_apps a ON a.id=t.app_id
    WHERE t.token_hash=$1 LIMIT 1`,[tokenHash]);
  if(r.rowCount !== 1) return null;
  const row = r.rows[0];
  if(row.revoked_at || !row.app_enabled || new Date(row.expires_at) <= new Date()) return null;
  await db.query('UPDATE oauth_access_tokens SET last_used_at=NOW() WHERE id=$1',[row.id]);
  return row as {id:number;user_id:string;app_id:number;scope:string;expires_at:string;revoked_at:string|null;app_enabled:boolean};
}
