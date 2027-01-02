import { expect, test } from 'vitest';

import { papers, posts, projects, reports } from '@/content';

import {
  SIZE,
  archiveItems,
  archivePageCount,
  archivePageFor,
  board,
  knightsTour,
  squareName,
} from './board';

test('squares are named like a chessboard, filling rank 1 first', () => {
  expect([0, 7, 8, 63].map(squareName)).toEqual(['a1', 'h1', 'a2', 'h8']);
});

test('every project, paper, and post has one square, in date order', () => {
  const items = archiveItems(projects, posts, papers);
  expect(items).toHaveLength(projects.length + posts.length + reports.length);
  const pages = Array.from({ length: archivePageCount(items.length) }, (_, page) => {
    const squares = board(projects, posts, papers, page);
    expect(squares).toHaveLength(SIZE);
    return squares.flatMap((square) => (square.item ? [square.item] : []));
  });
  expect(pages.reverse().flat()).toEqual(items);
  expect(new Set(items.map((item) => item.href)).size).toBe(items.length);
  expect(items.map((item) => item.when)).toEqual(items.map((item) => item.when).sort());
});

test('the knight tours every square once, by knight moves', () => {
  const tour = knightsTour();
  expect(tour).toHaveLength(SIZE);
  expect(new Set(tour).size).toBe(SIZE);
  for (let i = 1; i < tour.length; i++) {
    const df = Math.abs((tour[i] % 8) - (tour[i - 1] % 8));
    const dr = Math.abs(Math.floor(tour[i] / 8) - Math.floor(tour[i - 1] / 8));
    expect([df, dr].sort().join()).toBe('1,2');
  }
});

test('reports have PDF squares; supporting documents and the résumé have their own homes', () => {
  const items = archiveItems(projects, posts, papers);
  for (const { file: href } of reports) {
    expect(items).toContainEqual(expect.objectContaining({ kind: 'paper', href, away: true }));
  }
  for (const paper of papers.filter((p) => p.kind !== 'report')) {
    expect(items.some((item) => item.href === paper.file)).toBe(false);
  }
});

test('a released project turns green without becoming a second item', () => {
  const styx = projects.find((p) => p.slug === 'styx')!;
  for (const status of ['draft', 'published'] as const) {
    const items = board([{ ...styx, status }], [], []).flatMap((s) => (s.item ? [s.item] : []));
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      kind: 'project',
      href: '/projects/styx',
      released: status === 'published',
    });
  }
});

test('external writing squares point to the original publication', () => {
  const post = posts.find((p) => p.slug === 'blitzys-blitz-adventures-in-chess')!;
  const item = board([], [post], [])[0].item;
  expect(item).toMatchObject({ href: post.url, away: true });
});

test('a growing archive retains every item across board pages and keeps the newest board visible', () => {
  const template = projects[0];
  const sample = Array.from({ length: 130 }, (_, index) => ({
    ...template,
    title: `Project ${String(index).padStart(3, '0')}`,
    slug: `project-${index}`,
    released: '2026-01-01',
    updated: '2026-01-01',
  }));
  const items = archiveItems(sample, [], []);
  const count = archivePageCount(items.length);
  const filled = (page: number) =>
    board(sample, [], [], page).flatMap((square) => (square.item ? [square.item] : []));

  expect(count).toBe(3);
  expect(filled(0)).toEqual(items.slice(-SIZE));
  expect(filled(1)).toEqual(items.slice(2, 66));
  expect(filled(2)).toEqual(items.slice(0, 2));
  expect([...filled(2), ...filled(1), ...filled(0)]).toEqual(items);

  // A shared link to a project outside the latest board still picks its own board.
  expect(archivePageFor(items, '/projects/project-0')).toBe(2);
  expect(archivePageFor(items, '/projects/project-2')).toBe(1);
  expect(archivePageFor(items, '/projects/project-129')).toBe(0);
  expect(archivePageFor(items, '/projects/missing')).toBeNull();
  expect(filled(999)).toEqual(filled(2));
  expect(filled(-1)).toEqual(filled(0));
  expect(filled(Number.NaN)).toEqual(filled(0));
});

test('a new empty archive still leaves a full first board', () => {
  expect(archivePageCount(0)).toBe(1);
  expect(board([], [], [])).toHaveLength(SIZE);
  expect(board([], [], []).every((square) => square.item === null)).toBe(true);
});
