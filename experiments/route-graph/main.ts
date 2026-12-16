import { choices, dimensions, distance, generate } from './graph.ts';
import type { Dimension, Road } from './graph.ts';
import { validate } from './validate.ts';
import { colors, createMap } from './map.ts';

const names: Record<Dimension, string> = {
  'living-wilds': 'Living Wilds', 'lost-ages': 'Lost Ages', 'celestial-divide': 'Celestial Divide',
  'unfinished-world': 'Unfinished World', 'glitched-reality': 'Glitched Reality',
};
const paths: Record<string, string> = {
  dice: 'M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1 M7 7h.6 M16.5 7h.6 M12 12h.6 M7 17h.6 M16.5 17h.6',
  refresh: 'M20 10a8 8 0 0 0-14-4L3 9m0-6v6h6M4 14a8 8 0 0 0 14 4l3-3m0 6v-6h-6',
  plan: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  cube: 'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10',
  plus: 'M5 12h14 M12 5v14', minus: 'M5 12h14',
  fit: 'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5',
  pause: 'M8 5v14 M16 5v14', play: 'M6 4v16l13-8z',
  export: 'M12 3v12 M7 10l5 5 5-5 M4 15v5h16v-5',
  next: 'M9 6l6 6-6 6', road: 'M4 20 8 4 M20 20 16 4 M12 5v5 M12 15v4',
  portal: 'M12 2 3 12l9 10 9-10z M12 8l-3 4 3 4 3-4z',
  'living-wilds': 'M5 17C-1 3 15 7 20 2c1 11-1 20-13 17 M3 22l12-12',
  'lost-ages': 'M2 20 12 3l10 17z M12 3l3 17 M6 14h7 M4 17h10',
  'celestial-divide': 'M11 3Q10 11 2 12q8 1 9 10 1-9 9-10-8-1-9-9z M19 2v6 M16 5h6',
  'unfinished-world': 'M4 16 17 3l4 4L8 20l-5 1z M14 6l4 4 M4 16l4 4 M13 20h8',
  'glitched-reality': 'M3 4h8v8H3z M15 2h6v6h-6z M13 13h8v8h-8z M4 17h4v4H4z',
};
function icon(name: string) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="' + paths[name] + '"/></svg>';
}
const el = (id: string) => document.getElementById(id)!;
document.querySelectorAll<HTMLElement>('[data-icon]').forEach(button =>
  button.insertAdjacentHTML('afterbegin', icon(button.dataset.icon!)));

const seed = el('seed') as HTMLInputElement;
const url = new URL(location.href);
const initial = url.searchParams.get('seed') ?? '';
if (/^\d+$/.test(initial) && +initial <= 0xffffffff) seed.value = String(+initial);
let graph = generate(+seed.value);

const worldButtons = dimensions.map(d => {
  const button = document.createElement('button');
  button.style.setProperty('--accent', colors[d]);
  button.innerHTML = icon(d) + names[d];
  const tag = button.cloneNode(true) as HTMLButtonElement;
  tag.className = 'tag';
  button.insertAdjacentHTML('beforeend', icon('next'));
  button.onclick = tag.onclick = () => select(d + '/X');
  el('viewport').append(tag);
  el('worlds').append(button);
  return button;
});
const map = createMap(el('viewport'), graph, select);
const label = (id: string) => 'J' + id.split('/')[1];
const length = (road: Road) => Math.round(road.centerline.reduce((sum, p, i, points) =>
  sum + (i ? distance(points[i - 1], p) : 0), 0));

function select(id: string) {
  map.mark(id);
  const d = graph.nodes.find(n => n.id === id)!.dimension;
  worldButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(dimensions[i] === d)));
  const panel = el('selection');
  panel.style.setProperty('--accent', colors[d]);
  panel.innerHTML = '<h3>Selected junction</h3><div class="row">' + names[d] + '<small>' + label(id) + '</small></div>';
  for (const edge of choices(graph, id)) {
    const button = document.createElement('button');
    const dest = graph.nodes.find(n => n.id === edge.to)!;
    const text = edge.kind === 'portal' ? 'Portal to ' + names[dest.dimension]
      : 'Road to ' + label(edge.to) + ' · ' + length(edge) + ' m';
    button.innerHTML = icon(edge.kind) + text + icon('next');
    button.onclick = () => select(edge.to);
    panel.append(button);
  }
}

function update() {
  const issues = validate(graph);
  const valid = el('valid');
  valid.textContent = issues.length ? 'Invalid' : 'Connected';
  valid.title = issues.join('\n');
  valid.classList.toggle('error', issues.length > 0);
  (el('export') as HTMLButtonElement).disabled = !!issues.length;
  const roads = graph.edges.filter(e => e.kind === 'road').length;
  const stat = (n: number, name: string) => '<div><b>' + n + '</b>' + name + '</div>';
  el('stats').innerHTML = stat(roads,'Roads') + stat(graph.nodes.length,'Junctions')
    + stat(graph.edges.length - roads,'Portals');
  select(graph.start);
}
update();

seed.oninput = () => seed.setCustomValidity('');
el('seeding').onsubmit = event => {
  event.preventDefault();
  if (+seed.value > 0xffffffff) {
    seed.setCustomValidity('Use a whole number between 0 and 4294967295.');
    seed.reportValidity();
    return;
  }
  graph = generate(+seed.value);
  seed.value = String(graph.seed);
  url.searchParams.set('seed', seed.value);
  history.replaceState(null, '', url);
  map.show(graph);
  update();
};
el('shuffle').onclick = () => {
  seed.setCustomValidity('');
  seed.value = String(crypto.getRandomValues(new Uint32Array(1))[0]);
  seed.form!.requestSubmit();
};
for (const mode of ['plan','orbit']) {
  el(mode).onclick = () => {
    map.fit(mode === 'plan');
    for (const id of ['plan','orbit']) el(id).setAttribute('aria-pressed', String(mode === id));
  };
}
el('fit').onclick = () => map.fit();
el('plus').onclick = () => map.zoom(1.25);
el('minus').onclick = () => map.zoom(.8);
const motion = el('motion');
function setPaused(paused: boolean) {
  map.pause(paused);
  motion.title = paused ? 'Resume flow' : 'Pause flow';
  motion.setAttribute('aria-label', motion.title);
  motion.innerHTML = icon(paused ? 'play' : 'pause');
}
setPaused(matchMedia('(prefers-reduced-motion: reduce)').matches);
motion.onclick = () => setPaused(motion.title === 'Pause flow');
el('export').onclick = () => {
  const file = new Blob([JSON.stringify(graph)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'routes-' + graph.seed + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
