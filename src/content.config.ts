import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SITE_AUTHOR } from './consts';

const blog = defineCollection({
	loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/blog' }),
	// Type-check frontmatter using a schema
	schema: z.object({
		title: z.string(),
		description: z.string(),
		author: z.string().default(SITE_AUTHOR),
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		heroImage: z.string().optional(),
	}),
});

// One Markdown file per ephemeron: a short thought, a link (when `link` is set), and/or a sketch
// (an .svg with the same name next to the .md). Markdown only (no MDX) so the RSS feed can use
// each entry's rendered HTML.
const ephemera = defineCollection({
	loader: glob({ pattern: '**/[^_]*.md', base: './src/content/ephemera' }),
	schema: z.object({
		pubDate: z.coerce.date(),
		title: z.string().optional(),
		link: z.url().optional(),
		alt: z.string().optional(), // describes the sketch, if there is one
	}),
});

export const collections = { blog, ephemera };
