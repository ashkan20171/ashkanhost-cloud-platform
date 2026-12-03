import pg from 'pg';
import { randomBytes } from 'node:crypto';
const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined });
const workerId = `ashkanhost-${process.pid}`;
const pollMs = Math.max(1000, Number(process.env.PROVISIONING_POLL_MS || 5000));
const maxAttempts = Math.max(1, Number(process.env.PROVISIONING_MAX_ATTEMPTS || 5));
let stopping = false;

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');

async function whmRequest(endpoint, params = {}) {
  const base = process.env.WHM_BASE_URL;
  const token = process.env.WHM_API_TOKEN;
  if (!base || !token) throw new Error('WHM integration is not configured');
  const url = new URL('/json-api/' + endpoint, base);
  url.searchParams.set('api.version', '1');
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  const response = await fetch(url, { headers: { Authorization: `whm ${process.env.WHM_USERNAME || 'root'}:${token}`, Accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(25000) });
  if (!response.ok) throw new Error(`WHM HTTP ${response.status}`);
  const data = await response.json();
  if (JSON.stringify(data).length > 100_000) throw new Error('WHM response too large');
  const metadata = data?.metadata;
  if (metadata && Number(metadata.result) !== 1) throw new Error(String(metadata.reason || 'WHM operation failed').slice(0, 500));
  return data;
}

async function claimJob() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Recover leases left behind by a crashed worker. Attempts remain consumed.
    await client.query(`UPDATE provisioning_jobs SET status='queued',locked_at=NULL,locked_by=NULL,next_run_at=NOW() WHERE status='running' AND locked_at < NOW() - INTERVAL '5 minutes'`);
    const found = await client.query(`SELECT id FROM provisioning_jobs WHERE status='queued' AND next_run_at<=NOW() ORDER BY created_at FOR UPDATE SKIP LOCKED LIMIT 1`);
    if (!found.rowCount) { await client.query('COMMIT'); return null; }
    const claimed = await client.query(`UPDATE provisioning_jobs SET status='running', attempts=attempts+1, started_at=NOW(), locked_at=NOW(), locked_by=$2 WHERE id=$1 RETURNING *`, [found.rows[0].id, workerId]);
    await client.query('COMMIT');
    return claimed.rows[0];
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}

async function processJob(job) {
  const serviceResult = await pool.query(`SELECT s.*,u.email,hs.provider,hs.hostname,hs.status AS server_status FROM hosting_services s JOIN users u ON u.id=s.user_id LEFT JOIN hosting_servers hs ON hs.id=s.server_id WHERE s.id=$1`, [job.service_id]);
  if (!serviceResult.rowCount) throw new Error('Hosting service not found');
  const service = serviceResult.rows[0];
  if (service.provider !== 'cpanel_whm') throw new Error('Selected server is not configured for cPanel/WHM');
  if (service.server_status !== 'online') throw new Error('Selected hosting server is not online');
  let result;
  if (job.action === 'create') {
    if (!service.username) throw new Error('Hosting username is required before provisioning');
    // Check existing domain first to make retries safe against duplicate account creation.
    const existing = await whmRequest('listaccts', { search: service.domain, searchtype: 'domain' });
    const accounts = existing?.data?.acct || [];
    if (accounts.some((a) => String(a.domain).toLowerCase() === String(service.domain).toLowerCase())) {
      result = { alreadyExists: true, domain: service.domain };
    } else {
      const generatedPassword = randomBytes(24).toString('base64url') + 'A1!';
      result = await whmRequest('createacct', { username: service.username, domain: service.domain, password: generatedPassword, plan: service.plan_slug, contactemail: service.email });
      // Do not persist or log generated credentials. Customer password delivery is a separate secure workflow.
    }
    await pool.query(`UPDATE hosting_services SET status='active',provider_status='active',provisioned_at=COALESCE(provisioned_at,NOW()),last_synced_at=NOW(),updated_at=NOW() WHERE id=$1`, [service.id]);
  } else if (job.action === 'suspend') {
    result = await whmRequest('suspendacct', { user: service.username, reason: 'Suspended by AshkanHost administrator' });
    await pool.query(`UPDATE hosting_services SET status='suspended',provider_status='suspended',last_synced_at=NOW(),updated_at=NOW() WHERE id=$1`, [service.id]);
  } else if (job.action === 'unsuspend') {
    result = await whmRequest('unsuspendacct', { user: service.username });
    await pool.query(`UPDATE hosting_services SET status='active',provider_status='active',last_synced_at=NOW(),updated_at=NOW() WHERE id=$1`, [service.id]);
  } else if (job.action === 'terminate') {
    result = await whmRequest('removeacct', { username: service.username, keepdns: 1 });
    await pool.query(`UPDATE hosting_services SET status='terminated',provider_status='terminated',last_synced_at=NOW(),updated_at=NOW() WHERE id=$1`, [service.id]);
  } else if (job.action === 'sync') {
    result = await whmRequest('listaccts', { search: service.domain, searchtype: 'domain' });
    const acct = (result?.data?.acct || []).find((a) => String(a.domain).toLowerCase() === String(service.domain).toLowerCase());
    const state = acct ? 'active' : 'failed';
    await pool.query(`UPDATE hosting_services SET status=$2,provider_status=$2,last_synced_at=NOW(),updated_at=NOW() WHERE id=$1`, [service.id, state]);
  } else if (job.action === 'provider_sync') {
    const feature = String(job.payload?.feature || '');
    if (!['metrics','dns','ssl','php','backup'].includes(feature)) throw new Error('Unsupported provider feature');
    if (feature === 'metrics') {
      const summary = await whmRequest('accountsummary', { user: service.username });
      const acct = summary?.data?.acct?.[0] || summary?.data?.acct || {};
      const diskUsedMb = Number(acct.diskused) || null;
      const bandwidthUsedMb = Number(acct.bandwidthused) || null;
      await pool.query(`UPDATE hosting_services SET provider_metadata=jsonb_set(jsonb_set(provider_metadata,'{metrics}',$2::jsonb,true),'{provider}','\"cpanel_whm\"'::jsonb,true),last_metrics_at=NOW(),last_synced_at=NOW(),updated_at=NOW() WHERE id=$1`, [service.id, JSON.stringify({ diskUsedMb, bandwidthUsedMb })]);
      result = { feature, diskUsedMb, bandwidthUsedMb };
    } else {
      // The provider capability is deliberately explicit: do not invent DNS/SSL/PHP/backup data.
      // These features require account-level APIs or a separate provider adapter in the next integration layer.
      result = { feature, status: 'provider_capability_pending' };
    }
  } else throw new Error(`Unsupported provisioning action: ${job.action}`);
  return result;
}

