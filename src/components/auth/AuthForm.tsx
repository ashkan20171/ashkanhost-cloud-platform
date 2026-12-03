'use client';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export function AuthForm({ locale, mode }: { locale: string; mode: 'login'|'register' }) {
  const en = locale === 'en';
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const [requires2fa, setRequires2fa] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setLoading(true); setMessage(''); setError(false);
    const form = new FormData(e.currentTarget);
    const payload = { name: String(form.get('name') || ''), email: String(form.get('email') || ''), password: String(form.get('password') || ''), otp: String(form.get('otp') || '') };
    try {
      const response = await fetch(`/api/v1/auth/${mode}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept-Language': locale }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (result.requires2fa) { setRequires2fa(true); throw new Error(en ? 'Enter your 6-digit authenticator code.' : 'کد ۶ رقمی برنامه احراز هویت را وارد کنید.'); }
      if (!response.ok || !result.success) throw new Error(result.error?.message || (en ? 'Authentication failed.' : 'احراز هویت انجام نشد.'));
      setMessage(en ? 'Authentication successful. Redirecting…' : 'ورود با موفقیت انجام شد. در حال انتقال…');
      router.replace(`/${locale}/dashboard`); router.refresh();
    } catch (err) { setError(true); setMessage(err instanceof Error ? err.message : (en ? 'Unexpected error.' : 'خطای غیرمنتظره رخ داد.')); }
    finally { setLoading(false); }
  };
  return <div className="auth-card">
    <div className="auth-brand"><span className="logo">A</span><div><strong>AshkanHost</strong><small>{en?'Hosting platform':'پلتفرم هاستینگ'}</small></div></div>
    <h1>{mode==='login' ? (en?'Welcome back':'خوش آمدید') : (en?'Create your account':'ساخت حساب کاربری')}</h1>
    <p className="muted">{mode==='login' ? (en?'Sign in to manage your hosting services.':'برای مدیریت سرویس‌های خود وارد شوید.') : (en?'Create an account to start managing your services.':'برای شروع مدیریت سرویس‌ها حساب بسازید.')}</p>
    <form onSubmit={submit} className="auth-form">
      {mode==='register' && <label>{en?'Full name':'نام و نام خانوادگی'}<input name="name" autoComplete="name" required minLength={2} maxLength={120} placeholder={en?'Your name':'نام شما'} /></label>}
      <label>{en?'Email':'ایمیل'}<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label>
      <label>{en?'Password':'رمز عبور'}<input name="password" type="password" autoComplete={mode==='login'?'current-password':'new-password'} required minLength={mode==='login'?1:10} maxLength={128} placeholder={en?(mode==='login'?'Your password':'At least 10 characters'):(mode==='login'?'رمز عبور':'حداقل ۱۰ کاراکتر')} /></label>
      {mode==='login' && requires2fa && <label>{en?'Authenticator code':'کد احراز هویت'}<input name="otp" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required placeholder="123456" /></label>}
      {mode==='login' && <div className="auth-row"><label className="check"><input type="checkbox"/> {en?'Remember me':'مرا به خاطر بسپار'}</label><a href="#">{en?'Forgot password?':'رمز عبور را فراموش کرده‌اید؟'}</a></div>}
      <button className="btn btn-primary full" disabled={loading}>{loading ? '...' : (mode==='login' ? (en?'Sign in':'ورود') : (en?'Create account':'ایجاد حساب'))}</button>
      {message && <div className={error?'error-box':'success-box'} role="status">{message}</div>}
    </form>
    <div className="auth-switch">{mode==='login' ? (en?'New here?':'حساب ندارید؟') : (en?'Already have an account?':'قبلاً حساب ساخته‌اید؟')} <Link href={`/${locale}/${mode==='login'?'register':'login'}`}>{mode==='login' ? (en?'Create account':'ثبت‌نام') : (en?'Sign in':'ورود')}</Link></div>
  </div>;
}
