import 'server-only';
import { requireSession } from './auth';
import { hasPermission, type Permission } from '@/lib/auth/rbac';

export async function requirePermission(permission: Permission) {
  const user = await requireSession();
  if (!hasPermission(user.role, permission)) throw new Error('FORBIDDEN');
  return user;
}
