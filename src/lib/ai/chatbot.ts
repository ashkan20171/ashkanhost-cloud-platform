export type ChatMessage = { id: string; role: 'user' | 'assistant'; textFa: string; textEn: string; time: string };

export const quickPrompts = [
  { id: 'ssl', fa: 'مشکل SSL دارم', en: 'I have an SSL problem' },
  { id: 'dns', fa: 'چطور DNS را تنظیم کنم؟', en: 'How do I configure DNS?' },
  { id: 'invoice', fa: 'چطور صورتحساب را پرداخت کنم؟', en: 'How do I pay an invoice?' },
  { id: 'ticket', fa: 'می‌خواهم تیکت ثبت کنم', en: 'I want to open a ticket' },
];

export const initialMessages: ChatMessage[] = [
  { id: 'welcome', role: 'assistant', textFa: 'سلام! من دستیار هوشمند AshkanHost هستم. درباره هاست، دامنه، DNS، صورتحساب و پشتیبانی هر سؤالی دارید بپرسید.', textEn: 'Hi! I am the AshkanHost AI assistant. Ask me anything about hosting, domains, DNS, billing, or support.', time: '09:00' },
];

export function getDemoReply(message: string, en: boolean) {
  const q = message.toLowerCase();
  if (q.includes('ssl') || q.includes('گواهی') || q.includes('https')) return en
    ? 'For SSL issues, first verify that the domain points to the correct server and DNS has propagated. You can also review our “Fix common SSL issues” guide.'
    : 'برای مشکل SSL ابتدا بررسی کنید دامنه به سرور صحیح اشاره کند و DNS کامل منتشر شده باشد. همچنین می‌توانید راهنمای «رفع خطاهای رایج SSL» را در پایگاه دانش ببینید.';
  if (q.includes('dns') || q.includes('nameserver') || q.includes('دی‌ان‌اس')) return en
    ? 'Open your domain page, review the required nameservers, then manage A, CNAME and MX records carefully. DNS changes may need time to propagate.'
    : 'وارد صفحه دامنه شوید، Nameserverهای موردنیاز را بررسی کنید و سپس رکوردهای A، CNAME و MX را با دقت مدیریت کنید. انتشار تغییرات DNS ممکن است کمی زمان ببرد.';
  if (q.includes('invoice') || q.includes('صورتحساب') || q.includes('پرداخت')) return en
    ? 'Go to Billing → Invoices, open the outstanding invoice and choose an available payment method. After payment, verify the invoice and service status.'
    : 'به بخش مالی ← صورتحساب‌ها بروید، صورتحساب باز را انتخاب کنید و روش پرداخت را مشخص کنید. بعد از پرداخت، وضعیت صورتحساب و سرویس را بررسی کنید.';
  if (q.includes('ticket') || q.includes('تیکت')) return en
    ? 'You can create a support ticket from Support → New Ticket. Include the service, priority and a clear description so the team can respond faster.'
    : 'از بخش پشتیبانی ← تیکت جدید می‌توانید درخواست خود را ثبت کنید. سرویس، اولویت و توضیح دقیق را وارد کنید تا تیم پشتیبانی سریع‌تر پاسخ دهد.';
  return en
    ? 'I can help with hosting, domains, DNS, SSL, billing and support. Try one of the quick questions below, or tell me exactly what you are trying to do.'
    : 'من می‌توانم درباره هاست، دامنه، DNS، SSL، صورتحساب و پشتیبانی راهنمایی کنم. یکی از پرسش‌های سریع زیر را انتخاب کنید یا دقیقاً بگویید چه کاری می‌خواهید انجام دهید.';
}
