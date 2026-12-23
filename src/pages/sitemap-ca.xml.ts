import type { APIRoute } from 'astro';
import { strapiClient } from '../lib/strapi';
import LASTMOD from '../data/sitemap-lastmod.json';

const SITE = 'https://novamarketing.es';

// Páginas estáticas CA. El lastmod de cada una sale de src/data/sitemap-lastmod.json,
// que calcula scripts/sitemap-lastmod.mjs con la fecha en que se publicó el último
// cambio de su contenido (npm run sitemap:lastmod antes de cada push).
const STATIC_PAGES: string[] = [
  '/ca/',
  '/ca/agencia-seo-per-pimes/',
  '/ca/agencia-sem-per-pimes/',
  '/ca/disseny-web-per-pimes/',
  '/ca/casos-exit/',
  '/ca/casos-exit/tattoox/',
  '/ca/casos-exit/palacio-del-bebe/',
  '/ca/casos-exit/voltura-projects/',
  '/ca/casos-exit/cb-hospitalet/',
  '/ca/casos-exit/clustag/',
  '/ca/casos-exit/villazon-merce-abogados/',
  '/ca/casos-exit/cas-d-exit-dipole-rfid/',
  '/ca/casos-exit/cts-formacion/',
  '/ca/casos-exit/cas-d-exit-superwagen/',
  '/ca/casos-exit/restaurant-loremar/',
  '/ca/blog/',
  '/ca/sobre-mi/',
  '/ca/contacte/',
  '/ca/agencia-de-marketing-digital-a-barcelona/',
  '/ca/agencia-de-marketing-digital-a-sabadell/',
  '/ca/agencia-de-marketing-digital-a-sant-cugat/',
  '/ca/agencia-de-marketing-digital-a-terrassa/',
  '/ca/agencia-seo-per-pimes/barcelona/',
  '/ca/agencia-seo-per-pimes/sabadell/',
  '/ca/agencia-seo-per-pimes/sant-cugat/',
  '/ca/agencia-seo-per-pimes/terrassa/',
  '/ca/agencia-sem-per-pimes/barcelona/',
  '/ca/agencia-sem-per-pimes/sabadell/',
  '/ca/agencia-sem-per-pimes/sant-cugat/',
  '/ca/agencia-sem-per-pimes/terrassa/',
  '/ca/agencia-geo-per-pimes/',
  '/ca/agencia-geo-per-pimes/barcelona/',
  '/ca/agencia-geo-per-pimes/sabadell/',
  '/ca/agencia-geo-per-pimes/sant-cugat/',
  '/ca/agencia-geo-per-pimes/terrassa/',
  '/ca/agencia-ecommerce/',
  '/ca/agencia-ecommerce/diseno-web/',
  '/ca/agencia-ecommerce/seo/',
  '/ca/agencia-ecommerce/google-ads/',
  '/ca/agencia-ecommerce/meta-ads/',
  '/ca/agencia-ecommerce/email-marketing/',
  '/ca/agencia-ecommerce/posicionamiento-geo/',
  '/ca/agencia-inmobiliarias/',
  '/ca/agencia-inmobiliarias/diseno-web/',
  '/ca/agencia-inmobiliarias/seo/',
  '/ca/agencia-inmobiliarias/google-ads/',
  '/ca/agencia-inmobiliarias/meta-ads/',
  '/ca/agencia-inmobiliarias/email-marketing/',
  '/ca/agencia-inmobiliarias/posicionamiento-geo/',
  '/ca/agencia-restaurantes/',
  '/ca/agencia-restaurantes/diseno-web/',
  '/ca/agencia-restaurantes/seo/',
  '/ca/agencia-restaurantes/google-ads/',
  '/ca/agencia-restaurantes/meta-ads/',
  '/ca/agencia-restaurantes/email-marketing/',
  '/ca/agencia-restaurantes/posicionamiento-geo/',
  '/ca/agencia-psicolegs/',
  '/ca/agencia-psicolegs/diseno-web/',
  '/ca/agencia-psicolegs/seo/',
  '/ca/agencia-psicolegs/google-ads/',
  '/ca/agencia-psicolegs/meta-ads/',
  '/ca/agencia-psicolegs/email-marketing/',
  '/ca/agencia-psicolegs/posicionamiento-geo/',
  '/ca/agencia-terapeutes/',
  '/ca/agencia-terapeutes/diseno-web/',
  '/ca/agencia-terapeutes/seo/',
  '/ca/agencia-terapeutes/google-ads/',
  '/ca/agencia-terapeutes/meta-ads/',
  '/ca/agencia-terapeutes/email-marketing/',
  '/ca/agencia-terapeutes/posicionamiento-geo/',
  '/ca/agencia-dentistes/',
  '/ca/agencia-dentistes/diseno-web/',
  '/ca/agencia-dentistes/seo/',
  '/ca/agencia-dentistes/google-ads/',
  '/ca/agencia-dentistes/meta-ads/',
  '/ca/agencia-dentistes/email-marketing/',
  '/ca/agencia-dentistes/posicionamiento-geo/',
  '/ca/agencia-gimnasos/',
  '/ca/agencia-gimnasos/diseno-web/',
  '/ca/agencia-gimnasos/seo/',
  '/ca/agencia-gimnasos/google-ads/',
  '/ca/agencia-gimnasos/meta-ads/',
  '/ca/agencia-gimnasos/email-marketing/',
  '/ca/agencia-gimnasos/posicionamiento-geo/',
  '/ca/agencia-constructores/',
  '/ca/agencia-constructores/diseno-web/',
  '/ca/agencia-constructores/seo/',
  '/ca/agencia-constructores/google-ads/',
  '/ca/agencia-constructores/meta-ads/',
  '/ca/agencia-constructores/email-marketing/',
  '/ca/agencia-constructores/posicionamiento-geo/',
  '/ca/agencia-advocats/',
  '/ca/agencia-advocats/diseno-web/',
  '/ca/agencia-advocats/seo/',
  '/ca/agencia-advocats/google-ads/',
  '/ca/agencia-advocats/meta-ads/',
  '/ca/agencia-advocats/email-marketing/',
  '/ca/agencia-advocats/posicionamiento-geo/',
  '/ca/agencia-industrial/',
  '/ca/agencia-industrial/diseno-web/',
  '/ca/agencia-industrial/seo/',
  '/ca/agencia-industrial/google-ads/',
  '/ca/agencia-industrial/meta-ads/',
  '/ca/agencia-industrial/email-marketing/',
  '/ca/agencia-industrial/posicionamiento-geo/',
  '/ca/agencia-hotels/',
  '/ca/agencia-hotels/diseno-web/',
  '/ca/agencia-hotels/seo/',
  '/ca/agencia-hotels/google-ads/',
  '/ca/agencia-hotels/meta-ads/',
  '/ca/agencia-hotels/email-marketing/',
  '/ca/agencia-hotels/posicionamiento-geo/',
  '/ca/agencia-b2b/',
  '/ca/agencia-b2b/diseno-web/',
  '/ca/agencia-b2b/seo/',
  '/ca/agencia-b2b/google-ads/',
  '/ca/agencia-b2b/meta-ads/',
  '/ca/agencia-b2b/email-marketing/',
  '/ca/agencia-b2b/posicionamiento-geo/',
  '/ca/avis-legal/',
  '/ca/privacitat/',
  '/ca/cookies/',
  '/ca/termes-i-condicions/',
];

