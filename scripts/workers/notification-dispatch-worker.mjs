import pg from 'pg';
const {Pool}=pg;
if(!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_SSL==='true'?{rejectUnauthorized:true}:undefined});
const endpoint=process.env.NOTIFICATION_EMAIL_WEBHOOK_URL||'';
const smsEndpoint=process.env.NOTIFICATION_SMS_WEBHOOK_URL||'';
async function dispatch(row){
  const url=row.channel==='email'?endpoint:row.channel==='sms'?smsEndpoint:'';
  if(row.channel==='push') { await pool.query(`UPDATE notification_deliveries SET status='sent',attempts=attempts+1,sent_at=NOW() WHERE id=$1`,[row.id]); return; }
  if(!url){ await pool.query(`UPDATE notification_deliveries SET status='skipped',attempts=attempts+1,last_error=$2 WHERE id=$1`,[row.id,'Provider endpoint is not configured']); return; }
  const r=await pool.query(`SELECT n.id,n.title,n.body,u.email FROM notifications n JOIN users u ON u.id=n.user_id WHERE n.id=$1`,[row.notification_id]);
  if(!r.rowCount) return;
  const n=r.rows[0];
  const response=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({channel:row.channel,to:n.email,title:n.title,body:n.body})});
  if(!response.ok) throw new Error(`provider HTTP ${response.status}`);
  await pool.query(`UPDATE notification_deliveries SET status='sent',attempts=attempts+1,sent_at=NOW(),last_error=NULL WHERE id=$1`,[row.id]);
}
try{
 const rows=await pool.query(`SELECT id,notification_id,channel FROM notification_deliveries WHERE status='queued' AND attempts<5 ORDER BY created_at LIMIT 100`);
 for(const row of rows.rows){try{await dispatch(row);}catch(e){await pool.query(`UPDATE notification_deliveries SET attempts=attempts+1,status=CASE WHEN attempts+1>=5 THEN 'failed' ELSE 'queued' END,last_error=$2 WHERE id=$1`,[row.id,e instanceof Error?e.message:String(e)]);}}
} finally {await pool.end();}
