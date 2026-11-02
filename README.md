# Hackers in the Loop

A community for people building with technology, learning about it, or finding their footing in tech. The compact brand mark is HACK.

## Development

Use Node.js 22.13 or newer. Run `npm ci` and `npm run dev`. The local site uses port 9854.

The site uses the Next.js App Router in static export mode. `npm run build` writes the complete deployable site to `out/`. It has no server runtime, Worker, D1 database, or R2 bucket. For Cloudflare Pages, use `npm run build` as the build command and `out` as the output directory.

`.openai/hosting.json` identifies the existing ChatGPT Site and points it at the same static output. Do not create a replacement Site when publishing edits.

## Current site

The repository contains one production site:

- `/`: Community purpose and ways to participate.
- `/why`: Shared purpose and the founder's own story.
- `/lab`: The core projects the Lab drives, how it is built, how the research runs, support, and the build journey.
- `/projects`: Directory of active and completed work; `/projects/active` and `/projects/completed` document leads and resources.
- `/community`: Discord, contact links, and community rules.

Legacy `/manifesto` and `/stack` links redirect to the matching current pages. Previous designs, review pages, and `/v2` route aliases remain available in Git history.

Primary pages live under `src/app/(current)`. Shared design components and styles remain under `src/components/v2`. Native navigation links are intentional for compatibility with the hosted runtime.

## Maintained content

- `src/lib/site.ts`: Public Discord invite, application form, and contact links. The supplied Discord invite appears on the Community page and in the footer. “Join community” calls to action lead to `/community`. Footer social links are Discord and X; GitHub is linked from Projects.
- `src/content/lab-projects.ts`: Project records and experimental resource configurations. Records with a `featured` pitch are the core projects shown on the home page and at the top of the Projects pages.
- `src/content/v2/lab-core.ts`: The Lab page's core projects and how the Lab is built.
- `src/content/v2/hardware.ts`: The Lab's machines by job.

The site does not publish the Lab's inventory, costs or power estimates; they were removed on November 2, 2026 and remain in Git history. Describe the Lab at a showcase level: machines by job and how they fit together, never addresses, accounts, versions, access details or weaknesses. Hardware descriptions are not live capacity or guaranteed allocations. Compute access is arranged after review. Keep personal narrative in the founder section and Lab build journey.

Set `NEXT_PUBLIC_SITE_URL` to the deployed origin for production metadata. Never put secrets in `NEXT_PUBLIC_*` values.

## Search and sharing

Each current page has a unique title, description, canonical URL, and Open Graph / X preview metadata through `src/lib/metadata.ts`. The shared social image is `public/og.png`, featuring the completed Lab cluster. Metadata, `robots.txt`, and the five-page `sitemap.xml` are generated into `out/` at build time. Legacy routes remain excluded from indexing and the sitemap.

The production origin is `https://hackersintheloop.org`, the default in `src/lib/site.ts`. Set `NEXT_PUBLIC_SITE_URL` only to override it, and before building, so canonicals, social image URLs, structured website data, and the sitemap use that origin. Run `npm run test:seo` after building to check the exported metadata and assets; it fails if canonicals name any other origin.

## Brand

Current SVGs are in `public/brand/`. The header and hero stay cream, the body is neutral off-white (#fdfdfd), and the footer is brand black (#111315). The HACK badge and infinity motif preserve the existing colors and outlined wordmark. Only the hero motif animates, with an illuminated orange track and tapered trail on black; reduced-motion users receive the static version. The large Lab application section is black with an orange button; smaller invitation banners stay orange. Header and footer badges are static. `public/brand/hack-discord-icon.png` is the 512 × 512 Discord icon export. The favicon uses the static infinity mark.

The former abbreviation and tagline have been retired. Previous brand explorations remain available in Git history instead of the working tree. Fonts remain locally served Inter Tight, Inter, and IBM Plex Mono.

## Repository layout

- `src/app`: Current pages and compatibility redirects.
- `src/components`: Shared layout, navigation, rules, and Lab components.
- `src/content`: Maintained project, Lab, hardware, and photo content.
- `public/brand`: Current website and Discord brand assets.
- `public/lab`: Published Lab photos and the embedded research figure.
- `scripts`: Reproducible brand and figure generators, and the SEO export check.
- `docs`: Maintenance notes for the Projects pages.

Local research under `docs/rawness/` and generated `repomix-output.xml` snapshots are intentionally ignored. Keep private project source material outside the public repository.

## Verification

Run `npm run typecheck`, `npm test`, and the production build. Review mobile navigation and responsive layouts when editing those surfaces.
