import pg from 'pg';
const { Pool } = pg;
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined });
const endpoint = process.env.BACKUP_PROVIDER_WEBHOOK_URL || '';
const pollMs = Math.max(5000, Number(process.env.BACKUP_RECOVERY_POLL_MS || 30000));
const maxAttempts = Math.max(1, Number(process.env.BACKUP_MAX_ATTEMPTS || 3));
const retentionSweepMs = Math.max(60000, Number(process.env.BACKUP_RETENTION_SWEEP_MS || 3600000));
let stopping = false;

async function providerCall(payload) {
  if (!endpoint) throw new Error('BACKUP_PROVIDER_WEBHOOK_URL is not configured');
  const response = await fetch(endpoint, { method:'POST', headers:{'content-type':'application/json','user-agent':'AshkanHost-BackupRecovery/1.0'}, body:JSON.stringify(payload), signal:AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`provider HTTP ${response.status}`);
  try { return await response.json(); } catch { return {}; }
}


async function notifyBackupFailure(title, body) {
  const admins = await pool.query(`SELECT id FROM users WHERE role IN ('admin','super_admin') AND status='active'`);
  for (const admin of admins.rows) {
    const n = await pool.query(`INSERT INTO notifications(user_id,category,title,body,href) VALUES($1,'system',$2,$3,$4) RETURNING id`, [admin.id,title,body,'/fa/admin/backups']);
    await pool.query(`INSERT INTO notification_deliveries(notification_id,channel) VALUES($1,'push') ON CONFLICT DO NOTHING`, [n.rows[0].id]);
  }
}

async function schedulePolicies() {
  const r = await pool.query(`SELECT * FROM backup_policies WHERE enabled=true AND next_run_at <= NOW() ORDER BY next_run_at LIMIT 50`);
  for (const p of r.rows) {
    const existing = await pool.query(`SELECT 1 FROM backup_jobs WHERE policy_id=$1 AND action='backup' AND status IN ('queued','running') LIMIT 1`, [p.id]);
    if (!existing.rowCount) {
      await pool.query(`INSERT INTO backup_jobs(policy_id,target_type,target_id,action,mode) VALUES($1,$2,$3,'backup',$4)`, [p.id,p.target_type,p.target_id,p.backup_mode]);
    }
    await pool.query(`UPDATE backup_policies SET last_scheduled_at=NOW(),next_run_at=NOW() + ($2 * INTERVAL '1 minute'),updated_at=NOW() WHERE id=$1`, [p.id,p.schedule_minutes]);
  }
}

async function processBackupJobs() {
  const r = await pool.query(`SELECT j.*,p.name policy_name,p.retention_days,p.encryption_enabled,p.verification_enabled FROM backup_jobs j LEFT JOIN backup_policies p ON p.id=j.policy_id WHERE j.status='queued' ORDER BY j.created_at LIMIT 20`);
  for (const job of r.rows) {
    if (!endpoint) {
      await pool.query(`UPDATE backup_jobs SET status='skipped',attempts=attempts+1,last_error=$2,finished_at=NOW() WHERE id=$1`, [job.id,'BACKUP_PROVIDER_WEBHOOK_URL is not configured']);
      await pool.query(`INSERT INTO recovery_events(event_type,severity,backup_job_id,details) VALUES('backup_skipped','warning',$1,$2::jsonb)`, [job.id,JSON.stringify({reason:'provider_not_configured'})]);
      continue;
    }
    await pool.query(`UPDATE backup_jobs SET status='running',attempts=attempts+1,started_at=COALESCE(started_at,NOW()) WHERE id=$1`, [job.id]);
    try {
      const body=await providerCall({jobId:job.id,action:'backup',targetType:job.target_type,targetId:job.target_id,mode:job.mode,encryption:job.encryption_enabled,verificationRequested:job.verification_enabled});
      const artifact=await pool.query(`INSERT INTO backup_artifacts(job_id,policy_id,target_type,target_id,storage_provider,object_key,checksum,size_bytes,encrypted,verification_status,expires_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,CASE WHEN $11::int IS NULL THEN NULL ELSE NOW()+($11 * INTERVAL '1 day') END) RETURNING id`, [job.id,job.policy_id,job.target_type,job.target_id,String(body.storageProvider||'external-provider'),body.objectKey||null,body.checksum||null,Number.isFinite(Number(body.sizeBytes))?Number(body.sizeBytes):null,job.encryption_enabled,job.verificationRequested===false?'skipped':'pending',job.retention_days||30]);
      await pool.query(`UPDATE backup_jobs SET status='succeeded',provider_job_id=$2,artifact_id=$3,last_error=NULL,finished_at=NOW() WHERE id=$1`, [job.id,typeof body.jobId==='string'?body.jobId:null,artifact.rows[0].id]);
      await pool.query(`INSERT INTO recovery_events(event_type,severity,backup_job_id,details) VALUES('backup_succeeded','info',$1,$2::jsonb)`, [job.id,JSON.stringify({artifactId:artifact.rows[0].id})]);
      if (job.verification_enabled && body.verificationQueued !== false) await pool.query(`INSERT INTO backup_jobs(policy_id,target_type,target_id,action,mode,artifact_id) VALUES($1,$2,$3,'verify',$4,$5)`, [job.policy_id,job.target_type,job.target_id,job.mode,artifact.rows[0].id]);
    } catch (e) {
      const msg=String(e?.message||e).slice(0,1200); const next=job.attempts>=maxAttempts?'failed':'queued';
      await pool.query(`UPDATE backup_jobs SET status=$2,last_error=$3,finished_at=CASE WHEN $2='failed' THEN NOW() ELSE NULL END WHERE id=$1`, [job.id,next,msg]);
      if (next==='failed') { await pool.query(`INSERT INTO backup_incidents(backup_job_id,severity,title,details) VALUES($1,'critical','Backup job failed',$2)`, [job.id,msg]); await notifyBackupFailure('Backup job failed', `${job.policy_name||job.target_type}: ${msg}`); }
      await pool.query(`INSERT INTO recovery_events(event_type,severity,backup_job_id,details) VALUES('backup_attempt_failed',$2,$1,$3::jsonb)`, [job.id,next==='failed'?'critical':'warning',JSON.stringify({error:msg,nextStatus:next})]);
    }
  }
}

async function processVerificationAndRestore() {
  const jobs=await pool.query(`SELECT j.*,a.object_key,a.checksum,a.storage_provider,a.target_type artifact_target_type,a.target_id artifact_target_id FROM backup_jobs j JOIN backup_artifacts a ON a.id=j.artifact_id WHERE j.status='queued' AND j.action='verify' ORDER BY j.created_at LIMIT 20`);
  for(const job of jobs.rows){
    if(!endpoint){ await pool.query(`UPDATE backup_jobs SET status='skipped',attempts=attempts+1,last_error=$2,finished_at=NOW() WHERE id=$1`,[job.id,'BACKUP_PROVIDER_WEBHOOK_URL is not configured']); continue; }
    await pool.query(`UPDATE backup_jobs SET status='running',attempts=attempts+1,started_at=COALESCE(started_at,NOW()) WHERE id=$1`,[job.id]);
    try{ const body=await providerCall({jobId:job.id,action:'verify',artifactId:job.artifact_id,objectKey:job.object_key,checksum:job.checksum}); const ok=body.verified===true; await pool.query(`UPDATE backup_jobs SET status=$2,provider_job_id=$3,last_error=$4,finished_at=NOW() WHERE id=$1`,[job.id,ok?'succeeded':'failed',typeof body.jobId==='string'?body.jobId:null,ok?null:'Provider did not confirm artifact verification']); await pool.query(`UPDATE backup_artifacts SET verified=$2,verification_status=$3 WHERE id=$1`,[job.artifact_id,ok,ok?'passed':'failed']); if(!ok) await pool.query(`INSERT INTO backup_incidents(backup_job_id,severity,title,details) VALUES($1,'warning','Backup verification failed',$2)`,[job.id,'The provider did not confirm the restore point.']); }catch(e){const msg=String(e?.message||e).slice(0,1200); await pool.query(`UPDATE backup_jobs SET status='failed',last_error=$2,finished_at=NOW() WHERE id=$1`,[job.id,msg]);}
  }
  const restores=await pool.query(`SELECT r.*,a.object_key,a.checksum FROM restore_jobs r JOIN backup_artifacts a ON a.id=r.artifact_id WHERE r.status='queued' ORDER BY r.created_at LIMIT 10`);
  for(const job of restores.rows){
    if(!endpoint){await pool.query(`UPDATE restore_jobs SET status='skipped',attempts=attempts+1,last_error=$2,finished_at=NOW() WHERE id=$1`,[job.id,'BACKUP_PROVIDER_WEBHOOK_URL is not configured']); continue;}
    await pool.query(`UPDATE restore_jobs SET status='running',attempts=attempts+1,started_at=COALESCE(started_at,NOW()) WHERE id=$1`,[job.id]);
    try{const body=await providerCall({jobId:job.id,action:'restore',artifactId:job.artifact_id,targetType:job.target_type,targetId:job.target_id,objectKey:job.object_key,checksum:job.checksum}); const ok=body.status==='succeeded'||body.accepted===true; await pool.query(`UPDATE restore_jobs SET status=$2,provider_job_id=$3,last_error=$4,finished_at=CASE WHEN $2='succeeded' THEN NOW() ELSE NULL END WHERE id=$1`,[job.id,ok?'succeeded':'failed',typeof body.jobId==='string'?body.jobId:null,ok?null:'Provider did not accept restore job']); await pool.query(`INSERT INTO recovery_events(event_type,severity,restore_job_id,details) VALUES('restore_'||$2,$3,$1,$4::jsonb)`,[job.id,ok?'succeeded':'failed',ok?'info':'critical',JSON.stringify({providerJobId:body.jobId||null})]);}catch(e){const msg=String(e?.message||e).slice(0,1200); const next=job.attempts>=maxAttempts?'failed':'queued'; await pool.query(`UPDATE restore_jobs SET status=$2,last_error=$3,finished_at=CASE WHEN $2='failed' THEN NOW() ELSE NULL END WHERE id=$1`,[job.id,next,msg]);}
  }
}

async function retentionSweep(){
  const r=await pool.query(`DELETE FROM backup_artifacts WHERE expires_at IS NOT NULL AND expires_at <= NOW() RETURNING id,job_id`);
  if(r.rowCount) await pool.query(`INSERT INTO recovery_events(event_type,severity,details) VALUES('retention_cleanup','info',$1::jsonb)`,[JSON.stringify({deletedArtifacts:r.rowCount})]);
}

let lastSweep=0;
async function loop(){console.log('AshkanHost backup/recovery worker started'); while(!stopping){try{await schedulePolicies();await processBackupJobs();await processVerificationAndRestore();if(Date.now()-lastSweep>=retentionSweepMs){await retentionSweep();lastSweep=Date.now();}}catch(e){console.error('Backup/recovery loop error:',e?.message||e);}await new Promise(r=>setTimeout(r,pollMs));}}
process.on('SIGINT',()=>stopping=true);process.on('SIGTERM',()=>stopping=true);
try{await loop();}finally{await pool.end();}
