import Link from 'next/link';
import {customerSeries,kpis,revenueSeries,serviceMix,supportMetrics} from '@/lib/reports';

export default async function Reports({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params; const en=locale==='en';
 const maxRevenue=Math.max(...revenueSeries.map(x=>x[2]));
 return <main className="reports-page" dir={en?'ltr':'rtl'}>
  <div className="reports-shell">
   <aside className="reports-side"><Link href={`/${locale}/admin`} className="reports-brand"><span className="logo">A</span><span>AshkanHost<small>Reports & Analytics</small></span></Link>
    <nav><Link className="reports-link active" href={`/${locale}/reports`}>📊 {en?'Overview':'نمای کلی'}</Link><Link className="reports-link" href={`/${locale}/reports/revenue`}>💰 {en?'Revenue':'درآمد'}</Link><Link className="reports-link" href={`/${locale}/reports/customers`}>👥 {en?'Customers':'مشتریان'}</Link><Link className="reports-link" href={`/${locale}/reports/services`}>🖥️ {en?'Services':'سرویس‌ها'}</Link><Link className="reports-link" href={`/${locale}/reports/support`}>🎫 {en?'Support':'پشتیبانی'}</Link></nav>
    <Link className="reports-back" href={`/${locale}/admin`}>← {en?'Admin Panel':'پنل مدیریت'}</Link>
   </aside>
   <section className="reports-main">
    <header className="reports-header"><div><span className="eyebrow">ANALYTICS CENTER</span><h1>{en?'Reports & Analytics':'گزارش‌ها و تحلیل‌های AshkanHost'}</h1><p>{en?'Monitor business health, revenue, customers and operations from one place.':'سلامت کسب‌وکار، درآمد، مشتریان و عملیات را از یک مرکز تحلیل کنید.'}</p></div><div className="report-actions"><button className="btn btn-ghost">↻ {en?'Refresh':'بروزرسانی'}</button><button className="btn btn-primary">↓ {en?'Export Report':'خروجی گزارش'}</button></div></header>
    <div className="kpi-grid">{kpis.map(k=><div className="kpi-card" key={k[0]}><span>{en?k[1]:k[0]}</span><strong>{k[2]}</strong><b>{k[3]}</b><small>{en?'vs. previous period':'نسبت به دوره قبل'}</small></div>)}</div>
    <div className="reports-grid">
      <section className="report-panel wide"><div className="report-panel-head"><div><span className="eyebrow">REVENUE</span><h2>{en?'Revenue Trend':'روند درآمد'}</h2></div><span className="period-pill">{en?'Last 6 months':'۶ ماه اخیر'}</span></div><div className="bar-chart">{revenueSeries.map(x=><div className="bar-item" key={x[0]}><div className="bar-value">${(x[2]/1000).toFixed(1)}k</div><div className="bar-track"><div className="bar-fill" style={{height:`${Math.max(8,(x[2]/maxRevenue)*100)}%`}}/></div><span>{en?x[1]:x[0]}</span></div>)}</div></section>
      <section className="report-panel"><div className="report-panel-head"><div><span className="eyebrow">MIX</span><h2>{en?'Service Mix':'ترکیب سرویس‌ها'}</h2></div></div>{serviceMix.map(x=><div className="mix-row" key={x[0]}><div><strong>{en?x[1]:x[0]}</strong><span>{x[2]}%</span></div><div className="mix-track"><i style={{width:`${x[2]}%`}}/></div></div>)}</section>
      <section className="report-panel"><div className="report-panel-head"><div><span className="eyebrow">CUSTOMERS</span><h2>{en?'Customer Growth':'رشد مشتریان'}</h2></div></div><div className="sparkline">{customerSeries.map((x,i)=><div key={x[0]} className="spark-col"><span style={{height:`${Math.max(20,(x[2]/2481)*100)}%`}}/><small>{en?x[1]:x[0]}</small></div>)}</div><div className="report-callout"><strong>2,481</strong><span>{en?'active customers':'مشتری فعال'}</span></div></section>
    </div>
    <section className="report-panel support-strip"><div><span className="eyebrow">SUPPORT</span><h2>{en?'Support Performance':'عملکرد پشتیبانی'}</h2></div><div className="support-metrics">{supportMetrics.map(x=><div key={x[0]}><span>{en?x[1]:x[0]}</span><strong>{x[2]}</strong></div>)}</div></section>
    <div className="report-footer-links"><Link href={`/${locale}/reports/revenue`}>{en?'Detailed Revenue →':'گزارش تفصیلی درآمد →'}</Link><Link href={`/${locale}/reports/customers`}>{en?'Customer Analytics →':'تحلیل مشتریان →'}</Link><Link href={`/${locale}/reports/services`}>{en?'Service Analytics →':'تحلیل سرویس‌ها →'}</Link></div>
   </section>
  </div>
 </main>
}