function e(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const PAGE_DATES = (LASTMOD as { pages: Record<string, { lastmod: string }> }).pages;

// Sin fecha conocida se omite <lastmod> (es opcional) en vez de inventar una.
function entry(path: string, lastmod?: string): string {
  const date = lastmod ? `\n    <lastmod>${lastmod.split('T')[0]}</lastmod>` : '';
  return `  <url>
    <loc>${e(SITE + path)}</loc>${date}
  </url>`;
}

export const GET: APIRoute = async () => {
  // Páginas estáticas
  const dates = new Map<string, string | undefined>();
  for (const p of STATIC_PAGES) {
    dates.set(p, PAGE_DATES[p]?.lastmod);
    if (!PAGE_DATES[p]) console.warn(`[sitemap] ${p} no está en sitemap-lastmod.json: se publica sin lastmod`);
  }
  const dynamic: string[] = [];

  // Blog posts
  let newestPost = '';
  try {
    const res = await strapiClient.getBlogPosts('ca', { limit: 500 });
    for (const item of (res.data ?? []) as any[]) {
      const post = item.attributes ?? item;
      const lastmod = post.publishedAt || post.publishedDate;
      if (!post.slug || !lastmod) continue;
      dynamic.push(entry(`/ca/blog/${post.slug}/`, lastmod));
      const listed = String(post.publishedDate || lastmod).split('T')[0];
      if (listed > newestPost) newestPost = listed;
    }
  } catch {}

  // El listado del blog cambia cuando sale un artículo nuevo.
  const blogDate = dates.get('/ca/blog/');
  if (newestPost && (!blogDate || newestPost > blogDate)) dates.set('/ca/blog/', newestPost);

  // Casos d'èxit (solo isPublic)
  try {
    const res = await strapiClient.getCaseStudies('ca');
    for (const item of (res.data ?? []) as any[]) {
      const cs = item.attributes ?? item;
      if (!cs.slug || !cs.isPublic || !cs.publishedAt || cs._static) continue;
      dynamic.push(entry(`/ca/casos-exit/${cs.slug}/`, cs.publishedAt));
    }
  } catch {}

  // Les pàgines de categoria de blog i de casos d'èxit ja no existeixen:
  // el filtratge és en client sobre /ca/blog/ i /ca/casos-exit/.

  const entries = [...[...dates].map(([p, d]) => entry(p, d)), ...dynamic];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
