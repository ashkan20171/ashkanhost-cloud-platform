import { apiOk } from '@/lib/server/http';
import { listHostingPlans } from '@/lib/server/repositories/catalog';

export const dynamic = 'force-dynamic';
export async function GET() {
  const plans = await listHostingPlans();
  return apiOk({ plans, total: plans.length });
}
