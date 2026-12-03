import { apiError, apiOk, readJson } from '@/lib/server/http';
import { db } from '@/lib/server/db';
import { requireSession } from '@/lib/server/auth';
import { hasPermission } from '@/lib/auth/rbac';
import { classifySupportText } from '@/lib/server/ai/support-assistant';
export async function POST(request: Request) {
  try {
    const user = await requireSession();
    if (!hasPermission(user.role, 'tickets.manage')) return apiError('FORBIDDEN', 'دسترسی کافی ندارید.', 403);
    const body = await readJson(request) as Record<string, unknown> | null;
    if (typeof body?.ticketId !== 'string') return apiError('INVALID_INPUT', 'شناسه تیکت لازم است.');
    const ticket = await db.query(`SELECT t.id,t.subject,t.priority,COALESCE(string_agg(m.body,' ' ORDER BY m.created_at),'') AS messages FROM support_tickets t LEFT JOIN support_messages m ON m.ticket_id=t.id AND m.is_internal=FALSE WHERE t.id=$1 GROUP BY t.id`, [body.ticketId]);
    if (!ticket.rowCount) return apiError('NOT_FOUND', 'تیکت پیدا نشد.', 404);
    const analysis = classifySupportText(`${ticket.rows[0].subject} ${ticket.rows[0].messages}`);
    const updated = await db.query(`UPDATE support_tickets SET ai_topic=$2,ai_priority_score=$3,ai_triaged_at=NOW() WHERE id=$1 RETURNING id,ai_topic,ai_priority_score,ai_triaged_at`, [body.ticketId, analysis.topic, analysis.priorityScore]);
    await db.query(`INSERT INTO support_ai_interactions(user_id,ticket_id,interaction_type,topic) VALUES($1,$2,'triage',$3)`, [user.id, body.ticketId, analysis.topic]);
    return apiOk({ ...updated.rows[0], suggestedPriority: analysis.suggestedPriority, requiresHumanReview: true });
  } catch { return apiError('TRIAGE_FAILED', 'تحلیل تیکت انجام نشد.', 400); }
}
