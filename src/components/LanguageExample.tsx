import { useId, useState } from 'react';

import { fill, permalink } from '@/platform/contract';
import { SNAPSHOTS } from '@/platform/registry';
import { useCheck } from '@/platform/useCheck';

import { Reading } from './Command';
import { ShareLink } from './ShareLink';

const chef = SNAPSHOTS.find((app) => app.id === 'chef')!;

/** The app's live check, not a canned interpretation of the example. */
export function LanguageExample() {
  const id = useId();
  const [query, setQuery] = useState('plan 4 dinners for 2 under $40');
  const { check, pending } = useCheck(chef, query);
  return (
    <section
      aria-label="Try a checked sentence"
      className="flex flex-col gap-5 rounded border border-line bg-raised p-5"
    >
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-3xl">A sentence you can inspect.</h2>
        <p className="max-w-prose text-sm text-muted">
          An app describes the words it understands. Its check explains how a sentence was read
          before a plan is opened. Try a budget that is too small, then correct it.
        </p>
      </div>
      <label htmlFor={id} className="text-sm font-semibold">
        Meal-planning sentence
      </label>
      <input
        id={id}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="focus-ring min-h-11 w-full min-w-0 rounded border border-line-strong bg-surface px-3 py-2 font-mono text-sm text-ink"
        maxLength={500}
        spellCheck={false}
      />
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setQuery('plan 4 dinners for 2 under $4')}
        >
          Try a $4 budget
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setQuery('plan 4 dinners for 2 under $40')}
        >
          Use a $40 budget
        </button>
      </div>
      {query.trim() && <Reading app={chef} query={query.trim()} check={check} pending={pending} />}
      {check?.ok && !pending && (
        <div className="flex flex-wrap gap-3">
          <a href={fill(chef.language!.open!, query)} className="btn-primary">
            Open this plan in LazyGrocer →
          </a>
          <ShareLink path={permalink(query)} label="Copy this sentence" />
        </div>
      )}
      <p className="text-xs text-muted">
        Checking changes no meal plan. The link carries the sentence to LazyGrocer; saved plans and
        assistant actions use your app access. If the live check is unavailable, the example stays
        unchecked.
      </p>
    </section>
  );
}
