import { Link } from 'react-router-dom';
import { track } from '@vercel/analytics';

import type { Project } from '@/content';

/** A readable workflow and a real starting point, without opening the technical README. */
export function ProjectIntro({
  project,
  embedded = false,
}: {
  project: Project;
  embedded?: boolean;
}) {
  const intro = project.intro;
  if (!intro) return null;
  const className = 'link text-sm font-semibold';
  const onClick = () => track('Project example', { project: project.slug });
  return (
    <section aria-label={`Getting started with ${project.title}`} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="kicker">Who it helps</p>
        <p className="max-w-prose">{intro.audience}</p>
      </div>
      <ol className={`grid gap-3 ${embedded ? '' : 'sm:grid-cols-3'}`} aria-label="How it works">
        {intro.steps.map((step, i) => (
          <li
            key={step.title}
            className="flex flex-col gap-2 rounded border border-line bg-raised p-4"
          >
            <span className="kicker text-accent">0{i + 1}</span>
            <h3 className="font-semibold">{step.title}</h3>
            <p className="text-sm text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
      <div className="flex flex-col items-start gap-3 rounded border border-line bg-inset p-4">
        <p className="kicker">Start here</p>
        <pre className="max-w-full whitespace-pre-wrap break-words font-mono text-sm">
          {intro.example.text}
        </pre>
        {intro.example.href.startsWith('/') ? (
          <Link to={intro.example.href} className={className} onClick={onClick}>
            {intro.example.label} →
          </Link>
        ) : (
          <a href={intro.example.href} className={className} onClick={onClick}>
            {intro.example.label} →
          </a>
        )}
      </div>
      <p className="max-w-prose text-sm text-muted">{intro.access}</p>
    </section>
  );
}
