/**
 * Everything the site shows, read from /content when the site is built. Adding a post is
 * adding one markdown file; there is no index to keep in step.
 *
 *   content/writing/<slug>.md          a post: title, date, optional tags in frontmatter; with
 *                                      `url` (and `minutes`) it lives elsewhere, and the body is
 *                                      its one-line summary
 *   content/projects/<slug>/project.json   a project, with transcript.md beside it if any
 *   content/papers.json                PDFs served from public/library
 *   content/activities.json            what fills my time, for About
 */
import { parseFrontmatter } from '@/lib/frontmatter';
import { summarize } from '@/lib/markdown-summary';
export { summarize } from '@/lib/markdown-summary';

import activitiesJson from '../../content/activities.json';
import papersJson from '../../content/papers.json';

export interface Post {
  slug: string;
  title: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  tags: string[];
  /** The first paragraph as plain text, for lists and the page description. */
  summary: string;
  minutes: number;
  body: string;
  /** Set when the post lives elsewhere: the list links to the original publication. */
  url?: string;
}

export type ProjectStatus = 'published' | 'draft' | 'archived';
export type ProjectRole = 'library' | 'platform' | 'documentation' | 'template';

export interface Project {
  slug: string;
  title: string;
  /** Release shapes kept in the data: an album is a large project, an episode a tool, a single a small one. Not shown on the site. */
  kind: 'album' | 'episode' | 'single';
  role?: ProjectRole;
  version: string;
  /** Unversioned projects show their source revision instead of an invented release number. */
  versionLabel?: 'Build';
  status: ProjectStatus;
  description: string;
  released: string;
  /** Use the first source date when there is no published release date. */
  releaseLabel?: 'Started';
  updated: string;
  github?: string;
  sourcePrivate?: boolean;
  readme?: string;
  live?: string;
  audio?: string;
  transcript?: string;
  /** A short, visible walkthrough before the release details and full README. */
  intro?: {
    audience: string;
    access: string;
    steps: { title: string; body: string }[];
    example: { text: string; label: string; href: string };
  };
  /**
   * What works now, kept apart from what does not yet. Each line is grounded in the project's
   * source: a plan never reads as a release.
   */
  state?: { today: string[]; notYet?: string[] };
}

export interface Paper {
  kind?: 'report' | 'document' | 'resume';
  /** Supporting files and reports can also be reached from their project. */
  project?: string;
  /** Publication date (YYYY-MM-DD or year), when known. */
  date?: string;
  title: string;
  file: string;
  pages: number;
}

export interface Activity {
  title: string;
  description: string;
}

const slugOf = (path: string) => path.split('/').at(-1)!.replace(/\.md$/, '');
const dirOf = (path: string) => path.split('/').at(-2)!;

/** Drops a leading `# Title` that repeats the post's title: the page already shows it. */
export function withoutTitle(body: string, title: string): string {
  const match = /^\s*#\s+(.+)\n/.exec(body);
  const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  return match && clean(match[1]) === clean(title) ? body.slice(match[0].length) : body;
}

export function readPost(path: string, text: string): Post {
  const { data, body } = parseFrontmatter(text);
  const title = String(data.title ?? slugOf(path));
  const content = withoutTitle(body, title).trim();
  const words = content.split(/\s+/).filter(Boolean).length;
  return {
    slug: slugOf(path),
    title,
    date: String(data.date ?? ''),
    tags: Array.isArray(data.tags) ? data.tags : [],
    summary: summarize(content),
    minutes: typeof data.minutes === 'number' ? data.minutes : Math.max(1, Math.round(words / 220)),
    body: content,
    ...(typeof data.url === 'string' && /^https:\/\//.test(data.url) ? { url: data.url } : {}),
  };
}

const postFiles = import.meta.glob('../../content/writing/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const projectFiles = import.meta.glob('../../content/projects/*/project.json', {
  import: 'default',
  eager: true,
}) as Record<string, Omit<Project, 'slug' | 'transcript'>>;

const transcriptFiles = import.meta.glob('../../content/projects/*/transcript.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const transcripts = Object.fromEntries(
  Object.entries(transcriptFiles).map(([path, text]) => [dirOf(path), text.trim()]),
);

/** Newest first. */
export const posts: Post[] = Object.entries(postFiles)
  .map(([path, text]) => readPost(path, text))
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

/** Most recently updated first. */
export const projects: Project[] = Object.entries(projectFiles)
  .map(([path, project]) => ({
    ...project,
    slug: dirOf(path),
    transcript: transcripts[dirOf(path)] || undefined,
  }))
  .sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title));

export const papers: Paper[] = papersJson as Paper[];
export const reports = papers.filter((paper) => paper.kind === 'report');
export const activities: Activity[] = activitiesJson;

export const postBySlug = (slug: string) => posts.find((post) => post.slug === slug && !post.url);

/** Where a post is read: its page here, or the site it was published on. */
export const postHref = (post: Post) => post.url ?? `/writing/${post.slug}`;
export const projectBySlug = (slug: string) => projects.find((project) => project.slug === slug);

/** The same release/revision wording everywhere a project appears. */
export const projectVersion = (project: Project) =>
  project.versionLabel === 'Build' ? `build ${project.version}` : `v${project.version}`;

export const projectRoleLabel = (role?: ProjectRole) =>
  role
    ? {
        library: 'Library',
        platform: 'Platform',
        documentation: 'Documentation',
        template: 'Template',
      }[role]
    : undefined;

export const projectCategory = (project: Project) => projectRoleLabel(project.role) ?? 'Project';

/** The network's own parts, in the order a request meets them. */
const PLATFORM_ORDER = ['styx', 'hades', 'charon', 'edge', 'mnemosyne'];
export const platform: Project[] = PLATFORM_ORDER.flatMap((slug) => {
  const project = projects.find((p) => p.slug === slug);
  return project ? [project] : [];
});

export const isFoundation = ({ role }: { role?: ProjectRole }) =>
  role === 'library' || role === 'documentation' || role === 'template';
