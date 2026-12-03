export type NotificationType = 'payment' | 'service' | 'ticket' | 'domain' | 'security' | 'system';

export type Notification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  time: string;
  read: boolean;
  href: string;
};

export const demoNotifications: Notification[] = [
  { id: 'n-1001', type: 'payment', title: 'پرداخت با موفقیت ثبت شد', body: 'صورتحساب INV-1048 پرداخت و سرویس شما تمدید شد.', time: '۱۰ دقیقه پیش', read: false, href: '/billing/invoices/INV-1048' },
  { id: 'n-1002', type: 'service', title: 'سرویس هاست شما فعال است', body: 'پلن Business با موفقیت فعال شد و آماده استفاده است.', time: '۱ ساعت پیش', read: false, href: '/services/business' },
  { id: 'n-1003', type: 'ticket', title: 'پاسخ جدید برای تیکت #2048', body: 'تیم پشتیبانی پاسخ جدیدی برای درخواست شما ارسال کرده است.', time: '۳ ساعت پیش', read: false, href: '/support/tickets/2048' },
  { id: 'n-1004', type: 'domain', title: 'زمان تمدید دامنه نزدیک است', body: 'دامنه example.ir تا ۷ روز دیگر منقضی می‌شود.', time: 'امروز', read: true, href: '/domains/example.ir' },
  { id: 'n-1005', type: 'security', title: 'ورود جدید به حساب', body: 'یک ورود جدید از دستگاه Windows ثبت شد.', time: 'دیروز', read: true, href: '/dashboard' },
  { id: 'n-1006', type: 'system', title: 'به‌روزرسانی AshkanHost', body: 'نسخه جدید پنل با بهبود عملکرد و امنیت منتشر شد.', time: '۲ روز پیش', read: true, href: '/dashboard' },
];

export const notificationPreferences = [
  { id: 'service', title: 'وضعیت سرویس‌ها', description: 'فعال‌سازی، تعلیق، تمدید و تغییر وضعیت سرویس‌ها', email: true, push: true },
  { id: 'billing', title: 'صورتحساب و پرداخت', description: 'ایجاد صورتحساب، پرداخت موفق و یادآوری سررسید', email: true, push: true },
  { id: 'ticket', title: 'پشتیبانی و تیکت‌ها', description: 'پاسخ تیم پشتیبانی و تغییر وضعیت تیکت', email: true, push: false },
  { id: 'domain', title: 'دامنه و DNS', description: 'تمدید دامنه، انقضا و هشدارهای DNS', email: true, push: true },
  { id: 'security', title: 'امنیت حساب', description: 'ورودهای جدید و رویدادهای امنیتی مهم', email: true, push: true },
  { id: 'marketing', title: 'اطلاع‌رسانی و پیشنهادها', description: 'پیشنهادهای ویژه، محصولات جدید و اخبار', email: false, push: false },
];
