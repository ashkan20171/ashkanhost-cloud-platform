import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { createAccessToken, createRefreshToken, verifyPkce } from '@/lib/server/oauth';
import { db } from '@/lib/server/db';
import { authenticateOAuthClient, consumeOAuthRateLimit, logOAuthSecurityEvent, newRefreshFamily } from '@/lib/server/oauth-security';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200,headers?:Record<string,string>)=>NextResponse.json(body,{status,headers});
export async function POST(req:Request){
 const body=await req.text(); const p=new URLSearchParams(body); const grant=p.get('grant_type')||'';
 const client=await authenticateOAuthClient(req,p); const ip=(req.headers.get('x-forwarded-for')||'unknown').split(',')[0].trim();
 const rl=await consumeOAuthRateLimit(`token:${client?.id||'unknown'}:${ip}`,60); if(!rl.allowed)return json({error:'slow_down' },429,{'Retry-After':'60'});
 if(!client){await logOAuthSecurityEvent({type:'invalid_client',req});return json({error:'invalid_client'},401);}
 if(grant==='authorization_code'){
  const code=p.get('code')||'', redirectUri=p.get('redirect_uri')||'', verifier=p.get('code_verifier')||'';
  if(!code||!redirectUri)return json({error:'invalid_request'},400);
  const codeHash=createHash('sha256').update(code).digest('hex');
  const r=await db.query(`SELECT id,user_id,redirect_uri,scope,code_challenge,code_challenge_method FROM oauth_authorization_codes WHERE code_hash=$1 AND app_id=$2 AND used_at IS NULL AND expires_at>NOW() LIMIT 1`,[codeHash,client.id]);
  if(r.rowCount!==1||r.rows[0].redirect_uri!==redirectUri)return json({error:'invalid_grant'},400);
  const row=r.rows[0]; if(client.pkce_required && (!row.code_challenge||row.code_challenge_method!=='S256'))return json({error:'invalid_grant'},400);
  if(row.code_challenge && (!verifier||row.code_challenge_method!=='S256'||!verifyPkce(verifier,row.code_challenge)))return json({error:'invalid_grant'},400);
  await db.query('UPDATE oauth_authorization_codes SET used_at=NOW() WHERE id=$1 AND used_at IS NULL',[row.id]);
  await db.query(`INSERT INTO oauth_consents(app_id,user_id,scope,granted_at,revoked_at) VALUES($1,$2,$3,NOW(),NULL) ON CONFLICT(app_id,user_id) DO UPDATE SET scope=EXCLUDED.scope,granted_at=NOW(),revoked_at=NULL`,[client.id,row.user_id,row.scope]);
  const at=createAccessToken(),rt=createRefreshToken(),family=newRefreshFamily();
  await db.query(`INSERT INTO oauth_access_tokens(app_id,user_id,token_hash,scope,expires_at) VALUES($1,$2,$3,$4,NOW()+INTERVAL '1 hour')`,[client.id,row.user_id,at.tokenHash,row.scope]);
  await db.query(`INSERT INTO oauth_refresh_tokens(app_id,user_id,token_hash,scope,expires_at,family_id) VALUES($1,$2,$3,$4,NOW()+INTERVAL '30 days',$5)`,[client.id,row.user_id,rt.tokenHash,row.scope,family]);
  await db.query(`INSERT INTO oauth_token_events(app_id,user_id,token_type,event_type) VALUES($1,$2,'access','issued'),($1,$2,'refresh','issued')`,[client.id,row.user_id]);
  return json({access_token:at.token,refresh_token:rt.token,token_type:'Bearer',expires_in:3600,refresh_token_expires_in:2592000,scope:row.scope});
 }
 if(grant==='refresh_token'){
  const refresh=p.get('refresh_token')||''; if(!refresh)return json({error:'invalid_request'},400);
  const crypto=await import('node:crypto'); const h=crypto.createHash('sha256').update(refresh).digest('hex');
  const r=await db.query(`SELECT id,app_id,user_id,scope,expires_at,family_id,revoked_at FROM oauth_refresh_tokens WHERE token_hash=$1 AND app_id=$2 LIMIT 1`,[h,client.id]);
  if(r.rowCount!==1)return json({error:'invalid_grant'},400); const row=r.rows[0];
  if(row.revoked_at){await db.query(`UPDATE oauth_refresh_tokens SET reused_at=NOW() WHERE id=$1`,[row.id]); if(row.family_id)await db.query(`UPDATE oauth_refresh_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE family_id=$1`,[row.family_id]); await logOAuthSecurityEvent({appId:row.app_id,userId:row.user_id,type:'refresh_token_reuse_detected',req,details:{familyId:row.family_id}}); return json({error:'invalid_grant'},400);}
  if(new Date(row.expires_at)<=new Date())return json({error:'invalid_grant'},400);
  const at=createAccessToken(),rt=createRefreshToken(); await db.query('UPDATE oauth_refresh_tokens SET revoked_at=NOW(),replaced_by_hash=$2,last_used_at=NOW() WHERE id=$1 AND revoked_at IS NULL',[row.id,rt.tokenHash]);
  await db.query(`INSERT INTO oauth_access_tokens(app_id,user_id,token_hash,scope,expires_at) VALUES($1,$2,$3,$4,NOW()+INTERVAL '1 hour')`,[row.app_id,row.user_id,at.tokenHash,row.scope]);
  await db.query(`INSERT INTO oauth_refresh_tokens(app_id,user_id,token_hash,scope,expires_at,family_id) VALUES($1,$2,$3,$4,NOW()+INTERVAL '30 days',$5)`,[row.app_id,row.user_id,rt.tokenHash,row.scope,row.family_id||newRefreshFamily()]);
  await db.query(`INSERT INTO oauth_token_events(app_id,user_id,token_type,event_type) VALUES($1,$2,'access','refreshed'),($1,$2,'refresh','rotated')`,[row.app_id,row.user_id]);
  return json({access_token:at.token,refresh_token:rt.token,token_type:'Bearer',expires_in:3600,refresh_token_expires_in:2592000,scope:row.scope});
 }
 return json({error:'unsupported_grant_type'},400);
}
