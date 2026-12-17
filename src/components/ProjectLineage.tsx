import { Link } from 'react-router-dom';

import { graphNode, edgeBetween, edgeSentence } from '@/content/graph';
import { graphHref } from '@/lib/graph-query';

const chain = ['project:sesh-cli', 'project:sesh', 'project:zettel'];
const descriptions = [
  'A command-line assistant for brainstorming, documents, and speech.',
  'A workspace that brings linked notes, tasks, tickets, and an assistant together.',
  'Linked notes become material for language learning, recall, and conversation practice.',
];

export function ProjectLineage() {
  return (
    <section
      aria-label="How an idea grows across projects"
      className="flex flex-col gap-4 rounded border border-line bg-raised p-5"
    >
      <div className="flex flex-col gap-2">
        <p className="kicker">One path through the work</p>
        <h2 className="font-display text-3xl">From a command line to language learning.</h2>
        <p className="text-sm text-muted">
          Projects carry ideas forward. Follow one documented path before exploring the wider map.
        </p>
      </div>
      <ol className="grid gap-4 sm:grid-cols-3">
        {chain.map((id, i) => {
          const node = graphNode(id)!;
          const edge = i > 0 ? edgeBetween(chain[i - 1], id) : null;
          return (
            <li key={id} className="flex flex-col gap-2 border-t border-line pt-3">
              <span className="kicker">
                0{i + 1} ·{' '}
                {i === 0
                  ? 'Started here'
                  : edge?.relation === 'evolved-into'
                    ? 'Grew into'
                    : 'Influenced'}
              </span>
              <Link to={node.href} className="link">
                {node.title} →
              </Link>
              <p className="text-sm text-muted">{descriptions[i]}</p>
              {edge && <p className="text-xs text-muted">{edgeSentence(edge)}</p>}
            </li>
          );
        })}
      </ol>
      <Link to={graphHref('path from sesh-cli to Zettel')} className="link self-start text-sm">
        Follow this path on the map →
      </Link>
    </section>
  );
}
