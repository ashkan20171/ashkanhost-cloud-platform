import { NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { requireSession } from '@/lib/server/auth';

export async function GET(){
  try{const user=await requireSession();
    const [requests,prefs]=await Promise.all([
      db.query(`SELECT id,request_type,status,reason,rejection_reason,requested_at,processed_at,expires_at FROM privacy_requests WHERE user_id=$1 ORDER BY requested_at DESC LIMIT 20`,[user.id]),
      db.query(`SELECT analytics_enabled,personalization_enabled,marketing_enabled,updated_at FROM privacy_preferences WHERE user_id=$1`,[user.id])
    ]);
    return NextResponse.json({requests:requests.rows,preferences:prefs.rows[0]||null});
  }catch(e){return NextResponse.json({error:'UNAUTHENTICATED'},{status:401});}
}

export async function POST(req:Request){
  try{const user=await requireSession(); const body=await req.json().catch(()=>({})); const action=String(body.action||'');
    if(action==='preferences'){
      const values={analytics_enabled:Boolean(body.analytics_enabled),personalization_enabled:Boolean(body.personalization_enabled),marketing_enabled:Boolean(body.marketing_enabled)};
      await db.query(`INSERT INTO privacy_preferences(user_id,analytics_enabled,personalization_enabled,marketing_enabled,updated_at) VALUES($1,$2,$3,$4,NOW()) ON CONFLICT(user_id) DO UPDATE SET analytics_enabled=EXCLUDED.analytics_enabled,personalization_enabled=EXCLUDED.personalization_enabled,marketing_enabled=EXCLUDED.marketing_enabled,updated_at=NOW()`,[user.id,values.analytics_enabled,values.personalization_enabled,values.marketing_enabled]);
      await db.query(`INSERT INTO privacy_events(user_id,event_type,metadata) VALUES($1,'preferences_updated',$2)`,[user.id,JSON.stringify(values)]);
      return NextResponse.json({success:true,preferences:values});
    }
    if(!['export','access','deletion'].includes(action))return NextResponse.json({error:'INVALID_ACTION'},{status:400});
    const active=await db.query(`SELECT id,status FROM privacy_requests WHERE user_id=$1 AND request_type=$2 AND status IN ('queued','processing') LIMIT 1`,[user.id,action]);
    if(active.rowCount)return NextResponse.json({error:'REQUEST_ALREADY_PENDING',request:active.rows[0]},{status:409});
    const reason=typeof body.reason==='string'?body.reason.slice(0,2000):'';
    const r=await db.query(`INSERT INTO privacy_requests(user_id,request_type,reason) VALUES($1,$2,$3) RETURNING id,request_type,status,requested_at`,[user.id,action,reason]);
    await db.query(`INSERT INTO privacy_events(user_id,request_id,event_type,metadata) VALUES($1,$2,$3,$4)`,[user.id,r.rows[0].id,`${action}_requested`,JSON.stringify({})]);
    return NextResponse.json({success:true,request:r.rows[0]},{status:201});
  }catch(e){return NextResponse.json({error:'REQUEST_FAILED'},{status:500});}
}
