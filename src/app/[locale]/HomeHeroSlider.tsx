'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const slides = [
  {
    tag: { fa: 'CLOUD HOSTING / 01', en: 'CLOUD HOSTING / 01' },
    title: { fa: 'زیرساختی که همیشه یک قدم جلوتر است.', en: 'Infrastructure that stays one step ahead.' },
    text: { fa: 'هاست، VPS، سرور و دامنه را با سرعت بالا، امنیت واقعی و یک تجربه مدیریتی ممتاز کنترل کنید.', en: 'Control hosting, VPS, servers and domains with speed, real security and a premium management experience.' },
    metric: '99.99%',
    metricLabel: { fa: 'هدف آپ‌تایم', en: 'uptime target' },
    accent: 'violet',
  },
  {
    tag: { fa: 'SMART OPERATIONS / 02', en: 'SMART OPERATIONS / 02' },
    title: { fa: 'از مانیتورینگ تا اتوماسیون؛ همه‌چیز زنده است.', en: 'From monitoring to automation — everything is alive.' },
    text: { fa: 'وضعیت زیرساخت، Incident، Backup، SLA و عملیات را از یک مرکز فرماندهی یکپارچه ببینید.', en: 'See infrastructure health, incidents, backups, SLA and operations from one unified command center.' },
    metric: '24/7',
    metricLabel: { fa: 'پایش هوشمند', en: 'smart monitoring' },
    accent: 'cyan',
  },
  {
    tag: { fa: 'ASHKAN AI / 03', en: 'ASHKAN AI / 03' },
    title: { fa: 'یک دستیار هوشمند برای مشتریان و تیم شما.', en: 'One intelligent assistant for customers and teams.' },
    text: { fa: 'پشتیبانی، دانش، سرویس‌ها و عملیات را به تجربه‌ای سریع‌تر و انسانی‌تر تبدیل کنید.', en: 'Turn support, knowledge, services and operations into a faster, more human experience.' },
    metric: 'AI+',
    metricLabel: { fa: 'تجربه هوشمند', en: 'intelligent experience' },
    accent: 'green',
  },
];

export default function HomeHeroSlider({ locale }: { locale: string }) {
  const en = locale === 'en';
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 5500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const slide = slides[active];
  const copy = (value: { fa: string; en: string }) => en ? value.en : value.fa;

  return (
    <section className={`home-slider slider-${slide.accent}`} dir={en ? 'ltr' : 'rtl'} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="slider-noise" />
      <div className="slider-orb slider-orb-a" />
      <div className="slider-orb slider-orb-b" />
      <div className="container home-slider-inner">
        <div className="home-slider-copy">
          <span className="slider-tag"><i />{copy(slide.tag)}</span>
          <div className="slider-count">0{active + 1} <span>/ 03</span></div>
          <h2>{copy(slide.title)}</h2>
          <p>{copy(slide.text)}</p>
          <div className="slider-actions">
            <Link href={`/${locale}/hosting`} className="btn btn-primary btn-xl">{en ? 'Explore services' : 'مشاهده سرویس‌ها'} ↗</Link>
            <Link href={`/${locale}/contact`} className="slider-secondary">{en ? 'Talk to an expert' : 'گفتگو با متخصص'} <span>→</span></Link>
          </div>
          <div className="slider-trust"><strong>{slide.metric}</strong><span>{copy(slide.metricLabel)}</span><b>●</b><span>{en ? 'Secure infrastructure' : 'زیرساخت امن'}</span></div>
        </div>
        <div className="slider-stage" aria-hidden="true">
          <div className="slider-grid" />
          <div className="slider-dashboard">
            <div className="slider-top"><span><i/><i/><i/></span><b>ASHKANHOST / LIVE</b><em>ONLINE</em></div>
            <div className="slider-dashboard-body">
              <aside><div className="slider-mini-logo">A</div><i/><i/><i/><i/><i/></aside>
              <div className="slider-content">
                <div className="slider-content-head"><div><small>{en ? 'Infrastructure health' : 'سلامت زیرساخت'}</small><strong>{active === 1 ? 'Operational' : active === 2 ? 'AI Ready' : '99.99% Stable'}</strong></div><span className="slider-avatar">A</span></div>
                <div className="slider-stat-row"><div><small>{en ? 'Services' : 'سرویس‌ها'}</small><b>24</b><em>+12%</em></div><div><small>{en ? 'Security' : 'امنیت'}</small><b>98%</b><em>Protected</em></div><div><small>{en ? 'Response' : 'پاسخ'}</small><b>120ms</b><em>Fast</em></div></div>
                <div className="slider-chart"><div className="slider-chart-line"/><span/><span/><span/><span/><span/></div>
                <div className="slider-events"><i/><div><b>{active === 2 ? 'Ashkan AI' : active === 1 ? 'Monitoring Engine' : 'Core Hosting'}</b><small>{en ? 'All systems operational' : 'تمام سیستم‌ها عملیاتی هستند'}</small></div><em>LIVE</em></div>
              </div>
            </div>
          </div>
          <div className="slider-float slider-float-a">✦ <span>{active === 2 ? 'AI READY' : 'SECURE'}</span></div>
          <div className="slider-float slider-float-b">✓ <span>{active === 1 ? 'MONITORING' : 'PROTECTED'}</span></div>
        </div>
      </div>
      <div className="container slider-controls">
        <div className="slider-dots">{slides.map((item, index) => <button key={item.tag.en} className={index === active ? 'active' : ''} onClick={() => setActive(index)} aria-label={`${en ? 'Slide' : 'اسلاید'} ${index + 1}`} />)}</div>
        <div className="slider-arrows"><button onClick={() => setActive((active - 1 + slides.length) % slides.length)} aria-label={en ? 'Previous slide' : 'اسلاید قبلی'}>←</button><button onClick={() => setActive((active + 1) % slides.length)} aria-label={en ? 'Next slide' : 'اسلاید بعدی'}>→</button></div>
      </div>
    </section>
  );
}
