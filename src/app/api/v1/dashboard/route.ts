import { apiOk } from '@/lib/server/http';
import { listTickets } from '@/lib/server/repositories/tickets';
import { listHostingPlans } from '@/lib/server/repositories/catalog';

export const dynamic = 'force-dynamic';
export async function GET() {
  const [tickets, plans] = await Promise.all([listTickets(), listHostingPlans()]);
  return apiOk({
    metrics: [
      { key: 'activeServices', value: 8, change: 12.5 },
      { key: 'openTickets', value: tickets.filter((ticket) => ticket.status !== 'closed').length, change: -8.2 },
      { key: 'availablePlans', value: plans.length, change: 0 },
      { key: 'uptime', value: 99.99, unit: '%' },
    ],
    recentTickets: tickets.slice(0, 5),
    generatedAt: new Date().toISOString(),
    source: 'demo-adapter',
  });
}
