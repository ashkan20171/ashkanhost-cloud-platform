import { resolve4, resolve6, resolveCname, resolveMx, resolveNs, resolveTxt } from 'node:dns/promises';

async function safe<T>(run: () => Promise<T>): Promise<{ ok: boolean; records: T | []; error?: string }> {
  try { const records = await run(); return { ok: true, records }; }
  catch (error: any) { return { ok: false, records: [], error: error?.code === 'ENODATA' || error?.code === 'ENOTFOUND' ? 'No records found' : 'Resolver query failed' }; }
}

export async function inspectDns(domain: string) {
  const [a, aaaa, cname, mx, ns, txt] = await Promise.all([
    safe(() => resolve4(domain)), safe(() => resolve6(domain)), safe(() => resolveCname(domain)),
    safe(() => resolveMx(domain)), safe(() => resolveNs(domain)), safe(() => resolveTxt(domain))
  ]);
  return { domain, checkedAt: new Date().toISOString(), resolver: 'System DNS resolver', checks: { A: a, AAAA: aaaa, CNAME: cname, MX: mx, NS: ns, TXT: txt } };
}
