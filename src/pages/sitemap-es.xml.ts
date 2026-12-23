import type { APIRoute } from 'astro';
import { strapiClient } from '../lib/strapi';
import LASTMOD from '../data/sitemap-lastmod.json';

const SITE = 'https://novamarketing.es';

// Páginas estáticas ES. El lastmod de cada una sale de src/data/sitemap-lastmod.json,
// que calcula scripts/sitemap-lastmod.mjs con la fecha en que se publicó el último
// cambio de su contenido (npm run sitemap:lastmod antes de cada push).
const STATIC_PAGES: string[] = [
  '/',
  '/agencia-seo-para-pymes/',
  '/agencia-sem-para-pymes/',
  '/diseno-web-para-pymes/',
  '/casos-exito/',
  '/casos-exito/tattoox/',
  '/casos-exito/palacio-del-bebe/',
  '/casos-exito/voltura-projects/',
  '/casos-exito/cb-hospitalet/',
  '/casos-exito/clustag/',
  '/casos-exito/villazon-merce-abogados/',
  '/casos-exito/caso-de-exito-dipole-rfid/',
  '/casos-exito/cts-formacion/',
  '/casos-exito/caso-de-exito-superwagen/',
  '/casos-exito/restaurante-loremar/',
  '/blog/',
  '/sobre-mi/',
  '/contacto/',
  '/agencia-de-marketing-digital-en-barcelona/',
  '/agencia-de-marketing-digital-en-sabadell/',
  '/agencia-de-marketing-digital-en-sant-cugat/',
  '/agencia-de-marketing-digital-en-terrassa/',
  '/agencia-seo-para-pymes/barcelona/',
  '/agencia-seo-para-pymes/sabadell/',
  '/agencia-seo-para-pymes/sant-cugat/',
  '/agencia-seo-para-pymes/terrassa/',
  '/agencia-sem-para-pymes/barcelona/',
  '/agencia-sem-para-pymes/sabadell/',
  '/agencia-sem-para-pymes/sant-cugat/',
  '/agencia-sem-para-pymes/terrassa/',
  '/agencia-geo-para-pymes/',
  '/agencia-geo-para-pymes/barcelona/',
  '/agencia-geo-para-pymes/sabadell/',
  '/agencia-geo-para-pymes/sant-cugat/',
  '/agencia-geo-para-pymes/terrassa/',
  '/agencia-ecommerce/',
  '/agencia-ecommerce/diseno-web/',
  '/agencia-ecommerce/seo/',
  '/agencia-ecommerce/google-ads/',
  '/agencia-ecommerce/meta-ads/',
  '/agencia-ecommerce/email-marketing/',
  '/agencia-ecommerce/posicionamiento-geo/',
  '/agencia-inmobiliarias/',
  '/agencia-inmobiliarias/diseno-web/',
  '/agencia-inmobiliarias/seo/',
  '/agencia-inmobiliarias/google-ads/',
  '/agencia-inmobiliarias/meta-ads/',
  '/agencia-inmobiliarias/email-marketing/',
  '/agencia-inmobiliarias/posicionamiento-geo/',
  '/agencia-inmobiliarias/wordpress/',
  '/agencia-inmobiliarias/desarrollo-propio/',
  '/agencia-restaurantes/',
  '/agencia-restaurantes/diseno-web/',
  '/agencia-restaurantes/seo/',
  '/agencia-restaurantes/google-ads/',
  '/agencia-restaurantes/meta-ads/',
  '/agencia-restaurantes/email-marketing/',
  '/agencia-restaurantes/posicionamiento-geo/',
  '/agencia-psicologos/',
  '/agencia-psicologos/diseno-web/',
  '/agencia-psicologos/seo/',
  '/agencia-psicologos/google-ads/',
  '/agencia-psicologos/meta-ads/',
  '/agencia-psicologos/email-marketing/',
  '/agencia-psicologos/posicionamiento-geo/',
  '/agencia-terapeutas/',
  '/agencia-terapeutas/diseno-web/',
  '/agencia-terapeutas/seo/',
  '/agencia-terapeutas/google-ads/',
  '/agencia-terapeutas/meta-ads/',
  '/agencia-terapeutas/email-marketing/',
  '/agencia-terapeutas/posicionamiento-geo/',
  '/agencia-dentistas/',
  '/agencia-dentistas/diseno-web/',
  '/agencia-dentistas/seo/',
  '/agencia-dentistas/google-ads/',
  '/agencia-dentistas/meta-ads/',
  '/agencia-dentistas/email-marketing/',
  '/agencia-dentistas/posicionamiento-geo/',
  '/agencia-gimnasios/',
  '/agencia-gimnasios/diseno-web/',
  '/agencia-gimnasios/seo/',
  '/agencia-gimnasios/google-ads/',
  '/agencia-gimnasios/meta-ads/',
  '/agencia-gimnasios/email-marketing/',
  '/agencia-gimnasios/posicionamiento-geo/',
  '/agencia-constructoras/',
  '/agencia-constructoras/diseno-web/',
  '/agencia-constructoras/seo/',
  '/agencia-constructoras/google-ads/',
  '/agencia-constructoras/meta-ads/',
  '/agencia-constructoras/email-marketing/',
  '/agencia-constructoras/posicionamiento-geo/',
  '/agencia-abogados/',
  '/agencia-abogados/diseno-web/',
  '/agencia-abogados/seo/',
  '/agencia-abogados/google-ads/',
  '/agencia-abogados/meta-ads/',
  '/agencia-abogados/email-marketing/',
  '/agencia-abogados/posicionamiento-geo/',
  '/agencia-industrial/',
  '/agencia-industrial/diseno-web/',
  '/agencia-industrial/seo/',
  '/agencia-industrial/google-ads/',
  '/agencia-industrial/meta-ads/',
  '/agencia-industrial/email-marketing/',
  '/agencia-industrial/posicionamiento-geo/',
  '/agencia-hoteles/',
  '/agencia-hoteles/diseno-web/',
  '/agencia-hoteles/seo/',
  '/agencia-hoteles/google-ads/',
  '/agencia-hoteles/meta-ads/',
  '/agencia-hoteles/email-marketing/',
  '/agencia-hoteles/posicionamiento-geo/',
  '/agencia-b2b/',
  '/agencia-b2b/diseno-web/',
  '/agencia-b2b/seo/',
  '/agencia-b2b/google-ads/',
  '/agencia-b2b/meta-ads/',
  '/agencia-b2b/email-marketing/',
  '/agencia-b2b/posicionamiento-geo/',
  '/aviso-legal/',
  '/privacidad/',
  '/cookies/',
  '/terminos-y-condiciones/',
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
    const res = await strapiClient.getBlogPosts('es', { limit: 500 });
    for (const item of (res.data ?? []) as any[]) {
      const post = item.attributes ?? item;
      const lastmod = post.publishedAt || post.publishedDate;
      if (!post.slug || !lastmod) continue;
      dynamic.push(entry(`/blog/${post.slug}/`, lastmod));
      const listed = String(post.publishedDate || lastmod).split('T')[0];
      if (listed > newestPost) newestPost = listed;
    }
  } catch {}

  // El listado del blog cambia cuando sale un artículo nuevo.
  const blogDate = dates.get('/blog/');
  if (newestPost && (!blogDate || newestPost > blogDate)) dates.set('/blog/', newestPost);

  // Casos de éxito (solo isPublic)
  try {
    const res = await strapiClient.getCaseStudies('es');
    for (const item of (res.data ?? []) as any[]) {
      const cs = item.attributes ?? item;
      if (!cs.slug || !cs.isPublic || !cs.publishedAt || cs._static) continue;
      dynamic.push(entry(`/casos-exito/${cs.slug}/`, cs.publishedAt));
    }
  } catch {}

  // Las páginas de categoría de blog y de casos de éxito ya no existen:
  // el filtrado es en cliente sobre /blog/ y /casos-exito/.

  const entries = [...[...dates].map(([p, d]) => entry(p, d)), ...dynamic];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