async function finish(job, result) {
  await pool.query(`UPDATE provisioning_jobs SET status='succeeded',result=$2::jsonb,last_error=NULL,finished_at=NOW(),locked_at=NULL,locked_by=NULL WHERE id=$1`, [job.id, JSON.stringify(result).slice(0, 50000)]);
  await pool.query(`INSERT INTO audit_events(action,entity_type,entity_id,metadata) VALUES('provisioning.succeeded','provisioning_job',$1,$2::jsonb)`, [job.id, JSON.stringify({ action: job.action, worker: workerId })]);
}
async function fail(job, error) {
  const message = String(error?.message || error).slice(0, 1000);
  const terminal = job.attempts >= maxAttempts;
  const delaySeconds = Math.min(3600, 15 * (2 ** Math.max(0, job.attempts - 1)));
  await pool.query(`UPDATE provisioning_jobs SET status=$2,last_error=$3,next_run_at=NOW()+($4 * INTERVAL '1 second'),finished_at=CASE WHEN $2='failed' THEN NOW() ELSE NULL END,locked_at=NULL,locked_by=NULL WHERE id=$1`, [job.id, terminal ? 'failed' : 'queued', message, delaySeconds]);
  await pool.query(`INSERT INTO audit_events(action,entity_type,entity_id,metadata) VALUES('provisioning.failed','provisioning_job',$1,$2::jsonb)`, [job.id, JSON.stringify({ action: job.action, worker: workerId, terminal, error: message })]);
  console.error(`[${job.id}] ${terminal ? 'failed' : 'retry scheduled'}: ${message}`);
}

async function loop() {
  console.log(`AshkanHost provisioning worker ${workerId} started`);
  while (!stopping) {
    try {
      const job = await claimJob();
      if (!job) { await new Promise((resolve) => setTimeout(resolve, pollMs)); continue; }
      try { const result = await processJob(job); await finish(job, result); console.log(`[${job.id}] ${job.action} succeeded`); }
      catch (error) { await fail(job, error); }
    } catch (error) { console.error('Worker loop error:', error?.message || error); await new Promise((resolve) => setTimeout(resolve, pollMs)); }
  }
}
process.on('SIGINT', () => { stopping = true; });
process.on('SIGTERM', () => { stopping = true; });
try { await loop(); } finally { await pool.end(); }
