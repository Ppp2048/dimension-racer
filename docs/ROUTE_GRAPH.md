# Phase 2 · Procedural routes

Run from the repository root with Node 24 and `npm ci`. No environment packages, Blender files or physics runtime are required.

| Command | Result |
| --- | --- |
| `npm run dev:routes` | [Route Lab, seed 2048](http://127.0.0.1:5194/?seed=2048) |
| `npm run test:routes` | Strict TypeScript check and Node tests |
| `npm run build:routes` | Standalone site in `experiments/route-graph/dist/` |
| `npm test` | Graph checks and Chromium integration tests. Run `npx playwright install chromium` once. |

## Explore a route

The initial selection in seed 2048 is Living Wilds J1. Follow J8 around the perimeter, take JX through the central intersection or use the portal to Lost Ages J5. Generate the same seed to return to the start. Arrows indicate legal travel direction. The moving dots illustrate flow. Their speed has no physical meaning.

Click a node to inspect its outgoing edges or choose a dimension to select its central intersection. Drag in 2D to pan. In 3D drag to orbit and right-drag to pan. Scroll to zoom and use the frame button to fit. The dice button generates a new seed and updates the URL. Export saves the graph independently of camera and selection.

## Data and generation

[graph.ts](../experiments/route-graph/graph.ts) has no imports. Version 1 is JSON-compatible. A snapshot includes its seed, start ID, nodes and directed edges. Save the whole snapshot for benchmarks so future generator changes cannot silently alter a recorded run.

- A junction has a stable dimension-qualified ID and a position in metres, Y up. Each world occupies a separate region of an explanatory map. The offsets have no correspondence to existing Blender tracks.
- A road connects two nodes in one world. It has a 9 m placeholder width and 21 sampled points on a cubic curve. The endpoints match the junction positions. Centreline length is the sum of the 20 chord lengths.
- A portal connects different worlds. Its endpoints are the departure and arrival nodes. It has no driving distance or surface. The dashed arc belongs only to [map.ts](../experiments/route-graph/map.ts).
- Only shared node IDs connect edges. A crossing in the projection never creates an implicit junction.

An unsigned 32-bit seed initializes one local Mulberry32 stream. Each dimension gets eight perimeter junctions with varied radii, angles and elevations. The generator chooses a ring direction and alternates incoming and outgoing spokes at four or six perimeter sockets. These form shortcuts through a ninth, central intersection. A directed portal circuit goes through all five regions in one of two directions. Positions are rounded to millimetres to reduce floating-point differences between runtimes. The default graph has 45 nodes, 62 roads and 5 portals.

## Validation and repeatable traversal

[validate.ts](../experiments/route-graph/validate.ts) checks typed graphs for duplicate IDs and links, missing endpoints, dead ends, invalid dimensions, invalid widths, non-finite or degenerate samples and endpoint gaps over 1 mm. It checks that each dimension has a branching and merging intersection. Forward and reverse walks from the start prove that all nodes are mutually reachable. Repeating the check within each world proves that no portal is required to keep driving locally. Treat arbitrary external JSON as untrusted and check its schema before using this validator.

Endless traversal uses a finite, strongly connected network. Every edge can be followed by a path back to its origin. `choices` lists legal exits for a player. `tour` yields edges indefinitely, rotating through exits at each junction with bounded memory. In a finite graph at least one node is visited infinitely often. Cycling through its exits visits each successor infinitely often, which extends to the whole connected graph. This provides a repeatable test driver without making decisions for a player.

Try this from the repository root in `node --experimental-strip-types --input-type=module` with a script on stdin, or save it as a local `.mjs` file in the root and run it with Node 24.

```js
import { generate, itinerary, tour } from './experiments/route-graph/graph.ts';
import { validate } from './experiments/route-graph/validate.ts';

const graph = generate(2048);
const problems = validate(graph);
if (problems.length) throw Error(problems.join('\n'));
const driver = tour(graph);
const edgeIds = Array.from({ length: 500 }, () => driver.next().value.id);
const steps = itinerary(graph, graph.start, edgeIds);
console.log(steps.filter(step => step.kind === 'portal').length);
```

[Node tests](../experiments/route-graph/graph.test.mjs) sweep 258 seeds, replay a return circuit for every edge of one graph 50 times, cover all edges in each half of four 10,000-step tours and deliberately break graph invariants. [Chromium](../tests/routes.spec.ts) checks a WebGL draw, legal choices, camera controls, seed handling, JSON parity with Node for seed 12345, portrait resizing and browser errors.

## Future Rapier and Jolt comparison

1. Store one validated graph, start ID and ordered edge IDs. Resolve those IDs with `itinerary` before launching either engine. It rejects unknown or disconnected steps.
2. Create one shared collision fixture from the road samples and widths. Build junction surfaces, check grade, curvature, clearance and seams, and feed identical geometry to both adapters. Keep the map's decorative strips and arcs out of collision.
3. Specify identical fixed steps, input traces, initial conditions and portal arrival poses. Handle portals as explicit state transfers. Record transition time separately from physics step time.
4. Compare repeated runs on the Iris Xe baseline. Report contact stability, trajectory drift, missed connections, frame and step time distributions and memory. Keep the [earlier standalone lane comparison](../experiments/refinement/physics/COMPARISON.md) separate.

This prototype establishes directed connectivity. It does not certify vehicle handling, generate an unbounded stream of new terrain, or implement collision, portal effects or asset streaming. Production code and authored roads are unchanged.
