export type RdapLookup = { found: boolean; status: string[]; registrar: string | null; events: Array<{ action: string; date: string }>; nameservers: string[]; source: string };

export async function lookupRdap(domain: string): Promise<RdapLookup> {
  const response = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
    headers: { Accept: 'application/rdap+json, application/json' }, cache: 'no-store', signal: AbortSignal.timeout(10_000)
  });
  if (response.status === 404) return { found: false, status: [], registrar: null, events: [], nameservers: [], source: 'RDAP' };
  if (!response.ok) throw new Error(`RDAP_UPSTREAM_${response.status}`);
  const data = await response.json();
  const registrarEntity = Array.isArray(data.entities) ? data.entities.find((e: any) => Array.isArray(e.roles) && e.roles.includes('registrar')) : null;
  const vcard = registrarEntity?.vcardArray?.[1];
  const registrar = Array.isArray(vcard) ? vcard.find((item: any[]) => item[0] === 'fn')?.[3] ?? null : null;
  return {
    found: true,
    status: Array.isArray(data.status) ? data.status : [],
    registrar,
    events: Array.isArray(data.events) ? data.events.map((e: any) => ({ action: String(e.eventAction || ''), date: String(e.eventDate || '') })) : [],
    nameservers: Array.isArray(data.nameservers) ? data.nameservers.map((n: any) => String(n.ldhName || '')).filter(Boolean) : [],
    source: 'RDAP'
  };
}
