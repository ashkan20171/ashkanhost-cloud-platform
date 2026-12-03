import 'server-only';

export type CpanelCreateAccountInput = {
  domain: string;
  username: string;
  password: string;
  plan: string;
  contactEmail: string;
};

/** WHM adapter. Credentials are read only from server environment and never returned to clients. */
export async function createCpanelAccount(input: CpanelCreateAccountInput) {
  const base = process.env.WHM_BASE_URL;
  const token = process.env.WHM_API_TOKEN;
  if (!base || !token) throw new Error('WHM integration is not configured');
  const url = new URL('/json-api/createacct', base);
  url.searchParams.set('api.version', '1');
  const form = new URLSearchParams({ username: input.username, domain: input.domain, password: input.password, plan: input.plan, contactemail: input.contactEmail });
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `whm root:${token}`, Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form,
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`WHM returned HTTP ${response.status}`);
  const data: unknown = await response.json();
  const serialized = JSON.stringify(data);
  if (serialized.length > 100_000) throw new Error('WHM response exceeded the allowed size');
  return data;
}
