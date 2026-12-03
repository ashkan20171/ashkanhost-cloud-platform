import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { apiError, apiOk } from '@/lib/server/http';
export const dynamic='force-dynamic';
export async function GET(){try{const user=await requireSession();const result=await db.query(`SELECT id,invoice_id,provider,provider_reference,status,amount_minor,currency,failure_reason,created_at,verified_at FROM payment_transactions WHERE user_id=$1 ORDER BY created_at DESC LIMIT 100`,[user.id]);return apiOk(result.rows);}catch(error){return apiError('TRANSACTIONS_UNAVAILABLE','Unable to load transactions.',error instanceof Error&&error.message==='UNAUTHENTICATED'?401:500);}}
