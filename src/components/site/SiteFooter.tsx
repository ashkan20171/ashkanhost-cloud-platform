import Link from 'next/link';

export default function SiteFooter({locale}:{locale:string}){
 const en=locale==='en';
 const t=(fa:string,enText:string)=>en?enText:fa;
 return <footer className="mega-footer">
  <div className="footer-grid-bg"/><div className="footer-glow fg-a"/><div className="footer-glow fg-b"/>
  <div className="container">
   <div className="footer-hero">
    <div><Link href={`/${locale}`} className="brand premium-brand"><span className="logo logo-glow">A</span><span>AshkanHost</span></Link><p>{t('مرکز فرماندهی حرفه‌ای برای هاست، دامنه، سرور، امنیت، صورتحساب و هوش مصنوعی.','A premium command center for hosting, domains, servers, security, billing and AI.')}</p></div>
    <div className="footer-status"><i/><span>{t('تمام سیستم‌ها عملیاتی هستند','All systems operational')}</span><b>99.99%</b></div>
   </div>
   <div className="footer-columns">
    <div><h4>{t('پلتفرم','Platform')}</h4><Link href={`/${locale}/hosting`}>{t('هاستینگ','Hosting')}</Link><Link href={`/${locale}/domains`}>{t('دامنه','Domains')}</Link><Link href={`/${locale}/services`}>{t('سرویس‌ها','Services')}</Link><Link href={`/${locale}/reports`}>{t('تحلیل و گزارش','Analytics')}</Link></div>
    <div><h4>{t('منابع','Resources')}</h4><Link href={`/${locale}/support/knowledge-base`}>{t('پایگاه دانش','Knowledge Base')}</Link><Link href={`/${locale}/support`}>{t('مرکز پشتیبانی','Support Center')}</Link><Link href={`/${locale}/ai-chatbot`}>Ashkan AI</Link><Link href={`/${locale}/security`}>{t('مرکز امنیت','Security Center')}</Link></div>
    <div><h4>{t('شرکت','Company')}</h4><Link href={`/${locale}/contact`}>{t('تماس با ما','Contact')}</Link><a href="#">{t('حریم خصوصی','Privacy')}</a><a href="#">{t('قوانین','Terms')}</a><a href="#">{t('وضعیت سرویس','Status')}</a></div>
    <div><h4>{t('شروع سریع','Quick start')}</h4><Link href={`/${locale}/login`}>{t('ورود','Sign in')}</Link><Link href={`/${locale}/register`}>{t('ثبت‌نام','Create account')}</Link><Link href={`/${locale}/dashboard`}>{t('داشبورد','Dashboard')}</Link><Link href={`/${locale}/contact`}>{t('درخواست دمو','Request demo')}</Link></div>
   </div>
   <div className="footer-bottom-x"><span>© {new Date().getFullYear()} AshkanHost — {t('تمامی حقوق محفوظ است.','All rights reserved.')}</span><div className="footer-social-x"><a href="#">X</a><a href="#">in</a><a href="#">GH</a><a href="#">◎</a></div><Link href={en?'/fa':'/en'}>{en?'فارسی / RTL':'English / LTR'} ↗</Link></div>
  </div>
 </footer>;
}
