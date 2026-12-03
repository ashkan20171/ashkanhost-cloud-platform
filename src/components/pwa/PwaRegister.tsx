'use client';
import { useEffect, useState } from 'react';
export default function PwaRegister({ locale }: { locale: string }) {
  const [prompt, setPrompt] = useState<Event | null>(null);
  const [visible, setVisible] = useState(false);
  const en = locale === 'en';
  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => undefined);
    const onInstall = (event: Event) => { event.preventDefault?.(); setPrompt(event); setVisible(true); };
    window.addEventListener('beforeinstallprompt', onInstall);
    return () => window.removeEventListener('beforeinstallprompt', onInstall);
  }, []);
  async function install() {
    const event = prompt as (Event & { prompt?: () => Promise<void> }) | null;
    if (!event?.prompt) return;
    await event.prompt(); setVisible(false); setPrompt(null);
  }
  if (!visible) return null;
  return <aside className="pwa-install-card" aria-label={en ? 'Install AshkanHost' : 'نصب AshkanHost'}>
    <div className="pwa-install-icon">A</div>
    <div className="pwa-install-copy"><strong>{en ? 'Install AshkanHost' : 'نصب AshkanHost'}</strong><span>{en ? 'Get a faster app-like experience.' : 'تجربه‌ای سریع‌تر و شبیه اپلیکیشن دریافت کنید.'}</span></div>
    <button className="btn btn-primary pwa-install-btn" onClick={install}>{en ? 'Install' : 'نصب'}</button>
    <button className="pwa-dismiss" onClick={() => setVisible(false)} aria-label={en ? 'Dismiss' : 'بستن'}>×</button>
  </aside>;
}
