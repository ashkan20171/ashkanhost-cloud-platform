import type { Role } from './rbac';

export type SessionUser = { id: string; name: string; email: string; role: Role };

export const demoUsers: SessionUser[] = [
  { id: 'u-001', name: 'Ashkan Admin', email: 'admin@ashkanhost.local', role: 'super_admin' },
  { id: 'u-002', name: 'Support Agent', email: 'support@ashkanhost.local', role: 'support' },
  { id: 'u-003', name: 'Customer Demo', email: 'customer@ashkanhost.local', role: 'customer' },
];
