import pg from 'pg';
const { Pool } = pg;
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined });
const remediationEndpoint = process.env.INFRA_REMEDIATION_WEBHOOK_URL || '';
const pollMs = Math.max(5000, Number(process.env.INCIDENT_RESPONSE_POLL_MS || 30000));
const maxAttempts = Math.max(1, Number(process.env.REMEDIATION_MAX_ATTEMPTS || 3));
let stopping = false;

async function maintenanceFor(serverId) {
  const r = await pool.query(`SELECT id, suppress_incidents, suppress_notifications FROM maintenance_windows WHERE status IN ('scheduled','active') AND starts_at <= NOW() AND ends_at > NOW() AND (server_id IS NULL OR server_id=$1) ORDER BY server_id NULLS LAST, starts_at DESC LIMIT 1`, [serverId]);
  return r.rows[0] || null;
}

async function ensureIncidentEvents() {
  const r = await pool.query(`SELECT i.*, s.name server_name FROM server_incidents i JOIN hosting_servers s ON s.id=i.server_id WHERE i.status <> 'resolved' ORDER BY i.started_at ASC LIMIT 100`);
  for (const incident of r.rows) {
    const mw = await maintenanceFor(incident.server_id);
    if (mw?.suppress_incidents && !incident.suppressed) {
      await pool.query(`UPDATE server_incidents SET suppressed=true WHERE id=$1`, [incident.id]);
      await pool.query(`INSERT INTO incident_events(incident_id,event_type,details) VALUES($1,'suppressed_by_maintenance',$2::jsonb)`, [incident.id, JSON.stringify({maintenanceWindowId: mw.id})]);
      continue;
    }
    if (!incident.suppressed && !incident.notification_sent_at) {
      const admins = await pool.query(`SELECT id FROM users WHERE role IN ('admin','super_admin') AND status='active'`);
      for (const admin of admins.rows) {
        const n = await pool.query(`INSERT INTO notifications(user_id,category,title,body,href) VALUES($1,'system',$2,$3,$4) RETURNING id`, [admin.id, incident.severity === 'critical' ? 'Critical infrastructure incident' : 'Infrastructure incident', `${incident.server_name}: ${incident.title}`, '/fa/admin/incident-center']);
        await pool.query(`INSERT INTO notification_deliveries(notification_id,channel) VALUES($1,'push') ON CONFLICT DO NOTHING`, [n.rows[0].id]);
      }
      await pool.query(`UPDATE server_incidents SET notification_sent_at=NOW() WHERE id=$1`, [incident.id]);
      await pool.query(`INSERT INTO incident_events(incident_id,event_type,details) VALUES($1,'notification_dispatched',$2::jsonb)`, [incident.id, JSON.stringify({recipients: admins.rowCount || 0})]);
    }
  }
}

async function processRemediationJobs() {
  const r = await pool.query(`SELECT j.*, s.name server_name, s.hostname FROM remediation_jobs j JOIN hosting_servers s ON s.id=j.server_id WHERE j.status='queued' ORDER BY j.created_at LIMIT 20`);
  for (const job of r.rows) {
    const mw = await maintenanceFor(job.server_id);
    if (!remediationEndpoint) {
      await pool.query(`UPDATE remediation_jobs SET status='skipped',attempts=attempts+1,last_error=$2,finished_at=NOW() WHERE id=$1`, [job.id, 'INFRA_REMEDIATION_WEBHOOK_URL is not configured']);
      await pool.query(`INSERT INTO incident_events(incident_id,event_type,details) VALUES($1,'remediation_skipped',$2::jsonb)`, [job.incident_id, JSON.stringify({jobId: job.id, reason: 'provider_not_configured'})]);
      continue;
    }
    await pool.query(`UPDATE remediation_jobs SET status='running',attempts=attempts+1,started_at=COALESCE(started_at,NOW()) WHERE id=$1`, [job.id]);
    try {
      const response = await fetch(remediationEndpoint, { method:'POST', headers:{'content-type':'application/json','user-agent':'AshkanHost-IncidentResponse/1.0'}, body:JSON.stringify({jobId:job.id,serverId:job.server_id,serverName:job.server_name,hostname:job.hostname,action:job.action,incidentId:job.incident_id,maintenanceWindowId:mw?.id||null}), signal:AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error(`provider HTTP ${response.status}`);
      let body={}; try{body=await response.json();}catch{}
      await pool.query(`UPDATE remediation_jobs SET status='succeeded',provider_job_id=$2,last_error=NULL,finished_at=NOW() WHERE id=$1`, [job.id, typeof body.jobId==='string'?body.jobId:null]);
      if (job.incident_id) await pool.query(`INSERT INTO incident_events(incident_id,event_type,details) VALUES($1,'remediation_succeeded',$2::jsonb)`, [job.incident_id, JSON.stringify({jobId:job.id,action:job.action})]);
    } catch (e) {
      const msg=String(e?.message||e).slice(0,1000);
      const next = job.attempts >= maxAttempts ? 'failed' : 'queued';
      await pool.query(`UPDATE remediation_jobs SET status=$2,last_error=$3,finished_at=CASE WHEN $2='failed' THEN NOW() ELSE NULL END WHERE id=$1`, [job.id,next,msg]);
      if (job.incident_id) await pool.query(`INSERT INTO incident_events(incident_id,event_type,details) VALUES($1,'remediation_attempt_failed',$2::jsonb)`, [job.incident_id, JSON.stringify({jobId:job.id,action:job.action,error:msg,nextStatus:next})]);
    }
  }
}

async function loop(){
 console.log('AshkanHost incident response worker started');
 while(!stopping){
  try { await ensureIncidentEvents(); await processRemediationJobs(); await pool.query(`UPDATE maintenance_windows SET status=CASE WHEN NOW()>=ends_at THEN 'completed' WHEN NOW()>=starts_at THEN 'active' ELSE 'scheduled' END WHERE status IN ('scheduled','active')`); }
  catch(e){ console.error('Incident response loop error:', e?.message||e); }
  await new Promise(r=>setTimeout(r,pollMs));
 }
}
process.on('SIGINT',()=>stopping=true); process.on('SIGTERM',()=>stopping=true);
try{await loop();}finally{await pool.end();}
