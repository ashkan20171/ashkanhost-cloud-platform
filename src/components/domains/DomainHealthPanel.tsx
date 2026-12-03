'use client';
import { useState } from 'react';

type Props = { domain: string; locale: string };
export function DomainHealthPanel({ domain, locale }: Props) {
  const en = locale === 'en';
  const [busy, setBusy] = useState<'dns'|'rdap'|null>(null);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  async function run(type: 'dns'|'rdap') {
    setBusy(type); setError(''); setResult(null);
    try {
      const response = await fetch(`/api/v1/customer/domains/${encodeURIComponent(domain)}/checks`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || data.error || 'CHECK_FAILED');
      setResult({ type, ...data });
    } catch (e: any) { setError(e.message || 'CHECK_FAILED'); }
    finally { setBusy(null); }
  }
  return <section className="panel premium-panel domain-health-panel">
    <div className="panel-head"><div><span className="eyebrow">Domain Intelligence</span><h2>{en ? 'Live domain health' : 'بررسی سلامت زنده دامنه'}</h2></div><span className="panel-badge">RDAP · DNS</span></div>
    <p className="muted">{en ? 'Query public DNS resolvers and the RDAP registry directory. Results are live observations, not registrar actions.' : 'وضعیت DNS عمومی و اطلاعات ثبتی RDAP را بررسی کنید. این نتایج مشاهده زنده هستند و عملیات ثبتی محسوب نمی‌شوند.'}</p>
    <div className="domain-health-actions"><button className="btn btn-primary" onClick={() => run('dns')} disabled={!!busy}>{busy === 'dns' ? '…' : en ? 'Run DNS check' : 'بررسی DNS'}</button><button className="btn btn-ghost" onClick={() => run('rdap')} disabled={!!busy}>{busy === 'rdap' ? '…' : en ? 'Lookup RDAP' : 'استعلام RDAP'}</button></div>
    {error && <p className="health-error">{en ? 'Check failed:' : 'بررسی ناموفق:'} {error}</p>}
    {result && <div className="health-result"><div className="health-result-head"><strong>{result.type.toUpperCase()}</strong><span className={`status ${result.status}`}>{result.status}</span></div><pre>{JSON.stringify(result.result, null, 2)}</pre></div>}
  </section>;
}
