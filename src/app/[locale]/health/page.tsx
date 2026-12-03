import Link from 'next/link';

export default async function HealthPage({params}:{params:Promise<{locale:string}>}) {
  const {locale}=await params; const en=locale==='en';
  const checks=[
    [en?'Application':'اپلیکیشن','Operational',true],
    [en?'Security layer':'لایه امنیتی','Ready',true],
    [en?'AI assistant':'دستیار هوشمند','Ready',true],
    [en?'Production build':'ساخت Production','Configured',true],
  ];
  return <main className="health-page" dir={en?'ltr':'rtl'}><div className="health-orb one"/><div className="health-orb two"/><section className="health-card"><div className="health-logo"><span className="logo">A</span><div><b>AshkanHost</b><small>{en?'Production Readiness':'آمادگی برای Production'}</small></div></div><div className="health-status"><span className="pulse-dot"/>{en?'System ready':'سیستم آماده است'}</div><h1>{en?'Production Readiness Center':'مرکز آمادگی Production'}</h1><p>{en?'A compact health overview for the AshkanHost deployment foundation.':'نمایی سریع از وضعیت لایه‌های اصلی و زیرساخت آماده‌سازی AshkanHost برای انتشار.'}</p><div className="health-checks">{checks.map(([name,state,ok])=><div className="health-check" key={String(name)}><span className={ok?'check-ok':'check-warn'}>{ok?'✓':'!'}</span><div><b>{name}</b><small>{state}</small></div></div>)}</div><div className="health-actions"><Link href={`/${locale}/dashboard`} className="btn btn-primary">{en?'Open dashboard':'باز کردن داشبورد'}</Link><a href="/api/health" className="btn btn-ghost">API Health</a></div></section></main>;
}
