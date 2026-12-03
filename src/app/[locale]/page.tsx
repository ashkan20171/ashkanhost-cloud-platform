import Link from 'next/link';
import HomeHeroSlider from './HomeHeroSlider';

export default async function LocalePage({params}:{params:Promise<{locale:string}>}){
  const {locale}=await params;
  const en=locale==='en';
  const t=(fa:string,enText:string)=>en?enText:fa;
  return <div className="premium-site" dir={en?'ltr':'rtl'}>
    <a className="skip-link" href="#main-content">{t('رفتن به محتوای اصلی','Skip to main content')}</a>
    <div className="aurora aurora-1"/><div className="aurora aurora-2"/><div className="stars"/>
    <div className="announcement-bar"><div className="container announcement-inner"><span>✦</span>{t('زیرساخت هوشمند و آماده رشد — تجربه جدید AshkanHost فعال است','Smart infrastructure built to scale — the new AshkanHost experience is live.') }<Link href={`/${locale}/status`}>{t('وضعیت سرویس‌ها','Service status')} ↗</Link></div></div>
    <header className="premium-nav" role="banner">
      <div className="container nav-inner">
        <Link href={`/${locale}`} className="brand premium-brand"><span className="logo logo-glow">A</span><span>AshkanHost</span></Link>
        <nav className="premium-links" aria-label={t('ناوبری اصلی','Primary navigation')}><a href="#platform">{t('پلتفرم','Platform')}</a><a href="#services">{t('سرویس‌ها','Services')}</a><a href="#pricing">{t('قیمت‌ها','Pricing')}</a><a href="#security">{t('امنیت','Security')}</a><a href="#ai">{t('هوش مصنوعی','AI')}</a></nav>
        <div className="nav-actions"><Link className="nav-lang" href={en?'/fa':'/en'}>{en?'FA':'EN'}</Link><Link className="btn btn-glass" href={`/${locale}/login`}>{t('ورود','Sign in')}</Link><Link className="btn btn-primary" href={`/${locale}/dashboard`}>{t('شروع کنید','Get started')} ↗</Link></div>
      </div>
    </header>

    <main id="main-content" tabIndex={-1}>
      <HomeHeroSlider locale={locale}/>
      <div className="seo-status-strip" aria-label={t('اطلاعات سریع پلتفرم','Quick platform information')}><span>● <b>{t('زیرساخت پایدار','Infrastructure operational')}</b></span><span>99.99% {t('هدف آپ‌تایم','uptime target')}</span><span>24/7 {t('پشتیبانی','support')}</span><Link href={`/${locale}/status`}>{t('مشاهده وضعیت','View status')} ↗</Link></div>

      <section className="hero-x">
        <div className="container hero-x-grid">
          <div className="hero-x-copy">
            <span className="eyebrow neon"><i/> {t('نسل جدید Cloud Hosting','NEXT-GENERATION CLOUD HOSTING')}</span>
            <h1>{t('زیرساخت دیجیتال خود را\nبا یک تجربه خیره‌کننده مدیریت کنید.','Run your digital infrastructure\nfrom one stunning control plane.')}</h1>
            <p>{t('هاست، دامنه، سرور، صورتحساب، امنیت و هوش مصنوعی؛ همه در یک تجربه سریع، زیبا و قابل اعتماد.','Hosting, domains, servers, billing, security and AI — unified in one fast, beautiful and trusted experience.')}</p>
            <div className="hero-x-actions"><Link className="btn btn-primary btn-xl" href={`/${locale}/dashboard`}>{t('ورود به پنل','Launch dashboard')} <span>↗</span></Link><a className="btn btn-outline btn-xl" href="#platform">{t('مشاهده پلتفرم','Explore platform')} ↓</a></div>
            <div className="trust-row"><span><b>99.99%</b> {t('آپ‌تایم هدف','uptime target')}</span><span><b>24/7</b> {t('پشتیبانی هوشمند','smart support')}</span><span><b>⚡ 120ms</b> {t('پاسخ سریع','fast response')}</span></div>
          </div>
          <div className="hero-x-visual">
            <div className="visual-halo halo-a"/><div className="visual-halo halo-b"/>
            <div className="orbit-ring ring-a"/><div className="orbit-ring ring-b"/>
            <div className="floating-chip chip-ai"><span>✦</span><div><b>Ashkan AI</b><small>{t('آنلاین و آماده','Online & ready')}</small></div><i/></div>
            <div className="floating-chip chip-sec"><span>✓</span><div><b>{t('امنیت فعال','Protected')}</b><small>24 / 7 monitoring</small></div></div>
            <div className="cloud-console">
              <div className="console-head"><div className="console-dots"><i/><i/><i/></div><span>ASHKANHOST / CONTROL</span><b>LIVE</b></div>
              <div className="console-body"><aside><div className="console-logo">A</div><i/><i/><i/><i/><i/></aside><div className="console-main">
                <div className="console-title"><div><small>{t('نمای کلی زیرساخت','Infrastructure overview')}</small><h3>{t('همه‌چیز پایدار است','Everything is healthy')}</h3></div><span className="avatar">A</span></div>
                <div className="console-cards"><div><small>{t('سرویس فعال','Active')}</small><strong>24</strong><em>+12.8%</em></div><div><small>{t('درآمد ماهانه','Revenue')}</small><strong>$48.6K</strong><em>+18.4%</em></div><div><small>{t('آپ‌تایم','Uptime')}</small><strong>99.99%</strong><em>Stable</em></div></div>
                <div className="live-chart"><div className="chart-grid"/><svg viewBox="0 0 600 180" preserveAspectRatio="none"><defs><linearGradient id="chartGlow" x1="0" x2="1"><stop offset="0"/><stop offset="1" stopColor="#7c5cff"/></linearGradient></defs><path d="M0 145 C60 125 65 150 120 112 S200 118 245 80 S315 110 355 62 S430 95 470 48 S540 65 600 22" fill="none" stroke="url(#chartGlow)" strokeWidth="5" strokeLinecap="round"/><path d="M0 145 C60 125 65 150 120 112 S200 118 245 80 S315 110 355 62 S430 95 470 48 S540 65 600 22 L600 180 L0 180Z" fill="url(#chartGlow)" opacity=".10"/></svg><div className="chart-labels"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div></div>
              </div></div>
            </div>
          </div>
        </div>
        <div className="scroll-cue"><span/> {t('برای کشف بیشتر اسکرول کنید','Scroll to explore')}</div>
      </section>

      <section className="logo-strip"><div className="container logo-strip-inner"><span>{t('ساخته شده برای تیم‌های مدرن','BUILT FOR MODERN TEAMS')}</span><b>HOSTING</b><b>VPS</b><b>DOMAIN</b><b>SECURITY</b><b>AI</b><b>ANALYTICS</b></div></section>

      <section className="section-x" id="platform"><div className="container"><div className="section-heading"><span className="eyebrow">ASHKANHOST ECOSYSTEM</span><h2>{t('یک پلتفرم؛ بی‌نهایت امکان.','One platform. Infinite possibilities.')}</h2><p>{t('هر چیزی که برای مدیریت یک کسب‌وکار هاستینگ حرفه‌ای نیاز دارید، در یک تجربه یکپارچه قرار گرفته است.','Everything you need to run a modern hosting business, brought together in one cohesive experience.')}</p></div>
        <div className="bento-grid"><div className="bento-card bento-large"><div className="bento-glow purple"/><span className="bento-icon">⌘</span><h3>{t('مرکز فرماندهی یکپارچه','Unified command center')}</h3><p>{t('سرویس‌ها، مشتریان، دامنه‌ها، پرداخت‌ها و پشتیبانی را بدون جابه‌جایی بین ابزارهای مختلف مدیریت کنید.','Manage services, customers, domains, payments and support without jumping between disconnected tools.')}</p><div className="mini-dashboard"><div/><div/><div/><div/><div/><div/></div></div><div className="bento-card"><div className="bento-glow cyan"/><span className="bento-icon cyan-icon">✦</span><h3>{t('Ashkan AI','Ashkan AI')}</h3><p>{t('پاسخ هوشمند، جستجوی دانش و کمک لحظه‌ای برای مشتری.','Contextual answers, knowledge retrieval and instant customer assistance.')}</p><div className="ai-wave"><i/><i/><i/><i/><i/><i/><i/></div></div><div className="bento-card"><div className="bento-glow green"/><span className="bento-icon green-icon">◈</span><h3>{t('امنیت در قلب محصول','Security by design')}</h3><p>{t('Audit، Session، Policy و مانیتورینگ امنیتی در همان تجربه اصلی.','Audit, sessions, policies and security monitoring built into the core experience.')}</p><div className="security-meter"><div><span>Security score</span><b>98%</b></div><i><em/></i></div></div><div className="bento-card bento-wide"><div><span className="bento-icon orange-icon">↗</span><h3>{t('گزارش‌های زنده و قابل فهم','Live analytics that make sense')}</h3><p>{t('از درآمد تا مصرف منابع، داده‌ها را به تصمیم تبدیل کنید.','Turn revenue, usage and operational data into clear decisions.')}</p></div><div className="bars"><i style={{height:'38%'}}/><i style={{height:'54%'}}/><i style={{height:'46%'}}/><i style={{height:'70%'}}/><i style={{height:'63%'}}/><i style={{height:'88%'}}/><i style={{height:'76%'}}/></div></div></div>
      </div></section>

      <section className="section-x dark-section" id="services"><div className="container"><div className="section-heading light"><span className="eyebrow neon">INFRASTRUCTURE</span><h2>{t('هر لایه، یک تجربه حرفه‌ای.','Every layer. Professionally designed.')}</h2><p>{t('از یک وب‌سایت کوچک تا زیرساخت سازمانی، تجربه مدیریت باید همیشه سریع و زیبا بماند.','From a small website to enterprise infrastructure, management should stay fast and beautiful.')}</p></div><div className="infra-grid"><div className="infra-copy"><div className="service-pill active">01 <span>Hosting</span></div><div className="service-pill">02 <span>VPS & Servers</span></div><div className="service-pill">03 <span>Domains & DNS</span></div><div className="service-pill">04 <span>SSL & Security</span></div><div className="service-pill">05 <span>Billing & Support</span></div></div><div className="infra-visual"><div className="server-rack-x"><div className="rack-top">ASHKAN / EDGE CLUSTER</div>{[1,2,3,4].map(i=><div className="rack-unit" key={i}><span/><span/><span/><b>ONLINE</b></div>)}</div><div className="data-node node-1">API</div><div className="data-node node-2">DNS</div><div className="data-node node-3">AI</div><div className="data-node node-4">DB</div><svg className="network-lines" viewBox="0 0 700 420"><path d="M110 210 C230 90 430 90 590 160"/><path d="M110 210 C260 330 420 330 590 220"/><path d="M350 40 C300 130 300 280 350 380"/></svg></div></div></div></section>

      <section className="section-x" id="pricing"><div className="container"><div className="section-heading"><span className="eyebrow">SIMPLE PRICING</span><h2>{t('شروع آسان. رشد بدون محدودیت.','Start simple. Scale without limits.')}</h2><p>{t('برای هر مرحله از رشد، یک مسیر شفاف و قابل پیش‌بینی داشته باشید.','A clear and predictable path for every stage of your growth.')}</p></div><div className="pricing-grid"><div className="price-card"><span>{t('شروع','Starter')}</span><h3>{t('برای پروژه‌های کوچک','For small projects')}</h3><div className="price">$9<small>/mo</small></div><p>{t('شروع سریع با امکانات ضروری.','Everything you need to get started.')}</p><Link href={`/${locale}/hosting`} className="btn btn-outline full">{t('مشاهده پلن‌ها','View plans')}</Link></div><div className="price-card featured"><div className="popular">MOST POPULAR</div><span>Pro</span><h3>{t('برای کسب‌وکارهای در حال رشد','For growing businesses')}</h3><div className="price">$29<small>/mo</small></div><p>{t('کنترل بیشتر، امنیت بیشتر و تحلیل حرفه‌ای.','More control, security and advanced analytics.')}</p><Link href={`/${locale}/hosting`} className="btn btn-primary full">{t('شروع با Pro','Start Pro')} ↗</Link></div><div className="price-card"><span>Enterprise</span><h3>{t('برای زیرساخت سازمانی','For enterprise infrastructure')}</h3><div className="price">Custom</div><p>{t('پشتیبانی اختصاصی و زیرساخت سفارشی.','Dedicated support and custom infrastructure.')}</p><Link href={`/${locale}/contact`} className="btn btn-outline full">{t('تماس با ما','Contact us')}</Link></div></div></div></section>

      <section className="section-x testimonial-section"><div className="container"><div className="quote-card"><div className="quote-mark">“</div><blockquote>{t('AshkanHost فقط یک پنل مدیریت نیست؛ تجربه‌ای است که باعث می‌شود مدیریت زیرساخت واقعاً لذت‌بخش شود.','AshkanHost is more than a control panel; it makes infrastructure management genuinely enjoyable.')}</blockquote><div className="quote-person"><span className="person-avatar">AM</span><div><b>Alex Morgan</b><small>{t('مدیر زیرساخت','Infrastructure Lead')}</small></div><div className="stars">★★★★★</div></div></div></div></section>

      <section className="section-x security-x" id="security"><div className="container security-x-inner"><div><span className="eyebrow">SECURITY CENTER</span><h2>{t('امنیت باید دیده شود، نه حدس زده شود.','Security should be visible, not guessed.')}</h2><p>{t('رویدادهای امنیتی، Sessionها، Audit Log، Policyها و وضعیت محافظت را در یک نمای زیبا ببینید.','See security events, sessions, audit logs, policies and protection status in one beautiful view.')}</p><Link className="btn btn-primary btn-lg" href={`/${locale}/security`}>{t('باز کردن مرکز امنیت','Open security center')} ↗</Link></div><div className="security-radar"><div className="radar-ring r1"/><div className="radar-ring r2"/><div className="radar-ring r3"/><div className="radar-sweep"/><span className="radar-core">98</span><b>SECURE</b></div></div></section>

      <section className="section-x ai-x" id="ai"><div className="container ai-x-inner"><div className="ai-orbit"><div className="ai-core">✦</div><i/><i/><i/></div><div><span className="eyebrow neon">ASHKAN AI</span><h2>{t('یک دستیار که واقعاً محصول را می‌شناسد.','An assistant that actually knows your product.')}</h2><p>{t('با Knowledge Base، وضعیت سرویس‌ها و مسیرهای پشتیبانی، از سؤال تا راه‌حل سریع‌تر حرکت کنید.','Connect knowledge, service context and support flows to move from question to resolution faster.')}</p><Link className="btn btn-light btn-lg" href={`/${locale}/ai-chatbot`}>{t('گفتگو با Ashkan AI','Talk to Ashkan AI')} ✦</Link></div></div></section>

      <section className="final-cta"><div className="container final-cta-inner"><div className="cta-orb"/><span className="eyebrow neon">ASHKANHOST</span><h2>{t('وقت آن است که هاستینگ را زیباتر کنید.','It is time to make hosting beautiful.')}</h2><p>{t('یک پنل حرفه‌ای، سریع و هوشمند برای تمام زیرساخت شما.','One premium, fast and intelligent control plane for your entire infrastructure.')}</p><div><Link className="btn btn-primary btn-xl" href={`/${locale}/dashboard`}>{t('شروع کنید','Get started')} ↗</Link><Link className="btn btn-light btn-xl" href={`/${locale}/contact`}>{t('مشاوره','Talk to us')}</Link></div></div></section>
    </main>

  </div>
}
