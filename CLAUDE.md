# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun run dev      # Start local dev server (localhost:4321)
bun run build    # Build production site to ./dist/
bun run preview  # Preview production build locally
```

No test or lint commands are configured. The package manager is **bun**, and the lockfile is the text `bun.lock`. Don't add a `package-lock.json` (it's gitignored): `withastro/action` would pick npm over bun if one existed. Astro 7 requires Node.js ≥ 22.12.

## Tech preferences

Keep the stack simple: vanilla CSS (modern native features are encouraged — container queries, `@layer`, `color-mix()`, cascade layers, etc.), semantic HTML, and vanilla JavaScript. Use TypeScript where it adds meaningful type safety (e.g. Astro components, content config, utilities).

## Deployment

The site is published via **GitHub Pages** with the custom domain `lukasztyrala.pl`. `.github/workflows/deploy.yml` builds every push to `main` with `withastro/action`, pinned to Node 24 and `bun@1.4.3`. When you upgrade bun locally, bump `package-manager` there too.

**Workflow files are edited in the GitHub web UI, not pushed.** Pushes from this machine use an HTTPS token that may lack the `workflow` scope, and GitHub rejects any push that touches `.github/workflows/`. Don't commit changes to `.github/workflows/` locally. Prepare the new file content, edit it on github.com, then `git pull`. Large static files (images, video, etc.) are served via **Backblaze B2** cloud storage — do not commit large binaries to the repo.

## Architecture

This is a personal portfolio/blog site built with **Astro 7** using plain CSS (no Tailwind). It generates a static site deployed to `https://lukasztyrala.pl`.

**Key integrations**: `@astrojs/mdx` for blog content, `@astrojs/rss` for the feed, `@astrojs/sitemap` for SEO.

### Content Collections

Blog posts live in `src/content/blog/` as `.md` or `.mdx` files. The collection schema (defined in `src/content.config.ts`) requires `title`, `description`, and `pubDate`; `author`, `updatedDate`, and `heroImage` are optional.

Files prefixed with `_` are excluded from the collection by the glob loader pattern `**/[^_]*.{md,mdx}` (e.g. the `_…markdown-style-guide.md` reference post). `author` defaults to `SITE_AUTHOR`.

**Ephemera:** short thoughts, links and sketches live in `src/content/ephemera/` as one `.md` file per entry, named `YYYY-MM-DD-slug.md`. They're Markdown only (no MDX), because the feed uses each entry's rendered HTML. In code, one entry is an `ephemeron` (type `Ephemeron`, class `.ephemeron`) and the collection is `ephemera`.
- **Frontmatter:** `pubDate` is required; `title`, `link` and `alt` are optional. An entry with `link` is a "link" entry.
- **Sketches:** an entry can have one vectorized drawing, the `.svg` with the same name next to its `.md`. It's picked up automatically and `alt` describes it. SVGs are committed to the repo (they're small text files); raster images aren't.
- **Drafts:** `_`-prefixed files aren't published. `_template.md` documents the fields.
- **Code:** `src/ephemera.ts` has the shared helpers (`getEphemera`, `ephemeronSketch`, `ephemeronLabel`).
- **Output:** all entries render on `/ephemera/` (`src/pages/ephemera/index.astro`), each with an anchor permalink `#<id>`. Their own feed is at `/ephemera/rss.xml`.
- **Layout:** the card grid is flex-wrap, with `display: grid-lanes` (native masonry) under `@supports`. When Grid Lanes ships everywhere, the flex fallback in `main.css` can go. Card type is 80% of body text, set through `--ephemeron-text`/`--ephemeron-line` on `.ephemera`.

### Layouts and Pages

- `src/layouts/Page.astro` — the single layout. Props: `title`, `description`, `image`, `type` (`website`/`article`), `noindex` (all passed to `BaseHead` for `<title>`, meta and Open Graph tags) and `bodyClass` (default `page`; blog posts use `page post`). A named `head` slot lets a page add tags to `<head>` (e.g. `<link slot="head" rel="alternate" …>`). It wraps the slot in `<main class="page-main">`, which is `display: contents` so `.page-name`, `.page-intro` and `.page-content` stay direct items of the body grid.
- `src/pages/` — static pages (`index`, `now`, `portfolio`, `gallery`, `test`), `ephemera/` (page + feed), plus dynamic blog routes (`blog/[...id].astro`) and `rss.xml.js`. `test` and `gallery` are unlisted: they set `noindex` and are filtered out of the sitemap in `astro.config.mjs`. The manifesto is a blog post; `astro.config.mjs` redirects the old `/manifesto` URL to it.
- `src/components/` — shared components: `BaseHead`, `Header`, `Footer`, `HeaderLink`, `SocialLinks` (profile icons used in both header and footer), `FormattedDate`, `Clock` (SVG clock with its own script)
- `src/styles/` — `normalize.css` (in `@layer reset`) and `main.css` (layers `base`, `layout`, `components`, `utilities`; palette as custom properties on `:root`)
- **Dark theme:** it follows the system setting only (no toggle, no JS). The dark values of the same palette variables are in a `@media screen and (prefers-color-scheme: dark)` block right after `:root`. Screen only, so print stays light. Colours go through those variables, inline SVGs included, so every new colour needs a dark value too. `--navy` is the foreground and `--paper` the text on navy in both themes. Shadows use `--shadow`, not `--slate`, because `--slate` turns light in the dark theme. Ephemera sketches are inverted in the dark theme.
- `src/consts.ts` — site-wide constants: `SITE_TITLE`, `SITE_DESCRIPTION`, `SITE_AUTHOR`, and build-time `YEARS_EXPERIENCE` / `YEARS_TEACHING`

`astro.config.mjs` sets `compressHTML: true`. Astro 7's default (`'jsx'`) drops the whitespace at line breaks next to inline elements, which breaks the hand-written HTML in the pages.
