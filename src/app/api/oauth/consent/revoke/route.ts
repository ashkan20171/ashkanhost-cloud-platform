import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function POST(req:Request){
 const u=await requireSession(); const b=await req.json().catch(()=>({})); const appId=Number(b?.app_id); if(!Number.isInteger(appId))return NextResponse.json({error:'invalid_request'},{status:400});
 const r=await db.query(`UPDATE oauth_consents SET revoked_at=NOW() WHERE app_id=$1 AND user_id=$2 RETURNING app_id`,[appId,u.id]);
 if(!r.rowCount)return NextResponse.json({error:'not_found'},{status:404});
 await db.query(`UPDATE oauth_access_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE app_id=$1 AND user_id=$2 AND revoked_at IS NULL`,[appId,u.id]);
 await db.query(`UPDATE oauth_refresh_tokens SET revoked_at=COALESCE(revoked_at,NOW()) WHERE app_id=$1 AND user_id=$2 AND revoked_at IS NULL`,[appId,u.id]);
 return NextResponse.json({revoked:true});
}
