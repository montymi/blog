import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import type { Plugin } from 'vite';

import { site } from '../src/config';
import { parseFrontmatter } from '../src/lib/frontmatter';
import { summarize } from '../src/lib/markdown-summary';
import { canonicalUrl, pageMetadata, previewImage } from '../src/lib/metadata';

interface Page {
  path: string;
  title?: string;
  description: string;
  date?: string;
  kind: string;
}
interface Publication extends Page {
  external?: string;
}

const root = process.cwd();
const read = (file: string) => readFileSync(join(root, file), 'utf8');
const xml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!,
  );

const projects: Page[] = readdirSync(join(root, 'content/projects'))
  .sort()
  .map((slug) => {
    const data = JSON.parse(read(`content/projects/${slug}/project.json`));
    return {
      path: `/projects/${slug}`,
      title: data.title,
      description: data.description,
      date: data.updated,
      kind: 'Project',
    };
  });
const writing: Publication[] = readdirSync(join(root, 'content/writing'))
  .filter((f) => f.endsWith('.md'))
  .sort()
  .map((file) => {
    const { data, body } = parseFrontmatter(read(`content/writing/${file}`));
    return {
      path: `/writing/${file.slice(0, -3)}`,
      title: String(data.title),
      description: summarize(body),
      date: String(data.date),
      kind: 'Writing',
      external: typeof data.url === 'string' ? data.url : undefined,
    };
  });
export const publicationPages: Page[] = [
  { path: '/', description: site.description, kind: 'Montymi' },
  {
    path: '/projects',
    title: 'Projects',
    description: "Michael Montanaro's projects, from experiments to released apps.",
    kind: 'Collection',
  },
  {
    path: '/writing',
    title: 'Writing',
    description: 'Essays, posts, and research reports by Michael Montanaro.',
    kind: 'Collection',
  },
  { path: '/about', title: 'About', description: site.description, kind: 'About' },
  {
    path: '/how-it-works',
    title: 'How the apps work together',
    description:
      'Try a checked sentence, follow a training week, and explore the sign-in, coaching, and reusable design behind the apps.',
    kind: 'Guide',
  },
  ...projects,
  ...writing.filter((post) => !post.external),
];

function wrap(text: string, width: number): string[] {
  const lines = [''];
  for (const word of text.split(/\s+/)) {
    const last = lines.length - 1;
    if (lines[last] && `${lines[last]} ${word}`.length > width) lines.push(word);
    else lines[last] += `${lines[last] ? ' ' : ''}${word}`;
  }
  return lines;
}

