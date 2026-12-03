import { db } from '../../src/lib/server/db.js';

const pollMs = Number(process.env.PRIVACY_WORKER_POLL_MS || 300000);

async function buildExport(userId) {
  const [user, services, subscriptions, invoices, transactions, tickets, notifications, securityEvents] = await Promise.all([
    db.query(`SELECT id,email,display_name,status,locale,created_at,updated_at FROM users WHERE id=$1`, [userId]),
    db.query(`SELECT id,domain,plan_slug,status,disk_limit_mb,bandwidth_limit_mb,created_at,updated_at FROM hosting_services WHERE user_id=$1 ORDER BY created_at DESC`, [userId]),
    db.query(`SELECT id,plan_name,amount_minor,currency,billing_interval,status,auto_renew,current_period_start,current_period_end,created_at,updated_at FROM hosting_subscriptions WHERE user_id=$1 ORDER BY created_at DESC`, [userId]),
    db.query(`SELECT id,invoice_number,status,currency,subtotal_minor,discount_minor,tax_minor,total_minor,paid_minor,due_at,description,created_at,updated_at FROM invoices WHERE user_id=$1 ORDER BY created_at DESC`, [userId]),
    db.query(`SELECT id,invoice_id,provider,provider_reference,status,amount_minor,currency,created_at,updated_at FROM payment_transactions WHERE user_id=$1 ORDER BY created_at DESC`, [userId]),
    db.query(`SELECT id,ticket_number,subject,department,priority,status,created_at,updated_at FROM support_tickets WHERE user_id=$1 ORDER BY created_at DESC`, [userId]),
    db.query(`SELECT id,category,title,body,href,read_at,created_at FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 500`, [userId]),
    db.query(`SELECT id,event_type,severity,ip_address,user_agent,metadata,created_at FROM security_events WHERE user_id=$1 ORDER BY created_at DESC LIMIT 500`, [userId])
  ]);
  return {
    generated_at: new Date().toISOString(),
    export_scope: 'customer_account_data',
    profile: user.rows[0] || null,
    hosting_services: services.rows,
    subscriptions: subscriptions.rows,
    invoices: invoices.rows,
    payment_transactions: transactions.rows,
    support_tickets: tickets.rows,
    notifications: notifications.rows,
    security_events: securityEvents.rows
  };
}

async function process() {
  const jobs = await db.query(`SELECT id,user_id FROM privacy_requests WHERE request_type IN ('export','access') AND status='queued' ORDER BY requested_at ASC LIMIT 5`);
  for (const job of jobs.rows) {
    await db.query(`UPDATE privacy_requests SET status='processing' WHERE id=$1 AND status='queued'`, [job.id]);
    try {
      const result = await buildExport(job.user_id);
      await db.query(`UPDATE privacy_requests SET status='completed',result=$2,processed_at=NOW(),expires_at=NOW()+INTERVAL '7 days' WHERE id=$1`, [job.id, result]);
      await db.query(`INSERT INTO privacy_events(user_id,request_id,event_type,metadata) VALUES($1,$2,'export_completed',$3)`, [job.user_id, job.id, JSON.stringify({sections:Object.keys(result)})]);
    } catch (error) {
      await db.query(`UPDATE privacy_requests SET status='rejected',rejection_reason=$2,processed_at=NOW() WHERE id=$1`, [job.id, error?.message || 'Export processing failed']);
      await db.query(`INSERT INTO privacy_events(user_id,request_id,event_type,metadata) VALUES($1,$2,'export_failed',$3)`, [job.user_id, job.id, JSON.stringify({error:error?.message || 'unknown'})]);
    }
  }
  await db.query(`UPDATE privacy_requests SET status='cancelled' WHERE status='completed' AND expires_at IS NOT NULL AND expires_at < NOW()`);
}

async function loop(){
  for(;;){ try{ await process(); }catch(e){ console.error('[privacy-worker]',e); } await new Promise(r=>setTimeout(r,pollMs)); }
}
loop();
