import { apiError, apiOk } from '@/lib/server/http';
import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await requireSession();
    const [services, subscriptions, tickets, health, sla, incidents, notifications] = await Promise.all([
      db.query(`SELECT id, domain, plan_slug, status, created_at, updated_at FROM hosting_services WHERE user_id=$1 ORDER BY updated_at DESC LIMIT 8`, [user.id]),
      db.query(`SELECT id, plan_name, amount_minor, currency, billing_interval, status, auto_renew, current_period_end, next_invoice_at FROM hosting_subscriptions WHERE user_id=$1 ORDER BY current_period_end ASC LIMIT 8`, [user.id]),
      db.query(`SELECT id, 'TCK-' || ticket_number AS ticket_number, subject, priority, status, updated_at FROM support_tickets WHERE user_id=$1 ORDER BY updated_at DESC LIMIT 6`, [user.id]),
      db.query(`SELECT score,status,active_services,unhealthy_services,open_tickets,urgent_tickets,active_subscriptions,past_due_subscriptions,sla_uptime_percent,sla_target_percent,public_incidents,calculated_at FROM customer_health_snapshots WHERE user_id=$1 ORDER BY calculated_at DESC LIMIT 1`, [user.id]),
      db.query(`SELECT a.id,p.name AS policy_name,p.target_uptime_percent,a.starts_at,a.ends_at,a.status FROM customer_sla_assignments a JOIN sla_policies p ON p.id=a.sla_policy_id WHERE a.user_id=$1 AND a.status='active' ORDER BY a.ends_at DESC NULLS LAST LIMIT 1`, [user.id]),
      db.query(`SELECT id,title,status,impact,started_at,resolved_at FROM status_incidents WHERE is_public=TRUE AND status<>'resolved' ORDER BY started_at DESC LIMIT 5`),
      db.query(`SELECT COUNT(*)::int AS unread FROM notifications WHERE user_id=$1 AND read_at IS NULL`, [user.id])
    ]);

    return apiOk({
      services: services.rows,
      subscriptions: subscriptions.rows,
      tickets: tickets.rows,
      health: health.rows[0] ?? null,
      sla: sla.rows[0] ?? null,
      incidents: incidents.rows,
      unreadNotifications: notifications.rows[0]?.unread ?? 0,
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    const unauth = error instanceof Error && error.message === 'UNAUTHENTICATED';
    return apiError(unauth ? 'UNAUTHENTICATED' : 'COMMAND_CENTER_UNAVAILABLE', unauth ? 'ابتدا وارد حساب شوید.' : 'مرکز کنترل مشتری در دسترس نیست.', unauth ? 401 : 500);
  }
}
