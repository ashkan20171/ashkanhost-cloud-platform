export const roles = ['customer','support','sales','finance','server_manager','content_manager','admin','super_admin'] as const;
export type Role = typeof roles[number];
export type Permission =
  | 'dashboard.view' | 'services.view' | 'billing.view' | 'billing.manage'
  | 'tickets.view' | 'tickets.manage' | 'servers.view' | 'servers.manage'
  | 'customers.view' | 'customers.manage' | 'users.manage' | 'roles.manage' | 'settings.manage';

export const rolePermissions: Record<Role, Permission[]> = {
  customer: ['dashboard.view','services.view','billing.view','tickets.view'],
  support: ['dashboard.view','services.view','tickets.view','tickets.manage','customers.view'],
  sales: ['dashboard.view','services.view','customers.view','customers.manage','billing.view'],
  finance: ['dashboard.view','billing.view','billing.manage','customers.view'],
  server_manager: ['dashboard.view','services.view','servers.view','servers.manage'],
  content_manager: ['dashboard.view','settings.manage'],
  admin: ['dashboard.view','services.view','billing.view','billing.manage','tickets.view','tickets.manage','servers.view','servers.manage','customers.view','customers.manage','users.manage'],
  super_admin: ['dashboard.view','services.view','billing.view','billing.manage','tickets.view','tickets.manage','servers.view','servers.manage','customers.view','customers.manage','users.manage','roles.manage','settings.manage'],
};

export function hasPermission(role: Role, permission: Permission) {
  return rolePermissions[role].includes(permission);
}
