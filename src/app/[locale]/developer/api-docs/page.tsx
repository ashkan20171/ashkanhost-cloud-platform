'use client';
import { useMemo, useState } from 'react';

const endpoints = [
  { method: 'GET', path: '/api/v1/developer/me', titleFa: 'اطلاعات کلید و حساب', titleEn: 'Developer identity', scope: 'read' },
  { method: 'GET', path: '/api/v1/developer/usage', titleFa: 'آمار مصرف API', titleEn: 'Usage analytics', scope: 'session' },
  { method: 'GET', path: '/api/v1/customer/api-keys', titleFa: 'فهرست کلیدها', titleEn: 'List API keys', scope: 'session' },
  { method: 'POST', path: '/api/v1/customer/api-keys', titleFa: 'ساخت کلید جدید', titleEn: 'Create API key', scope: 'session' },
  { method: 'DELETE', path: '/api/v1/customer/api-keys', titleFa: 'لغو کلید', titleEn: 'Revoke API key', scope: 'session' },
];

export default function ApiDocsPage({ params }: { params: Promise<{ locale: string }> }) {
  const [locale, setLocale] = useState('fa');
  const fa = locale !== 'en';
  useState(() => { params.then((p) => setLocale(p.locale)); });
  const [key, setKey] = useState('');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const base = typeof window !== 'undefined' ? window.location.origin : '';
  const curl = useMemo(() => `curl -H "Authorization: Bearer ah_live_..." ${base}/api/v1/developer/me`, [base]);

  async function tryRequest() {
    if (!key.trim()) return;
    setBusy(true); setResult('');
    try {
      const r = await fetch('/api/v1/developer/me', { headers: { Authorization: `Bearer ${key.trim()}` } });
      setResult(JSON.stringify({ status: r.status, data: await r.json() }, null, 2));
    } catch { setResult(JSON.stringify({ error: fa ? 'اتصال ناموفق بود.' : 'Request failed.' }, null, 2)); }
    finally { setBusy(false); }
  }

  return <main className="mx-auto max-w-7xl px-6 py-10">
    <div className="rounded-[2rem] border border-cyan-300/10 bg-gradient-to-br from-cyan-400/10 via-slate-950 to-violet-500/10 p-8 shadow-2xl">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div><p className="text-sm font-bold tracking-[.22em] text-cyan-300">ASHKANHOST API</p><h1 className="mt-3 text-4xl font-black tracking-tight">{fa ? 'مستندات و API Explorer' : 'API Documentation & Explorer'}</h1><p className="mt-3 max-w-3xl text-slate-300">{fa ? 'مستندات رسمی، OpenAPI و ابزار تست سریع برای ساخت Integrationهای امن با AshkanHost.' : 'Official documentation, OpenAPI and a quick tester for secure AshkanHost integrations.'}</p></div>
        <a href="/api/openapi" target="_blank" className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-bold text-white hover:bg-white/10">OpenAPI JSON ↗</a>
      </div>
    </div>

    <section className="mt-8 grid gap-5 lg:grid-cols-[1.4fr_.8fr]">
      <div className="space-y-4">
        {endpoints.map((e) => <article key={`${e.method}-${e.path}`} className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 shadow-xl"><div className="flex flex-wrap items-center gap-3"><span className="rounded-lg bg-cyan-300/10 px-2.5 py-1 text-xs font-black text-cyan-300">{e.method}</span><code className="text-sm text-slate-200">{e.path}</code><span className="ml-auto rounded-full bg-white/5 px-3 py-1 text-xs text-slate-400">{e.scope}</span></div><h2 className="mt-4 text-lg font-bold">{fa ? e.titleFa : e.titleEn}</h2><p className="mt-2 text-sm text-slate-400">{fa ? 'احراز هویت با Session یا Bearer API Key بر اساس Endpoint انجام می‌شود.' : 'Authentication uses the web session or a Bearer API key depending on the endpoint.'}</p></article>)}
      </div>
      <aside className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 shadow-xl h-fit"><h2 className="text-xl font-black">{fa ? 'تست API' : 'API Explorer'}</h2><p className="mt-2 text-sm text-slate-400">{fa ? 'کلید واقعی خود را فقط در محیط امن وارد کنید. این صفحه آن را ذخیره نمی‌کند.' : 'Use a real key only in a trusted environment. This page does not persist it.'}</p><label className="mt-5 block text-sm font-semibold text-slate-300">Bearer API Key</label><input value={key} onChange={e=>setKey(e.target.value)} type="password" autoComplete="off" placeholder="ah_live_..." className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-300/50"/><button onClick={tryRequest} disabled={busy || !key.trim()} className="mt-3 w-full rounded-2xl bg-cyan-300 px-4 py-3 font-black text-slate-950 disabled:opacity-40">{busy ? '…' : (fa ? 'اجرای GET /developer/me' : 'Run GET /developer/me')}</button>{result && <pre className="mt-4 max-h-80 overflow-auto rounded-2xl bg-black/40 p-4 text-xs text-cyan-100">{result}</pre>}<h3 className="mt-7 text-sm font-bold">cURL</h3><pre className="mt-2 overflow-auto rounded-2xl bg-black/40 p-4 text-xs text-slate-300">{curl}</pre></aside>
    </section>

    <section className="mt-8 rounded-3xl border border-white/10 bg-white/[.03] p-6"><h2 className="text-xl font-black">{fa ? 'Rate Limits و پاسخ‌ها' : 'Rate limits & responses'}</h2><div className="mt-4 grid gap-4 md:grid-cols-3"><div className="rounded-2xl bg-white/5 p-4"><div className="font-bold">X-RateLimit-Limit</div><div className="mt-1 text-sm text-slate-400">{fa ? 'سقف درخواست در پنجره فعلی' : 'Request allowance for the current window.'}</div></div><div className="rounded-2xl bg-white/5 p-4"><div className="font-bold">X-RateLimit-Remaining</div><div className="mt-1 text-sm text-slate-400">{fa ? 'تعداد درخواست باقی‌مانده' : 'Remaining requests.'}</div></div><div className="rounded-2xl bg-white/5 p-4"><div className="font-bold">429 Too Many Requests</div><div className="mt-1 text-sm text-slate-400">{fa ? 'هنگام عبور از سقف نرخ' : 'Returned when the allowance is exhausted.'}</div></div></div></section>
  </main>;
}
