import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { papers, posts, projects } from '@/content';
import { board, knightsTour, pieceKey, squareName, type Piece, type Square } from '@/lib/board';
import { formatDate } from '@/lib/dates';

const KIND: Record<Piece, string> = {
  project: 'Project',
  post: 'Writing',
  paper: 'Report',
};

/** Each kind marked by form, not colour alone: a solid pitch square, an ink block, a red-pen line. */
function Mark({ kind, released }: { kind: Piece; released?: boolean }) {
  if (kind === 'paper')
    return (
      <span className="absolute inset-x-[29%] inset-y-[22%] rounded-[1px] border border-ink/70 bg-raised" />
    );
  if (kind === 'project' && released)
    return <span className="absolute inset-[22%] rounded-sm bg-accent" />;
  if (kind === 'project')
    return (
      <span className="absolute inset-[26%] rounded-sm border border-ink/80 bg-raised shadow-[3px_3px_0_0_rgb(var(--c-ink)/0.75)]" />
    );
  return (
    <span className="absolute inset-x-[22%] top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-bad" />
  );
}

const STEP = 110;

/**
 * On a touch screen there is no cursor to leave a trail, so the board plays one: a knight's tour
 * across all sixty-four squares in fall brown, once each time the board comes into view. Not for
 * people who ask for reduced motion, and never while the board is out of sight.
 */
function useKnightsTour(
  grid: React.RefObject<HTMLDivElement>,
  setLit: (name: string | null) => void,
) {
  useEffect(() => {
    const node = grid.current;
    const touch = window.matchMedia?.('(hover: none)').matches;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!node || !touch || still || typeof IntersectionObserver === 'undefined') return;
    const tour = knightsTour();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = () => {
      clearTimeout(timer);
      timer = undefined;
      setLit(null);
    };
    const play = (step = 0) => {
      if (step >= tour.length) return stop();
      setLit(squareName(tour[step]));
      timer = setTimeout(() => play(step + 1), STEP);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && timer === undefined) play();
        if (!entry.isIntersecting) stop();
      },
      { threshold: 0.6 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      stop();
    };
  }, [grid, setLit]);
}

/**
 * One board of the archive: oldest at a1, newest toward h8. Released projects turn green.
 * Point at a square to read it; empty squares are room for what comes next.
 */
export function Board({
  focus = null,
  selectedHref,
  onSelectProject,
  page = 0,
  pageCount = 1,
}: {
  focus?: Set<string> | null;
  selectedHref?: string;
  onSelectProject?: (href: string) => void;
  page?: number;
  pageCount?: number;
}) {
  const squares = useMemo(() => board(projects, posts, papers, page), [page]);
  const [shown, setShown] = useState<Square | null>(null);
  // The square lit fall brown by the knight's tour or a tap (where there is no hover to do it).
  const [lit, setLit] = useState<string | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  useKnightsTour(grid, setLit);
  const tapped = useRef<ReturnType<typeof setTimeout>>();
  function tap(name: string) {
    clearTimeout(tapped.current);
    setLit(name);
    tapped.current = setTimeout(() => setLit((now) => (now === name ? null : now)), 160);
  }
  const used = squares.filter((s) => s.item).length;
  // Drawn rank 8 at the top, like a board seen from White's side.
  const ranks = Array.from({ length: 8 }, (_, r) => squares.slice((7 - r) * 8, (8 - r) * 8));

  return (
    <figure className="flex w-full max-w-[20rem] flex-col gap-2">
      <div
        ref={grid}
        className="grid aspect-square grid-cols-8 grid-rows-8 overflow-hidden rounded-sm border border-ink/80"
        role="list"
        aria-label={
          pageCount > 1
            ? `Archive board ${page + 1} of ${pageCount}: ${used} of 64 squares`
            : `Everything made, on a board: ${used} of 64 squares`
        }
      >
        {ranks.flat().map((square, i) => {
          const dark = (Math.floor(i / 8) + (i % 8)) % 2 === 1;
          const shade = lit === square.name ? 'bg-fall' : dark ? 'bg-inset' : 'bg-raised';
          // Fall brown under the cursor, on at once and fading slowly: a trail across the board.
          // A lit square (the tour, a tap) snaps on the same way.
          const fall = `hover:bg-fall motion-safe:transition-colors ${
            lit === square.name
              ? 'motion-safe:duration-75'
              : 'motion-safe:duration-700 motion-safe:hover:duration-75'
          }`;
          const label = square.item
            ? `${square.name}: ${square.item.title}, ${(square.item.released
                ? 'Released project'
                : KIND[square.item.kind]
              ).toLowerCase()}`
            : '';
          // A theme picked beside the board: what's outside it steps back.
          const away = focus && square.item && !focus.has(pieceKey(square.item));
          const inside = square.item && (
            <span
              className={`absolute inset-0 motion-safe:transition-opacity ${
                away ? 'opacity-20' : ''
              }`}
            >
              <Mark kind={square.item.kind} released={square.item.released} />
            </span>
          );
          const props = {
            className: `focus-ring relative block ${shade} ${fall} focus-visible:z-10 ${
              square.item?.href === selectedHref ? 'ring-2 ring-inset ring-accent' : ''
            }`,
            'aria-label': label,
            onMouseEnter: () => setShown(square),
            onMouseLeave: () => setShown(null),
            onFocus: () => setShown(square),
            onBlur: () => setShown(null),
          };
          return (
            <span
              key={square.name}
              role="listitem"
              onPointerDown={() => tap(square.name)}
              className={square.item ? '' : `${shade} ${fall}`}
            >
              {!square.item ? null : square.item.away ? (
                <a href={square.item.href} {...props} style={{ height: '100%' }}>
                  {inside}
                </a>
              ) : (
                <Link
                  to={square.item.href}
                  {...props}
                  style={{ height: '100%' }}
                  aria-current={square.item.href === selectedHref ? 'true' : undefined}
                  onClick={(event) => {
                    if (
                      square.item?.kind === 'project' &&
                      onSelectProject &&
                      !event.metaKey &&
                      !event.ctrlKey &&
                      !event.shiftKey &&
                      !event.altKey &&
                      event.button === 0
                    ) {
                      event.preventDefault();
                      onSelectProject(square.item.href);
                    }
                  }}
                >
                  {inside}
                </Link>
              )}
            </span>
          );
        })}
      </div>
      <figcaption
        aria-live="polite"
        className="flex min-h-10 justify-between gap-4 font-mono text-xs uppercase leading-5 tracking-[0.08em] text-muted"
      >
        {shown?.item ? (
          <span>
            <span className="text-ink">{shown.name}</span> {shown.item.title} ·{' '}
            {shown.item.released ? 'Released project' : KIND[shown.item.kind]}
            {shown.item.when && `, ${formatDate(shown.item.when)}`}
          </span>
        ) : (
          <>
            <span>{pageCount > 1 ? 'A1 = oldest on this board' : 'A1 = oldest'}</span>
            <span>
              {used} of 64{pageCount === 1 && ` · ${64 - used} to go`}
            </span>
          </>
        )}
      </figcaption>
    </figure>
  );
}
