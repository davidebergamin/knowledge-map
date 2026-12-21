import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const nodi = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './albero' }),
  schema: z.object({
    titolo: z.string(),
    ramo: z.string(),
    prerequisiti: z.array(z.string()).default([]),
    gancio: z.string(),
    stato: z.enum(['da-studiare', 'in-corso', 'completato', 'padroneggiato']).default('da-studiare'),
    iniziato_il: z.coerce.date().optional(),
    completato_il: z.coerce.date().optional(),
    padroneggiato_il: z.coerce.date().optional(),
    ripassi: z.number().int().min(0).default(0),
    prossimo_ripasso: z.coerce.date().optional(),
  }),
});

export const collections = { nodi };
