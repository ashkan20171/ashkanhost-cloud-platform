import { apiError, apiOk } from '@/lib/server/http';
import { requirePermission } from '@/lib/server/permissions';
import { db } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

function periodStart(days: number) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString();
}

export async function GET(req: Request) {
  try {
    await requirePermission('dashboard.view');
    const url = new URL(req.url);
    const days = Math.min(Math.max(Number(url.searchParams.get('days') || 30), 7), 365);
    const start = periodStart(days);
    const previous = new Date(new Date(start).getTime() - days * 86400000).toISOString();

    const [revenue, customers, services, tickets, servers, subscriptions, daily] = await Promise.all([
      db.query(`SELECT COALESCE(SUM(amount_minor),0)::bigint AS total, COUNT(*)::int AS count
                FROM payment_transactions WHERE status='succeeded' AND created_at >= $1`, [start]),
      db.query(`SELECT COUNT(*) FILTER (WHERE created_at >= $1)::int AS new_customers,
                       COUNT(*) FILTER (WHERE created_at >= $2 AND created_at < $1)::int AS previous_customers,
                       COUNT(*) FILTER (WHERE status='active')::int AS active_customers FROM users`, [start, previous]),
      db.query(`SELECT COUNT(*) FILTER (WHERE status='active')::int AS active_services,
                       COUNT(*) FILTER (WHERE status='suspended')::int AS suspended_services,
                       COUNT(*) FILTER (WHERE created_at >= $1)::int AS created_services FROM hosting_services`, [start]),
      db.query(`SELECT COUNT(*)::int AS total,
                       COUNT(*) FILTER (WHERE status IN ('open','in_progress','waiting'))::int AS open,
                       COUNT(*) FILTER (WHERE status='closed')::int AS closed,
                       COALESCE(AVG(EXTRACT(EPOCH FROM (updated_at-created_at))/3600) FILTER (WHERE status='closed'),0)::numeric AS avg_resolution_hours
                FROM support_tickets WHERE created_at >= $1`, [start]),
      db.query(`SELECT COUNT(*)::int AS total,
                       COUNT(*) FILTER (WHERE status='online')::int AS online,
                       COALESCE(SUM(total_disk_gb),0)::numeric AS disk_total,
                       COALESCE(SUM(used_disk_gb),0)::numeric AS disk_used,
                       COALESCE(SUM(total_bandwidth_tb),0)::numeric AS bandwidth_total,
                       COALESCE(SUM(used_bandwidth_tb),0)::numeric AS bandwidth_used
                FROM hosting_servers WHERE enabled=true`, []),
      db.query(`SELECT COUNT(*) FILTER (WHERE status='active')::int AS active,
                       COALESCE(SUM(CASE WHEN status='active' THEN amount_minor ELSE 0 END),0)::bigint AS recurring_value,
                       COUNT(*) FILTER (WHERE status='cancelled' AND updated_at >= $1)::int AS cancellations
                FROM hosting_subscriptions`, [start]),
      db.query(`WITH days AS (
                  SELECT generate_series(date_trunc('day', NOW()) - (($1::int)-1) * INTERVAL '1 day', date_trunc('day', NOW()), INTERVAL '1 day') AS day
                )
                SELECT d.day::date AS day,
                       COALESCE((SELECT SUM(p.amount_minor) FROM payment_transactions p WHERE p.status='succeeded' AND p.created_at >= d.day AND p.created_at < d.day + INTERVAL '1 day'),0)::bigint AS revenue,
                       COALESCE((SELECT COUNT(*) FROM users u WHERE u.created_at >= d.day AND u.created_at < d.day + INTERVAL '1 day'),0)::int AS customers,
                       COALESCE((SELECT COUNT(*) FROM support_tickets t WHERE t.created_at >= d.day AND t.created_at < d.day + INTERVAL '1 day'),0)::int AS tickets
                FROM days d ORDER BY d.day`, [days]),
    ]);

    const r = revenue.rows[0], c = customers.rows[0], s = services.rows[0], t = tickets.rows[0], srv = servers.rows[0], sub = subscriptions.rows[0];
    const monthlyRevenue = Number(r.total || 0);
    const mrr = Number(sub.recurring_value || 0);
    const diskTotal = Number(srv.disk_total || 0), diskUsed = Number(srv.disk_used || 0);
    const bandwidthTotal = Number(srv.bandwidth_total || 0), bandwidthUsed = Number(srv.bandwidth_used || 0);
    const previousCustomers = Number(c.previous_customers || 0);
    const customerGrowth = previousCustomers === 0 ? null : ((Number(c.new_customers) - previousCustomers) / previousCustomers) * 100;
    const churnRate = Number(sub.active || 0) + Number(sub.cancellations || 0) === 0 ? 0 : (Number(sub.cancellations || 0) / (Number(sub.active || 0) + Number(sub.cancellations || 0))) * 100;

    const data = {
      period: { days, start, end: new Date().toISOString() },
      kpis: {
        revenueMinor: monthlyRevenue,
        successfulPayments: Number(r.count || 0),
        mrrMinor: mrr,
        arrMinor: mrr * 12,
        newCustomers: Number(c.new_customers || 0),
        activeCustomers: Number(c.active_customers || 0),
        customerGrowthPercent: customerGrowth,
        activeServices: Number(s.active_services || 0),
        suspendedServices: Number(s.suspended_services || 0),
        openTickets: Number(t.open || 0),
        avgResolutionHours: Number(t.avg_resolution_hours || 0),
        churnRatePercent: churnRate,
        serverUptimeProxyPercent: Number(srv.total || 0) ? (Number(srv.online || 0) / Number(srv.total || 0)) * 100 : 0,
        diskUtilizationPercent: diskTotal ? (diskUsed / diskTotal) * 100 : 0,
        bandwidthUtilizationPercent: bandwidthTotal ? (bandwidthUsed / bandwidthTotal) * 100 : 0,
      },
      funnel: {
        newCustomers: Number(c.new_customers || 0),
        activeServices: Number(s.active_services || 0),
        successfulPayments: Number(r.count || 0),
      },
      trend: daily.rows.map((row) => ({ day: row.day, revenueMinor: Number(row.revenue), customers: Number(row.customers), tickets: Number(row.tickets) })),
      support: { total: Number(t.total || 0), open: Number(t.open || 0), closed: Number(t.closed || 0), avgResolutionHours: Number(t.avg_resolution_hours || 0) },
      infrastructure: { servers: Number(srv.total || 0), onlineServers: Number(srv.online || 0), diskTotalGb: diskTotal, diskUsedGb: diskUsed, bandwidthTotalTb: bandwidthTotal, bandwidthUsedTb: bandwidthUsed },
      generatedAt: new Date().toISOString(),
      source: 'postgresql-analytics',
    };

    if (url.searchParams.get('format') === 'csv') {
      const header = 'date,revenue_minor,new_customers,tickets';
      const rows = data.trend.map((x) => `${x.day},${x.revenueMinor},${x.customers},${x.tickets}`);
      return new Response([header, ...rows].join('\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="ashkanhost-analytics-${days}d.csv"` } });
    }
    return apiOk(data);
  } catch (error) {
    return apiError(error instanceof Error && error.message === 'FORBIDDEN' ? 'FORBIDDEN' : 'ANALYTICS_FAILED', 'گزارش تحلیلی قابل دریافت نیست.', error instanceof Error && error.message === 'FORBIDDEN' ? 403 : 500);
  }
}
