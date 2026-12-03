import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function POST(req:Request){
 const user=await requireSession(); const body=await req.json().catch(()=>({})); const appId=Number(body?.app_id);
 if(!Number.isInteger(appId)) return NextResponse.json({error:'invalid_request'},{status:400});
 const ip=(req.headers.get('x-forwarded-for')||'').split(',')[0].trim()||null;
 const r=await db.query(`UPDATE oauth_consents SET revoked_at=NOW(),last_reviewed_at=NOW(),last_reviewed_ip=$3 WHERE app_id=$1 AND user_id=$2 AND revoked_at IS NULL RETURNING app_id`,[appId,user.id,ip]);
 if(!r.rowCount) return NextResponse.json({error:'not_found'},{status:404});
 await db.query(`UPDATE oauth_access_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE app_id=$1 AND user_id=$2 AND revoked_at IS NULL`,[appId,user.id]);
 await db.query(`UPDATE oauth_refresh_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE app_id=$1 AND user_id=$2 AND revoked_at IS NULL`,[appId,user.id]);
 await db.query(`INSERT INTO oauth_token_events(app_id,user_id,token_type,event_type,ip_address,user_agent) VALUES($1,$2,'consent','consent_revoked',$3,$4)`,[appId,user.id,ip,req.headers.get('user-agent')]);
 return NextResponse.json({revoked:true});
}
