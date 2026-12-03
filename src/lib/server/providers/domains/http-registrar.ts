import type { DomainProviderCapabilities, DomainProviderResult, DomainRegistrarAdapter } from './types';

/** Generic REST contract adapter. A registrar-specific mapping can be supplied without coupling
 * domain business logic to one vendor. No request is made until both URL and API key exist. */
export class HttpRegistrarAdapter implements DomainRegistrarAdapter {
  readonly name = process.env.DOMAIN_REGISTRAR_NAME || 'External Registrar';
  readonly capabilities: DomainProviderCapabilities;
  private readonly baseUrl = process.env.DOMAIN_REGISTRAR_API_URL?.replace(/\/$/, '');
  private readonly apiKey = process.env.DOMAIN_REGISTRAR_API_KEY;

  constructor() {
    const enabled = Boolean(this.baseUrl && this.apiKey);
    this.capabilities = { availability: enabled, registration: enabled, renewal: enabled, transfer: enabled, nameservers: enabled, dnsRecords: enabled };
  }

  private async request(path: string, method: string, body?: unknown): Promise<DomainProviderResult> {
    if (!this.baseUrl || !this.apiKey) return { ok: false, code: 'PROVIDER_NOT_CONFIGURED', message: 'Registrar credentials are not configured.', provider: this.name };
    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method, headers: { Authorization: `Bearer ${this.apiKey}`, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store', signal: AbortSignal.timeout(12_000)
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) return { ok: false, code: 'PROVIDER_ERROR', message: `Registrar returned HTTP ${response.status}.`, provider: this.name };
      return { ok: true, data: payload, provider: this.name };
    } catch {
      return { ok: false, code: 'PROVIDER_ERROR', message: 'Registrar request failed or timed out.', provider: this.name };
    }
  }

  lookupAvailability(domain: string) { return this.request(`/domains/availability?domain=${encodeURIComponent(domain)}`, 'GET'); }
  register(domain: string, years: number, contact: Record<string, string>) { return this.request('/domains/register', 'POST', { domain, years, contact }); }
  renew(domain: string, years: number) { return this.request('/domains/renew', 'POST', { domain, years }); }
  transfer(domain: string, authCode: string) { return this.request('/domains/transfer', 'POST', { domain, authCode }); }
  updateNameservers(domain: string, nameservers: string[]) { return this.request('/domains/nameservers', 'PUT', { domain, nameservers }); }
}

export const domainRegistrar = new HttpRegistrarAdapter();
