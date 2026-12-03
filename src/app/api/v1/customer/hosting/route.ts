import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export async function GET() {
  try {
    const user = await requireSession();
    const result = await db.query(
      `SELECT s.id, s.plan_slug, s.domain, s.username, s.status, s.disk_limit_mb,
              s.bandwidth_limit_mb, s.created_at, s.updated_at,
              v.name AS server_name, v.hostname AS server_hostname, v.ipv4::text AS ipv4,
              v.status AS server_status,
              (SELECT json_agg(json_build_object('id', j.id, 'action', j.action, 'status', j.status, 'createdAt', j.created_at) ORDER BY j.created_at DESC)
                 FROM (SELECT id, action, status, created_at FROM provisioning_jobs WHERE service_id=s.id ORDER BY created_at DESC LIMIT 8) j) AS recent_jobs
         FROM hosting_services s LEFT JOIN hosting_servers v ON v.id=s.server_id
        WHERE s.user_id=$1 ORDER BY s.created_at DESC`, [user.id]);
    return NextResponse.json({ data: result.rows });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'INTERNAL_ERROR';
    const status = message === 'UNAUTHENTICATED' ? 401 : 500;
    return NextResponse.json({ error: status === 401 ? 'UNAUTHENTICATED' : 'Unable to load hosting services' }, { status });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireSession();
    const body = await request.json();
    const serviceId = typeof body.serviceId === 'string' ? body.serviceId : '';
    if (!/^[0-9a-f-]{36}$/i.test(serviceId)) return NextResponse.json({ error: 'Invalid serviceId' }, { status: 400 });
    const client = await db.connect();
    try {
      await client.query('BEGIN');
      const service = await client.query('SELECT id,status FROM hosting_services WHERE id=$1 AND user_id=$2 FOR UPDATE', [serviceId, user.id]);
      if (!service.rowCount) { await client.query('ROLLBACK'); return NextResponse.json({ error: 'Service not found' }, { status: 404 }); }
      if (service.rows[0].status !== 'active') { await client.query('ROLLBACK'); return NextResponse.json({ error: 'Only active services can request a status sync' }, { status: 409 }); }
      const existing = await client.query("SELECT id FROM provisioning_jobs WHERE service_id=$1 AND action='sync' AND status IN ('queued','running') LIMIT 1", [serviceId]);
      if (existing.rowCount) { await client.query('ROLLBACK'); return NextResponse.json({ error: 'A sync request is already pending' }, { status: 409 }); }
      const job = await client.query("INSERT INTO provisioning_jobs(service_id,action,requested_by,payload) VALUES($1,'sync',$2,'{}'::jsonb) RETURNING id,status,created_at", [serviceId,user.id]);
      await client.query('COMMIT');
      return NextResponse.json({ data: job.rows[0] }, { status: 202 });
    } catch (error) { await client.query('ROLLBACK'); throw error; }
    finally { client.release(); }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'INTERNAL_ERROR';
    const status = message === 'UNAUTHENTICATED' ? 401 : 500;
    return NextResponse.json({ error: status === 401 ? 'UNAUTHENTICATED' : 'Unable to queue sync request' }, { status });
  }
}
