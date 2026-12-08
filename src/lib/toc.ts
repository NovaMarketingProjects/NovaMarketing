/**
 * lib/toc.ts — Índice de contenidos de los artículos del blog.
 * Extrae los <h2> de los bloques HTML de Strapi y les da un id estable,
 * para que el índice pueda enlazar a cada sección.
 */

/** id de ancla a partir del texto de un encabezado: minúsculas, sin acentos ni signos. */
export function headingId(text: string): string {
  return text
    .replace(/<[^>]+>/g, '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&[a-z]+;/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const H2 = /<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/g;

/** Añade id a cada <h2> que no lo tenga. */
export function addHeadingIds(html: string): string {
  return html.replace(H2, (m, attrs = '', inner) =>
    /\sid=/.test(attrs) ? m : `<h2${attrs} id="${headingId(inner)}">${inner}</h2>`);
}

/** Lista de secciones (texto e id) de los bloques HTML de un artículo, en orden. */
export function extractToc(blocks: any[] | undefined): { id: string; text: string }[] {
  const out: { id: string; text: string }[] = [];
  for (const b of blocks ?? []) {
    if (b?.__component !== 'blocks.html' || typeof b.content !== 'string') continue;
    for (const m of b.content.matchAll(H2)) {
      const text = m[2].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
      if (text) out.push({ id: headingId(m[2]), text });
    }
  }
  return out;
}
