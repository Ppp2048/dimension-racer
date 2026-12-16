// Plain data, in metres, with Y up. Portals are discrete transitions, never road surfaces.
export const dimensions = [
  'living-wilds', 'lost-ages', 'celestial-divide', 'unfinished-world', 'glitched-reality',
] as const;
export type Dimension = typeof dimensions[number];
export type Point = { x: number; y: number; z: number };
export type Junction = { id: string; dimension: Dimension; position: Point };
type Link = { id: string; from: string; to: string };
export type Road = Link & { kind: 'road'; width: number; centerline: Point[] };
export type Portal = Link & { kind: 'portal' };
export type Edge = Road | Portal;
export type RouteGraph = {
  version: 1;
  seed: number;
  start: string;
  nodes: Junction[];
  edges: Edge[];
};

export function choices(graph: RouteGraph, at: string): Edge[] {
  return graph.edges.filter(edge => edge.from === at);
}

// Deterministic test driver. Each return to a junction tries its next exit.
// Only the current location and one cursor per junction persist between steps.
export function* tour(graph: RouteGraph): Generator<Edge, never> {
  const exits = new Map<string, Edge[]>();
  const cursor = new Map<string, number>();
  for (const edge of graph.edges) {
    if (!exits.has(edge.from)) exits.set(edge.from, []);
    exits.get(edge.from)!.push(edge);
  }
  let at = graph.start;
  while (true) {
    const options = exits.get(at);
    if (!options?.length) throw Error('Dead end at ' + at);
    const index = cursor.get(at) ?? 0;
    cursor.set(at, (index + 1) % options.length);
    const edge = options[index];
    at = edge.to;
    yield edge;
  }
}

// A benchmark can replay the same edge IDs without depending on the scene or a physics engine.
export function itinerary(graph: RouteGraph, start: string, edgeIds: readonly string[]): Edge[] {
  if (!graph.nodes.some(n => n.id === start)) throw Error('Unknown start ' + start);
  const edges = new Map(graph.edges.map(edge => [edge.id, edge]));
  let at = start;
  return edgeIds.map(id => {
    const edge = edges.get(id);
    if (!edge || edge.from !== at) throw Error('Invalid step ' + id + ' at ' + at);
    at = edge.to;
    return edge;
  });
}

export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

// Local Mulberry32 state avoids changes to the game or renderer's randomness.
function randomSource(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let x = Math.imul(state ^ (state >>> 15), state | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// Stabilize JSON across runtimes with slightly different trig implementations.
function millimetres({x, y, z}: Point): Point {
  const snap = (v: number) => Math.round(v * 1000) / 1000 || 0;
  return { x: snap(x), y: snap(y), z: snap(z) };
}

function curve(a: Point, b: Point, c: Point, d: Point): Point[] {
  // Include the actual sockets, with smooth cubic samples between them.
  const points = [a];
  for (let i = 1; i < 20; i++) {
    const t = i / 20, s = 1 - t;
    const coordinate = (k: keyof Point) =>
      s * s * s * a[k] + 3 * s * t * (s * b[k] + t * c[k]) + t * t * t * d[k];
    points.push(millimetres({ x: coordinate('x'), y: coordinate('y'), z: coordinate('z') }));
  }
  points.push(d);
  return points;
}

function offset(p: Point, a: Point, b: Point, scale: number): Point {
  return { x: p.x + (b.x - a.x) * scale, y: p.y + (b.y - a.y) * scale,
    z: p.z + (b.z - a.z) * scale };
}

export function generate(seed: number): RouteGraph {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw RangeError('Seed must be an unsigned 32-bit integer');
  }
  const random = randomSource(seed);
  const nodes: Junction[] = [], edges: Edge[] = [];
  const centers = [[-370, -128], [0, -128], [370, -128], [-185, 155], [185, 155]];
  const rings = dimensions.map((dimension, index) => {
    const [x, z] = centers[index];
    const y = (index % 3) * 20;
    function junction(label: string, position: Point): Junction {
      const node = { id: dimension + '/' + label, dimension, position: millimetres(position) };
      nodes.push(node);
      return node;
    }
    function road(from: Junction, to: Junction, b: Point, c: Point) {
      edges.push({ id: from.id + '>' + to.id, kind: 'road', from: from.id, to: to.id,
        width: 9, centerline: curve(from.position, b, c, to.position) });
    }
    const ring = Array.from({ length: 8 }, (_, i) => {
      const angle = (i + random() * .36 - .18) * Math.PI / 4;
      const r = .74 + random() * .38;
      return junction(String(i + 1), {
        x: x + Math.cos(angle) * 141 * r, y: y + random() * 10,
        z: z + Math.sin(angle) * 91 * r,
      });
    });
    const hub = junction('X', { x: x + random() * 36 - 18, y: y + 4, z: z + random() * 24 - 12 });
    const direction = random() < .5 ? 1 : -1;
    const at = (i: number) => ring[(i + 8) % 8];
    for (let i = 0; i < 8; i++) {
      const a = at(i), b = at(i + direction);
      road(a, b, offset(a.position, at(i - direction).position, b.position, .18),
        offset(b.position, at(i + 2 * direction).position, a.position, .18));
    }
    // Alternating entries and exits make this a true many-to-many intersection.
    const phase = Math.floor(random() * 8);
    const count = random() < .5 ? 4 : 6;
    for (let j = 0; j < count; j++) {
      const i = phase + Math.floor(j * 8 / count);
      const [a, b] = j % 2 ? [hub, at(i)] : [at(i), hub];
      const bend = (random() - .5) * .24;
      const control = (t: number, f: number) => {
        const p = offset(a.position, a.position, b.position, t);
        return { x: p.x - f * (b.position.z - a.position.z), y: p.y,
          z: p.z + f * (b.position.x - a.position.x) };
      };
      road(a, b, control(.36, bend), control(.68, -bend));
    }
    return ring;
  });

  const circuit = random() < .5 ? [0, 1, 2, 4, 3] : [0, 3, 4, 2, 1];
  for (const [i, world] of circuit.entries()) {
    const next = circuit[(i + 1) % circuit.length];
    // Put portal sockets on the facing sides of neighboring graph regions.
    const facing = (u: number, v: number) => {
      const angle = Math.atan2((centers[v][1] - centers[u][1]) / 91,
        (centers[v][0] - centers[u][0]) / 141);
      return rings[u][(Math.round(angle * 4 / Math.PI) + 8) % 8];
    };
    edges.push({ kind: 'portal', id: 'portal/' + dimensions[world],
      from: facing(world, next).id, to: facing(next, world).id });
  }
  return { version: 1, seed, start: rings[0][0].id, nodes, edges };
}
