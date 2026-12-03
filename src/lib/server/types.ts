export type ApiMeta = { requestId: string; timestamp: string };
export type ApiSuccess<T> = { success: true; data: T; meta: ApiMeta };
export type ApiFailure = { success: false; error: { code: string; message: string; details?: unknown }; meta: ApiMeta };
export type HostingPlan = {
  id: string; slug: string; name: string; description: string;
  monthlyPrice: number; currency: 'USD' | 'IRR'; features: string[]; popular: boolean;
};
export type SupportTicket = {
  id: string; subject: string; department: 'technical' | 'billing' | 'sales';
  priority: 'low' | 'normal' | 'high' | 'urgent'; status: 'open' | 'in_progress' | 'waiting' | 'closed';
  createdAt: string;
};
