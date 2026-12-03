import Link from 'next/link';
export default async function OfflinePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; const en = locale === 'en';
  return <main className="offline-page" dir={en?'ltr':'rtl'}><div className="offline-orb">A</div><span className="eyebrow neon">ASHKANHOST / OFFLINE</span><h1>{en?'You are offline':'ارتباط شما با اینترنت قطع است'}</h1><p>{en?'The app shell is available. Reconnect and try again to load the latest data.':'بخش اصلی اپ در دسترس است. پس از اتصال دوباره، برای دریافت آخرین اطلاعات تلاش کنید.'}</p><div className="offline-actions"><button className="btn btn-primary" onClick={() => location.reload()}>{en?'Try again':'تلاش دوباره'}</button><Link className="btn btn-light" href={`/${locale}`}>{en?'Home':'صفحه اصلی'}</Link></div></main>;
}
