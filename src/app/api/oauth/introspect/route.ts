import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { db } from '@/lib/server/db';
export const dynamic='force-dynamic';
const hash=(v:string)=>createHash('sha256').update(v).digest('hex');
export async function POST(req:Request){
 const body=await req.text();const p=new URLSearchParams(body);const token=p.get('token')||'';const clientId=p.get('client_id')||'';const clientSecret=p.get('client_secret')||'';
 if(!token||!clientId||!clientSecret)return NextResponse.json({active:false},{status:200});
 const app=await db.query('SELECT id,client_secret_hash,enabled FROM developer_apps WHERE client_id=$1 LIMIT 1',[clientId]);
 if(app.rowCount!==1||!app.rows[0].enabled||hash(clientSecret)!==app.rows[0].client_secret_hash)return NextResponse.json({error:'invalid_client'},{status:401});
 const h=hash(token); const r=await db.query(`SELECT user_id,app_id,scope,expires_at FROM oauth_access_tokens WHERE token_hash=$1 AND revoked_at IS NULL AND expires_at>NOW() AND app_id=$2 LIMIT 1`,[h,app.rows[0].id]);
 if(r.rowCount!==1)return NextResponse.json({active:false}); const row=r.rows[0]; return NextResponse.json({active:true,client_id:clientId,scope:row.scope,sub:row.user_id,exp:Math.floor(new Date(row.expires_at).getTime()/1000)});
}
