import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

export type PaymentIntentInput = { amountMinor: number; currency: string; reference: string; callbackUrl: string; description?: string };
export type PaymentIntent = { provider: string; status: 'pending'; redirectUrl: string | null; providerReference: string | null; instructions: string };
export type VerifiedWebhook = { verified: boolean; eventKey: string; providerReference: string; status: 'succeeded' | 'failed' };
export interface PaymentGateway {
  createIntent(input: PaymentIntentInput): Promise<PaymentIntent>;
  verifyWebhook(rawBody: string, signature: string | null): Promise<VerifiedWebhook>;
}

/** Generic hosted-checkout adapter. The remote endpoint contract is intentionally explicit and provider-neutral. */
export class HmacHttpGateway implements PaymentGateway {
  readonly provider = process.env.PAYMENT_PROVIDER_NAME || 'hmac-http';
  private endpoint = process.env.PAYMENT_GATEWAY_CREATE_URL || '';
  private secret = process.env.PAYMENT_GATEWAY_SECRET || '';
  async createIntent(input: PaymentIntentInput): Promise<PaymentIntent> {
    if (!this.endpoint || this.secret.length < 32) return { provider: this.provider, status: 'pending', redirectUrl: null, providerReference: null, instructions: 'Gateway is not configured. Set PAYMENT_GATEWAY_CREATE_URL and PAYMENT_GATEWAY_SECRET.' };
    const response = await fetch(this.endpoint, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.PAYMENT_GATEWAY_API_KEY || ''}`, 'idempotency-key': input.reference }, body: JSON.stringify({ amount: input.amountMinor, currency: input.currency, orderId: input.reference, callbackUrl: input.callbackUrl, description: input.description || 'AshkanHost invoice payment' }), cache: 'no-store', signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`GATEWAY_CREATE_FAILED_${response.status}`);
    const data = await response.json() as { redirectUrl?: unknown; paymentUrl?: unknown; reference?: unknown; paymentId?: unknown };
    const redirectUrl = typeof data.redirectUrl === 'string' ? data.redirectUrl : typeof data.paymentUrl === 'string' ? data.paymentUrl : null;
    const providerReference = typeof data.reference === 'string' ? data.reference : typeof data.paymentId === 'string' ? data.paymentId : null;
    if (!redirectUrl || !providerReference || !/^https:\/\//i.test(redirectUrl)) throw new Error('GATEWAY_RESPONSE_INVALID');
    return { provider: this.provider, status: 'pending', redirectUrl, providerReference, instructions: 'Continue to the payment provider to complete checkout.' };
  }
  async verifyWebhook(rawBody: string, signature: string | null): Promise<VerifiedWebhook> {
    if (this.secret.length < 32 || !signature) return { verified: false, eventKey: '', providerReference: '', status: 'failed' };
    const expected = createHmac('sha256', this.secret).update(rawBody).digest('hex');
    const supplied = signature.replace(/^sha256=/i, '').trim().toLowerCase();
    const a = Buffer.from(expected, 'hex'); const b = Buffer.from(supplied, 'hex');
    if (a.length !== b.length || !timingSafeEqual(a, b)) return { verified: false, eventKey: '', providerReference: '', status: 'failed' };
    let payload: Record<string, unknown>;
    try { payload = JSON.parse(rawBody) as Record<string, unknown>; } catch { return { verified: false, eventKey: '', providerReference: '', status: 'failed' }; }
    const eventKey = typeof payload.eventId === 'string' ? payload.eventId : typeof payload.id === 'string' ? payload.id : '';
    const providerReference = typeof payload.reference === 'string' ? payload.reference : typeof payload.paymentId === 'string' ? payload.paymentId : '';
    const status = payload.status === 'paid' || payload.status === 'succeeded' || payload.status === 'success' ? 'succeeded' : payload.status === 'failed' || payload.status === 'cancelled' ? 'failed' : null;
    return { verified: Boolean(eventKey && providerReference && status), eventKey, providerReference, status: status || 'failed' };
  }
}
export class UnconfiguredGateway implements PaymentGateway {
  async createIntent(): Promise<PaymentIntent> { return { provider: 'unconfigured', status: 'pending', redirectUrl: null, providerReference: null, instructions: 'No payment provider is configured. Live payments are disabled.' }; }
  async verifyWebhook(): Promise<VerifiedWebhook> { return { verified: false, eventKey: '', providerReference: '', status: 'failed' }; }
}
export function getPaymentGateway(): PaymentGateway {
  return process.env.PAYMENT_GATEWAY_CREATE_URL && process.env.PAYMENT_GATEWAY_SECRET ? new HmacHttpGateway() : new UnconfiguredGateway();
}
