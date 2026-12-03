import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export async function POST(request: Request, { params }: { params: Promise<{ locale: string; domain: string }> }) {
  const user = await requireSession();
  const { locale, domain } = await params;
  const form = await request.formData();
  const action = String(form.get('action') || '');
  const name = decodeURIComponent(domain).trim().toLowerCase().replace(/\.$/, '');
  const domainResult = await db.query('SELECT id FROM domains WHERE user_id=$1 AND name=$2', [user.id,name]);
  if (!domainResult.rowCount) return NextResponse.redirect(new URL(`/${locale}/domains`, request.url));
  const domainId = domainResult.rows[0].id;

  if (action === 'delete_record') {
    const id = String(form.get('recordId') || '');
    await db.query('DELETE FROM dns_records WHERE id=$1 AND domain_id=$2', [id,domainId]);
    await db.query('INSERT INTO domain_events(domain_id,actor_user_id,event_type,message) VALUES($1,$2,$3,$4)', [domainId,user.id,'dns_record_deleted','DNS record deleted']);
  }
  if (action === 'settings') {
    const autoRenew = form.get('autoRenew') === 'on';
    const transferLocked = form.get('transferLocked') === 'on';
    const nameservers = String(form.get('nameservers') || '').split(/\r?\n|,/).map(v=>v.trim()).filter(Boolean).slice(0,8);
    await db.query('UPDATE domains SET auto_renew=$1, transfer_locked=$2, nameservers=$3, updated_at=NOW() WHERE id=$4',[autoRenew,transferLocked,JSON.stringify(nameservers),domainId]);
    await db.query('INSERT INTO domain_events(domain_id,actor_user_id,event_type,message,metadata) VALUES($1,$2,$3,$4,$5)',[domainId,user.id,'domain_settings_updated','Domain settings updated',JSON.stringify({autoRenew,transferLocked,nameservers})]);
  }
  if (action === 'add_record') {
    const type=String(form.get('type')||'').toUpperCase(), recordName=String(form.get('name')||'@').trim(), value=String(form.get('value')||'').trim();
    const ttl=Number(form.get('ttl')||300), priorityRaw=String(form.get('priority')||'').trim(), priority=priorityRaw?Number(priorityRaw):null;
    if(['A','AAAA','CNAME','MX','TXT','SRV','NS'].includes(type)&&recordName&&value&&Number.isInteger(ttl)&&ttl>=60&&ttl<=86400){
      await db.query('INSERT INTO dns_records(domain_id,type,name,value,ttl,priority) VALUES($1,$2,$3,$4,$5,$6)',[domainId,type,recordName,value,ttl,priority]);
      await db.query('INSERT INTO domain_events(domain_id,actor_user_id,event_type,message,metadata) VALUES($1,$2,$3,$4,$5)',[domainId,user.id,'dns_record_added',`DNS ${type} record added`,JSON.stringify({type,name:recordName})]);
    }
  }
  if (action === 'connect_hosting') {
    const serviceId=String(form.get('hostingServiceId')||'');
    const service=await db.query('SELECT id FROM hosting_services WHERE id=$1 AND user_id=$2',[serviceId,user.id]);
    if(service.rowCount){
      await db.query('INSERT INTO domain_hosting_links(domain_id,hosting_service_id) VALUES($1,$2) ON CONFLICT(domain_id) DO UPDATE SET hosting_service_id=EXCLUDED.hosting_service_id',[domainId,serviceId]);
      await db.query('INSERT INTO domain_events(domain_id,actor_user_id,event_type,message,metadata) VALUES($1,$2,$3,$4,$5)',[domainId,user.id,'hosting_connected','Domain connected to hosting service',JSON.stringify({hostingServiceId:serviceId})]);
    }
  }
  return NextResponse.redirect(new URL(`/${locale}/domains/${encodeURIComponent(name)}`, request.url));
}
