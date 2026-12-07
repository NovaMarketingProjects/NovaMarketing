/**
 * lib/rss.ts — Feed RSS 2.0 del blog (/rss.xml y /ca/rss.xml), generado en el build
 * con los artículos de Strapi, ordenados por fecha editorial (publishedDate).
 */
import { strapiClient } from './strapi';

const SITE = 'https://novamarketing.es';
const esc = (s: string) => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function buildRss(locale: 'es' | 'ca'): Promise<string> {
  const ca = locale === 'ca';
  const base = ca ? `${SITE}/ca` : SITE;
  let posts: any[] = [];
  try {
    const res = await strapiClient.getBlogPosts(locale, { limit: 500 });
    posts = (res?.data ?? []).map((i: any) => i.attributes ?? i).filter((p: any) => p?.slug && p?.title);
  } catch {}
  const items = posts.map((p) => {
    const url = `${base}/blog/${p.slug}/`;
    const date = new Date(p.publishedDate || p.publishedAt || p.createdAt || Date.now());
    return [
      '    <item>',
      `      <title>${esc(p.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${date.toUTCString()}</pubDate>`,
      `      <description>${esc(p.excerpt || p.metadescription || '')}</description>`,
      '    </item>',
    ].join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${ca ? 'Blog de Nova Marketing (català)' : 'Blog de Nova Marketing'}</title>`,
    `    <link>${base}/blog/</link>`,
    `    <description>${ca ? 'Guies de màrqueting digital per a pimes: SEO, Google Ads, GEO, ecommerce i B2B.' : 'Guías de marketing digital para pymes: SEO, Google Ads, GEO, ecommerce y B2B.'}</description>`,
    `    <language>${ca ? 'ca-ES' : 'es-ES'}</language>`,
    `    <atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml" />`,
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}
