import { apiError, apiOk, readJson } from '@/lib/server/http';
import { db } from '@/lib/server/db';
import { requireSession } from '@/lib/server/auth';
import { hasPermission } from '@/lib/auth/rbac';
export const dynamic = 'force-dynamic';
export async function GET(_request: Request,{params}:{params:Promise<{id:string}>}) {
 try { const user=await requireSession(); const {id}=await params; const staff=hasPermission(user.role,'tickets.manage');
 const ticket=await db.query('SELECT id,user_id FROM support_tickets WHERE id=$1',[id]); if(!ticket.rowCount || (!staff && ticket.rows[0].user_id!==user.id)) return apiError('NOT_FOUND','تیکت پیدا نشد.',404);
 const messages=await db.query(`SELECT m.id,m.body,m.is_internal,m.created_at,u.name AS author_name FROM support_messages m LEFT JOIN users u ON u.id=m.author_user_id WHERE m.ticket_id=$1 ${staff?'':'AND m.is_internal=FALSE'} ORDER BY m.created_at`,[id]); return apiOk({messages:messages.rows});
 } catch { return apiError('UNAUTHENTICATED','ابتدا وارد حساب شوید.',401); }
}
export async function POST(request:Request,{params}:{params:Promise<{id:string}>}) {
 try { const user=await requireSession(); const {id}=await params; const body=await readJson(request) as Record<string,unknown>|null; const message=typeof body?.message==='string'?body.message.trim():''; if(message.length<1||message.length>10000)return apiError('INVALID_MESSAGE','متن پیام معتبر نیست.');
 const staff=hasPermission(user.role,'tickets.manage'); const ticket=await db.query('SELECT id,user_id,status,first_response_at FROM support_tickets WHERE id=$1',[id]); if(!ticket.rowCount||(!staff&&ticket.rows[0].user_id!==user.id))return apiError('NOT_FOUND','تیکت پیدا نشد.',404); if(ticket.rows[0].status==='closed')return apiError('TICKET_CLOSED','این تیکت بسته شده است.',409);
 const client=await db.connect(); try { await client.query('BEGIN'); await client.query('INSERT INTO support_messages(ticket_id,author_user_id,body) VALUES($1,$2,$3)',[id,user.id,message]); await client.query(`UPDATE support_tickets SET updated_at=NOW(), status=CASE WHEN $2 THEN 'waiting' ELSE 'in_progress' END, first_response_at=CASE WHEN $2 AND first_response_at IS NULL THEN NOW() ELSE first_response_at END WHERE id=$1`,[id,staff]); await client.query('COMMIT'); } catch(e){await client.query('ROLLBACK');throw e;} finally{client.release();} return apiOk({sent:true},201);
 } catch { return apiError('MESSAGE_SEND_FAILED','ارسال پیام انجام نشد.',400); }
}
