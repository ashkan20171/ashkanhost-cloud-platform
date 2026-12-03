import { randomUUID } from 'node:crypto';
import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { apiError, apiOk, readJson } from '@/lib/server/http';
import { getPaymentGateway } from '@/lib/server/billing/gateway';
export const dynamic='force-dynamic';
export async function POST(request:Request){
 let user; try { user=await requireSession(); } catch { return apiError('UNAUTHENTICATED','Please sign in.',401); }
 const body=await readJson(request) as {invoiceId?:unknown;method?:unknown}|null;
 if(typeof body?.invoiceId!=='string'||!['gateway','wallet'].includes(String(body.method))) return apiError('INVALID_CHECKOUT','Invoice and supported payment method are required.');
 const client=await db.connect();
 try {
  await client.query('BEGIN');
  const inv=await client.query(`SELECT id,total_minor,paid_minor,currency,status FROM invoices WHERE id=$1 AND user_id=$2 FOR UPDATE`,[body.invoiceId,user.id]);
  if(!inv.rowCount){await client.query('ROLLBACK');return apiError('INVOICE_NOT_FOUND','Invoice was not found.',404);}
  const invoice=inv.rows[0]; const due=Number(invoice.total_minor)-Number(invoice.paid_minor);
  if(due<=0||invoice.status==='void'){await client.query('ROLLBACK');return apiError('INVOICE_NOT_PAYABLE','Invoice has no payable balance.');}
  if(body.method==='wallet'){
   const w=await client.query(`INSERT INTO wallets(user_id,currency) VALUES($1,$2) ON CONFLICT(user_id) DO UPDATE SET user_id=EXCLUDED.user_id RETURNING id,balance_minor`,[user.id,invoice.currency]);
   const balance=Number(w.rows[0].balance_minor); if(balance<due){await client.query('ROLLBACK');return apiError('INSUFFICIENT_WALLET_BALANCE','Wallet balance is insufficient.',409,{balanceMinor:balance,requiredMinor:due});}
   const next=balance-due; await client.query('UPDATE wallets SET balance_minor=$1,updated_at=NOW() WHERE id=$2',[next,w.rows[0].id]);
   const tx=await client.query(`INSERT INTO payment_transactions(user_id,invoice_id,wallet_id,provider,status,amount_minor,currency,verified_at,settled_at) VALUES($1,$2,$3,'wallet','succeeded',$4,$5,NOW(),NOW()) RETURNING id`,[user.id,invoice.id,w.rows[0].id,due,invoice.currency]);
   await client.query(`INSERT INTO wallet_entries(wallet_id,transaction_id,entry_type,amount_minor,balance_after_minor,description) VALUES($1,$2,'debit',$3,$4,$5)`,[w.rows[0].id,tx.rows[0].id,due,next,`Payment for invoice ${invoice.id}`]);
   const paid=Number(invoice.paid_minor)+due; await client.query(`UPDATE invoices SET paid_minor=$1,status=CASE WHEN $1>=total_minor THEN 'paid' ELSE 'partially_paid' END,updated_at=NOW() WHERE id=$2`,[paid,invoice.id]);
   await client.query('COMMIT'); return apiOk({status:'paid',transactionId:tx.rows[0].id});
  }
  const reference=randomUUID();
  const attempt=await client.query('SELECT COUNT(*)::int AS count FROM payment_transactions WHERE invoice_id=$1',[invoice.id]);
  const attemptNumber=Number(attempt.rows[0].count)+1;
  const tx=await client.query(`INSERT INTO payment_transactions(user_id,invoice_id,provider,status,amount_minor,currency,idempotency_key,attempt_number) VALUES($1,$2,'pending','pending',$3,$4,$5,$6) RETURNING id`,[user.id,invoice.id,due,invoice.currency,reference,attemptNumber]);
  await client.query(`INSERT INTO invoice_collection_attempts(invoice_id,attempt_number,outcome,reason) VALUES($1,$2,'queued','Customer initiated checkout') ON CONFLICT(invoice_id,attempt_number) DO NOTHING`,[invoice.id,attemptNumber]);
  await client.query('COMMIT');
  const gateway=getPaymentGateway();
  const intent=await gateway.createIntent({amountMinor:due,currency:invoice.currency,reference,callbackUrl:`${new URL(request.url).origin}/api/v1/billing/webhooks/${encodeURIComponent(gateway instanceof Object && 'provider' in gateway ? String((gateway as {provider:string}).provider) : 'unconfigured')}`,description:`AshkanHost invoice ${invoice.id}`});
  await db.query(`UPDATE payment_transactions SET provider=$1,provider_reference=$2,checkout_url=$3,gateway_payload=$4::jsonb,updated_at=NOW() WHERE id=$5`,[intent.provider,intent.providerReference,intent.redirectUrl,JSON.stringify({instructions:intent.instructions}),tx.rows[0].id]);
  return apiOk({status:'pending',transactionId:tx.rows[0].id,redirectUrl:intent.redirectUrl,instructions:intent.instructions},202);
 } catch(error){ try{await client.query('ROLLBACK');}catch{} return apiError('CHECKOUT_FAILED',error instanceof Error?error.message:'Unable to process checkout.',500); }
 finally{client.release();}
}
