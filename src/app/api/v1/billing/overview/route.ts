import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { apiError, apiOk } from '@/lib/server/http';

export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const user = await requireSession();
    const [wallet, invoices, payments] = await Promise.all([
      db.query('SELECT currency,balance_minor FROM wallets WHERE user_id=$1', [user.id]),
      db.query(`SELECT id,invoice_number,status,currency,total_minor,paid_minor,due_at,created_at,description FROM invoices WHERE user_id=$1 ORDER BY created_at DESC LIMIT 8`, [user.id]),
      db.query(`SELECT id,provider,status,amount_minor,currency,created_at FROM payment_transactions WHERE user_id=$1 ORDER BY created_at DESC LIMIT 8`, [user.id]),
    ]);
    return apiOk({ wallet: wallet.rows[0] ?? { currency: 'IRR', balance_minor: '0' }, invoices: invoices.rows, transactions: payments.rows });
  } catch (error) { return apiError(error instanceof Error && error.message === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : 'BILLING_UNAVAILABLE', 'Unable to load billing information.', error instanceof Error && error.message === 'UNAUTHENTICATED' ? 401 : 500); }
}
