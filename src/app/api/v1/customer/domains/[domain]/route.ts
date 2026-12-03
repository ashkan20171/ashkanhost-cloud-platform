import { NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { requireSession } from '@/lib/server/auth';

function decodeName(raw: string) { return decodeURIComponent(raw).trim().toLowerCase().replace(/\.$/, ''); }
function validDomain(name: string) { return /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(name); }

export async function GET(_: Request, { params }: { params: Promise<{ domain: string }> }) {
  const user = await requireSession();
  const name = decodeName((await params).domain);
  const result = await db.query(`
    SELECT d.*, h.hosting_service_id, hs.domain AS hosting_domain, hs.status AS hosting_status
    FROM domains d
    LEFT JOIN domain_hosting_links h ON h.domain_id=d.id
    LEFT JOIN hosting_services hs ON hs.id=h.hosting_service_id
    WHERE d.user_id=$1 AND d.name=$2`, [user.id, name]);
  if (!result.rowCount) return NextResponse.json({ error: 'DOMAIN_NOT_FOUND' }, { status: 404 });
  const domain = result.rows[0];
  const [records, events] = await Promise.all([
    db.query('SELECT * FROM dns_records WHERE domain_id=$1 ORDER BY type, name, created_at', [domain.id]),
    db.query('SELECT * FROM domain_events WHERE domain_id=$1 ORDER BY created_at DESC LIMIT 30', [domain.id])
  ]);
  return NextResponse.json({ domain, records: records.rows, events: events.rows });
}

export async function POST(request: Request, { params }: { params: Promise<{ domain: string }> }) {
  const user = await requireSession();
  const name = decodeName((await params).domain);
  if (!validDomain(name)) return NextResponse.json({ error: 'INVALID_DOMAIN' }, { status: 400 });
  const body = await request.json().catch(() => ({}));
  const action = body?.action;
  const found = await db.query('SELECT id FROM domains WHERE user_id=$1 AND name=$2', [user.id, name]);
  if (!found.rowCount) return NextResponse.json({ error: 'DOMAIN_NOT_FOUND' }, { status: 404 });
  const domainId = found.rows[0].id;

  if (action === 'add_record') {
    const type = String(body.type || '').toUpperCase();
    const recordName = String(body.name || '@').trim();
    const value = String(body.value || '').trim();
    const ttl = Number(body.ttl || 300);
    const priority = body.priority === '' || body.priority == null ? null : Number(body.priority);
    if (!['A','AAAA','CNAME','MX','TXT','SRV','NS'].includes(type) || !recordName || !value || !Number.isInteger(ttl) || ttl < 60 || ttl > 86400) {
      return NextResponse.json({ error: 'INVALID_RECORD' }, { status: 400 });
    }
    await db.query('INSERT INTO dns_records(domain_id,type,name,value,ttl,priority) VALUES($1,$2,$3,$4,$5,$6)', [domainId,type,recordName,value,ttl,priority]);
    await db.query('INSERT INTO domain_events(domain_id,actor_user_id,event_type,message,metadata) VALUES($1,$2,$3,$4,$5)', [domainId,user.id,'dns_record_added',`DNS ${type} record added`,JSON.stringify({type,name:recordName})]);
    return NextResponse.json({ ok: true });
  }

  if (action === 'delete_record') {
    await db.query('DELETE FROM dns_records WHERE id=$1 AND domain_id=$2', [String(body.recordId), domainId]);
    await db.query('INSERT INTO domain_events(domain_id,actor_user_id,event_type,message) VALUES($1,$2,$3,$4)', [domainId,user.id,'dns_record_deleted','DNS record deleted']);
    return NextResponse.json({ ok: true });
  }

  if (action === 'settings') {
    const autoRenew = Boolean(body.autoRenew);
    const locked = Boolean(body.transferLocked);
    const nameservers = Array.isArray(body.nameservers) ? body.nameservers.map((x: unknown) => String(x).trim()).filter(Boolean).slice(0,8) : [];
    await db.query('UPDATE domains SET auto_renew=$1, transfer_locked=$2, nameservers=$3, updated_at=NOW() WHERE id=$4', [autoRenew,locked,JSON.stringify(nameservers),domainId]);
    await db.query('INSERT INTO domain_events(domain_id,actor_user_id,event_type,message,metadata) VALUES($1,$2,$3,$4,$5)', [domainId,user.id,'domain_settings_updated','Domain settings updated',JSON.stringify({autoRenew,transferLocked:locked,nameservers})]);
    return NextResponse.json({ ok: true });
  }

  if (action === 'connect_hosting') {
    const serviceId = String(body.hostingServiceId || '');
    const service = await db.query('SELECT id, domain, status FROM hosting_services WHERE id=$1 AND user_id=$2', [serviceId,user.id]);
    if (!service.rowCount) return NextResponse.json({ error: 'HOSTING_NOT_FOUND' }, { status: 404 });
    await db.query('INSERT INTO domain_hosting_links(domain_id,hosting_service_id) VALUES($1,$2) ON CONFLICT(domain_id) DO UPDATE SET hosting_service_id=EXCLUDED.hosting_service_id', [domainId,serviceId]);
    await db.query('INSERT INTO domain_events(domain_id,actor_user_id,event_type,message,metadata) VALUES($1,$2,$3,$4,$5)', [domainId,user.id,'hosting_connected','Domain connected to hosting service',JSON.stringify({hostingServiceId:serviceId})]);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'UNSUPPORTED_ACTION' }, { status: 400 });
}
