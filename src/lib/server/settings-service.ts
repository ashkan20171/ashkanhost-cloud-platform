import 'server-only';
import { db } from '@/lib/server/db';
export async function getAdminSettings(){
 const [s,p,f]=await Promise.all([
  db.query('SELECT key,value,is_secret,updated_at FROM system_settings ORDER BY key'),
  db.query('SELECT id,kind,name,enabled,config,updated_at FROM provider_registry ORDER BY kind,name'),
  db.query('SELECT key,enabled,description,updated_at FROM feature_flags ORDER BY key')
 ]); return {settings:s.rows,providers:p.rows,flags:f.rows};
}
export async function updateSetting(key:string,value:unknown,actor:string,isSecret=false){
 const r=await db.query(`INSERT INTO system_settings(key,value,is_secret,updated_by,updated_at) VALUES($1,$2::jsonb,$3,$4,NOW()) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,is_secret=EXCLUDED.is_secret,updated_by=EXCLUDED.updated_by,updated_at=NOW() RETURNING *`,[key,JSON.stringify(value),isSecret,actor]);
 await db.query('INSERT INTO admin_audit_log(actor_id,action,resource,metadata) VALUES($1,$2,$3,$4::jsonb)',[actor,'settings.update',key,JSON.stringify({isSecret})]); return r.rows[0];
}
export async function updateFlag(key:string,enabled:boolean,actor:string){
 const r=await db.query(`INSERT INTO feature_flags(key,enabled,updated_by,updated_at) VALUES($1,$2,$3,NOW()) ON CONFLICT(key) DO UPDATE SET enabled=EXCLUDED.enabled,updated_by=EXCLUDED.updated_by,updated_at=NOW() RETURNING *`,[key,enabled,actor]);
 await db.query('INSERT INTO admin_audit_log(actor_id,action,resource,metadata) VALUES($1,$2,$3,$4::jsonb)',[actor,'feature_flag.update',key,JSON.stringify({enabled})]); return r.rows[0];
}
