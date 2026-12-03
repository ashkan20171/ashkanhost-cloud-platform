import SiteFooter from '@/components/site/SiteFooter';
import type { Metadata } from 'next';
import PwaRegister from '@/components/pwa/PwaRegister';

export async function generateMetadata({params}:{params:Promise<{locale:string}>}): Promise<Metadata> {
 const {locale}=await params;
 const en=locale==='en';
 return {
   title: en ? 'Smart Cloud Hosting' : 'هاستینگ ابری هوشمند',
   description: en ? 'Premium hosting, domains, infrastructure, security, billing and AI in one control plane.' : 'هاست، دامنه، زیرساخت، امنیت، صورتحساب و هوش مصنوعی در یک پنل حرفه‌ای و یکپارچه.',
   alternates: {
     languages: {
       fa: '/fa',
       en: '/en',
     },
   },
 };
}

export default async function LocaleLayout({children,params}:{children:React.ReactNode;params:Promise<{locale:string}>}){
 const {locale}=await params;
 return <div className="locale-shell">{children}<SiteFooter locale={locale}/><PwaRegister locale={locale}/></div>;
}
