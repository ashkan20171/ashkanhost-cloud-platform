import { apiError, apiOk, readJson } from '@/lib/server/http';
import { db } from '@/lib/server/db';
import { requireSession } from '@/lib/server/auth';
import { hasPermission } from '@/lib/auth/rbac';

export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const user = await requireSession();
    const staff = hasPermission(user.role, 'tickets.manage');
    const result = await db.query(
      `SELECT t.id, 'TCK-' || t.ticket_number AS ticket_number, t.subject, t.department, t.priority, t.status, t.created_at, t.updated_at, t.due_at,
        u.name AS customer_name, a.name AS assignee_name,
        (SELECT COUNT(*)::int FROM support_messages m WHERE m.ticket_id=t.id AND m.is_internal=FALSE) AS message_count
       FROM support_tickets t JOIN users u ON u.id=t.user_id LEFT JOIN users a ON a.id=t.assigned_to
       ${staff ? '' : 'WHERE t.user_id=$1'} ORDER BY t.updated_at DESC LIMIT 200`, staff ? [] : [user.id]);
    return apiOk({ tickets: result.rows, total: result.rowCount });
  } catch (error) { return apiError('UNAUTHENTICATED', 'برای مشاهده تیکت‌ها وارد حساب شوید.', 401); }
}
export async function POST(request: Request) {
  try {
    const user = await requireSession();
    const body = await readJson(request) as Record<string, unknown> | null;
    if (!body) return apiError('INVALID_JSON', 'بدنه درخواست معتبر نیست.');
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const description = typeof body.message === 'string' ? body.message.trim() : '';
    const department = String(body.department);
    const priority = String(body.priority);
    if (subject.length < 5 || subject.length > 140 || description.length < 10 || description.length > 10000) return apiError('INVALID_INPUT', 'عنوان یا متن پیام معتبر نیست.');
    if (!['technical','billing','sales'].includes(department) || !['low','normal','high','urgent'].includes(priority)) return apiError('INVALID_SELECTION', 'دپارتمان یا اولویت معتبر نیست.');
    const client = await db.connect();
    try {
      await client.query('BEGIN');
      const created = await client.query(`INSERT INTO support_tickets(user_id,subject,department,priority,due_at) VALUES($1,$2,$3,$4,NOW()+make_interval(mins => (SELECT first_response_minutes FROM support_sla_policies WHERE priority=$4))) RETURNING id, ticket_number`, [user.id,subject,department,priority]);
      await client.query('INSERT INTO support_messages(ticket_id,author_user_id,body) VALUES($1,$2,$3)', [created.rows[0].id,user.id,description]);
      await client.query('COMMIT');
      return apiOk({ id: created.rows[0].id, ticketNumber: `TCK-${created.rows[0].ticket_number}` },201);
    } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
  } catch (error) { return apiError('TICKET_CREATE_FAILED', error instanceof Error ? error.message : 'ایجاد تیکت ناموفق بود.', 400); }
}
