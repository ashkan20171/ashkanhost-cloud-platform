import { db } from '@/lib/server/db';
import { apiError, apiOk } from '@/lib/server/http';
import { getPaymentGateway } from '@/lib/server/billing/gateway';
export const dynamic='force-dynamic';
export async function POST(request:Request,{params}:{params:Promise<{provider:string}>}){
 const {provider}=await params; const raw=await request.text(); const signature=request.headers.get('x-payment-signature')||request.headers.get('x-webhook-signature');
 const gateway=getPaymentGateway();
 if(provider!==('provider' in gateway ? String((gateway as {provider:string}).provider) : 'unconfigured')) return apiError('UNKNOWN_PROVIDER','Payment provider is not configured.',404);
 const event=await gateway.verifyWebhook(raw,signature);
 if(!event.verified) return apiError('INVALID_WEBHOOK_SIGNATURE','Webhook signature or payload is invalid.',401);
 const client=await db.connect();
 try{
  await client.query('BEGIN');
  const inserted=await client.query(`INSERT INTO payment_webhook_events(provider,event_key,provider_reference,event_status,payload) VALUES($1,$2,$3,$4,$5::jsonb) ON CONFLICT(provider,event_key) DO NOTHING RETURNING id`,[provider,event.eventKey,event.providerReference,event.status,raw]);
  if(!inserted.rowCount){await client.query('COMMIT');return apiOk({received:true,duplicate:true});}
  const tx=await client.query(`SELECT id,invoice_id,amount_minor,status FROM payment_transactions WHERE provider=$1 AND provider_reference=$2 FOR UPDATE`,[provider,event.providerReference]);
  if(!tx.rowCount){await client.query('UPDATE payment_webhook_events SET processed_at=NOW() WHERE id=$1',[inserted.rows[0].id]);await client.query('COMMIT');return apiOk({received:true,matched:false});}
  const payment=tx.rows[0];
  if(payment.status==='succeeded'){await client.query('UPDATE payment_webhook_events SET processed_at=NOW() WHERE id=$1',[inserted.rows[0].id]);await client.query('COMMIT');return apiOk({received:true,alreadySettled:true});}
  if(event.status==='succeeded'){
   await client.query(`UPDATE payment_transactions SET status='succeeded',verified_at=NOW(),settled_at=NOW(),updated_at=NOW() WHERE id=$1`,[payment.id]);
   if(payment.invoice_id){const invoice=await client.query('SELECT total_minor,paid_minor,status FROM invoices WHERE id=$1 FOR UPDATE',[payment.invoice_id]);if(invoice.rowCount&&invoice.rows[0].status!=='void'){const paid=Math.min(Number(invoice.rows[0].total_minor),Number(invoice.rows[0].paid_minor)+Number(payment.amount_minor));await client.query(`UPDATE invoices SET paid_minor=$1,status=CASE WHEN $1>=total_minor THEN 'paid' ELSE 'partially_paid' END,updated_at=NOW() WHERE id=$2`,[paid,payment.invoice_id]);}}
  } else {await client.query(`UPDATE payment_transactions SET status='failed',failure_reason='Provider reported failed payment',updated_at=NOW() WHERE id=$1`,[payment.id]);}
  await client.query('UPDATE payment_webhook_events SET processed_at=NOW() WHERE id=$1',[inserted.rows[0].id]);
  await client.query('COMMIT'); return apiOk({received:true,processed:true});
 }catch(error){await client.query('ROLLBACK');return apiError('WEBHOOK_PROCESSING_FAILED','Webhook could not be processed.',500);}finally{client.release();}
}
