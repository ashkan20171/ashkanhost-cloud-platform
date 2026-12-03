import { db } from '@/lib/server/db';
import { apiError, apiOk, readJson } from '@/lib/server/http';
import { requirePermission } from '@/lib/server/permissions';

export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    await requirePermission('servers.view');
    const result = await db.query(`SELECT id,name,hostname,provider,location,host(ipv4) AS ipv4,status,total_disk_gb,used_disk_gb,total_bandwidth_tb,used_bandwidth_tb,enabled,created_at FROM hosting_servers ORDER BY created_at DESC`);
    return apiOk({ servers: result.rows });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHENTICATED') return apiError('UNAUTHENTICATED','ابتدا وارد حساب شوید.',401);
    if (error instanceof Error && error.message === 'FORBIDDEN') return apiError('FORBIDDEN','دسترسی کافی ندارید.',403);
    return apiError('SERVER_LIST_FAILED','دریافت سرورها انجام نشد.',500);
  }
}
export async function POST(request: Request) {
  try {
    const actor = await requirePermission('servers.manage');
    const body = await readJson(request);
    if (!body || typeof body !== 'object') return apiError('INVALID_JSON','بدنه درخواست معتبر نیست.');
    const v = body as Record<string, unknown>;
    const name = typeof v.name === 'string' ? v.name.trim() : '';
    const hostname = typeof v.hostname === 'string' ? v.hostname.trim().toLowerCase() : '';
    const provider = v.provider === 'cpanel_whm' ? 'cpanel_whm' : 'manual';
    const location = typeof v.location === 'string' ? v.location.trim().slice(0,120) : '';
    const ipv4 = typeof v.ipv4 === 'string' && v.ipv4.trim() ? v.ipv4.trim() : null;
    if (name.length < 2 || name.length > 120 || !/^(?=.{1,253}$)[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(hostname)) return apiError('INVALID_SERVER','نام یا hostname سرور معتبر نیست.');
    const result = await db.query(`INSERT INTO hosting_servers(name,hostname,provider,location,ipv4,status,total_disk_gb,total_bandwidth_tb) VALUES($1,$2,$3,$4,$5::inet,'maintenance',$6,$7) RETURNING id,name,hostname,provider,location,host(ipv4) AS ipv4,status,total_disk_gb,used_disk_gb,total_bandwidth_tb,used_bandwidth_tb,enabled`, [name,hostname,provider,location,ipv4,Number.isInteger(v.totalDiskGb) ? Math.max(0,Number(v.totalDiskGb)) : 0,typeof v.totalBandwidthTb === 'number' ? Math.max(0,v.totalBandwidthTb) : 0]);
    await db.query(`INSERT INTO audit_events(actor_user_id,action,entity_type,entity_id,metadata) VALUES($1,'server.created','hosting_server',$2,$3::jsonb)`,[actor.id,result.rows[0].id,JSON.stringify({hostname,provider})]);
    return apiOk({ server: result.rows[0] },201);
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHENTICATED') return apiError('UNAUTHENTICATED','ابتدا وارد حساب شوید.',401);
    if (error instanceof Error && error.message === 'FORBIDDEN') return apiError('FORBIDDEN','دسترسی کافی ندارید.',403);
    if (error && typeof error === 'object' && 'code' in error && error.code === '23505') return apiError('HOSTNAME_EXISTS','این hostname قبلاً ثبت شده است.',409);
    return apiError('SERVER_CREATE_FAILED','ثبت سرور انجام نشد.',500);
  }
}
