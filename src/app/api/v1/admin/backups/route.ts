import { NextResponse } from 'next/server';
import { requirePermission } from '@/lib/server/permissions';
import { db } from '@/lib/server/db';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requirePermission('servers.view');
    const [policies, jobs, artifacts, incidents] = await Promise.all([
      db.query(`SELECT p.*, COALESCE((SELECT COUNT(*) FROM backup_jobs j WHERE j.policy_id=p.id AND j.created_at>=NOW()-INTERVAL '30 days' AND j.status='succeeded'),0)::int successful_jobs, COALESCE((SELECT COUNT(*) FROM backup_jobs j WHERE j.policy_id=p.id AND j.created_at>=NOW()-INTERVAL '30 days' AND j.status='failed'),0)::int failed_jobs FROM backup_policies p ORDER BY p.enabled DESC,p.next_run_at`),
      db.query(`SELECT j.*,p.name policy_name FROM backup_jobs j LEFT JOIN backup_policies p ON p.id=j.policy_id ORDER BY j.created_at DESC LIMIT 50`),
      db.query(`SELECT a.*,p.name policy_name FROM backup_artifacts a LEFT JOIN backup_policies p ON p.id=a.policy_id ORDER BY a.created_at DESC LIMIT 30`),
      db.query(`SELECT * FROM backup_incidents WHERE resolved_at IS NULL ORDER BY CASE severity WHEN 'critical' THEN 0 ELSE 1 END,created_at DESC LIMIT 20`)
    ]);
    return NextResponse.json({ data: { policies: policies.rows, jobs: jobs.rows, artifacts: artifacts.rows, incidents: incidents.rows } });
  } catch (e: any) { const status=e?.message==='UNAUTHENTICATED'?401:e?.message==='FORBIDDEN'?403:500; return NextResponse.json({error:'BACKUPS_REQUEST_FAILED'},{status}); }
}

export async function POST(req: Request) {
  try {
    const user = await requirePermission('servers.manage');
    const b = await req.json(); const action=String(b.action||'');
    if (action==='create_policy') {
      const r=await db.query(`INSERT INTO backup_policies(name,target_type,target_id,schedule_minutes,retention_days,backup_mode,encryption_enabled,verification_enabled,rpo_minutes,rto_minutes,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,[String(b.name||'Backup policy'),String(b.targetType||'database'),b.targetId||null,Number(b.scheduleMinutes||1440),Number(b.retentionDays||30),String(b.backupMode||'full'),b.encryptionEnabled!==false,b.verificationEnabled!==false,Number(b.rpoMinutes||1440),Number(b.rtoMinutes||240),user.id]);
      return NextResponse.json({data:r.rows[0]},{status:201});
    }
    if (action==='run_now') {
      const p=await db.query(`SELECT * FROM backup_policies WHERE id=$1`,[String(b.policyId||'')]); if(!p.rowCount)return NextResponse.json({error:'POLICY_NOT_FOUND'},{status:404});
      const r=await db.query(`INSERT INTO backup_jobs(policy_id,target_type,target_id,action,mode,requested_by) VALUES($1,$2,$3,'backup',$4,$5) RETURNING *`,[p.rows[0].id,p.rows[0].target_type,p.rows[0].target_id,p.rows[0].backup_mode,user.id]);
      return NextResponse.json({data:r.rows[0]},{status:202});
    }
    if (action==='restore') {
      const a=await db.query(`SELECT * FROM backup_artifacts WHERE id=$1 AND verification_status IN ('passed','pending')`,[String(b.artifactId||'')]); if(!a.rowCount)return NextResponse.json({error:'RESTORE_POINT_NOT_FOUND'},{status:404});
      const r=await db.query(`INSERT INTO restore_jobs(artifact_id,target_type,target_id,requested_by) VALUES($1,$2,$3,$4) RETURNING *`,[a.rows[0].id,String(b.targetType||a.rows[0].target_type),b.targetId||a.rows[0].target_id,user.id]);
      await db.query(`INSERT INTO recovery_events(event_type,severity,restore_job_id,actor_user_id,details) VALUES('restore_queued','warning',$1,$2,$3::jsonb)`,[r.rows[0].id,user.id,JSON.stringify({artifactId:a.rows[0].id})]);
      return NextResponse.json({data:r.rows[0]},{status:202});
    }
    if(action==='resolve_incident'){await db.query(`UPDATE backup_incidents SET resolved_at=NOW() WHERE id=$1`,[String(b.incidentId||'')]);return NextResponse.json({ok:true});}
    return NextResponse.json({error:'INVALID_ACTION'},{status:400});
  } catch(e:any) { const status=e?.message==='UNAUTHENTICATED'?401:e?.message==='FORBIDDEN'?403:500; return NextResponse.json({error:'BACKUPS_ACTION_FAILED'},{status}); }
}
