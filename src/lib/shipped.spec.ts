import { afterEach, expect, test, vi } from 'vitest';

import { lastShipped, latestPublicActivity, readShipped } from './shipped';

afterEach(() => vi.unstubAllGlobals());

function push(repo: string, at: string, isPublic = true) {
  return {
    type: 'PushEvent',
    public: isPublic,
    repo: { name: repo },
    created_at: at,
    payload: { commits: [{ message: 'Unreviewed account activity' }] },
  };
}

test('activity only includes explicitly approved public sources, regardless of event order', () => {
  const events = [
    push('montymi/SerialPy', '2026-12-01T00:00:00Z'),
    push('montymi/unlisted-public-project', '2026-12-31T00:00:00Z'),
    push('montymi/blog', '2026-12-25T00:00:00Z', false),
    push('MONTYMI/ClearDocs', '2026-12-10T00:00:00Z'),
    push('other-owner/ClearDocs', '2026-12-30T00:00:00Z'),
    { ...push('montymi/blog', '2026-12-29T00:00:00Z'), type: 'WatchEvent' },
  ];
  expect(latestPublicActivity(events)).toEqual({
    slug: 'cleardocs',
    at: '2026-12-10T00:00:00Z',
  });
});

test('malformed and unapproved activity fails closed on the server and on the client', () => {
  expect(latestPublicActivity(null)).toBeNull();
  expect(
    latestPublicActivity([
      null,
      push('montymi/blog', '2026-02-30T00:00:00Z'),
      push('montymi/unlisted-public-project', '2026-12-01T00:00:00Z'),
      { type: 'PushEvent', repo: { name: 'montymi/blog' }, created_at: '2026-12-01T00:00:00Z' },
    ]),
  ).toBeNull();
  expect(readShipped({ slug: 'unlisted-public-project', at: '2026-12-01T00:00:00Z' })).toBeNull();
  expect(readShipped({ slug: 'blog', at: 'invalid' })).toBeNull();
  expect(readShipped({ summary: 'Old cached response', url: 'https://example.com' })).toBeNull();
  expect(
    readShipped({
      slug: 'blog',
      at: '2026-12-01T00:00:00Z',
      summary: 'Unreviewed account activity',
      url: 'https://example.com',
    }),
  ).toEqual({ slug: 'blog', at: '2026-12-01T00:00:00Z' });
});

test('fetches only anonymous public events and publishes no commit content', async () => {
  const request = vi
    .fn()
    .mockResolvedValue(
      new Response(JSON.stringify([push('montymi/blog', '2026-12-01T00:00:00Z')])),
    );
  vi.stubGlobal('fetch', request);
  expect(await lastShipped()).toEqual({
    slug: 'blog',
    at: '2026-12-01T00:00:00Z',
  });
  expect(request).toHaveBeenCalledExactlyOnceWith(
    'https://api.github.com/users/montymi/events/public?per_page=100',
    {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'montymi.com' },
      signal: expect.anything(),
    },
  );
});

test('rate limits and unavailable or malformed public events yield no activity', async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(new Response('', { status: 429 }))
    .mockResolvedValueOnce(new Response('not JSON'))
    .mockRejectedValueOnce(new Error('network error'));
  vi.stubGlobal('fetch', request);
  expect(await lastShipped()).toBeNull();
  expect(await lastShipped()).toBeNull();
  expect(await lastShipped()).toBeNull();
});
