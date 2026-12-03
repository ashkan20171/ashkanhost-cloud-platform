import pg from 'pg';
const { Pool } = pg;
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const poll = Number(process.env.SLA_WORKER_POLL_MS || 3600000);
function period() { const now=new Date(); const start=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),1)); return {start, end:now}; }
async function tick(){
  const {start,end}=period();
  const policies=await pool.query(`SELECT id,target_uptime FROM sla_policies WHERE is_active=true`);
  for(const p of policies.rows){
    const comps=await pool.query(`SELECT component_id FROM sla_policy_components WHERE policy_id=$1`,[p.id]);
    const ids=comps.rows.map(x=>x.component_id);
    if(!ids.length) continue;
    const inc=await pool.query(`SELECT COALESCE(SUM(EXTRACT(EPOCH FROM (COALESCE(resolved_at,$2)-GREATEST(started_at,$1)))/60),0)::int AS minutes FROM status_incidents si JOIN status_incident_components sic ON sic.incident_id=si.id WHERE sic.component_id=ANY($3::uuid[]) AND si.started_at<$2 AND COALESCE(si.resolved_at,$2)>$1 AND si.status<>'resolved' OR (sic.component_id=ANY($3::uuid[]) AND si.started_at<$2 AND si.resolved_at>$1)`,[start,end,ids]);
    const minutes=Math.max(0,Number(inc.rows[0]?.minutes||0));
    const total=Math.max(1,Math.floor((end-start)/60000));
    const uptime=Math.max(0,Math.min(100,100-(minutes/total)*100));
    await pool.query(`INSERT INTO sla_measurements(policy_id,period_start,period_end,uptime_percent,downtime_minutes) VALUES($1,$2::date,$3::date,$4,$5) ON CONFLICT(policy_id,period_start,period_end) DO UPDATE SET uptime_percent=EXCLUDED.uptime_percent,downtime_minutes=EXCLUDED.downtime_minutes,calculated_at=NOW()`,[p.id,start.toISOString().slice(0,10),end.toISOString().slice(0,10),uptime,minutes]);
  }
  console.log(`[sla-worker] measured ${policies.rowCount} policies`);
}
await tick(); setInterval(()=>tick().catch(e=>console.error('[sla-worker]',e)),poll);
