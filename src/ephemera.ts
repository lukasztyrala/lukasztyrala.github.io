import type { ImageMetadata } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';

export type Ephemeron = CollectionEntry<'ephemera'>;

// Sketches are SVGs named like their ephemeron: 2026-10-17-foo.md ↔ 2026-10-17-foo.svg
const sketches = import.meta.glob<ImageMetadata>('/src/content/ephemera/*.svg', { eager: true, import: 'default' });

/** All published ephemera, newest first. */
export async function getEphemera(): Promise<Ephemeron[]> {
	return (await getCollection('ephemera')).sort(
		(a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
	);
}

/** The ephemeron's sketch (the same-named .svg next to its .md), if there is one. */
export function ephemeronSketch(ephemeron: Ephemeron): ImageMetadata | undefined {
	return ephemeron.filePath ? sketches['/' + ephemeron.filePath.replace(/\.md$/, '.svg')] : undefined;
}

/** The heading text: the title, or the linked site's hostname for untitled links. */
export function ephemeronLabel(ephemeron: Ephemeron): string | undefined {
	const { title, link } = ephemeron.data;
	return title ?? (link ? new URL(link).hostname.replace(/^www\./, '') : undefined);
}
