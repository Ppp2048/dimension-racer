import { dimensions, distance } from './graph.ts';
import type { Junction, Point, RouteGraph } from './graph.ts';

const finite = (p: Point) => p && [p.x, p.y, p.z].every(Number.isFinite);
const epsilon = .001; // metres

// Validate a typed snapshot. Forward and reverse walks prove mutual reachability.
export function validate(graph: RouteGraph): string[] {
  const errors: string[] = [];
  const nodes = new Map<string, Junction>();
  const ids = new Set<string>();
  const links = new Set<string>();
  const out = new Map<string, string[]>();
  const incoming = new Map<string, string[]>();
  for (const n of graph.nodes) {
    if (!n.id || nodes.has(n.id)) errors.push('Invalid or duplicate node ' + n.id);
    if (!dimensions.includes(n.dimension)) errors.push('Unknown dimension at ' + n.id);
    if (!finite(n.position)) errors.push('Invalid position at ' + n.id);
    nodes.set(n.id, n);
    out.set(n.id, []);
    incoming.set(n.id, []);
  }
  if (!nodes.has(graph.start)) errors.push('Missing start ' + graph.start);
  for (const edge of graph.edges) {
    const { id, from, to } = edge;
    const pair = JSON.stringify([from, to]);
    if (!id || ids.has(id)) errors.push('Invalid or duplicate edge ' + id);
    if (links.has(pair) || from === to) errors.push('Duplicate link or self-link ' + id);
    ids.add(id);
    links.add(pair);
    const a = nodes.get(from), b = nodes.get(to);
    if (!a || !b) {
      errors.push('Missing endpoint on ' + id);
      continue;
    }
    if (edge.kind === 'portal') {
      if (a.dimension === b.dimension) errors.push('Local portal ' + id);
    } else if (edge.kind === 'road') {
      if (a.dimension !== b.dimension) errors.push('Cross-dimensional road ' + id);
      if (!(edge.width > 0 && Number.isFinite(edge.width))) errors.push('Invalid width on ' + id);
      const p = edge.centerline;
      if (p.length < 2 || !p.every(finite)) errors.push('Invalid samples on ' + id);
      else {
        if (finite(a.position) && finite(b.position) &&
            (distance(p[0], a.position) > epsilon || distance(p[p.length - 1], b.position) > epsilon)) {
          errors.push('Socket mismatch on ' + id);
        }
        if (p.some((v, i) => i > 0 && distance(v, p[i - 1]) < epsilon)) {
          errors.push('Degenerate segment on ' + id);
        }
      }
    } else {
      errors.push('Unknown link kind on ' + id);
    }
    out.get(from)!.push(to);
    incoming.get(to)!.push(from);
  }

  function walk(start: string, adjacency: Map<string, string[]>, local = false) {
    const seen = new Set<string>(), stack = [start];
    while (stack.length) {
      const id = stack.pop()!;
      if (seen.has(id)) continue;
      seen.add(id);
      for (const next of adjacency.get(id) ?? []) {
        if (!local || nodes.get(next)!.dimension === nodes.get(start)!.dimension) stack.push(next);
      }
    }
    return seen;
  }
  const reachable = walk(graph.start, out), returning = walk(graph.start, incoming);
  for (const id of nodes.keys()) {
    if (!out.get(id)!.length) errors.push('Dead end ' + id);
    if (!reachable.has(id)) errors.push('Unreachable ' + id);
    if (!returning.has(id)) errors.push('Cannot return from ' + id);
  }
  for (const dimension of dimensions) {
    const local = graph.nodes.filter(n => n.dimension === dimension);
    if (!local.length) {
      errors.push('Missing dimension ' + dimension);
      continue;
    }
    const start = local[0].id;
    if ([out, incoming].some(adj => walk(start, adj, true).size !== local.length)) {
      errors.push('Broken local circuit in ' + dimension);
    }
    const degree = (adj: Map<string, string[]>, id: string) =>
      adj.get(id)!.filter(n => nodes.get(n)!.dimension === dimension).length;
    if (!local.some(n => degree(out, n.id) >= 2 && degree(incoming, n.id) >= 2)) {
      errors.push('Missing branching and merging intersection in ' + dimension);
    }
  }
  return errors;
}
