import { db } from '@/lib/server/db';
import { getSession } from '@/lib/server/auth';
import { hasPermission } from '@/lib/auth/rbac';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export async function GET(request: Request) {
  const user = await getSession();
  if (!user) return new Response('Unauthorized', { status: 401 });
  const url = new URL(request.url);
  const sessionId = url.searchParams.get('sessionId');
  if (!sessionId) return new Response('sessionId required', { status: 400 });
  const staff = hasPermission(user.role, 'tickets.manage');
  const session = await db.query('SELECT id,user_id FROM support_chat_sessions WHERE id=$1', [sessionId]);
  if (!session.rowCount || (!staff && session.rows[0].user_id !== user.id)) return new Response('Not found', { status: 404 });
  const encoder = new TextEncoder();
  let lastId = url.searchParams.get('after') ?? '';
  let closed = false;
  let busy = false;
  let timer: ReturnType<typeof setInterval> | undefined;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (event: string, data: unknown) => controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      send('ready', { sessionId });
      const poll = async () => {
        if (closed || busy) return;
        busy = true;
        try {
          const result = await db.query(`SELECT m.id,m.body,m.author_kind,m.created_at,u.name AS author_name FROM support_chat_messages m LEFT JOIN users u ON u.id=m.author_user_id WHERE m.session_id=$1 AND ($2='' OR m.created_at > (SELECT created_at FROM support_chat_messages WHERE id::text=$2)) ORDER BY m.created_at ASC LIMIT 100`, [sessionId, lastId]);
          if (result.rows.length) {
            for (const row of result.rows) { lastId = row.id; send('message', row); }
          }
          const presence = await db.query(`SELECT bool_or(is_typing) FILTER (WHERE user_id <> $2 AND last_seen_at > NOW()-INTERVAL '12 seconds') AS other_typing, count(*) FILTER (WHERE last_seen_at > NOW()-INTERVAL '20 seconds')::int AS online_count FROM support_chat_presence WHERE session_id=$1`, [sessionId, user.id]);
          send('presence', presence.rows[0] ?? { other_typing: false, online_count: 0 });
        } catch { send('error', { message: 'stream temporarily unavailable' }); }
        finally { busy = false; }
      };
      timer = setInterval(() => { void poll(); }, 2000);
      request.signal.addEventListener('abort', () => { closed = true; if (timer) clearInterval(timer); try { controller.close(); } catch {} }, { once: true });
    },
    cancel() { closed = true; if (timer) clearInterval(timer); },
  });
  return new Response(stream, { headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' } });
}
