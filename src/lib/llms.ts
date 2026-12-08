/**
 * lib/llms.ts — Genera /llms.txt y /llms-full.txt en el build.
 * Se construye con los mismos datos que la web (sectores, casos estáticos y
 * artículos de Strapi), así que no se queda desactualizado al añadir páginas.
 */
import { SECTORS } from './sectors';
import { STATIC_CASES, staticSlug } from '../data/casos';
import { strapiClient } from './strapi';

const SITE = 'https://novamarketing.es';

const SERVICES = [
  { url: '/agencia-seo-para-pymes/', name: 'Agencia SEO para pymes', desc: 'Posicionamiento en Google para captar clientes: SEO técnico, local y de contenidos. Planes desde 400 € al mes, con la auditoría incluida.' },
  { url: '/agencia-sem-para-pymes/', name: 'Agencia de Google Ads (SEM)', desc: 'Campañas de búsqueda, Shopping y Performance Max con cuota fija y la cuenta a nombre del cliente.' },
  { url: '/agencia-geo-para-pymes/', name: 'Agencia GEO', desc: 'Visibilidad en asistentes de IA como ChatGPT, Gemini y las respuestas con IA de Google.' },
  { url: '/diseno-web-para-pymes/', name: 'Diseño web para pymes', desc: 'Webs rápidas, adaptadas a móvil y pensadas para convertir la visita en cliente.' },
];

const SECTOR_SERVICES = [
  { slug: 'seo', name: 'SEO' },
  { slug: 'google-ads', name: 'Google Ads' },
  { slug: 'meta-ads', name: 'Meta Ads' },
  { slug: 'email-marketing', name: 'Email marketing' },
  { slug: 'diseno-web', name: 'Diseño web' },
  { slug: 'posicionamiento-geo', name: 'GEO' },
];

const CITIES = [
  { url: '/agencia-de-marketing-digital-en-sabadell/', name: 'Marketing digital en Sabadell (sede)' },
  { url: '/agencia-de-marketing-digital-en-terrassa/', name: 'Marketing digital en Terrassa' },
  { url: '/agencia-de-marketing-digital-en-sant-cugat/', name: 'Marketing digital en Sant Cugat' },
  { url: '/agencia-de-marketing-digital-en-barcelona/', name: 'Marketing digital en Barcelona' },
];

const clean = (s: string) => (s || '').replace(/\s+/g, ' ').trim();

export async function buildLlms(full: boolean): Promise<string> {
  const L: string[] = [];
  L.push('# Nova Marketing', '');
  L.push('> Agencia de marketing digital para pymes con un consultor al frente de cada cuenta: Sergio Galos (Sergio García López), fundador en 2023. SEO, Google Ads, Meta Ads, GEO (visibilidad en asistentes de IA), email marketing y diseño web. Sede en Sabadell y oficina en Barcelona, con clientes en toda España y atención en castellano y catalán. Sin permanencias, con presupuesto cerrado por escrito y resultados medidos en contactos y ventas.', '');

  L.push('## Empresa', '');
  L.push(`- [Sobre Sergio Galos](${SITE}/sobre-mi/): quién dirige cada proyecto, cómo trabaja y resultados con clientes.`);
  L.push('- Sede: Carrer de Bilbao, 1, 08202 Sabadell. Oficina: Carrer del General Mendoza, 10, 08035 Barcelona.');
  L.push('- Teléfono: +34 644 73 82 70. Email: info@novamarketing.es', '');

  L.push('## Servicios', '');
  for (const s of SERVICES) L.push(`- [${s.name}](${SITE}${s.url}): ${s.desc}`);
  L.push('');

  L.push('## Sectores', '');
  for (const sec of SECTORS) {
    L.push(`- [Agencia de marketing para ${sec.name.es}](${SITE}/${sec.silo.es}/)`);
    if (full) for (const sv of SECTOR_SERVICES) L.push(`  - [${sv.name} para ${sec.name.es}](${SITE}/${sec.silo.es}/${sv.slug}/)`);
  }
  L.push('');

  L.push('## Marketing digital por ciudad', '');
  for (const c of CITIES) L.push(`- [${c.name}](${SITE}${c.url})`);
  L.push('');

  L.push('## Casos de éxito', '');
  for (const sc of STATIC_CASES as any[]) {
    const t = sc.es;
    const line = `- [${clean(t.cardTitle)}](${SITE}/casos-exito/${staticSlug(sc, 'es')}/)`;
    L.push(full && t.cardDescription ? `${line}: ${clean(t.cardDescription)}` : line);
  }
  L.push('');

  try {
    const res = await strapiClient.getBlogPosts('es', { limit: 500 });
    const posts = (res?.data ?? []).map((i: any) => i.attributes ?? i).filter((p: any) => p?.slug && p?.title);
    if (posts.length) {
      L.push('## Blog', '');
      for (const p of posts) {
        const line = `- [${clean(p.title)}](${SITE}/blog/${p.slug}/)`;
        L.push(full && (p.excerpt || p.metadescription) ? `${line}: ${clean(p.excerpt || p.metadescription)}` : line);
      }
      L.push('');
    }
  } catch {}

  L.push('## Versión en catalán', '');
  L.push(`- [Web completa en catalán](${SITE}/ca/)`, '');

  L.push('## Legal', '');
  L.push(`- [Aviso legal](${SITE}/aviso-legal/)`);
  L.push(`- [Política de privacidad](${SITE}/privacidad/)`);
  L.push(`- [Política de cookies](${SITE}/cookies/)`);
  L.push(`- [Términos y condiciones](${SITE}/terminos-y-condiciones/)`, '');

  if (!full) L.push(`Versión ampliada, con los servicios de cada sector y la descripción de cada caso y artículo: ${SITE}/llms-full.txt`, '');
  return L.join('\n');
}
