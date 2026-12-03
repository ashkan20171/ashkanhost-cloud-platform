import pg from 'pg';
const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined });
const pollMs = Number(process.env.CUSTOMER_HEALTH_POLL_MS || 3600000);

function scoreAccount({ activeServices, unhealthyServices, openTickets, urgentTickets, activeSubscriptions, pastDueSubscriptions, slaUptime, slaTarget, publicIncidents }) {
  if (!activeServices && !activeSubscriptions && !slaUptime) return { score: 100, status: 'unknown', factors: ['No active service telemetry is available yet.'] };
  let score = 100;
  const factors = [];
  if (unhealthyServices) { score -= Math.min(35, unhealthyServices * 20); factors.push(`${unhealthyServices} hosting service(s) require attention.`); }
  if (urgentTickets) { score -= Math.min(25, urgentTickets * 12); factors.push(`${urgentTickets} urgent support ticket(s) are open.`); }
  else if (openTickets) { score -= Math.min(10, openTickets * 2); factors.push(`${openTickets} support ticket(s) are open.`); }
  if (pastDueSubscriptions) { score -= Math.min(20, pastDueSubscriptions * 15); factors.push(`${pastDueSubscriptions} subscription(s) are past due.`); }
  if (slaUptime != null && slaTarget != null && Number(slaUptime) < Number(slaTarget)) { score -= Math.min(25, Math.ceil(Number(slaTarget) - Number(slaUptime))); factors.push('Latest SLA measurement is below the contractual target.'); }
  if (publicIncidents) { score -= Math.min(15, publicIncidents * 5); factors.push(`${publicIncidents} public service incident(s) are active.`); }
  if (activeSubscriptions && !pastDueSubscriptions && !unhealthyServices && !urgentTickets) factors.push('Core services and subscriptions are operating normally.');
  score = Math.max(0, Math.min(100, Math.round(score)));
  const status = score >= 90 ? 'excellent' : score >= 75 ? 'good' : score >= 50 ? 'attention' : 'critical';
  return { score, status, factors };
}

async function tick() {
  const users = await pool.query(`SELECT id FROM users WHERE status='active'`);
  for (const user of users.rows) {
    const [services, tickets, subs, sla, incidents] = await Promise.all([
      pool.query(`SELECT COUNT(*) FILTER (WHERE status='active')::int active, COUNT(*) FILTER (WHERE status IN ('failed','suspended'))::int unhealthy FROM hosting_services WHERE user_id=$1`, [user.id]),
      pool.query(`SELECT COUNT(*) FILTER (WHERE status <> 'closed')::int open, COUNT(*) FILTER (WHERE status <> 'closed' AND priority='urgent')::int urgent FROM support_tickets WHERE user_id=$1`, [user.id]),
      pool.query(`SELECT COUNT(*) FILTER (WHERE status='active')::int active, COUNT(*) FILTER (WHERE status='past_due')::int past_due FROM hosting_subscriptions WHERE user_id=$1`, [user.id]),
      pool.query(`SELECT m.uptime_percent,p.target_uptime FROM sla_measurements m JOIN customer_sla_assignments a ON a.policy_id=m.policy_id JOIN sla_policies p ON p.id=m.policy_id WHERE a.user_id=$1 AND a.status='active' ORDER BY m.period_start DESC LIMIT 1`, [user.id]),
      pool.query(`SELECT COUNT(*)::int count FROM status_incidents WHERE is_public=true AND status <> 'resolved'`, [])
    ]);
    const activeServices=services.rows[0].active, unhealthyServices=services.rows[0].unhealthy;
    const openTickets=tickets.rows[0].open, urgentTickets=tickets.rows[0].urgent;
    const activeSubscriptions=subs.rows[0].active, pastDueSubscriptions=subs.rows[0].past_due;
    const slaUptime=sla.rows[0]?.uptime_percent ?? null, slaTarget=sla.rows[0]?.target_uptime ?? null;
    const publicIncidents=incidents.rows[0].count;
    const result=scoreAccount({activeServices,unhealthyServices,openTickets,urgentTickets,activeSubscriptions,pastDueSubscriptions,slaUptime,slaTarget,publicIncidents});
    await pool.query(`INSERT INTO customer_health_snapshots(user_id,score,status,active_services,unhealthy_services,open_tickets,urgent_tickets,active_subscriptions,past_due_subscriptions,sla_uptime_percent,sla_target_percent,public_incidents,factors) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb)`, [user.id,result.score,result.status,activeServices,unhealthyServices,openTickets,urgentTickets,activeSubscriptions,pastDueSubscriptions,slaUptime,slaTarget,publicIncidents,JSON.stringify(result.factors)]);
    await pool.query(`DELETE FROM customer_health_snapshots WHERE user_id=$1 AND calculated_at < NOW() - INTERVAL '90 days'`, [user.id]);
  }
}
await tick();
console.log(`AshkanHost customer health worker started; poll=${pollMs}ms`);
setInterval(()=>tick().catch(e=>console.error('[customer-health]',e)),pollMs);
