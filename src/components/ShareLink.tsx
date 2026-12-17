import { useState } from 'react';

import { track } from '@vercel/analytics';
import { site } from '@/config';

/** Use a stable production URL, including saved filters when sharing a view. */
export function ShareLink({ path, label = 'Copy link' }: { path: string; label?: string }) {
  const url = new URL(path, site.url).href;
  const [result, setResult] = useState<{ url: string; status: 'copied' | 'failed' } | null>(null);
  const state = result?.url === url ? result.status : 'idle';
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setResult({ url, status: 'copied' });
      // Do not send query text, selected notes, or other URL parameters to analytics.
      const path = new URL(url).pathname;
      track('Share link', { page: path.startsWith('/q/') ? '/q' : path });
    } catch {
      setResult({ url, status: 'failed' });
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" onClick={copy} className="btn-secondary text-sm">
        {state === 'copied' ? 'Link copied' : label}
      </button>
      <span aria-live="polite" className="text-sm text-muted">
        {state === 'copied' && 'Ready to share.'}
        {state === 'failed' && (
          <>
            Copy this address:{' '}
            <a className="link break-all" href={url}>
              {url}
            </a>
          </>
        )}
      </span>
    </div>
  );
}
