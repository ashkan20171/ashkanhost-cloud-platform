import { NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { requirePermission } from '@/lib/server/permissions';
export async function GET(){ try{ await requirePermission('servers.view'); const [p,m,c]=await Promise.all([
  db.query(`SELECT p.*,COUNT(DISTINCT a.id)::int assigned_customers FROM sla_policies p LEFT JOIN customer_sla_assignments a ON a.policy_id=p.id AND a.status='active' GROUP BY p.id ORDER BY p.created_at DESC`),
  db.query(`SELECT m.*,p.name policy_name FROM sla_measurements m JOIN sla_policies p ON p.id=m.policy_id ORDER BY m.period_start DESC LIMIT 50`),
  db.query(`SELECT r.*,u.email,u.display_name,p.name policy_name FROM service_credit_requests r JOIN users u ON u.id=r.user_id JOIN sla_policies p ON p.id=r.policy_id ORDER BY r.created_at DESC LIMIT 50`)
 ]); return NextResponse.json({policies:p.rows,measurements:m.rows,credits:c.rows}); }catch(e){ return NextResponse.json({error:'FORBIDDEN'},{status:403}); }}
export async function POST(req:Request){ try{ const actor=await requirePermission('servers.manage'); const b=await req.json();
  if(b.action==='create_policy'){ const r=await db.query(`INSERT INTO sla_policies(name,slug,target_uptime,measurement_window,service_credit_tiers) VALUES($1,$2,$3,$4,$5::jsonb) RETURNING *`,[b.name,b.slug,Number(b.targetUptime),b.window||'monthly',JSON.stringify(b.tiers||[])]); return NextResponse.json(r.rows[0]); }
  if(b.action==='assign'){ const r=await db.query(`INSERT INTO customer_sla_assignments(user_id,policy_id) VALUES($1,$2) RETURNING *`,[b.userId,b.policyId]); return NextResponse.json(r.rows[0]); }
  if(b.action==='credit_review'){ const status=b.status==='approved'?'approved':'rejected'; const r=await db.query(`UPDATE service_credit_requests SET status=$1,approved_credit_percent=$2,reviewed_by=$3,reviewed_at=NOW() WHERE id=$4 RETURNING *`,[status,Number(b.credit||0),actor.id,b.id]); return NextResponse.json(r.rows[0]); }
  return NextResponse.json({error:'UNKNOWN_ACTION'},{status:400});
 }catch(e){ return NextResponse.json({error:'REQUEST_FAILED'},{status:400}); }}
