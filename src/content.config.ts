import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    repoName: z.string(),
    tagline: z.string(),
    pillar: z.enum(['architecture', 'ai-multiplatform']),
    category: z.string(),
    featured: z.boolean().default(false),
    order: z.number(),
    techStack: z.array(z.string()),
    metrics: z.array(z.object({
      label: z.string(),
      value: z.string(),
    })).optional(),
    architectureFocus: z.array(z.string()).optional(),
    structuredStack: z.object({
      frontend: z.string(),
      backend: z.string(),
      db: z.string(),
    }).optional(),
    aiMultiplierStory: z.string().optional(),
    aiSynergies: z.array(z.string()).optional(),
    githubUrl: z.string().url().refine((val) => /^https?:\/\//i.test(val), {
      message: "githubUrl must be an HTTP or HTTPS URL",
    }).optional(),
    demoUrl: z.string().url().refine((val) => /^https?:\/\//i.test(val), {
      message: "demoUrl must be an HTTP or HTTPS URL",
    }).optional(),
    coverImage: z.string().optional(),
    aestheticType: z.enum(['desktop', 'browser', 'extension', 'simulator', 'terminal']).default('browser'),
  }),
});

const articles = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/articles" }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    description: z.string(),
    publishedDate: z.string(),
    readingTime: z.string(),
    tags: z.array(z.string()),
    relatedProject: z.string().optional(),
  }),
});

export const collections = { projects, articles };
