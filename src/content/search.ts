import type { Searchable } from '@/lib/command';
import { SNAPSHOTS } from '@/platform/registry';

import { activities, papers, postHref, posts, projects, projectVersion } from '.';

/** Everything the command line can find, in one list. */
export const searchIndex: Searchable[] = [
  {
    label: 'How the apps work together',
    kind: 'Page',
    href: '/how-it-works',
    detail: 'A checked sentence, a training week, and the network behind the apps',
    text: 'guide walkthrough languages coaching practice sign in publish network',
  },
  {
    label: 'Explore Styx',
    kind: 'Page',
    href: 'https://styx.montymi.com',
    away: true,
    detail: 'Discover apps, request access, and connect your assistant',
    text: 'styx sign in launcher network join access assistant',
  },
  ...SNAPSHOTS.map((app) => ({
    label: app.name,
    kind: 'App',
    href: app.url,
    away: true,
    detail: app.url.replace('https://', ''),
    text: `${app.about} ${app.language?.name ?? ''} ${app.id}`,
  })),
  ...SNAPSHOTS.flatMap((app) =>
    app.assistant?.connect
      ? [
          {
            label: `Use ${app.name} with Claude`,
            kind: 'App',
            href: app.assistant.connect,
            away: true,
            detail: app.assistant.connect.replace('https://', ''),
            text: 'claude assistant connect mcp',
          },
        ]
      : [],
  ),
  ...posts.map((post) => ({
    label: post.title,
    kind: 'Post',
    href: postHref(post),
    ...(post.url ? { away: true } : {}),
    detail: post.summary,
    text: `${post.summary} ${post.tags.join(' ')} ${post.body}`,
  })),
  ...projects.map((project) => ({
    label: project.title,
    kind: 'Project',
    href: `/projects/${project.slug}`,
    detail: `${project.kind}, ${projectVersion(project)}`,
    text: `${project.description} ${project.role ?? ''} ${project.kind} ${project.status}`,
  })),
  ...papers.map((paper) => ({
    label: paper.title,
    kind: 'PDF',
    href: paper.file,
    away: true,
    detail: `${paper.pages} ${paper.pages === 1 ? 'page' : 'pages'}`,
    text: 'paper document',
  })),
  {
    label: 'About Michael',
    kind: 'Page',
    href: '/about',
    detail: 'Bio, languages, and what fills my time',
    text: `bio resume languages ${activities.map((a) => a.title).join(' ')}`,
  },
];
