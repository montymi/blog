import { expect, test } from 'vitest';

import { graphNode } from '@/content/graph';
import {
  checkGraphQuery,
  graphQuery,
  graphResultIds,
  graphResultDetail,
  querySuggestions,
} from './graph-query';

const results = (query: string) => {
  const plan = graphQuery(query);
  expect(plan, query).not.toBeNull();
  return graphResultIds(plan!);
};

test('the opening question explores the same graph as an explicit connection request', () => {
  expect(graphQuery('what connects these projects?')).toEqual(graphQuery('show connections'));
  expect(graphQuery('What connects your projects?')).toEqual(graphQuery('show connections'));
});

test('dependency queries distinguish actual consumers from shared subjects', () => {
  expect(results('what uses Authkit').sort()).toEqual([
    'project:chess',
    'project:docs',
    'project:edge',
    'project:gymini',
    'project:langkit',
    'project:lazygrocer',
    'project:mnemosyne',
    'project:sesh',
    'project:zettel',
  ]);
  expect(results('what does Authkit use')).toEqual(['project:styx']);
  expect(results('show libraries maintained by Styx').sort()).toEqual([
    'project:authkit',
    'project:langkit',
  ]);
  expect(results('WHAT DOES STYX MAINTAIN').sort()).toEqual(['project:authkit', 'project:langkit']);
  expect(results('show apps using Langkit').sort()).toEqual([
    'project:charon',
    'project:chess',
    'project:docs',
    'project:edge',
    'project:gymini',
    'project:lazygrocer',
    'project:mnemosyne',
    'project:sesh',
    'project:zettel',
  ]);
  expect(results('what uses next-template')).toEqual([]);
  expect(results('what uses Linguist').sort()).toEqual(['project:sesh', 'project:sesh-cli']);
  expect(results('what does Sesh use')).not.toContain('project:sesh-cli');
});

test('collection filters use the catalog fields and combine conditions', () => {
  expect(results('projects where status = draft')).toEqual([]);
  expect(results('projects where status = published')).toContain('project:sesh');
  expect(results('show foundations where type = template')).toEqual([]);
  expect(results('show projects where status = published and type = library').sort()).toEqual([
    'project:authkit',
    'project:coachkit',
    'project:designkit',
    'project:langkit',
  ]);
  expect(results('show projects where status = "in use"').sort()).toEqual([
    'project:authkit',
    'project:coachkit',
    'project:designkit',
    'project:langkit',
  ]);
  expect(results('show work where type = report')).toHaveLength(2);
  expect(results('show foundations where type != library').sort()).toEqual(['project:cleardocs']);
});

test('topic matching uses complete words, publication context, and quoted conjunctions', () => {
  expect(results('show writing about Blitzy')).toHaveLength(4);
  expect(results('show writing about AI')).toContain('post:technology-beyond-the-keyboard');
  const ids = results('show projects where topic = "APIs and contracts" and status = published');
  expect(ids).toContain('project:charon');
  expect(ids).toContain('project:authkit');
  expect(ids.every((id) => graphNode(id)!.status === 'published')).toBe(true);
});

test.each([
  'show projects where status = banana',
  'show projects where secret = yes',
  'show projects where type = spaceship',
  'show projects where topic = "unterminated',
  'show projects where status =',
  'show projects where status = published and ',
])('invalid or incomplete filters are checked rather than executed: %s', (query) => {
  expect(checkGraphQuery(query)).toMatchObject({ kind: 'help' });
  expect(graphQuery(query)).toBeNull();
});

test('completion preserves the current operator and preceding conditions', () => {
  expect(querySuggestions('show projects where status != d')).toContain(
    'show projects where status != draft',
  );
  expect(querySuggestions('show projects where status = published and ty')).toContain(
    'show projects where status = published and type = library',
  );
  expect(querySuggestions('what uses auth')).toContain('what uses Authkit');
  expect(querySuggestions('show projects where status = nope')).toContain(
    'show projects where status = published',
  );
});

test('shared-foundation comparisons require both documented consumers and explain both sides', () => {
  const query = graphQuery('what do Chess and LazyGrocer share?')!;
  expect(graphResultIds(query).sort()).toEqual([
    'project:authkit',
    'project:charon',
    'project:coachkit',
    'project:langkit',
    'project:styx',
  ]);
  expect(graphResultIds(query)).not.toContain('project:next-template');
  expect(graphResultDetail(query, 'project:langkit')).toContain(
    'Langkit standardizes grammar/check/run for Chess',
  );
  expect(graphResultDetail(query, 'project:langkit')).toContain(
    'Langkit standardizes grammar/check/run for LazyGrocer',
  );
  expect(results('what do Chess and BRCA1 have in common')).toEqual([]);
  const filtered = graphQuery('what do Chess and LazyGrocer share where type = library')!;
  expect(graphResultIds(filtered).sort()).toEqual([
    'project:authkit',
    'project:coachkit',
    'project:langkit',
  ]);
  expect(filtered.ids).toContain('project:chess');
  expect(filtered.ids).toContain('project:lazygrocer');
  expect(graphQuery('what do Chess and unknown share')).toBeNull();
  expect(querySuggestions('what do Chess')).toContain('what do Chess and LazyGrocer share');
});

test('documents are searchable without becoming additional board squares or research reports', () => {
  expect(results('show documents for capstone')).toHaveLength(3);
  expect(results('show work where type = document')).toHaveLength(2);
  expect(results('show research')).toHaveLength(2);
});

test('writing behind an app carries the intermediate foundation and its exact evidence', () => {
  const query = graphQuery('show writing about the foundations behind Chess')!;
  const article = 'post:technology-beyond-the-keyboard';
  expect(graphResultIds(query)).toContain(article);
  expect(query.ids).toContain('project:langkit');
  expect(graphResultDetail(query, article)).toContain('shared topic: Language interfaces');
  expect(graphResultDetail(query, article)).toContain(
    'Langkit standardizes grammar/check/run for Chess',
  );
  const filtered = graphQuery(
    'show writing about the foundations behind Chess where topic = voice',
  )!;
  expect(graphResultIds(filtered)).toContain(article);
  expect(filtered.ids).toContain('project:langkit');
});
