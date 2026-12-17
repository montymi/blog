import { useState } from 'react';
import { Button, Card, ChipGroup, Disclosure, Meter } from '@montymi/designkit';
import type { ColorMode } from '@montymi/designkit/configurator/types';
import { Link } from 'react-router-dom';

import { useWebsiteDesign } from '@/designkit/context';

export default function DesignkitSpecimen() {
  const { tokens, mode, setMode, setOpen } = useWebsiteDesign();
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
          Use Designkit’s editor to change this whole website: its colors, type, spacing, and
          corners. These are the same package’s components. Your design follows you across pages and
          stays in this browser; download JSON to use it in next-template too.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn-primary" onClick={() => setOpen(true)}>
          Configure this website
        </button>
        <a href="https://template.montymi.com" className="link text-sm">
          Try it across a whole starter →
        </a>
        <Link to="/projects/next-template" className="link text-sm">
          About next-template →
        </Link>
      </div>
      <div className="designkit-demo">
        <div
          data-theme={mode}
          className="designkit-specimen flex flex-col gap-5 rounded border border-line bg-surface p-5 text-ink"
        >
          <ChipGroup<ColorMode>
            label="Specimen theme"
            options={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
            value={mode}
            onChange={setMode}
          />
          <div className="designkit-type-sample flex flex-col gap-2 border-y border-line py-4">
            <p className="kicker">{tokens.name}</p>
            <p className="font-display text-3xl">Clear type. Familiar controls.</p>
            <p className="text-sm text-muted">
              Display type introduces the page. Body type carries the interface.
            </p>
            <p className="font-mono text-sm tabular-nums">
              01 / 02 / 03 — numbers with room to breathe
            </p>
          </div>
          <Card className="designkit-sample-card">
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
                onChange={(e) => setValue(Number(e.target.value))}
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
                ['Accent', 'bg-inset text-ink'],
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
      </div>
    </section>
  );
}
