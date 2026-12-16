import test from 'node:test';
import assert from 'node:assert/strict';
import { choices, dimensions, generate, itinerary, tour } from './graph.ts';
import { validate } from './validate.ts';

test('seed controls layout and topology and survives JSON round trips', () => {
  const first = generate(0);
  const other = generate(1);
  assert.deepEqual(generate(0), first);
  assert.notDeepEqual(first.nodes, other.nodes);
  assert.notDeepEqual(first.edges.map(e => e.id), other.edges.map(e => e.id));
  assert.deepEqual(validate(JSON.parse(JSON.stringify(first))), []);
  for (const seed of [-1, 2 ** 32, .2, NaN, Infinity]) assert.throws(() => generate(seed), RangeError);
});

test('all five worlds are mutually reachable with no road dead ends over 258 seeds', () => {
  for (const seed of [0xffffffff, 2048, ...Array.from({length: 256}, (_, i) => i)]) {
    const g = generate(seed);
    assert.deepEqual(validate(g), [], 'seed ' + seed);
    for (const d of dimensions) {
      const local = g.nodes.filter(n => n.dimension === d);
      const exits = local.flatMap(n => choices(g, n.id)).filter(e => e.kind === 'portal');
      assert.equal(exits.length, 1);
      assert.ok(local.filter(n => choices(g,n.id).filter(e => e.kind === 'road').length > 1).length >= 2);
      assert.ok(local.filter(n => g.edges.filter(e => e.kind === 'road' && e.to === n.id).length > 1).length >= 2);
    }
  }
});

test('every branch can rejoin its origin and be replayed indefinitely', () => {
  const g = generate(792);
  for (const edge of g.edges) {
    const back = new Map([[edge.to, []]]);
    for (const [at, path] of back) {
      for (const next of choices(g, at)) {
        if (edge.kind === 'road' && next.kind === 'portal') continue;
        if (!back.has(next.to)) back.set(next.to, [...path, next.id]);
      }
    }
    assert.ok(back.has(edge.from));
    const lap = [edge.id, ...back.get(edge.from)];
    const route = itinerary(g, edge.from, Array(50).fill(lap).flat());
    assert.equal(route.at(-1).to, edge.from);
    if (edge.kind === 'portal') assert.equal(route.filter(e => e.kind === 'portal').length, 50 * dimensions.length);
  }
  assert.throws(() => itinerary(g, g.start, ['bad']), /Invalid step/);
  assert.throws(() => itinerary(g, g.start, [g.edges.find(e => e.from !== g.start).id]), /Invalid step/);
});

test('bounded-state tour repeatedly visits every edge and replays exactly', () => {
  for (const seed of [0, 12345, 2048, 0xffffffff]) {
    const g = generate(seed);
    const driver = tour(g);
    const ids = Array.from({length: 10000}, () => driver.next().value.id);
    const replay = tour(JSON.parse(JSON.stringify(g)));
    for (const edge of itinerary(g, g.start, ids)) assert.equal(replay.next().value.id, edge.id);
    for (const half of [ids.slice(0, 5000), ids.slice(5000)]) {
      assert.equal(new Set(half).size, g.edges.length);
    }
  }
});

test('validator identifies corrupted snapshots and one-way traps', () => {
  function reject(edit, pattern) {
    const g = generate(42);
    edit(g, g.edges.find(e => e.kind === 'road'), g.edges.find(e => e.kind === 'portal'));
    assert.match(validate(g).join('\n'), pattern);
  }
  reject(g => g.nodes.push(g.nodes[0]), /duplicate node/);
  reject(g => g.edges.push(g.edges[0]), /duplicate edge/);
  reject(g => g.start = '?', /Missing start/);
  reject((g,r) => r.to = 'missing', /Missing endpoint/);
  reject((g,r,p) => r.to = p.to, /Cross-dimensional road/);
  reject((g,r,p) => p.to = r.to, /Local portal/);
  reject((g,r) => r.centerline[0] = {x:0,y:0,z:0}, /Socket mismatch/);
  reject((g,r) => r.centerline[2].x = Infinity, /Invalid samples/);
  reject((g,r) => r.centerline[2] = r.centerline[1], /Degenerate/);
  reject((g,r) => r.width = 0, /Invalid width/);
  reject(g => g.edges = g.edges.filter(e => e.from !== g.start), /Dead end/);
  reject(g => g.edges = g.edges.filter(e => e.kind !== 'portal'), /Unreachable/);
  reject(g => g.edges = g.edges.filter(e => !(e.kind === 'portal' && e.to.startsWith('living-wilds/'))), /Cannot return/);
  reject(g => g.edges = g.edges.filter(e => !e.from.endsWith('/X')), /Broken local circuit/);
  reject(g => {
    const exits = g.edges.filter(e => e.from === 'living-wilds/X');
    g.edges = g.edges.filter(e => !exits.slice(1).includes(e));
  }, /Missing branching/);
});
