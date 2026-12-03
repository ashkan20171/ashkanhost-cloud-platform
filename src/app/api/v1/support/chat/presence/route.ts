import { apiError, apiOk, readJson } from '@/lib/server/http';
import { db } from '@/lib/server/db';
import { requireSession } from '@/lib/server/auth';
import { hasPermission } from '@/lib/auth/rbac';
export async function POST(request: Request) {
  try {
    const user = await requireSession();
    const body = await readJson(request) as Record<string, unknown> | null;
    const sessionId = typeof body?.sessionId === 'string' ? body.sessionId : '';
    const typing = body?.typing === true;
    if (!sessionId) return apiError('INVALID_SESSION', 'شناسه گفتگو معتبر نیست.');
    const staff = hasPermission(user.role, 'tickets.manage');
    const session = await db.query('SELECT user_id FROM support_chat_sessions WHERE id=$1', [sessionId]);
    if (!session.rowCount || (!staff && session.rows[0].user_id !== user.id)) return apiError('NOT_FOUND', 'گفتگو پیدا نشد.', 404);
    await db.query(`INSERT INTO support_chat_presence(session_id,user_id,is_typing,last_seen_at) VALUES($1,$2,$3,NOW()) ON CONFLICT(session_id,user_id) DO UPDATE SET is_typing=EXCLUDED.is_typing,last_seen_at=NOW()`, [sessionId, user.id, typing]);
    return apiOk({ updated: true });
  } catch { return apiError('UNAUTHENTICATED', 'ابتدا وارد حساب شوید.', 401); }
}
