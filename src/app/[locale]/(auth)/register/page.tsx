import { AuthForm } from '@/components/auth/AuthForm';
export default async function Register({params}:{params:Promise<{locale:string}>}) { const {locale}=await params; return <main className="auth-page" dir={locale==='en'?'ltr':'rtl'}><AuthForm locale={locale} mode="register"/></main>; }
