'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

type Data = {
  services: {id:string;domain:string;plan_slug:string;status:string;updated_at:string}[];
  subscriptions: {id:string;plan_name:string;amount_minor:number;currency:string;billing_interval:string;status:string;auto_renew:boolean;current_period_end:string}[];
  tickets: {id:string;ticket_number:string;subject:string;priority:string;status:string;updated_at:string}[];
  health: {score:number;status:string;active_services:number;unhealthy_services:number;open_tickets:number;urgent_tickets:number;past_due_subscriptions:number;sla_uptime_percent:number|null;sla_target_percent:number|null;calculated_at:string}|null;
  sla: {policy_name:string;target_uptime_percent:number;starts_at:string;ends_at:string|null;status:string}|null;
  incidents: {id:string;title:string;status:string;impact:string;started_at:string}[];
  unreadNotifications:number;
};

const labels:any={fa:{title:'مرکز کنترل مشتری',sub:'یک نمای یکپارچه برای سرویس‌ها، مالی، پشتیبانی و سلامت حساب شما.',refresh:'به‌روزرسانی',services:'سرویس‌های من',tickets:'پشتیبانی',billing:'اشتراک‌ها',health:'سلامت حساب',sla:'SLA فعال',incidents:'رخدادهای جاری',notifications:'اعلان خوانده‌نشده',open:'باز کردن',none:'موردی وجود ندارد',loading:'در حال بارگذاری…',error:'دریافت اطلاعات ناموفق بود',excellent:'عالی',good:'خوب',attention:'نیازمند توجه',critical:'بحرانی',unknown:'بدون داده',active:'فعال',past_due:'معوق',openStatus:'باز',in_progress:'در حال بررسی',waiting:'در انتظار',operational:'عملیاتی',degraded:'کاهش کیفیت',partial_outage:'اختلال جزئی',major_outage:'اختلال عمده'},en:{title:'Customer Command Center',sub:'One unified view for services, billing, support, and account health.',refresh:'Refresh',services:'My Services',tickets:'Support',billing:'Subscriptions',health:'Account Health',sla:'Active SLA',incidents:'Active Incidents',notifications:'Unread Notifications',open:'Open',none:'Nothing to show',loading:'Loading…',error:'Unable to load command center',excellent:'Excellent',good:'Good',attention:'Needs attention',critical:'Critical',unknown:'No data',active:'Active',past_due:'Past due',openStatus:'Open',in_progress:'In progress',waiting:'Waiting',operational:'Operational',degraded:'Degraded',partial_outage:'Partial outage',major_outage:'Major outage'}};

export default function CommandCenter({params}:{params:Promise<{locale:string}>}){
 const [locale,setLocale]=useState('fa'); const [data,setData]=useState<Data|null>(null); const [loading,setLoading]=useState(true); const [error,setError]=useState(false); const [refreshing,setRefreshing]=useState(false);
 useEffect(()=>{params.then(p=>setLocale(p.locale));},[params]);
 const l=labels[locale==='en'?'en':'fa']; const en=locale==='en';
 const load=async()=>{setRefreshing(true);try{const r=await fetch('/api/v1/customer/command-center',{cache:'no-store'});if(!r.ok)throw new Error();setData(await r.json().then(x=>x.data??x));setError(false);}catch{setError(true);}finally{setLoading(false);setRefreshing(false);}};
 useEffect(()=>{load();},[]);
 const healthLabel=useMemo(()=>data?.health?l[data.health.status]??data.health.status:l.unknown,[data,l]);
 return <main className="command-page" dir={en?'ltr':'rtl'}><div className="command-orb orb-a"/><div className="command-orb orb-b"/><section className="command-wrap">
   <header className="command-hero"><div><span className="command-eyebrow">ASHKANHOST • CUSTOMER 360</span><h1>{l.title}</h1><p>{l.sub}</p></div><div className="command-actions"><button className="btn btn-primary" onClick={load} disabled={refreshing}>{refreshing?'…':l.refresh}</button><Link className="btn btn-ghost" href={`/${locale}/notifications`}>{l.notifications} <b>{data?.unreadNotifications??0}</b></Link></div></header>
   {loading?<div className="command-loading">{l.loading}</div>:error?<div className="command-error">{l.error}</div>:data&&<>
   <section className="command-kpis"><article><small>{l.health}</small><strong>{data.health?.score??'—'}</strong><span>{healthLabel}</span></article><article><small>{l.services}</small><strong>{data.health?.active_services??data.services.length}</strong><span>{data.health?.unhealthy_services?`${data.health.unhealthy_services} ${en?'need attention':'نیازمند توجه'}`:l.active}</span></article><article><small>{l.tickets}</small><strong>{data.health?.open_tickets??data.tickets.filter(t=>t.status!=='closed').length}</strong><span>{data.health?.urgent_tickets?`${data.health.urgent_tickets} urgent`:l.openStatus}</span></article><article><small>{l.billing}</small><strong>{data.subscriptions.length}</strong><span>{data.health?.past_due_subscriptions?l.past_due:l.active}</span></article></section>
   <div className="command-grid">
    <section className="command-card wide"><div className="command-card-head"><div><span>01</span><h2>{l.services}</h2></div><Link href={`/${locale}/my-hosting`}>{l.open}</Link></div><div className="command-list">{data.services.length?data.services.map(s=><div className="command-row" key={s.id}><div><strong>{s.domain}</strong><small>{s.plan_slug}</small></div><em className={`command-status ${s.status}`}>{s.status}</em></div>):<div className="command-empty">{l.none}</div>}</div></section>
    <section className="command-card"><div className="command-card-head"><div><span>02</span><h2>{l.health}</h2></div><Link href={`/${locale}/account-health`}>{l.open}</Link></div>{data.health?<><div className="health-ring"><strong>{data.health.score}</strong><small>/ 100</small></div><p className="command-muted">{healthLabel}</p><div className="health-mini"><span>{en?'Uptime':'آپ‌تایم'}</span><b>{data.health.sla_uptime_percent??'—'}%</b></div></>:<div className="command-empty">{l.none}</div>}</section>
    <section className="command-card"><div className="command-card-head"><div><span>03</span><h2>{l.sla}</h2></div><Link href={`/${locale}/sla`}>{l.open}</Link></div>{data.sla?<div className="sla-focus"><strong>{data.sla.target_uptime_percent}%</strong><span>{data.sla.policy_name}</span><small>{en?'Contract target':'هدف قراردادی'}</small></div>:<div className="command-empty">{l.none}</div>}</section>
    <section className="command-card wide"><div className="command-card-head"><div><span>04</span><h2>{l.tickets}</h2></div><Link href={`/${locale}/support/tickets`}>{l.open}</Link></div><div className="command-list">{data.tickets.length?data.tickets.slice(0,4).map(t=><div className="command-row" key={t.id}><div><strong>{t.ticket_number} · {t.subject}</strong><small>{t.priority}</small></div><em className={`command-status ${t.status}`}>{l[t.status]??t.status}</em></div>):<div className="command-empty">{l.none}</div>}</div></section>
    <section className="command-card wide"><div className="command-card-head"><div><span>05</span><h2>{l.incidents}</h2></div><Link href={`/${locale}/status`}>{l.open}</Link></div><div className="command-list">{data.incidents.length?data.incidents.map(i=><div className="command-row" key={i.id}><div><strong>{i.title}</strong><small>{i.status} · {i.impact}</small></div><em className={`command-status ${i.impact}`}>{l[i.impact]??i.impact}</em></div>):<div className="command-empty">{l.none}</div>}</div></section>
   </div></>}
 </section></main>;
}
