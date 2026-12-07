import type { APIRoute } from 'astro';
import { buildRss } from '../../lib/rss';

export const GET: APIRoute = async () =>
  new Response(await buildRss('ca'), { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
