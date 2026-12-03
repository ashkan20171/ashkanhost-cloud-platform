import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { domainRegistrar } from '@/lib/server/providers/domains/http-registrar';

export async function GET(_: Request, { params }: { params: Promise<{ domain: string }> }) {
  const user = await requireSession();
  const domain = decodeURIComponent((await params).domain).trim().toLowerCase().replace(/\.$/, '');
  const owned = await db.query('SELECT id FROM domains WHERE user_id=$1 AND name=$2', [user.id, domain]);
  if (!owned.rowCount) return NextResponse.json({ error: 'DOMAIN_NOT_FOUND' }, { status: 404 });
  return NextResponse.json({ provider: domainRegistrar.name, capabilities: domainRegistrar.capabilities, configured: Object.values(domainRegistrar.capabilities).some(Boolean), mode: 'adapter' });
}
