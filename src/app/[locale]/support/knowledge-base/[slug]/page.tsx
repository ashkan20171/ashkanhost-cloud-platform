import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getKnowledgeArticle } from '@/lib/knowledge-base/articles';

export default async function ArticlePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const article = getKnowledgeArticle(slug);
  if (!article) notFound();
  const en = locale === 'en';
  const body = en ? article.bodyEn : article.bodyFa;
  return <main className="simple-page" dir={en ? 'ltr' : 'rtl'}><div className="container article-page">
    <Link className="back-link" href={`/${locale}/support/knowledge-base`}>← {en ? 'Back to knowledge base' : 'بازگشت به پایگاه دانش'}</Link>
    <article className="article-shell"><span className="article-category">{en ? 'Guide' : 'راهنما'}</span><h1>{en ? article.titleEn : article.titleFa}</h1><p className="article-lead">{en ? article.excerptEn : article.excerptFa}</p><div className="article-info">{en ? 'Last updated' : 'آخرین به‌روزرسانی'}: {article.updated}</div><div className="article-body"><h2>{en ? 'Step-by-step guide' : 'راهنمای مرحله‌به‌مرحله'}</h2><ol>{body.map((step, i) => <li key={i}><span>{i + 1}</span><p>{step}</p></li>)}</ol></div><div className="article-help"><div><strong>{en ? 'Still need help?' : 'هنوز نیاز به کمک دارید؟'}</strong><p>{en ? 'Open a support ticket and our team will help you.' : 'یک تیکت پشتیبانی ایجاد کنید تا تیم ما راهنمایی‌تان کند.'}</p></div><Link className="btn btn-primary" href={`/${locale}/support/new`}>{en ? 'Create ticket' : 'ایجاد تیکت'}</Link></div></article>
  </div></main>;
}
