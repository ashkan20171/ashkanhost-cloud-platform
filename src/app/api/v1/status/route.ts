import { NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function GET(){
  try{
    const [components, incidents] = await Promise.all([
      db.query(`SELECT id,name,slug,description,status,display_order FROM status_components WHERE is_public=true ORDER BY display_order,name`),
      db.query(`SELECT i.id,i.title,i.slug,i.status,i.impact,i.message,i.started_at,i.resolved_at,COALESCE(json_agg(json_build_object('status',u.status,'message',u.message,'created_at',u.created_at) ORDER BY u.created_at DESC) FILTER (WHERE u.id IS NOT NULL),'[]'::json) updates FROM status_incidents i LEFT JOIN status_updates u ON u.incident_id=i.id WHERE i.is_public=true AND i.status <> 'resolved' GROUP BY i.id ORDER BY i.started_at DESC LIMIT 20`)
    ]);
    const overall=components.rows.some(x=>x.status==='major_outage')?'major_outage':components.rows.some(x=>x.status==='partial_outage')?'partial_outage':components.rows.some(x=>x.status==='degraded')?'degraded':components.rows.some(x=>x.status==='maintenance')?'maintenance':'operational';
    return NextResponse.json({data:{overall,components:components.rows,incidents:incidents.rows}});
  }catch(e){return NextResponse.json({error:'STATUS_REQUEST_FAILED'},{status:500});}
}
