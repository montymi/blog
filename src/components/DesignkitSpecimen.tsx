import { useState } from 'react';
import { Button, Card, ChipGroup, Disclosure, Meter } from '@montymi/designkit';
import { Link } from 'react-router-dom';

import '@/styles/designkit-specimen.css';

type Theme = 'chalk' | 'board';

export default function DesignkitSpecimen({ embedded = false }: { embedded?: boolean }) {
  const [theme, setTheme] = useState<Theme>('chalk');
  const [value, setValue] = useState(40);
  return (
    <section
      id="specimen"
      aria-label="Interactive Designkit specimen"
      className="flex scroll-mt-6 flex-col gap-5 border-t border-line pt-6"
    >
      <div className="flex flex-col gap-2">
        <p className="kicker">Try the design system</p>
        <h2 className="font-display text-3xl">Configure the design. Use the components.</h2>
        <p className="text-sm text-muted">
          Designkit brings together the design system and the next-template configurator. Coachkit
          builds coaching plans and feedback on top of the shared interface.
        </p>
      </div>
      <div className={`grid gap-6 ${embedded ? '' : 'sm:grid-cols-[minmax(0,1fr)_14rem]'}`}>
        <div className="flex flex-col items-start gap-4">
          <h3 className="text-xl font-semibold">Shape a website in next-template.</h3>
          <p className="text-sm text-muted">
            Choose a palette, type, spacing, corners, and brand assets. Preview the design across
            the starter, then export it or keep the configuration in a GitHub fork when that
            integration is enabled.
          </p>
          <a href="https://template.montymi.com" className="btn-primary">
            Open the design configurator →
          </a>
          <Link to="/projects/next-template" className="link text-sm">
            How next-template carries the design →
          </Link>
        </div>
        <figure className="flex flex-col gap-2">
          <img
            src="/projects/designkit/configurator.png"
            width={460}
            height={982}
            loading="lazy"
            alt="The next-template configurator showing light and dark modes, palette presets, and site identity controls."
            className="mx-auto w-full max-w-56 rounded border border-line"
          />
          <figcaption className="text-xs text-muted">
            The configurator, from next-template’s published interface captures.
          </figcaption>
        </figure>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-xl font-semibold">Try the reusable components.</h3>
        <p className="text-sm text-muted">
          Live Designkit components use this website’s Chalk and Board colors. Switch the theme,
          adjust a meter, and try the button states. The controls affect only this specimen.
        </p>
      </div>
      <div
        data-theme={theme}
        className="designkit-specimen flex flex-col gap-5 rounded border border-line bg-surface p-5 text-ink"
      >
        <ChipGroup<Theme>
          label="Specimen theme"
          options={[
            { value: 'chalk', label: 'Chalk · light' },
            { value: 'board', label: 'Board · dark' },
          ]}
          value={theme}
          onChange={setTheme}
        />
        <div className="flex flex-col gap-2 border-y border-line py-4">
          <p className="kicker">Typography with a job</p>
          <p className="font-display text-3xl">Clear type. Familiar controls.</p>
          <p className="text-sm text-muted">
            Newsreader introduces the page. IBM Plex Sans carries the interface.
          </p>
          <p className="font-mono text-sm tabular-nums">01 / 02 / 03 — numbers in IBM Plex Mono</p>
        </div>
        <Card>
          <p className="kicker">Component states</p>
          <h3 className="text-lg font-semibold">A meter with a readable value.</h3>
          <label className="flex flex-col gap-3 text-sm">
            <span>Meter value: {value}%</span>
            <input
              aria-label="Specimen meter value"
              type="range"
              min={0}
              max={100}
              step={10}
              value={value}
              onChange={(e) => {
                const next = Number(e.target.value);
                setValue(next);
              }}
              className="focus-ring w-full accent-accent"
            />
          </label>
          <Meter value={value / 100} label={`Meter at ${value} percent`} marker />
          <p aria-live="polite" className="text-sm text-muted">
            {value}% · preview only
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              disabled={value >= 100}
              onClick={() => setValue(Math.min(value + 10, 100))}
            >
              Increase value
            </Button>
            <Button variant="secondary" onClick={() => setValue(40)}>
              Reset value
            </Button>
          </div>
        </Card>
        <Disclosure summary="See the semantic colors">
          <ul className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            {[
              ['Surface', 'bg-raised text-ink'],
              ['Ink', 'bg-ink text-surface'],
              ['Action', 'bg-accent text-on-accent'],
              ['Correction', 'bg-bad text-on-bad'],
            ].map(([label, classes]) => (
              <li key={label} className={`rounded border border-line p-3 ${classes}`}>
                {label}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">
            Color names describe a purpose. Labels, numbers, and focus outlines keep the controls
            readable without relying on color alone.
          </p>
        </Disclosure>
      </div>
    </section>
  );
}
