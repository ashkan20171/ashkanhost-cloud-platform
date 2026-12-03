import pg from 'pg';
const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined });
const pollMs = Number(process.env.SLA_PORTAL_POLL_MS || 300000);
async function tick(){
  await pool.query(`INSERT INTO sla_customer_events(user_id,assignment_id,event_type,payload)
    SELECT a.user_id,a.id,'assignment_started',jsonb_build_object('policyId',a.policy_id)
    FROM customer_sla_assignments a LEFT JOIN sla_customer_events e ON e.assignment_id=a.id AND e.event_type='assignment_started'
    WHERE a.status='active' AND e.id IS NULL`);
  await pool.query(`UPDATE service_credit_requests r SET status='cancelled'
    WHERE r.status='pending' AND r.created_at < NOW() - INTERVAL '30 days'`);
}
await tick();
console.log(`AshkanHost SLA portal worker started; poll=${pollMs}ms`);
setInterval(()=>tick().catch(e=>console.error('[sla-portal]',e)),pollMs);
