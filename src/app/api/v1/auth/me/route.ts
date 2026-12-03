import { getSession } from '@/lib/server/auth';
import { apiOk, apiError } from '@/lib/server/http';
export const runtime = 'nodejs';
export async function GET() { const user = await getSession(); return user ? apiOk({ user }) : apiError('UNAUTHENTICATED', 'لطفاً وارد حساب خود شوید.', 401); }
