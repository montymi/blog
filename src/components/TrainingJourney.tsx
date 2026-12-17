import { useState } from 'react';
import { Link } from 'react-router-dom';

const steps = [
  {
    title: 'Discover',
    heading: 'Find an app for the intention.',
    body: 'Start with a goal: training consistently with the equipment and time available. Styx brings the app directory and member launcher together.',
    example: 'Goal: three short strength sessions each week.',
    href: 'https://styx.montymi.com',
    link: 'Explore Styx',
  },
  {
    title: 'Get access',
    heading: 'Use one identity, with access per app.',
    body: 'Request Gymini access with the Google account used to sign in. Follow the request on its private status page. Once approved, open the app from Styx.',
    example: 'One sign-in identifies you. Each app has its own permissions.',
    href: 'https://montymi.com/join',
    link: 'Request access',
  },
  {
    title: 'Plan',
    heading: 'Give the planner the constraints.',
    body: 'Choose a goal, equipment, schedule, and session length. Gymini uses explicit planning rules to build a program around those constraints.',
    example:
      'plan 3 sessions a week for strength over 8 weeks returning with dumbbells, bench max 45 min',
    href: 'https://gym.montymi.com',
    link: 'Open Gymini',
  },
  {
    title: 'Train',
    heading: 'Record what actually happened.',
    body: 'A completed session is evidence for the next one. Record sets, reps, weights, effort, and pain rather than treating the original plan as fixed.',
    example: 'log goblet-squat 3x8 @ 20 kg rir 2',
    href: '/projects/gymini',
    link: 'Read the Gymini walkthrough',
  },
  {
    title: 'Adapt',
    heading: 'Let the next session follow the evidence.',
    body: 'Weights can progress when the rep range is reached. Movements can change when they hurt, and sessions can get lighter after time away. The coach can propose a focus and compare its results with earlier practice.',
    example: 'Intention → plan → recorded practice → next session',
    href: '/writing/practice-evidence-next-step',
    link: 'Read about the coaching approach',
  },
];

export function TrainingJourney() {
  const [index, setIndex] = useState(0);
  const step = steps[index];
  return (
    <section aria-label="A training week across the apps" className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="kicker">One complete journey</p>
        <h2 className="font-display text-3xl">From an intention to the next session.</h2>
        <p className="text-sm text-muted">
          Follow a training week through discovery, access, planning, and coaching.
        </p>
      </div>
      <ol className="flex flex-wrap gap-2" aria-label="Training journey steps">
        {steps.map((item, i) => (
          <li key={item.title}>
            <button
              type="button"
              aria-current={i === index ? 'step' : undefined}
              aria-controls="training-journey-panel"
              onClick={() => setIndex(i)}
              className={`focus-ring min-h-11 rounded border px-3 text-sm ${
                index === i
                  ? 'border-accent bg-accent font-semibold text-on-accent'
                  : 'border-line-strong hover:bg-inset'
              }`}
            >
              {i + 1}. {item.title}
            </button>
          </li>
        ))}
      </ol>
      <div
        id="training-journey-panel"
        aria-live="polite"
        className="flex flex-col items-start gap-4 rounded border border-line bg-raised p-5"
      >
        <p className="kicker">
          Step {index + 1} of {steps.length}
        </p>
        <h3 className="text-xl font-semibold">{step.heading}</h3>
        <p className="max-w-prose text-sm text-muted">{step.body}</p>
        <p className="w-full whitespace-pre-wrap break-words rounded bg-inset p-4 font-mono text-sm">
          {step.example}
        </p>
        {step.href.startsWith('/') ? (
          <Link to={step.href} className="link text-sm">
            {step.link} →
          </Link>
        ) : (
          <a href={step.href} className="link text-sm">
            {step.link} →
          </a>
        )}
      </div>
      <div className="flex justify-between gap-4">
        <button
          type="button"
          disabled={index === 0}
          className="btn-secondary disabled:cursor-not-allowed disabled:opacity-40"
          onClick={() => setIndex(index - 1)}
        >
          ← Previous step
        </button>
        <button
          type="button"
          disabled={index === steps.length - 1}
          className="btn-secondary disabled:cursor-not-allowed disabled:opacity-40"
          onClick={() => setIndex(index + 1)}
        >
          Next step →
        </button>
      </div>
      <p className="text-xs text-muted">
        This walkthrough records no workouts. In the apps, the browser and an assistant use the same
        account permissions. Assistant setup is available from Styx.
      </p>
    </section>
  );
}
