export type KnowledgeCategory = 'hosting' | 'domains' | 'billing' | 'security' | 'email' | 'account';

export type KnowledgeArticle = {
  slug: string;
  category: KnowledgeCategory;
  titleFa: string;
  titleEn: string;
  excerptFa: string;
  excerptEn: string;
  bodyFa: string[];
  bodyEn: string[];
  popular?: boolean;
  updated: string;
};

export const knowledgeCategories = [
  { id: 'all', fa: 'همه', en: 'All' },
  { id: 'hosting', fa: 'هاست و سرویس', en: 'Hosting' },
  { id: 'domains', fa: 'دامنه و DNS', en: 'Domains & DNS' },
  { id: 'billing', fa: 'مالی و پرداخت', en: 'Billing' },
  { id: 'security', fa: 'امنیت', en: 'Security' },
  { id: 'email', fa: 'ایمیل', en: 'Email' },
  { id: 'account', fa: 'حساب کاربری', en: 'Account' },
] as const;

export const knowledgeArticles: KnowledgeArticle[] = [
  { slug:'connect-domain', category:'domains', titleFa:'اتصال دامنه به AshkanHost', titleEn:'Connect your domain to AshkanHost', excerptFa:'Nameserver و رکوردهای DNS را برای اتصال صحیح دامنه تنظیم کنید.', excerptEn:'Configure nameservers and DNS records for a reliable domain connection.', popular:true, updated:'2026-11-27', bodyFa:['ابتدا دامنه را در پنل AshkanHost اضافه کنید و وضعیت مالکیت آن را بررسی کنید.','در پنل ثبت‌کننده دامنه، Nameserverهای اعلام‌شده توسط AshkanHost را وارد کنید. انتشار DNS ممکن است کمی زمان ببرد.','پس از انتشار، رکوردهای A، CNAME و MX را فقط در صورت نیاز سرویس خود تغییر دهید.'], bodyEn:['Add the domain in AshkanHost and verify its ownership status.','At your registrar, replace the nameservers with the nameservers provided by AshkanHost. DNS propagation can take some time.','After propagation, change A, CNAME and MX records only when required by your services.'] },
  { slug:'ssl-troubleshooting', category:'security', titleFa:'رفع خطاهای رایج SSL', titleEn:'Fix common SSL issues', excerptFa:'خطاهای HTTPS، گواهی منقضی و فعال‌سازی SSL را بررسی کنید.', excerptEn:'Troubleshoot HTTPS errors, expired certificates and SSL activation.', popular:true, updated:'2026-11-25', bodyFa:['مطمئن شوید دامنه به سرور صحیح اشاره می‌کند و رکوردهای DNS کامل منتشر شده‌اند.','اگر گواهی منقضی شده، وضعیت Auto SSL و اعتبار دامنه را بررسی کنید.','بعد از اصلاح DNS، کش مرورگر و CDN را پاک کنید و دوباره HTTPS را تست کنید.'], bodyEn:['Make sure the domain points to the correct server and DNS records have propagated.','If the certificate is expired, check Auto SSL and domain validation status.','After DNS changes, clear browser/CDN cache and test HTTPS again.'] },
  { slug:'business-email', category:'email', titleFa:'ساخت ایمیل سازمانی', titleEn:'Create a business mailbox', excerptFa:'Mailbox بسازید و تنظیمات SMTP و IMAP را برای کلاینت ایمیل انجام دهید.', excerptEn:'Create a mailbox and configure SMTP and IMAP for your email client.', popular:true, updated:'2026-11-22', bodyFa:['از بخش ایمیل، دامنه و نام صندوق را انتخاب کنید و یک رمز عبور امن بسازید.','برای دریافت ایمیل از IMAP و برای ارسال از SMTP استفاده کنید.','رکوردهای MX و SPF را مطابق راهنمای سرویس تنظیم کنید تا تحویل ایمیل بهتر شود.'], bodyEn:['From Email, select the domain and mailbox name and create a strong password.','Use IMAP for incoming mail and SMTP for outgoing mail.','Configure MX and SPF records according to the service guide for better delivery.'] },
  { slug:'hosting-backups', category:'hosting', titleFa:'پشتیبان‌گیری از هاست', titleEn:'Back up your hosting', excerptFa:'Backup زمان‌بندی‌شده بسازید و در صورت نیاز اطلاعات را بازیابی کنید.', excerptEn:'Schedule backups and restore your hosting data when needed.', updated:'2026-11-20', bodyFa:['از بخش Backup یک برنامه روزانه یا هفتگی انتخاب کنید.','نسخه‌های پشتیبان را با توجه به فضای مصرفی و اهمیت داده نگهداری کنید.','قبل از بازیابی، زمان نسخه پشتیبان و دامنه اثرگذاری Restore را بررسی کنید.'], bodyEn:['Choose a daily or weekly schedule from Backup.','Keep backup versions according to storage capacity and data criticality.','Before restoring, verify the backup timestamp and restore scope.'] },
  { slug:'invoice-payment', category:'billing', titleFa:'پرداخت صورتحساب و مشاهده تراکنش‌ها', titleEn:'Pay invoices and view transactions', excerptFa:'صورتحساب‌ها، وضعیت پرداخت و سوابق تراکنش را مدیریت کنید.', excerptEn:'Manage invoices, payment status and transaction history.', updated:'2026-11-18', bodyFa:['از بخش Billing صورتحساب باز را انتخاب کنید و روش پرداخت را مشخص کنید.','پس از پرداخت موفق، وضعیت صورتحساب و تمدید سرویس را بررسی کنید.','برای پیگیری پرداخت‌ها، تاریخچه Transactions مرجع اصلی شماست.'], bodyEn:['Open an outstanding invoice from Billing and choose a payment method.','After a successful payment, verify invoice status and service renewal.','Use Transactions as the source of truth for payment history.'] },
  { slug:'secure-account', category:'account', titleFa:'ایمن‌سازی حساب کاربری', titleEn:'Secure your account', excerptFa:'رمز عبور قوی، نشست‌ها و اعلان‌های امنیتی را مدیریت کنید.', excerptEn:'Manage strong passwords, sessions and security notifications.', popular:true, updated:'2026-11-15', bodyFa:['رمز عبور طولانی و منحصربه‌فرد استفاده کنید و آن را با دیگران به اشتراک نگذارید.','اعلان‌های ورود جدید را فعال نگه دارید و فعالیت‌های غیرعادی را بررسی کنید.','در صورت مشاهده ورود ناشناس، رمز عبور را فوراً تغییر دهید و نشست‌های مشکوک را خاتمه دهید.'], bodyEn:['Use a long, unique password and never share it.','Keep new-login alerts enabled and review unusual activity.','If you see an unknown login, change the password immediately and terminate suspicious sessions.'] },
];

export function getKnowledgeArticle(slug: string) { return knowledgeArticles.find(article => article.slug === slug); }
