import pg from 'pg';
const { Pool } = pg;
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 4, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined });
const pollMs=Math.max(5000,Number(process.env.MONITORING_POLL_MS||30000));
const timeoutMs=Math.max(2000,Number(process.env.MONITORING_TIMEOUT_MS||8000));
let stopping=false;

async function checkServer(server){
 const started=Date.now(); let status='unknown', latency=null, telemetry={}; let error=null;
 try {
  if (!server.monitor_url) throw new Error('monitor_url_not_configured');
  const res=await fetch(server.monitor_url,{method:'GET',cache:'no-store',signal:AbortSignal.timeout(timeoutMs),headers:{'User-Agent':'AshkanHost-Monitor/1.0','Accept':'application/json,text/plain'}});
  latency=Date.now()-started;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text=await res.text();
  if (text.length>200_000) throw new Error('monitor response too large');
  try { const json=JSON.parse(text); if(json&&typeof json==='object') telemetry=json; } catch {}
  const t=(k)=>telemetry[k] == null ? null : Number(telemetry[k]);
  const cpu=t('cpuPercent'), mem=t('memoryPercent'), disk=t('diskPercent'), load=t('load1');
  const thresholds=server;
  const degraded=(latency!=null&&latency>Number(thresholds.latency_warning_ms)) || (cpu!=null&&cpu>=Number(thresholds.cpu_warning_percent)) || (mem!=null&&mem>=Number(thresholds.memory_warning_percent)) || (disk!=null&&disk>=Number(thresholds.disk_warning_percent));
  status=degraded?'degraded':'healthy';
  telemetry={cpuPercent:cpu,memoryPercent:mem,diskPercent:disk,load1:load,agentStatus:telemetry.status??null};
 } catch(e){ error=String(e?.message||e).slice(0,500); status='down'; }
 await pool.query(`INSERT INTO server_monitoring_metrics(server_id,latency_ms,cpu_percent,memory_percent,disk_percent,load_1,status,source,metadata) VALUES($1,$2,$3,$4,$5,$6,$7,'agent',$8::jsonb)`,[server.id,latency,telemetry.cpuPercent??null,telemetry.memoryPercent??null,telemetry.diskPercent??null,telemetry.load1??null,status,JSON.stringify(error?{error}:telemetry)]);
 const prev=await pool.query(`SELECT health_status FROM hosting_servers WHERE id=$1`,[server.id]);
 await pool.query(`UPDATE hosting_servers SET health_status=$2,last_health_check_at=NOW(),last_healthy_at=CASE WHEN $2 IN ('healthy','degraded') THEN NOW() ELSE last_healthy_at END,last_health_latency_ms=$3,updated_at=NOW() WHERE id=$1`,[server.id,status,latency]);
 const old=prev.rows[0]?.health_status;
 if(status==='down' && old!=='down') await openIncident(server.id,'availability','critical',`Server ${server.name} is unreachable`,error||'Health endpoint unavailable');
 if(status==='degraded' && old==='healthy') await openIncident(server.id,'performance','warning',`Server ${server.name} is degraded`,error||'Threshold exceeded');
 if((status==='healthy'||status==='degraded') && (old==='down'||old==='degraded')) await resolveIncident(server.id);
}
async function openIncident(serverId,type,severity,title,details){
 const existing=await pool.query(`SELECT id FROM server_incidents WHERE server_id=$1 AND status <> 'resolved' AND incident_type=$2 ORDER BY started_at DESC LIMIT 1`,[serverId,type]);
 if(!existing.rowCount) await pool.query(`INSERT INTO server_incidents(server_id,incident_type,severity,title,details) VALUES($1,$2,$3,$4,$5)`,[serverId,type,severity,title,details]);
}
async function resolveIncident(serverId){ await pool.query(`UPDATE server_incidents SET status='resolved',resolved_at=NOW() WHERE server_id=$1 AND status <> 'resolved'`,[serverId]); }
async function loop(){ console.log('AshkanHost monitoring worker started'); while(!stopping){ try { const r=await pool.query(`SELECT s.*,COALESCE(t.cpu_warning_percent,80) cpu_warning_percent,COALESCE(t.memory_warning_percent,85) memory_warning_percent,COALESCE(t.disk_warning_percent,85) disk_warning_percent,COALESCE(t.latency_warning_ms,500) latency_warning_ms FROM hosting_servers s LEFT JOIN server_monitoring_thresholds t ON t.server_id=s.id WHERE s.enabled=true ORDER BY s.created_at`); for(const server of r.rows) await checkServer(server); } catch(e){ console.error('Monitoring loop error:',e?.message||e); } await new Promise(r=>setTimeout(r,pollMs)); }}
process.on('SIGINT',()=>stopping=true);process.on('SIGTERM',()=>stopping=true);
try{await loop();}finally{await pool.end();}
