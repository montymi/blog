import { afterEach, expect, test, vi } from 'vitest';
import { originalDesign, readDesign, storageKey } from './theme';

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

test('restores a validated website design and the explicit theme choice', () => {
  const draft = originalDesign();
  draft.mode = 'dark';
  draft.tokens.light.primary = '#123456';
  localStorage.setItem(storageKey, JSON.stringify(draft));
  expect(readDesign()).toEqual(draft);
});
test.each([
  'invalid JSON',
  JSON.stringify({ version: 2 }),
  JSON.stringify({ ...originalDesign(), mode: 'unexpected' }),
])('an unusable stored design leaves the website usable', (saved) => {
  localStorage.setItem(storageKey, saved);
  expect(readDesign()).toEqual(originalDesign());
});
test('storage restrictions leave the default website usable', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('Storage is blocked');
  });
  expect(readDesign()).toEqual(originalDesign());
});
