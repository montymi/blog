/**
 * The apps montymi.com fronts: one origin per line. Adding an app is adding its origin here and
 * a snapshot of its manifest in content/apps/ (what the site shows until, and whenever, the live
 * manifest can't be fetched). Everything else (name, status, language, assistant) comes from
 * the manifest.
 */
import chef from '../../content/apps/chef.json';
import chess from '../../content/apps/chess.json';
import docs from '../../content/apps/docs.json';
import gym from '../../content/apps/gym.json';
import template from '../../content/apps/template.json';
import zettel from '../../content/apps/zettel.json';
import sesh from '../../content/apps/sesh.json';

import { readManifest, type Manifest } from './contract';

export const REGISTRY: { origin: string; snapshot: unknown }[] = [
  { origin: 'https://chef.montymi.com', snapshot: chef },
  { origin: 'https://chess.montymi.com', snapshot: chess },
  // Zettel publishes v2; this snapshot includes its grammar's verbs and examples for the hub.
  { origin: 'https://zettel.montymi.com', snapshot: zettel },
  // Gymini publishes v2. Its snapshot offers unique verbs: plan and today already route to
  // LazyGrocer and Zettel. Its browser handoff accepts only plan, so these verbs are check-only.
  { origin: 'https://gym.montymi.com', snapshot: gym },
  // No language yet: it serves one only once its owner track is on and the network admits it.
  { origin: 'https://template.montymi.com', snapshot: template },
  { origin: 'https://sesh.montymi.com', snapshot: sesh },
  { origin: 'https://docs.montymi.com', snapshot: docs },
];

/** The bundled manifests, in registry order: the site's knowledge of its apps with no network. */
export const SNAPSHOTS: Manifest[] = REGISTRY.map(({ snapshot }) => readManifest(snapshot)).filter(
  (manifest): manifest is Manifest => manifest !== null,
);

export const manifestUrl = (origin: string) => `${origin}/.well-known/montymi.json`;
