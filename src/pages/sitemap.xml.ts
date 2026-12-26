import type { APIRoute } from 'astro';
import { getArticles } from '../data/articles';

const pages = ['/', '/services/', '/work/', '/open-source/', '/about/', '/ahmer/'];

export const GET: APIRoute = async ({ site }) => {
  const articles = await getArticles();
  const all = articles.length ? [...pages, '/articles/', ...articles.map((a) => `/articles/${a.id}/`)] : pages;
  const urls = all.map((p) => `  <url><loc>${new URL(p, site)}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml' },
  });
};