function preview(page: Page): Uint8Array {
  const title = wrap(page.title ?? site.owner, 29);
  const description = wrap(page.description, 74).slice(0, 3);
  const titleSize = title.length > 2 ? 48 : 64;
  const titleLines = title.slice(0, 4);
  const descriptionY = Math.max(340, 218 + titleLines.length * (titleSize + 8));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#F2EEE5"/><rect width="16" height="630" fill="#1E4A36"/>
  <path d="M64 96H1136M64 544H1136" stroke="#C9C6BB"/>
  <text x="64" y="65" font-family="IBM Plex Sans" font-size="25" fill="#1E4A36">montymi</text>
  <text x="1136" y="65" text-anchor="end" font-family="IBM Plex Sans" font-size="22" fill="#555C50">${xml(
    page.kind,
  )}</text>
  <text x="64" y="154" font-family="IBM Plex Sans" font-size="21" fill="#555C50">Michael Montanaro</text>
  ${titleLines
    .map(
      (line, i) =>
        `<text x="64" y="${
          236 + i * (titleSize + 8)
        }" font-family="IBM Plex Sans" font-size="${titleSize}" fill="#182019">${xml(line)}</text>`,
    )
    .join('')}
  ${description
    .map(
      (line, i) =>
        `<text x="64" y="${
          descriptionY + i * 32
        }" font-family="IBM Plex Sans" font-size="25" fill="#555C50">${xml(line)}</text>`,
    )
    .join('')}
  <text x="64" y="590" font-family="IBM Plex Sans" font-size="21" fill="#1E4A36">${xml(
    'montymi.com' + page.path,
  )}</text>
  </svg>`;
  return new Resvg(svg, {
    font: {
      fontFiles: [join(root, 'build/fonts/IBMPlexSans-Regular.ttf')],
      loadSystemFonts: false,
    },
  })
    .render()
    .asPng();
}

/** Page-specific metadata lives in the HTTP response, before any JavaScript runs. */
export function publicationPlugin(): Plugin {
  return {
    name: 'montymi-publications',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const entry = bundle['index.html'];
      if (!entry || entry.type !== 'asset') throw new Error('Missing built index.html');
      const template = String(entry.source);
      for (const page of publicationPages) {
        const meta = pageMetadata(page.path, page.title, page.description);
        const head = `<title>${xml(meta.title)}</title>
<meta name="description" content="${xml(meta.description)}" data-react-helmet="true" />
<link rel="canonical" href="${xml(meta.url)}" data-react-helmet="true" />
<meta property="og:title" content="${xml(meta.title)}" data-react-helmet="true" />
<meta property="og:description" content="${xml(meta.description)}" data-react-helmet="true" />
<meta property="og:url" content="${xml(meta.url)}" data-react-helmet="true" />
<meta property="og:type" content="${meta.type}" data-react-helmet="true" />
<meta property="og:image" content="${xml(meta.image)}" data-react-helmet="true" />
<meta property="og:image:width" content="1200" data-react-helmet="true" />
<meta property="og:image:height" content="630" data-react-helmet="true" />
<meta property="og:image:alt" content="${xml(meta.title)}" data-react-helmet="true" />
<meta name="twitter:card" content="summary_large_image" data-react-helmet="true" />
<meta name="twitter:title" content="${xml(meta.title)}" data-react-helmet="true" />
<meta name="twitter:description" content="${xml(meta.description)}" data-react-helmet="true" />
<meta name="twitter:image" content="${xml(meta.image)}" data-react-helmet="true" />
<link rel="alternate" type="application/rss+xml" title="Montymi writing" href="/feed.xml" data-react-helmet="true" />`;
        const html = template
          .replace(/<title>[\s\S]*?<\/title>/, '')
          .replace(
            /<meta\s[^>]*(?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/g,
            '',
          )
          .replace(/<link\s[^>]*rel="(?:canonical|alternate)"[^>]*>/g, '')
          .replace('</head>', `${head}\n</head>`);
        if (page.path === '/') entry.source = html;
        else this.emitFile({ type: 'asset', fileName: `${page.path.slice(1)}.html`, source: html });
        if (page.path === '/' || /^\/(projects|writing)\//.test(page.path)) {
          this.emitFile({
            type: 'asset',
            fileName: previewImage(page.path).slice(1),
            source: preview(page),
          });
        }
      }
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${publicationPages
          .map(
            (p) =>
              `<url><loc>${xml(canonicalUrl(p.path))}</loc>${
                p.date ? `<lastmod>${xml(p.date)}</lastmod>` : ''
              }</url>`,
          )
          .join('')}</urlset>\n`,
      });
      const items = [...writing]
        .sort((a, b) => b.date!.localeCompare(a.date!))
        .map((p) => {
          const url = p.external ?? canonicalUrl(p.path);
          return `<item><title>${xml(p.title!)}</title><link>${xml(
            url,
          )}</link><guid isPermaLink="true">${xml(url)}</guid><pubDate>${new Date(
            p.date! + 'T12:00:00Z',
          ).toUTCString()}</pubDate><description>${xml(p.description)}</description></item>`;
        })
        .join('');
      this.emitFile({
        type: 'asset',
        fileName: 'feed.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Montymi writing</title><link>${
          site.url
        }/writing</link><description>${xml(
          site.description,
        )}</description><language>en</language><atom:link href="${
          site.url
        }/feed.xml" rel="self" type="application/rss+xml"/>${items}</channel></rss>\n`,
      });
    },
  };
}
