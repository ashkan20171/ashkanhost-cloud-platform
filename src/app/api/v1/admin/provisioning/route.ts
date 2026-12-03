import { db } from '@/lib/server/db';
import { apiError, apiOk, readJson } from '@/lib/server/http';
import { requirePermission } from '@/lib/server/permissions';

export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    await requirePermission('servers.view');
    const result = await db.query(`SELECT j.id,j.action,j.status,j.attempts,j.last_error,j.created_at,j.started_at,j.finished_at,s.domain,s.status AS service_status,hs.name AS server_name FROM provisioning_jobs j JOIN hosting_services s ON s.id=j.service_id LEFT JOIN hosting_servers hs ON hs.id=s.server_id ORDER BY j.created_at DESC LIMIT 100`);
    return apiOk({ jobs: result.rows });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHENTICATED') return apiError('UNAUTHENTICATED','ابتدا وارد حساب شوید.',401);
    if (error instanceof Error && error.message === 'FORBIDDEN') return apiError('FORBIDDEN','دسترسی کافی ندارید.',403);
    return apiError('PROVISIONING_LIST_FAILED','دریافت صف عملیات انجام نشد.',500);
  }
}
export async function POST(request: Request) {
  try {
    const actor = await requirePermission('servers.manage');
    const body = await readJson(request);
    if (!body || typeof body !== 'object') return apiError('INVALID_JSON','بدنه درخواست معتبر نیست.');
    const v = body as Record<string, unknown>;
    const serviceId = typeof v.serviceId === 'string' ? v.serviceId : '';
    const action = v.action;
    if (!/^[0-9a-f-]{36}$/i.test(serviceId) || !['create','suspend','unsuspend','terminate','sync'].includes(String(action))) return apiError('INVALID_JOB','سرویس یا عملیات معتبر نیست.');
    const client = await db.connect();
    try {
      await client.query('BEGIN');
      const service = await client.query(`SELECT id,status FROM hosting_services WHERE id=$1 FOR UPDATE`,[serviceId]);
      if (!service.rowCount) { await client.query('ROLLBACK'); return apiError('SERVICE_NOT_FOUND','سرویس پیدا نشد.',404); }
      const pending = await client.query(`SELECT id FROM provisioning_jobs WHERE service_id=$1 AND status IN ('queued','running') LIMIT 1`,[serviceId]);
      if (pending.rowCount) { await client.query('ROLLBACK'); return apiError('JOB_ALREADY_PENDING','برای این سرویس عملیات در حال انتظار وجود دارد.',409); }
      const job = await client.query(`INSERT INTO provisioning_jobs(service_id,action,requested_by) VALUES($1,$2,$3) RETURNING id,service_id,action,status,created_at`,[serviceId,action,actor.id]);
      await client.query(`INSERT INTO audit_events(actor_user_id,action,entity_type,entity_id,metadata) VALUES($1,'provisioning.queued','hosting_service',$2,$3::jsonb)`,[actor.id,serviceId,JSON.stringify({jobId:job.rows[0].id,action})]);
      await client.query('COMMIT');
      return apiOk({ job: job.rows[0], message: 'عملیات با موفقیت در صف قرار گرفت.' },201);
    } catch (error) { await client.query('ROLLBACK'); throw error; }
    finally { client.release(); }
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHENTICATED') return apiError('UNAUTHENTICATED','ابتدا وارد حساب شوید.',401);
    if (error instanceof Error && error.message === 'FORBIDDEN') return apiError('FORBIDDEN','دسترسی کافی ندارید.',403);
    return apiError('PROVISIONING_QUEUE_FAILED','ثبت عملیات در صف انجام نشد.',500);
  }
}
