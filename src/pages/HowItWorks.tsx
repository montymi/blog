import { Link } from 'react-router-dom';

import { LanguageExample } from '@/components/LanguageExample';
import { ShareLink } from '@/components/ShareLink';
import { TrainingJourney } from '@/components/TrainingJourney';
import { Meta, PageHeader } from '@/components/ui';

export default function HowItWorks() {
  return (
    <article className="flex flex-col gap-12">
      <Meta
        title="How the apps work together"
        description="Try a checked sentence, follow a training week, and explore the sign-in, coaching, and reusable design behind the apps."
      />
      <PageHeader kicker="A guide to the website" title="How the apps work together">
        The apps, devices, and assistants on the network share a few deliberate choices: small
        languages that can explain themselves, access that follows the person, and practice that
        follows recorded evidence.
      </PageHeader>
      <LanguageExample />
      <TrainingJourney />
      <section
        aria-label="A network you can build on"
        className="flex flex-col gap-5 border-t border-line pt-8"
      >
        <div className="flex flex-col gap-2">
          <p className="kicker">Beyond sign-in</p>
          <h2 className="font-display text-3xl">A network you can build on.</h2>
          <p className="max-w-prose text-sm text-muted">
            Styx says who someone is. Hades keeps what the owner decided they may do, and only a
            passkey changes that. Charon checks each thing an assistant asks for against it, and
            Mnemosyne watches what happened. Membership can also be a way to share software of your
            own.
          </p>
        </div>
        <dl className="grid gap-4 sm:grid-cols-3">
          {[
            [
              'Use an app',
              'Sign in once, then open the apps you have been approved to use. Each app keeps its own permissions.',
            ],
            [
              'Publish an app',
              'Members can publish apps, choose who gets in, and remove access. A published app learns no list of a member’s other apps.',
            ],
            [
              'Run a network',
              'An operator can run a separate network and join another by mutual agreement. Each keeps authority over its own apps.',
            ],
          ].map(([title, body]) => (
            <div
              key={title}
              className="flex flex-col gap-2 rounded border border-line bg-raised p-4"
            >
              <dt className="font-semibold">{title}</dt>
              <dd className="text-sm text-muted">{body}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-5 text-sm">
          <Link to="/projects/styx" className="link">
            Explore the network design →
          </Link>
          <Link to="/projects/hades" className="link">
            Who decides →
          </Link>
          <Link to="/projects/charon" className="link">
            The gateway →
          </Link>
          <Link to="/projects/edge" className="link">
            Devices →
          </Link>
        </div>
      </section>
      <section
        aria-label="The foundations"
        className="flex flex-col gap-4 border-t border-line pt-8"
      >
        <h2 className="font-display text-3xl">The choices continue underneath.</h2>
        <p className="max-w-prose text-sm text-muted">
          Langkit gives each app a common way to describe, check, and run its own language.
          Designkit is the design system plus the next-template configurator: the visual language
          and the controls for adapting it. Coachkit is the coaching system, using that design
          language for its practice plans and feedback.
        </p>
        <div className="flex flex-wrap gap-5 text-sm">
          <Link to="/projects/langkit" className="link">
            The language contract →
          </Link>
          <Link to="/writing/practice-evidence-next-step" className="link">
            The coaching approach →
          </Link>
          <Link to="/projects/designkit#specimen" className="link">
            Try the design system →
          </Link>
        </div>
      </section>
      <ShareLink path="/how-it-works" label="Copy guide link" />
    </article>
  );
}
