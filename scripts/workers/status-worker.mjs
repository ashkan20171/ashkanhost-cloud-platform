import pg from 'pg';
const {Pool}=pg;
if(!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const pool=new Pool({connectionString:process.env.DATABASE_URL});
const poll=Number(process.env.STATUS_WORKER_POLL_MS||60000);
async function tick(){
  const r=await pool.query(`SELECT COUNT(*)::int AS active_incidents FROM status_incidents WHERE status<>'resolved' AND is_public=true`);
  console.log(`[status-worker] active public incidents=${r.rows[0].active_incidents}`);
}
await tick();setInterval(()=>tick().catch(e=>console.error('[status-worker]',e)),poll);
