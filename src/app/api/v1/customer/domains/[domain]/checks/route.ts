import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { inspectDns } from '@/lib/server/providers/domains/dns-check';
import { lookupRdap } from '@/lib/server/providers/domains/rdap';

const validDomain = (value: string) => /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(value);

export async function POST(request: Request, { params }: { params: Promise<{ domain: string }> }) {
  const user = await requireSession();
  const domain = decodeURIComponent((await params).domain).trim().toLowerCase().replace(/\.$/, '');
  if (!validDomain(domain)) return NextResponse.json({ error: 'INVALID_DOMAIN' }, { status: 400 });
  const owned = await db.query('SELECT id FROM domains WHERE user_id=$1 AND name=$2', [user.id, domain]);
  if (!owned.rowCount) return NextResponse.json({ error: 'DOMAIN_NOT_FOUND' }, { status: 404 });
  const body = await request.json().catch(() => ({}));
  const type = body?.type;
  if (!['dns', 'rdap'].includes(type)) return NextResponse.json({ error: 'INVALID_CHECK_TYPE' }, { status: 400 });
  try {
    const result = type === 'dns' ? await inspectDns(domain) : await lookupRdap(domain);
    const status = type === 'dns'
      ? (result as any).checks.NS.ok && ((result as any).checks.A.ok || (result as any).checks.AAAA.ok) ? 'healthy' : 'warning'
      : (result as any).found ? 'healthy' : 'warning';
    await db.query('INSERT INTO domain_health_checks(domain_id,check_type,status,result) VALUES($1,$2,$3,$4)', [owned.rows[0].id, type, status, JSON.stringify(result)]);
    await db.query('INSERT INTO domain_events(domain_id,actor_user_id,event_type,message,metadata) VALUES($1,$2,$3,$4,$5)', [owned.rows[0].id, user.id, `${type}_check_completed`, `${type.toUpperCase()} health check completed`, JSON.stringify({ status })]);
    return NextResponse.json({ status, result });
  } catch (error: any) {
    const code = String(error?.message || 'CHECK_FAILED').slice(0, 80);
    await db.query('INSERT INTO domain_health_checks(domain_id,check_type,status,result) VALUES($1,$2,$3,$4)', [owned.rows[0].id, type, 'unknown', JSON.stringify({ error: code })]);
    return NextResponse.json({ error: 'UPSTREAM_CHECK_FAILED', detail: 'The external lookup service could not complete the check.' }, { status: 502 });
  }
}
