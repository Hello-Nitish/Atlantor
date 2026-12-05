import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Articles stay hidden (draft: true) until their "check before publish" item is done and signed in docs/claims-log.md.
const insights = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/insights' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().max(160),
    category: z.enum(['Regulation', 'Logistics', 'Materials', 'Market']),
    date: z.coerce.date(),
    reviewed: z.coerce.date(),
    sources: z.array(z.object({ label: z.string(), url: z.string().url().optional() })).default([]),
    verify: z.string().optional(),
    draft: z.boolean().default(true),
  }),
});
export const collections = { insights };
