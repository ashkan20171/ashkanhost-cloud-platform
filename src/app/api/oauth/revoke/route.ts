import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { db } from '@/lib/server/db';
export const dynamic='force-dynamic';
const hash=(v:string)=>createHash('sha256').update(v).digest('hex');
export async function POST(req:Request){
 const body=await req.text();const p=new URLSearchParams(body);const token=p.get('token')||'';const clientId=p.get('client_id')||'';const clientSecret=p.get('client_secret')||'';
 if(!token||!clientId||!clientSecret)return NextResponse.json({error:'invalid_request'},{status:400});
 const app=await db.query('SELECT id,client_secret_hash,enabled FROM developer_apps WHERE client_id=$1 LIMIT 1',[clientId]);
 if(app.rowCount!==1||!app.rows[0].enabled||hash(clientSecret)!==app.rows[0].client_secret_hash)return NextResponse.json({error:'invalid_client'},{status:401});
 const h=hash(token); const a=await db.query('UPDATE oauth_access_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE token_hash=$1 AND app_id=$2 RETURNING user_id',[h,app.rows[0].id]);
 const r=await db.query('UPDATE oauth_refresh_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE token_hash=$1 AND app_id=$2 RETURNING user_id',[h,app.rows[0].id]);
 const userId=a.rows[0]?.user_id||r.rows[0]?.user_id; if(userId) await db.query(`INSERT INTO oauth_token_events(app_id,user_id,token_type,event_type) VALUES($1,$2,$3,'revoked')`,[app.rows[0].id,userId,a.rowCount?'access':'refresh']);
 return new NextResponse(null,{status:200});
}
