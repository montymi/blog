import { isContextEdge, type GraphEdge, type GraphNode } from '@/content/graph';

export interface Point {
  x: number;
  y: number;
  z: number;
}

/** Links bend gently inward through the constellation. */
export function edgeControl(a: Point, b: Point): Point {
  return { x: (a.x + b.x) * 0.42, y: (a.y + b.y) * 0.42, z: (a.z + b.z) * 0.42 };
}

/** Evenly spaced positions; integrations and lineage pull harder than shared subjects. */
export function graphLayout(nodes: GraphNode[], edges: GraphEdge[]): Map<string, Point> {
  if (!nodes.length) return new Map();
  const neighbors = new Map(nodes.map((node) => [node.id, new Map<string, number>()]));
  function connect(from: string, to: string, weight: number) {
    const links = neighbors.get(from);
    if (links) links.set(to, Math.max(links.get(to) ?? 0, weight));
  }
  for (const edge of edges) {
    const weight = isContextEdge(edge) ? 0.25 : 4;
    connect(edge.from, edge.to, weight);
    connect(edge.to, edge.from, weight);
  }
  const slots = nodes.map((_, i) => {
    const y = 1 - ((i + 0.5) / nodes.length) * 2;
    const radius = Math.sqrt(1 - y * y);
    const angle = i * Math.PI * (3 - Math.sqrt(5));
    return { x: Math.cos(angle) * radius, y, z: Math.sin(angle) * radius };
  });
  const placed = new Map<string, Point>();
  const remaining = [...nodes];
  while (remaining.length) {
    // Stable ties mean content input order never moves a sphere.
    remaining.sort((a, b) => {
      const links = (id: string, placedOnly = false) =>
        [...neighbors.get(id)!].reduce(
          (sum, [other, weight]) => sum + (!placedOnly || placed.has(other) ? weight : 0),
          0,
        );
      return (
        links(b.id, true) - links(a.id, true) ||
        links(b.id) - links(a.id) ||
        a.id.localeCompare(b.id)
      );
    });
    const node = remaining.shift()!;
    const connected = [...neighbors.get(node.id)!].flatMap(([id, weight]) =>
      placed.has(id) ? [{ point: placed.get(id)!, weight }] : [],
    );
    const cost = (slot: Point) =>
      connected.reduce(
        (sum, { point: p, weight }) =>
          sum + weight * Math.hypot(slot.x - p.x, slot.y - p.y, slot.z - p.z),
        0,
      ) +
      (1 - slot.z) * 0.05;
    slots.sort((a, b) => cost(a) - cost(b) || b.y - a.y || a.x - b.x);
    const slot = slots.shift()!;
    placed.set(node.id, slot);
  }
  return placed;
}
