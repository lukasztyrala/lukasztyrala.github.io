import rss from '@astrojs/rss';
import { SITE_TITLE } from '../../consts';
import { getEphemera, ephemeronLabel, ephemeronSketch } from '../../ephemera';

// Plain-text excerpt so every item has a description (RSS 2.0 needs a title or a description).
const excerpt = (html = '', length = 160) => {
	const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
	return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
};

export async function GET(context) {
	const ephemera = await getEphemera();
	return rss({
		title: `Ephemera · ${SITE_TITLE}`,
		description: 'Small pieces of thoughts, sketches, and links.',
		site: context.site,
		items: ephemera.map((ephemeron) => {
			const sketch = ephemeronSketch(ephemeron);
			const alt = (ephemeron.data.alt ?? '').replaceAll('"', '&quot;');
			const sketchHtml = sketch
				? `<p><img src="${new URL(sketch.src, context.site).href}" width="${sketch.width}" height="${sketch.height}" alt="${alt}"></p>`
				: '';
			return {
				title: ephemeronLabel(ephemeron),
				description: excerpt(ephemeron.rendered?.html),
				content: sketchHtml + (ephemeron.rendered?.html ?? ''),
				pubDate: ephemeron.data.pubDate,
				// Absolute, so @astrojs/rss keeps it as-is (it would add a trailing slash after the #anchor)
				link: new URL(`/ephemera/#${ephemeron.id}`, context.site).href,
			};
		}),
	});
}
