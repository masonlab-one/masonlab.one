import { getCollection, type CollectionEntry } from 'astro:content';

export type Article = CollectionEntry<'articles'>;

/** Articles to show, newest first. Drafts appear only in `npm run dev`. */
export async function getArticles(): Promise<Article[]> {
  const all = await getCollection('articles', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.published.getTime() - a.data.published.getTime());
}

export const articleDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Whole minutes at 200 words a minute, code included. */
export const readingMinutes = (body = '') => Math.max(1, Math.round(body.split(/\s+/).length / 200));
