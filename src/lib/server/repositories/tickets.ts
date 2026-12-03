import type { SupportTicket } from '../types';

// In-memory demo repository. Data resets when the server process restarts.
const tickets: SupportTicket[] = [
  { id: 'TCK-1042', subject: 'بررسی اتصال دامنه', department: 'technical', priority: 'normal', status: 'in_progress', createdAt: '2026-11-26T09:30:00.000Z' },
  { id: 'TCK-1041', subject: 'سؤال درباره صورتحساب', department: 'billing', priority: 'low', status: 'waiting', createdAt: '2026-11-25T14:10:00.000Z' },
];
export async function listTickets(): Promise<SupportTicket[]> { return [...tickets]; }
export async function createTicket(input: Omit<SupportTicket, 'id' | 'createdAt' | 'status'>): Promise<SupportTicket> {
  const ticket: SupportTicket = { ...input, id: `TCK-${Date.now().toString().slice(-7)}`, createdAt: new Date().toISOString(), status: 'open' };
  tickets.unshift(ticket);
  return ticket;
}
