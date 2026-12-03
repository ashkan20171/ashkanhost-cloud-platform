import { clearSession } from '@/lib/server/auth';
import { apiOk } from '@/lib/server/http';
export async function POST() { await clearSession(); return apiOk({ loggedOut: true }); }
