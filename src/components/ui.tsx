import { useEffect, useState, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import ReactMarkdown from 'react-markdown';
import { Link, useLocation } from 'react-router-dom';
import rehypeRaw from 'rehype-raw';

import { site } from '@/config';
import { formatDate } from '@/lib/dates';
import { activityProject, readShipped, type Shipped } from '@/lib/shipped';
import { pageMetadata } from '@/lib/metadata';

/** The page's title and description, for the tab, search and link previews. */
export function Meta({
  title,
  description = site.description,
}: {
  title?: string;
  description?: string;
}) {
  const { pathname } = useLocation();
  const meta = pageMetadata(pathname, title, description);
  return (
    <Helmet>
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <link rel="canonical" href={meta.url} />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:url" content={meta.url} />
      <meta property="og:type" content={meta.type} />
      <meta property="og:image" content={meta.image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={meta.title} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={meta.title} />
      <meta name="twitter:description" content={meta.description} />
      <meta name="twitter:image" content={meta.image} />
      <link rel="alternate" type="application/rss+xml" title="Montymi writing" href="/feed.xml" />
    </Helmet>
  );
}

export function Kicker({
  children,
  as: Tag = 'p',
}: {
  children: ReactNode;
  as?: 'p' | 'span' | 'h2';
}) {
  return <Tag className="kicker">{children}</Tag>;
}

/** A screen's kicker, title in the display serif, and an optional line under it. */
export function PageHeader({
  kicker,
  title,
  children,
}: {
  kicker?: ReactNode;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-3">
      {kicker && <Kicker>{kicker}</Kicker>}
      <h1 className="screen-title">{title}</h1>
      {children && <div className="max-w-prose text-[1.0625rem] text-muted">{children}</div>}
    </header>
  );
}

export function Markdown({ children, base }: { children: string; base?: string }) {
  // Relative links and images in a README point into its repository, not this site.
  const transform = (url: string) =>
    base && !/^([a-z]+:|#|\/)/i.test(url) ? new URL(url, base).toString() : url;
  return (
    <div className="prose">
      <ReactMarkdown rehypePlugins={[rehypeRaw]} urlTransform={transform}>
        {children}
      </ReactMarkdown>
    </div>
  );
}

/** A titled group of doors. */
export function Doors({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <Kicker as="h2">{title}</Kicker>
        {action}
      </div>
      {/* An odd door out takes the full row rather than sitting alone beside a gap. */}
      <ul className="grid gap-4 sm:grid-cols-2 sm:[&>li:last-child:nth-child(odd)]:col-span-2">
        {children}
      </ul>
    </section>
  );
}

/** One whole-card link, to a page here or a site elsewhere. */
export function Door({
  to,
  href,
  kicker,
  name,
  children,
}: {
  to?: string;
  href?: string;
  kicker?: ReactNode;
  name: string;
  children?: ReactNode;
}) {
  const inside = (
    <>
      {kicker && <Kicker as="span">{kicker}</Kicker>}
      <span className="door-name text-[1.3125rem] font-semibold leading-7">{name}</span>
      {children && <span className="text-sm text-muted">{children}</span>}
    </>
  );
  return (
    <li>
      {to ? (
        <Link to={to} className="door">
          {inside}
        </Link>
      ) : (
        <a href={href} className="door">
          {inside}
        </a>
      )}
    </li>
  );
}

/** The newest approved public source activity; no raw event text leaves the API. */
export function LastShipped() {
  const [shipped, setShipped] = useState<Shipped | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/shipped', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setShipped(readShipped(data?.shipped)))
      .catch(() => {
        // A margin note: the page reads the same without it.
      });
    return () => controller.abort();
  }, []);
  const project = activityProject(shipped?.slug);
  if (!shipped || !project) return null;
  return (
    <div className="flex min-w-0 flex-col gap-2 self-start rounded border border-line bg-raised p-4">
      <p className="kicker flex items-center gap-2">
        <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-accent" />
        Public source activity · {formatDate(shipped.at.slice(0, 10), 'short')}
      </p>
      <Link
        to={`/projects/${project.slug}`}
        className="focus-ring break-words rounded-sm font-mono text-sm text-ink underline decoration-line-strong underline-offset-4 hover:decoration-accent"
      >
        {project.title}
      </Link>
    </div>
  );
}
