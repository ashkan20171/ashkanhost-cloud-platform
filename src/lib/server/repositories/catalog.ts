import type { HostingPlan } from '../types';

// Demo adapter: replace with a PostgreSQL repository when DATABASE_URL is configured.
const plans: HostingPlan[] = [
  { id: 'plan-starter', slug: 'starter', name: 'Starter', description: 'برای وب‌سایت‌های کوچک و شروع حرفه‌ای', monthlyPrice: 4.9, currency: 'USD', features: ['1 Website', '10 GB NVMe', 'Free SSL', 'Daily Backup'], popular: false },
  { id: 'plan-business', slug: 'business', name: 'Business', description: 'برای کسب‌وکارهای در حال رشد', monthlyPrice: 12.9, currency: 'USD', features: ['10 Websites', '50 GB NVMe', 'Free SSL', 'Daily Backup', 'Priority Support'], popular: true },
  { id: 'plan-cloud', slug: 'cloud-pro', name: 'Cloud Pro', description: 'منابع قدرتمند برای پروژه‌های پرترافیک', monthlyPrice: 29.9, currency: 'USD', features: ['Unlimited Websites', '150 GB NVMe', 'Free SSL', 'Advanced Protection', 'Priority Support'], popular: false },
];
export async function listHostingPlans(): Promise<HostingPlan[]> { return plans; }
