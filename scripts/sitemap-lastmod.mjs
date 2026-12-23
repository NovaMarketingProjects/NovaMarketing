#!/usr/bin/env node
/**
 * Calcula el <lastmod> de cada página estática del sitemap a partir del
 * historial de git y lo guarda en src/data/sitemap-lastmod.json, que leen
 * src/pages/sitemap-es.xml.ts y sitemap-ca.xml.ts.
 *
 * Uso:
 *   node scripts/sitemap-lastmod.mjs           actualiza el JSON (ejecutar antes de cada push)
 *   node scripts/sitemap-lastmod.mjs --check   sale con error si el JSON no está al día (hook pre-push)
 *   node scripts/sitemap-lastmod.mjs --report  lista cada URL con su fecha y el commit que la fija
 *
 * Reglas:
 * - Fuentes de una URL: su fichero de src/pages y los módulos locales que importa
 *   (también de forma indirecta) siempre que no los usen más de SHARED_LIMIT páginas.
 *   Layouts, lib, estilos y componentes comunes (cabecera, pie, reseñas, bloques de
 *   enlaces) no cuentan: cambiarlos no cambia el contenido principal de la página.
 * - Solo cuentan los cambios de texto. Se ignoran etiquetas y atributos (clases,
 *   tamaños de imagen) salvo los href, los bloques <style> y <script>, los espacios
 *   y los barridos cosméticos de COSMETIC.
 * - Fecha = día en que ese commit se publicó: hoy si todavía no está en origin/main
 *   (por eso se ejecuta justo antes del push), si no la hora del push según el reflog
 *   de origin/main y, en último caso, la fecha del commit. Una vez guardada, la fecha
 *   se mantiene mientras no cambie el commit.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = 'src/data/sitemap-lastmod.json';
const SITEMAPS = ['src/pages/sitemap-es.xml.ts', 'src/pages/sitemap-ca.xml.ts'];
const SHARED_LIMIT = 24;
const NEVER_SOURCE = ['src/lib/', 'src/layouts/', 'src/styles/'];
const EXTENSIONS = ['', '.astro', '.ts', '.js', '.mjs', '.json', '/index.ts', '/index.js'];

// Barridos que cambiaron el texto de muchas páginas sin cambiar su contenido.
const COSMETIC = [
  [/CRECIMIENTO GARANTIZADO/g, 'DA EL PRIMER PASO'], // rótulo de contacto, 23-12-2026
  [/CREIXEMENT GARANTIT/g, 'FES EL PRIMER PAS'],
  [/Galo(?:\\'|'|’)s/g, 'Galos'], // nombre visible, 23-12-2026
];

const args = new Set(process.argv.slice(2));
const CHECK = args.has('--check');
const REPORT = args.has('--report');

function git(...a) {
  return execFileSync('git', ['-c', 'core.quotepath=false', ...a], { cwd: ROOT, encoding: 'utf8', maxBuffer: 512 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
}
function gitOrNull(...a) {
  try { return git(...a); } catch { return null; }
}

// Sin git o con un clon superficial no hay historial fiable: se deja el JSON como está.
if (gitOrNull('rev-parse', '--is-shallow-repository')?.trim() !== 'false') {
  console.log('sitemap-lastmod: sin historial de git completo, se usa src/data/sitemap-lastmod.json tal cual.');
  process.exit(0);
}

const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
const exists = (rel) => fs.existsSync(path.join(ROOT, rel)) && fs.statSync(path.join(ROOT, rel)).isFile();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

// 1. URLs del sitemap, tal como las listan los endpoints.
const urls = [];
for (const f of SITEMAPS) {
  const block = read(f).match(/const STATIC_PAGES[^=]*=\s*\[([\s\S]*?)\];/);
  if (!block) throw new Error(`No encuentro STATIC_PAGES en ${f}`);
  for (const m of block[1].matchAll(/'(\/[^']*)'/g)) urls.push(m[1]);
}

function pageFile(url) {
  const t = url.replace(/\/+$/, '');
  const hit = [`src/pages${t}.astro`, `src/pages${t}/index.astro`].find(exists);
  if (!hit) throw new Error(`No encuentro el fichero de ${url}`);
  return hit;
}

// 2. Grafo de imports locales.
const importCache = new Map();
function importsOf(file) {
  if (importCache.has(file)) return importCache.get(file);
  const out = [];
  importCache.set(file, out);
  if (!/\.(astro|ts|js|mjs)$/.test(file)) return out;
  const src = read(file);
  const re = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;
  for (const m of src.matchAll(re)) {
    const spec = m[1] || m[2] || m[3];
    if (!spec.startsWith('.')) continue;
    const base = path.posix.normalize(path.posix.join(path.posix.dirname(file), spec));
    const hit = EXTENSIONS.map((e) => base + e).find(exists);
    if (hit && !hit.endsWith('.css') && !NEVER_SOURCE.some((p) => hit.startsWith(p))) out.push(hit);
  }
  return out;
}

const pages = new Map(urls.map((u) => [u, pageFile(u)]));
const shared = new Set();
let owners;
for (;;) {
  owners = new Map();
  for (const [url, file] of pages) {
    const seen = new Set([file]);
    const stack = [file];
    while (stack.length) {
      for (const dep of importsOf(stack.pop())) {
        if (shared.has(dep) || seen.has(dep)) continue;
        seen.add(dep);
        stack.push(dep);
        if (!owners.has(dep)) owners.set(dep, new Set());
        owners.get(dep).add(url);
      }
    }
  }
  const more = [...owners].filter(([dep, o]) => o.size > SHARED_LIMIT && !shared.has(dep)).map(([dep]) => dep);
  if (!more.length) break;
  for (const dep of more) shared.add(dep);
}
const sources = new Map([...pages].map(([url, file]) => [url, [file]]));
for (const [dep, o] of owners) for (const url of o) sources.get(url).push(dep);

// 3. Historial: commits que tocan cada fichero, del más reciente al más antiguo.
const commitInfo = new Map(); // sha -> { ct, cs }
const fileCommits = new Map(); // fichero -> [sha...]
{
  const log = git('log', '--name-only', '--format=%x00%H %ct %cs');
  for (const chunk of log.split('\0').slice(1)) {
    const [head, ...files] = chunk.split('\n');
    const [sha, ct, cs] = head.trim().split(' ');
    commitInfo.set(sha, { ct: Number(ct), cs });
    for (const f of files) {
      if (!f) continue;
      if (!fileCommits.has(f)) fileCommits.set(f, []);
      fileCommits.get(f).push(sha);
    }
  }
}

function contentText(src) {
  let s = src.replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, ' ');
  s = s.replace(/<[^>]*>/g, (tag) => {
    const hrefs = [...tag.matchAll(/\bhref=(?:"([^"]*)"|'([^']*)'|\{([^}]*)\})/g)].map((m) => m[1] ?? m[2] ?? m[3]);
    return hrefs.length ? ` ${hrefs.join(' ')} ` : ' ';
  });
  for (const [re, to] of COSMETIC) s = s.replace(re, to);
  return s.replace(/\s+/g, ' ').trim();
}
const showCache = new Map();
function textAt(rev, file) {
  const key = `${rev}:${file}`;
  if (!showCache.has(key)) {
    const raw = gitOrNull('show', key);
    showCache.set(key, raw === null ? null : contentText(raw));
  }
  return showCache.get(key);
}

const prev = exists(OUT) ? JSON.parse(read(OUT)) : { pages: {}, files: {} };
const fileCache = {};

// Último commit que cambió el texto del fichero. Usa la caché del JSON y solo
// revisa los commits nuevos desde la última vez.
function lastTextCommit(file) {
  const list = fileCommits.get(file) ?? [];
  if (!list.length) return null; // fichero sin commit todavía
  const cached = prev.files?.[file];
  let found = null;
  for (const sha of list) {
    if (cached && sha === cached.head) { found = cached.text; break; }
    const now = textAt(sha, file);
    const before = textAt(`${sha}^`, file);
    if (now === null || before === null || now !== before) { found = sha; break; }
  }
  found ??= list[list.length - 1];
  fileCache[file] = { head: list[0], text: found };
  return found;
}

// 4. Fecha de publicación de un commit.
const unpushed = new Set((gitOrNull('rev-list', 'origin/main..HEAD') ?? '').split('\n').filter(Boolean));
let pushDates = null;
function pushDate(sha) {
  if (!pushDates) {
    pushDates = new Map();
    const lines = (gitOrNull('log', '-g', '--format=%H %gd', '--date=iso-strict', 'refs/remotes/origin/main') ?? '')
      .split('\n').filter(Boolean).reverse(); // del más antiguo al más reciente
    for (let i = 1; i < lines.length; i++) {
      const [from] = lines[i - 1].split(' ');
      const [to, gd] = lines[i].split(' ');
      const day = gd.match(/@\{(\d{4}-\d{2}-\d{2})/)?.[1];
      if (!day) continue;
      for (const c of (gitOrNull('rev-list', `${from}..${to}`) ?? '').split('\n').filter(Boolean)) {
        if (!pushDates.has(c)) pushDates.set(c, day);
      }
    }
  }
  return pushDates.get(sha) ?? commitInfo.get(sha)?.cs;
}

const result = {};
const why = {};
for (const [url, files] of sources) {
  let best = null;
  let bestFile = null;
  for (const f of files) {
    const c = lastTextCommit(f);
    if (c && (!best || commitInfo.get(c).ct > commitInfo.get(best).ct)) { best = c; bestFile = f; }
  }
  if (!best) continue;
  const old = prev.pages?.[url];
  let lastmod;
  if (unpushed.has(best)) lastmod = today;
  else if (old?.commit === best) lastmod = old.lastmod;
  else lastmod = pushDate(best);
  result[url] = { lastmod, commit: best };
  why[url] = bestFile;
}

const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
const next = {
  _comment: 'Generado por scripts/sitemap-lastmod.mjs. No editar a mano: ejecutar npm run sitemap:lastmod antes de cada push.',
  pages: sorted(result),
  files: sorted({ ...prev.files, ...fileCache }),
};
for (const f of Object.keys(next.files)) if (!exists(f)) delete next.files[f];

if (REPORT) {
  for (const url of urls) {
    const r = result[url];
    console.log(`${r?.lastmod ?? '----------'}  ${url}  ${r ? r.commit.slice(0, 7) : ''}  ${why[url] ?? ''}`);
  }
}

const changed = urls.filter((u) => JSON.stringify(prev.pages?.[u]) !== JSON.stringify(result[u]));
if (CHECK) {
  if (changed.length) {
    console.error(`sitemap-lastmod: ${changed.length} fechas desactualizadas en ${OUT}:`);
    for (const u of changed.slice(0, 20)) console.error(`  ${u}  ${prev.pages?.[u]?.lastmod ?? '(sin fecha)'} -> ${result[u]?.lastmod}`);
    process.exit(1);
  }
  console.log('sitemap-lastmod: fechas al día.');
  process.exit(0);
}

const serialized = JSON.stringify(next, null, 2) + '\n';
if (!exists(OUT) || read(OUT) !== serialized) fs.writeFileSync(path.join(ROOT, OUT), serialized);
console.log(`sitemap-lastmod: ${urls.length} URLs, ${changed.length} fechas nuevas o cambiadas.`);
const allSources = new Set([...sources.values()].flat());
const dirty = (gitOrNull('status', '--porcelain', '--', 'src') ?? '')
  .split('\n').map((l) => l.slice(3).split(' -> ').pop()).filter((f) => f && allSources.has(f));
if (dirty.length) console.log(`Aviso: ${dirty.length} páginas o componentes tienen cambios sin commit (${dirty.slice(0, 3).join(', ')}). Contarán cuando hagas commit y vuelvas a ejecutar el script.`);
