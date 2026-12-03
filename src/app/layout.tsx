import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'AshkanHost — Smart Cloud Hosting', template: '%s | AshkanHost' },
  description: 'AshkanHost is a premium cloud hosting platform for hosting, domains, servers, security, billing, support and AI-powered operations.',
  applicationName: 'AshkanHost',
  keywords: ['AshkanHost', 'cloud hosting', 'VPS', 'domains', 'server management', 'hosting platform'],
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    siteName: 'AshkanHost',
    title: 'AshkanHost — Smart Cloud Hosting',
    description: 'A premium control plane for hosting, domains, infrastructure, security and AI.',
  },
  twitter: { card: 'summary_large_image', title: 'AshkanHost — Smart Cloud Hosting', description: 'Premium cloud hosting and infrastructure management.' },
};

export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="fa" dir="rtl"><body>{children}</body></html>}
