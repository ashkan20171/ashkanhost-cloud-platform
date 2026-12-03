export type DomainProviderCapabilities = {
  availability: boolean; registration: boolean; renewal: boolean; transfer: boolean;
  nameservers: boolean; dnsRecords: boolean;
};

export type DomainProviderResult<T = unknown> =
  | { ok: true; data: T; provider: string }
  | { ok: false; code: 'PROVIDER_NOT_CONFIGURED' | 'PROVIDER_ERROR'; message: string; provider: string };

export interface DomainRegistrarAdapter {
  readonly name: string;
  readonly capabilities: DomainProviderCapabilities;
  lookupAvailability(domain: string): Promise<DomainProviderResult>;
  register(domain: string, years: number, contact: Record<string, string>): Promise<DomainProviderResult>;
  renew(domain: string, years: number): Promise<DomainProviderResult>;
  transfer(domain: string, authCode: string): Promise<DomainProviderResult>;
  updateNameservers(domain: string, nameservers: string[]): Promise<DomainProviderResult>;
}
