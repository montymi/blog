import type { VercelRequest, VercelResponse } from '../src/platform/vercel';

// Relative import, not the `@/*` alias: Vercel's function bundler builds this file, not Vite.
import { lastShipped } from '../src/lib/shipped';

/**
 * GET /api/shipped: an approved project's public source activity. The CDN keeps the answer
 * for ten minutes, so GitHub sees a few calls an hour however many people visit.
 */
export default async function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
  try {
    const shipped = await lastShipped();
    return res.status(200).json({ shipped });
  } catch {
    return res.status(200).json({ shipped: null });
  }
}
