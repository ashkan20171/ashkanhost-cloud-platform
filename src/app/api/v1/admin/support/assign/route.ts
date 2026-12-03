import { apiError, apiOk, readJson } from '@/lib/server/http';
import { db } from '@/lib/server/db';
import { requireSession } from '@/lib/server/auth';
import { hasPermission } from '@/lib/auth/rbac';
export const dynamic='force-dynamic';
export async function POST(request:Request){
 try{
  const actor=await requireSession(); if(!hasPermission(actor.role,'tickets.manage'))return apiError('FORBIDDEN','دسترسی کافی ندارید.',403);
  const body=await readJson(request) as Record<string,unknown>|null; const ticketId=typeof body?.ticketId==='string'?body.ticketId:''; const mode=body?.mode==='manual'?'manual':'automatic'; const requested=typeof body?.agentId==='string'?body.agentId:null;
  if(!ticketId)return apiError('INVALID_INPUT','شناسه تیکت الزامی است.');
  const client=await db.connect();
  try{await client.query('BEGIN');
   const ticket=await client.query('SELECT id,department,assigned_to FROM support_tickets WHERE id=$1 FOR UPDATE',[ticketId]); if(!ticket.rowCount){await client.query('ROLLBACK');return apiError('NOT_FOUND','تیکت پیدا نشد.',404);}
   let agentId=requested;
   if(mode==='manual'&&!agentId){await client.query('ROLLBACK');return apiError('AGENT_REQUIRED','برای تخصیص دستی شناسه کارشناس لازم است.');}
   if(mode==='automatic'){const pick=await client.query(`SELECT p.user_id FROM support_agent_profiles p JOIN users u ON u.id=p.user_id WHERE p.is_available=TRUE AND u.status='active' AND (cardinality(p.skills)=0 OR p.skills @> ARRAY[$1]::text[]) AND (SELECT COUNT(*) FROM support_tickets t WHERE t.assigned_to=p.user_id AND t.status NOT IN ('closed')) < p.max_open_tickets ORDER BY (SELECT COUNT(*) FROM support_tickets t WHERE t.assigned_to=p.user_id AND t.status NOT IN ('closed')) ASC,p.updated_at ASC LIMIT 1 FOR UPDATE OF p SKIP LOCKED`,[ticket.rows[0].department]); agentId=pick.rows[0]?.user_id??null;}
   if(!agentId){await client.query('ROLLBACK');return apiError('NO_AVAILABLE_AGENT','کارشناس واجد شرایط و در دسترس پیدا نشد.',409);}
   const valid=await client.query(`SELECT 1 FROM users u JOIN support_agent_profiles p ON p.user_id=u.id WHERE u.id=$1 AND u.status='active' AND p.is_available=TRUE`,[agentId]); if(!valid.rowCount){await client.query('ROLLBACK');return apiError('INVALID_AGENT','کارشناس انتخاب‌شده فعال یا در دسترس نیست.',400);}
   await client.query('UPDATE support_tickets SET assigned_to=$2,updated_at=NOW() WHERE id=$1',[ticketId,agentId]); await client.query('INSERT INTO support_ticket_assignments(ticket_id,agent_user_id,assignment_type,assigned_by) VALUES($1,$2,$3,$4)',[ticketId,agentId,mode,actor.id]); await client.query(`INSERT INTO audit_events(actor_user_id,action,entity_type,entity_id,metadata) VALUES($1,'support.ticket.assigned','support_ticket',$2,$3::jsonb)`,[actor.id,ticketId,JSON.stringify({agentId,mode})]); await client.query('COMMIT'); return apiOk({ticketId,agentId,mode});
  }catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}
 }catch{return apiError('ASSIGNMENT_FAILED','تخصیص تیکت انجام نشد.',400);}
}
