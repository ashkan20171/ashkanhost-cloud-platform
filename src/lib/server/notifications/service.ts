import { db } from '@/lib/server/db';

export type NotificationCategory = 'service'|'billing'|'ticket'|'domain'|'security'|'marketing'|'system';
export type NotificationChannel = 'email'|'push'|'sms';

export async function createNotification(input:{userId:string;category:NotificationCategory;title:string;body:string;href?:string}) {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const created = await client.query(`INSERT INTO notifications(user_id,category,title,body,href) VALUES($1,$2,$3,$4,$5) RETURNING *`, [input.userId,input.category,input.title,input.body,input.href ?? null]);
    const prefs = await client.query(`SELECT email_enabled,push_enabled,sms_enabled FROM notification_preferences WHERE user_id=$1 AND category=$2`, [input.userId,input.category]);
    const p = prefs.rows[0] ?? {email_enabled:true,push_enabled:true,sms_enabled:false};
    const channels: Array<[NotificationChannel,boolean]> = [['email',p.email_enabled],['push',p.push_enabled],['sms',p.sms_enabled]];
    for (const [channel, enabled] of channels) await client.query(`INSERT INTO notification_deliveries(notification_id,channel,status) VALUES($1,$2,$3) ON CONFLICT(notification_id,channel) DO NOTHING`, [created.rows[0].id,channel,enabled?'queued':'skipped']);
    await client.query('COMMIT');
    return created.rows[0];
  } catch (e) { await client.query('ROLLBACK'); throw e; } finally { client.release(); }
}
