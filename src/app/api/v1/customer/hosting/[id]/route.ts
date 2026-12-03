import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireSession();
    const { id } = await params;
    const result = await db.query(`SELECT s.id,s.domain,s.username,s.plan_slug,s.status,s.disk_limit_mb,s.bandwidth_limit_mb,
      s.provider_status,s.provisioned_at,s.last_synced_at,s.last_metrics_at,s.provider_metadata,s.ssl_status,s.php_version,s.nameservers,s.backup_status,
      v.name AS server_name,v.hostname AS server_hostname,v.ipv4::text AS ipv4,v.status AS server_status
      FROM hosting_services s LEFT JOIN hosting_servers v ON v.id=s.server_id WHERE s.id=$1 AND s.user_id=$2`, [id,user.id]);
    if (!result.rowCount) return NextResponse.json({ error:'NOT_FOUND' }, { status:404 });
    const jobs = await db.query(`SELECT id,action,status,attempts,last_error,created_at,finished_at,payload FROM provisioning_jobs WHERE service_id=$1 ORDER BY created_at DESC LIMIT 25`, [id]);
    return NextResponse.json({ data: { service: result.rows[0], jobs: jobs.rows } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'INTERNAL_ERROR';
    return NextResponse.json({ error: message === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : 'Unable to load service' }, { status: message === 'UNAUTHENTICATED' ? 401 : 500 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireSession();
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const feature = typeof body.feature === 'string' ? body.feature : '';
    const allowed = new Set(['metrics','dns','ssl','php','backup']);
    if (!allowed.has(feature)) return NextResponse.json({ error:'Unsupported provider feature' }, { status:400 });
    const client = await db.connect();
    try {
      await client.query('BEGIN');
      const service = await client.query('SELECT id,status FROM hosting_services WHERE id=$1 AND user_id=$2 FOR UPDATE',[id,user.id]);
      if (!service.rowCount) { await client.query('ROLLBACK'); return NextResponse.json({error:'NOT_FOUND'},{status:404}); }
      if (service.rows[0].status === 'terminated') { await client.query('ROLLBACK'); return NextResponse.json({error:'Service is terminated'},{status:409}); }
      const existing = await client.query(`SELECT id FROM provisioning_jobs WHERE service_id=$1 AND action='provider_sync' AND status IN ('queued','running') AND payload->>'feature'=$2 LIMIT 1`,[id,feature]);
      if (existing.rowCount) { await client.query('ROLLBACK'); return NextResponse.json({error:'A sync request is already pending'},{status:409}); }
      const job = await client.query(`INSERT INTO provisioning_jobs(service_id,action,requested_by,payload,idempotency_key) VALUES($1,'provider_sync',$2,$3::jsonb,$4) RETURNING id,status,created_at`,[id,user.id,JSON.stringify({feature}),`customer:${user.id}:${id}:${feature}`]);
      await client.query('COMMIT');
      return NextResponse.json({data:job.rows[0]},{status:202});
    } catch(error){ await client.query('ROLLBACK'); throw error; } finally { client.release(); }
  } catch(error){
    const message=error instanceof Error?error.message:'INTERNAL_ERROR';
    return NextResponse.json({error:message==='UNAUTHENTICATED'?'UNAUTHENTICATED':'Unable to queue provider sync'},{status:message==='UNAUTHENTICATED'?401:500});
  }
}
