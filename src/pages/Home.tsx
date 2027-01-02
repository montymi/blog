import { Link } from 'react-router-dom';

import { Command } from '@/components/Command';
import { Latest } from '@/components/Latest';
import { Shelf } from '@/components/Shelf';
import { Sky } from '@/components/Sky';
import { Switchboard } from '@/components/Switchboard';
import { Meta } from '@/components/ui';
import { site } from '@/config';
import { posts } from '@/content';

function Home() {
  return (
    <div className="-my-10 flex flex-col gap-12 sm:-my-14 sm:gap-16">
      <Meta />
      <div className="mx-[calc(50%-50vw)] border-b border-line bg-raised">
        <header className="mx-auto grid max-w-3xl gap-5 px-4 py-10 sm:px-6 sm:py-14 md:grid-cols-[1fr_11rem] md:gap-8">
          <div className="flex min-w-0 flex-col items-start gap-5">
            <h1 className="text-base font-medium tracking-tight">{site.owner}</h1>
            <div className="flex flex-col gap-3">
              <p className="font-display text-[2.75rem] font-medium leading-none tracking-[-0.025em] sm:text-[3.75rem]">
                Computer engineer.
              </p>
              <p className="max-w-lg font-display text-[1.5rem] leading-[1.25] sm:text-[1.875rem]">
                Trained in enterprise software.
                <br />
                Fluent in AI-native development.
              </p>
              <p className="max-w-lg text-sm leading-6 text-muted">{site.focus}</p>
            </div>
            <nav aria-label="Start exploring" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <Link to="/projects" className="link">
                Explore projects →
              </Link>
              <Link to="/writing" className="link">
                Read writing →
              </Link>
              <a href="#built" className="link">
                Open an app →
              </a>
            </nav>
          </div>
          <Sky className="hidden w-full self-end md:block" />
        </header>
      </div>

      <Command />

      <section id="board" aria-label="The board" className="scroll-mt-6">
        <Shelf />
      </section>

      <section id="built" aria-label="Apps" className="flex scroll-mt-6 flex-col gap-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-[1.75rem] font-medium leading-[2.125rem]">Apps</h2>
          <Link to="/how-it-works" className="link text-sm">
            How it works →
          </Link>
        </div>
        <Switchboard />
      </section>

      <section aria-label="Written" className="mb-10 flex flex-col gap-5 sm:mb-14">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-[1.75rem] font-medium leading-[2.125rem]">Writing</h2>
          <Link to="/writing" className="link text-sm">
            All writing →
          </Link>
        </div>
        <Latest posts={posts.slice(0, 3)} />
      </section>
    </div>
  );
}

export default Home;
