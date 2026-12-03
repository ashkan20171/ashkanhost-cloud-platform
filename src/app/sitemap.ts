import type { MetadataRoute } from 'next';

const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ['', '/hosting', '/hosting/compare', '/domains', '/services', '/status', '/security', '/support', '/support/knowledge-base', '/contact', '/privacy', '/ai-chatbot'];
  return routes.flatMap((route) => [
    { url: `${base}/fa${route}`, changeFrequency: 'weekly' as const, priority: route === '' ? 1 : 0.7 },
    { url: `${base}/en${route}`, changeFrequency: 'weekly' as const, priority: route === '' ? 1 : 0.7 },
  ]);
}
