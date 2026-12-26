import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One Markdown file per article; the file name is the address: /articles/<file name>/.
// `draft: true` keeps an article out of the build. `npm run dev` still shows it.
const articles = defineCollection({
  loader: glob({ base: './src/content/articles', pattern: '*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(170),
    published: z.coerce.date(),
    topics: z.array(z.string()).min(1),
    draft: z.boolean().default(false),
  }),
});

export const collections = { articles };
