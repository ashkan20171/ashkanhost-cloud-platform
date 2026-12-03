import { NextResponse } from 'next/server';
import { requirePermission } from '@/lib/server/permissions';
import { db } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requirePermission('servers.view');
    const [servers, incidents, trend] = await Promise.all([
      db.query(`SELECT s.id,s.name,s.hostname,s.location,s.provider,s.status,s.health_status,s.monitor_url,s.last_health_check_at,s.last_healthy_at,s.last_health_latency_ms,
        COALESCE(s.total_disk_gb,0) total_disk_gb,COALESCE(s.used_disk_gb,0) used_disk_gb,
        COALESCE(s.total_bandwidth_tb,0) total_bandwidth_tb,COALESCE(s.used_bandwidth_tb,0) used_bandwidth_tb
        FROM hosting_servers s ORDER BY CASE s.health_status WHEN 'down' THEN 0 WHEN 'degraded' THEN 1 WHEN 'unknown' THEN 2 ELSE 3 END, s.name`),
      db.query(`SELECT i.id,i.server_id,i.incident_type,i.severity,i.status,i.title,i.details,i.started_at,i.resolved_at,s.name server_name
        FROM server_incidents i JOIN hosting_servers s ON s.id=i.server_id WHERE i.status <> 'resolved' ORDER BY CASE i.severity WHEN 'critical' THEN 0 WHEN 'warning' THEN 1 ELSE 2 END,i.started_at DESC LIMIT 20`),
      db.query(`SELECT date_trunc('hour',checked_at) bucket,
        COUNT(*)::int checks,
        COUNT(*) FILTER (WHERE status='healthy')::int healthy,
        ROUND(AVG(latency_ms))::int avg_latency_ms
        FROM server_monitoring_metrics WHERE checked_at >= NOW()-INTERVAL '24 hours' GROUP BY 1 ORDER BY 1`)
    ]);
    const summary = {
      total: servers.rowCount ?? 0,
      healthy: servers.rows.filter((x:any)=>x.health_status==='healthy').length,
      degraded: servers.rows.filter((x:any)=>x.health_status==='degraded').length,
      down: servers.rows.filter((x:any)=>x.health_status==='down').length,
      unknown: servers.rows.filter((x:any)=>x.health_status==='unknown').length,
      openIncidents: incidents.rowCount ?? 0,
    };
    return NextResponse.json({data:{summary,servers:servers.rows,incidents:incidents.rows,trend:trend.rows}});
  } catch (error:any) {
    const status = error?.message === 'UNAUTHENTICATED' ? 401 : error?.message === 'FORBIDDEN' ? 403 : 500;
    return NextResponse.json({error:'MONITORING_REQUEST_FAILED'}, {status});
  }
}
