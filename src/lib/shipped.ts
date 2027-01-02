import blog from '../../content/projects/blog/project.json';
import cleardocs from '../../content/projects/cleardocs/project.json';
import codingFromZero from '../../content/projects/coding-from-zero/project.json';
import linguist from '../../content/projects/linguist/project.json';
import schemaApiTesting from '../../content/projects/schema-api-testing/project.json';
import serialpy from '../../content/projects/serialpy/project.json';
import seshCli from '../../content/projects/sesh-cli/project.json';

/** Only these editorially published project sources opt in to automatic public activity. */
const OPT_IN = [
  ['blog', blog],
  ['cleardocs', cleardocs],
  ['coding-from-zero', codingFromZero],
  ['linguist', linguist],
  ['schema-api-testing', schemaApiTesting],
  ['serialpy', serialpy],
  ['sesh-cli', seshCli],
] as const;

interface ProjectRecord {
  title: string;
  status: string;
  github?: string;
  sourcePrivate?: boolean;
}

interface ActivityProject {
  slug: string;
  title: string;
  repo: string;
}

function approvedProject(slug: string, project: ProjectRecord): ActivityProject[] {
  if (project.status !== 'published' || project.sourcePrivate || !project.github) return [];
  const match = /^https:\/\/(?:www\.)?github\.com\/(montymi\/[a-z0-9_.-]+)\/?$/i.exec(
    project.github,
  );
  return match ? [{ slug, title: project.title, repo: match[1].toLowerCase() }] : [];
}

const PROJECTS = OPT_IN.flatMap(([slug, project]) => approvedProject(slug, project));
const BY_REPO = new Map(PROJECTS.map((project) => [project.repo, project]));

export function activityProject(slug: unknown): ActivityProject | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export interface Shipped {
  /** The curated project slug, never an unreviewed repository or commit subject. */
  slug: string;
  /** The date of a verified public push (ISO 8601 UTC), not a release date. */
  at: string;
}

type UnknownRecord = Record<string, unknown>;

function record(value: unknown): UnknownRecord | undefined {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as UnknownRecord)
    : undefined;
}

function isGitHubDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value)) {
    return false;
  }
  const timestamp = new Date(value);
  return (
    Number.isFinite(timestamp.getTime()) && timestamp.toISOString().replace('.000Z', 'Z') === value
  );
}

/** Validate the cached API response again on the client, including its publication boundary. */
export function readShipped(value: unknown): Shipped | null {
  const candidate = record(value);
  const project = activityProject(candidate?.slug);
  return project && isGitHubDate(candidate?.at) ? { slug: project.slug, at: candidate.at } : null;
}

/** Ignore all other account activity, even activity in other public repositories. */
export function latestPublicActivity(events: unknown): Shipped | null {
  if (!Array.isArray(events)) return null;
  let latest: Shipped | null = null;
  for (const item of events) {
    const event = record(item);
    if (event?.type !== 'PushEvent' || event.public !== true || !isGitHubDate(event.created_at)) {
      continue;
    }
    const name = record(event.repo)?.name;
    const project = typeof name === 'string' ? BY_REPO.get(name.toLowerCase()) : undefined;
    if (project && (!latest || event.created_at > latest.at)) {
      latest = { slug: project.slug, at: event.created_at };
    }
  }
  return latest;
}

/**
 * A public source-activity note, not a claim of a release or deployment.
 * Anonymous public events only: never use a private token or fetch commit text.
 */
export async function lastShipped(): Promise<Shipped | null> {
  try {
    const response = await fetch(
      'https://api.github.com/users/montymi/events/public?per_page=100',
      {
        headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'montymi.com' },
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!response.ok) return null;
    return latestPublicActivity(await response.json());
  } catch {
    return null;
  }
}
