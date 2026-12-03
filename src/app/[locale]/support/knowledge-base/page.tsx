import Link from 'next/link';
import { knowledgeArticles, knowledgeCategories } from '@/lib/knowledge-base/articles';

export default async function KnowledgeBase({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string; category?: string }> }) {
  const { locale } = await params;
  const { q = '', category = 'all' } = await searchParams;
  const en = locale === 'en';
  const query = q.trim().toLowerCase();
  const filtered = knowledgeArticles.filter(article => {
    const categoryMatch = category === 'all' || article.category === category;
    const text = `${article.titleFa} ${article.titleEn} ${article.excerptFa} ${article.excerptEn}`.toLowerCase();
    return categoryMatch && (!query || text.includes(query));
  });
  const popular = knowledgeArticles.filter(a => a.popular).slice(0, 4);

  return <main className="simple-page" dir={en ? 'ltr' : 'rtl'}><div className="container knowledge-page">
    <section className="kb-hero">
      <span className="eyebrow">{en ? 'ASHKANHOST KNOWLEDGE BASE' : 'پایگاه دانش ASKHANHOST'}</span>
      <h1>{en ? 'How can we help?' : 'چطور می‌توانیم کمکتان کنیم؟'}</h1>
      <p>{en ? 'Practical guides for hosting, domains, billing, email and account security.' : 'راهنماهای کاربردی برای هاست، دامنه، مالی، ایمیل و امنیت حساب.'}</p>
      <form className="kb-search" action={`/${locale}/support/knowledge-base`}><input name="q" defaultValue={q} placeholder={en ? 'Search articles, e.g. SSL, DNS, invoice...' : 'جستجو؛ مثلاً SSL، DNS، صورتحساب...'} /><button className="btn btn-primary">{en ? 'Search' : 'جستجو'}</button></form>
    </section>

    <div className="kb-categories">{knowledgeCategories.map(c => <Link key={c.id} className={category === c.id ? 'kb-category active' : 'kb-category'} href={`/${locale}/support/knowledge-base?category=${c.id}`}>{en ? c.en : c.fa}</Link>)}</div>

    {!q && category === 'all' && <section className="kb-popular"><div className="section-mini-head"><div><span className="eyebrow">{en ? 'POPULAR GUIDES' : 'راهنماهای محبوب'}</span><h2>{en ? 'Start with these' : 'از این راهنماها شروع کنید'}</h2></div></div><div className="kb-popular-grid">{popular.map(article => <Link className="kb-popular-card" href={`/${locale}/support/knowledge-base/${article.slug}`} key={article.slug}><span className="kb-icon">✦</span><div><h3>{en ? article.titleEn : article.titleFa}</h3><p>{en ? article.excerptEn : article.excerptFa}</p></div><b>→</b></Link>)}</div></section>}

    <section className="kb-results"><div className="section-mini-head"><div><span className="eyebrow">{en ? 'ARTICLES' : 'مقالات'}</span><h2>{en ? `${filtered.length} articles found` : `${filtered.length} مقاله پیدا شد`}</h2></div></div><div className="knowledge-grid">{filtered.map(article => <Link className="knowledge-card" href={`/${locale}/support/knowledge-base/${article.slug}`} key={article.slug}><span className="article-category">{en ? knowledgeCategories.find(c => c.id === article.category)?.en : knowledgeCategories.find(c => c.id === article.category)?.fa}</span><h3>{en ? article.titleEn : article.titleFa}</h3><p>{en ? article.excerptEn : article.excerptFa}</p><div className="article-meta"><span>{en ? 'Updated' : 'به‌روزرسانی'} {article.updated}</span><b>{en ? 'Read guide →' : 'مطالعه راهنما ←'}</b></div></Link>)}</div>{filtered.length === 0 && <div className="kb-empty"><strong>{en ? 'No article found' : 'مقاله‌ای پیدا نشد'}</strong><p>{en ? 'Try another keyword or category.' : 'عبارت یا دسته دیگری را امتحان کنید.'}</p></div>}</section>
  </div></main>;
}
