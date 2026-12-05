import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const years = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/years' }),
  schema: z.object({
    year: z.number().int().min(2015).max(2035),
    title: z.string(),
    subtitle: z.string().optional(),
    summary: z.string().optional(),
    daysCount: z.number().int().min(1).max(25).default(25),
  }),
});

const puzzles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/puzzles' }),
  schema: z.object({
    year: z.number().int().min(2015).max(2035),
    day: z.number().int().min(1).max(25),
    title: z.string(),
    subtitle: z.string().optional(),
    algorithms: z.array(z.string()).default([]),
    dataStructures: z.array(z.string()).default([]),
    complexity: z
      .object({
        time: z.string(),
        space: z.string(),
      })
      .optional(),
    difficulty: z.enum(['Easy', 'Medium', 'Hard']).optional(),
    publishedAt: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { years, puzzles };
