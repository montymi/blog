import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import type { ColorMode } from '@montymi/designkit/configurator/types';
import { WebsiteDesignContext } from '@/designkit/context';
import { applyWebsiteDesign, originalDesign, readDesign, storageKey } from '@/designkit/theme';

export function WebsiteDesignProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState(readDesign);
  const [open, setOpen] = useState(false);
  const [systemMode, setSystemMode] = useState<ColorMode>(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  );
  const mode = draft.mode ?? systemMode;
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setSystemMode(media.matches ? 'dark' : 'light');
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useLayoutEffect(() => applyWebsiteDesign(draft.tokens, mode), [draft.tokens, mode]);
  useEffect(() => {
    try {
      if (JSON.stringify(draft) === JSON.stringify(originalDesign()))
        localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, JSON.stringify(draft));
    } catch {
      /* The editor still works when browser storage is unavailable. */
    }
  }, [draft]);
  return (
    <WebsiteDesignContext.Provider
      value={{
        tokens: draft.tokens,
        mode,
        open,
        setOpen,
        setTokens: (tokens) => setDraft((current) => ({ ...current, tokens })),
        setMode: (next) => setDraft((current) => ({ ...current, mode: next })),
        reset: () => setDraft(originalDesign()),
      }}
    >
      {children}
    </WebsiteDesignContext.Provider>
  );
}
