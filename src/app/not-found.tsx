import Link from 'next/link';
export default function NotFound(){return <main className="error-page"><div className="error-glow"/><div className="error-card"><span className="error-code">404</span><h1>صفحه پیدا نشد</h1><p>آدرس موردنظر وجود ندارد یا جابه‌جا شده است.</p><Link className="btn btn-primary" href="/fa">بازگشت به AshkanHost</Link></div></main>}
