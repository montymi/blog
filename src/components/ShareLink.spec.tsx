import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';

import { ShareLink } from './ShareLink';

beforeEach(() => {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
  });
});

test('sharing a view keeps its filters on a stable production URL', async () => {
  render(<ShareLink path="/projects?kind=episode&explore=what+uses+Authkit" />);
  fireEvent.click(screen.getByRole('button', { name: 'Copy link' }));
  expect(await screen.findByRole('button', { name: 'Link copied' })).toBeInTheDocument();
  expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
    'https://www.montymi.com/projects?kind=episode&explore=what+uses+Authkit',
  );
});

test('clipboard failures leave a selectable link instead of reporting success', async () => {
  vi.mocked(navigator.clipboard.writeText).mockRejectedValue(new Error('Denied'));
  render(<ShareLink path="/projects/docs" />);
  fireEvent.click(screen.getByRole('button', { name: 'Copy link' }));
  expect(
    await screen.findByRole('link', { name: 'https://www.montymi.com/projects/docs' }),
  ).toHaveAttribute('href', 'https://www.montymi.com/projects/docs');
  expect(screen.queryByRole('button', { name: 'Link copied' })).not.toBeInTheDocument();
});
