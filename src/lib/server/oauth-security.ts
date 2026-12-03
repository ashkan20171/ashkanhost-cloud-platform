import 'server-only';
import { createHash, randomUUID } from 'node:crypto';
import { db } from './db';

const hash=(v:string)=>createHash('sha256').update(v).digest('hex');
export function parseBasicAuth(req:Request){
  const h=req.headers.get('authorization')||'';
  if(!h.toLowerCase().startsWith('basic ')) return null;
  try { const raw=Buffer.from(h.slice(6),'base64').toString('utf8'); const i=raw.indexOf(':'); if(i<1)return null; return {clientId:raw.slice(0,i),clientSecret:raw.slice(i+1)}; } catch { return null; }
}
export async function authenticateOAuthClient(req:Request,p:URLSearchParams){
  const basic=parseBasicAuth(req);
  const clientId=basic?.clientId || p.get('client_id') || '';
  const clientSecret=basic?.clientSecret || p.get('client_secret') || '';
  if(!clientId||!clientSecret) return null;
  const r=await db.query('SELECT id,user_id,client_id,client_secret_hash,enabled,pkce_required FROM developer_apps WHERE client_id=$1 LIMIT 1',[clientId]);
  if(r.rowCount!==1||!r.rows[0].enabled||hash(clientSecret)!==r.rows[0].client_secret_hash)return null;
  return r.rows[0];
}
export async function consumeOAuthRateLimit(key:string,limit=60){
  const now=new Date();
  const r=await db.query(`INSERT INTO oauth_endpoint_rate_limits(bucket_key,window_started_at,request_count,updated_at) VALUES($1,NOW(),1,NOW()) ON CONFLICT(bucket_key) DO UPDATE SET request_count=CASE WHEN oauth_endpoint_rate_limits.window_started_at <= NOW()-INTERVAL '1 minute' THEN 1 ELSE oauth_endpoint_rate_limits.request_count+1 END, window_started_at=CASE WHEN oauth_endpoint_rate_limits.window_started_at <= NOW()-INTERVAL '1 minute' THEN NOW() ELSE oauth_endpoint_rate_limits.window_started_at END, updated_at=NOW() RETURNING request_count,window_started_at`,[key]);
  return {allowed:Number(r.rows[0].request_count)<=limit,remaining:Math.max(0,limit-Number(r.rows[0].request_count)),resetAt:new Date(new Date(r.rows[0].window_started_at).getTime()+60000)};
}
export async function logOAuthSecurityEvent(event:{appId?:number|null;userId?:string|null;type:string;req:Request;details?:Record<string,unknown>}){
  const ip=(event.req.headers.get('x-forwarded-for')||event.req.headers.get('x-real-ip')||'').split(',')[0].trim()||null;
  await db.query(`INSERT INTO oauth_security_events(app_id,user_id,event_type,ip_address,user_agent,details) VALUES($1,$2,$3,$4,$5,$6::jsonb)`,[event.appId??null,event.userId??null,event.type,ip,event.req.headers.get('user-agent')||null,JSON.stringify(event.details||{})]);
}
export function newRefreshFamily(){return randomUUID();}
