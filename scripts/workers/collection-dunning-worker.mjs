import pg from 'pg';
const { Pool } = pg;
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined });
const now = new Date();
try {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Mark unpaid invoices overdue and their linked subscriptions past_due; no service is suspended automatically.
    const overdue = await client.query(`UPDATE invoices SET status='overdue',updated_at=NOW() WHERE status IN ('unpaid','partially_paid') AND due_at < NOW() RETURNING id,user_id`);
    const subs = await client.query(`UPDATE hosting_subscriptions s SET status='past_due',grace_until=COALESCE(s.grace_until,NOW()+INTERVAL '5 days'),updated_at=NOW() WHERE s.status='active' AND EXISTS (SELECT 1 FROM invoices i JOIN invoice_items ii ON ii.invoice_id=i.id WHERE i.user_id=s.user_id AND i.status='overdue' AND ii.reference_id=s.id) RETURNING id`);
    const reminders = await client.query(`INSERT INTO invoice_collection_attempts(invoice_id,attempt_number,outcome,reason,next_attempt_at) SELECT i.id, COALESCE((SELECT MAX(a.attempt_number) FROM invoice_collection_attempts a WHERE a.invoice_id=i.id),0)+1,'queued','Overdue invoice follow-up',NOW()+INTERVAL '24 hours' FROM invoices i WHERE i.status='overdue' AND NOT EXISTS (SELECT 1 FROM invoice_collection_attempts a WHERE a.invoice_id=i.id AND a.outcome='queued' AND a.created_at>NOW()-INTERVAL '24 hours') ON CONFLICT(invoice_id,attempt_number) DO NOTHING`);
    const expiredGrace = await client.query(`INSERT INTO service_billing_actions(subscription_id,action,reason) SELECT s.id,'suspension_requested','Grace period expired with unpaid invoice; requires provisioning approval' FROM hosting_subscriptions s WHERE s.status='past_due' AND s.grace_until<NOW() AND NOT EXISTS (SELECT 1 FROM service_billing_actions a WHERE a.subscription_id=s.id AND a.action='suspension_requested' AND a.created_at>s.grace_until) RETURNING id`);
    await client.query('COMMIT');
    console.log(JSON.stringify({ ranAt: now.toISOString(), overdueInvoices: overdue.rowCount, pastDueSubscriptions: subs.rowCount, followUpsQueued: reminders.rowCount, suspensionRequests: expiredGrace.rowCount }));
  } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
} finally { await pool.end(); }
