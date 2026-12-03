import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { apiError, apiOk, readJson } from '@/lib/server/http';
export const dynamic = 'force-dynamic';
export async function GET() {
  try { const user=await requireSession(); const result=await db.query('SELECT id,invoice_number,status,currency,subtotal_minor,discount_minor,tax_minor,total_minor,paid_minor,due_at,description,created_at FROM invoices WHERE user_id=$1 ORDER BY created_at DESC LIMIT 100',[user.id]); return apiOk(result.rows); }
  catch(error){return apiError('BILLING_UNAVAILABLE','Unable to load invoices.',error instanceof Error&&error.message==='UNAUTHENTICATED'?401:500);}
}
export async function POST(request:Request) {
  try {
    const user=await requireSession(); const body=await readJson(request) as {description?:unknown;items?:unknown;dueAt?:unknown}|null;
    if(!body||typeof body.description!=='string'||!Array.isArray(body.items)||body.items.length<1||body.items.length>30) return apiError('INVALID_INVOICE','A description and 1–30 invoice items are required.');
    const items=body.items.map((item)=>{const v=item as {description?:unknown;quantity?:unknown;unitAmountMinor?:unknown};const q=Number(v.quantity??1),a=Number(v.unitAmountMinor);if(typeof v.description!=='string'||!v.description.trim()||!Number.isSafeInteger(a)||a<0||!Number.isFinite(q)||q<=0||q>10000)throw new Error('INVALID_ITEM');return {description:v.description.trim().slice(0,240),quantity:q,unit:a,total:Math.round(q*a)};});
    const total=items.reduce((sum,item)=>sum+item.total,0);if(!Number.isSafeInteger(total)||total<=0)return apiError('INVALID_TOTAL','Invoice total must be positive and safe.');
    const client=await db.connect();try{await client.query('BEGIN');const inv=await client.query(`INSERT INTO invoices(user_id,status,currency,subtotal_minor,total_minor,due_at,description) VALUES($1,'unpaid','IRR',$2,$2,$3,$4) RETURNING id,invoice_number,status,total_minor,currency,due_at`,[user.id,total,typeof body.dueAt==='string'?body.dueAt:null,body.description.slice(0,500)]);for(const item of items)await client.query('INSERT INTO invoice_items(invoice_id,description,quantity,unit_amount_minor,total_minor) VALUES($1,$2,$3,$4,$5)',[inv.rows[0].id,item.description,item.quantity,item.unit,item.total]);await client.query('COMMIT');return apiOk(inv.rows[0],201);}catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}
  }catch(error){return apiError(error instanceof Error&&error.message==='UNAUTHENTICATED'?'UNAUTHENTICATED':'INVOICE_CREATE_FAILED',error instanceof Error&&error.message==='INVALID_ITEM'?'One or more invoice items are invalid.':'Unable to create invoice.',error instanceof Error&&error.message==='UNAUTHENTICATED'?401:400);}
}
