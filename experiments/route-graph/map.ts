import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { dimensions } from './graph.ts';
import type { Dimension, Point, RouteGraph } from './graph.ts';

export const colors: Record<Dimension, string> = {
  'living-wilds': '#53eeb1', 'lost-ages': '#ffb657', 'celestial-divide': '#b493ff',
  'unfinished-world': '#5cbdff', 'glitched-reality': '#ff689e',
};
const vector = (p: Point) => new THREE.Vector3(p.x, p.y, p.z);

// Batch the strips, line markings and soft shoulders into one mesh. Each section
// is perpendicular to the smoothed XZ tangent at a sampled road socket.
function network(graph: RouteGraph) {
  const positions: number[] = [], rgba: number[] = [], indices: number[] = [];
  const nodes = new Map(graph.nodes.map(n => [n.id, n]));
  const paths = graph.edges.map(edge => {
    const a = nodes.get(edge.from)!, b = nodes.get(edge.to)!;
    const portal = edge.kind === 'portal';
    const color = new THREE.Color(portal ? '#dce6ff' : colors[a.dimension]);
    const mid = vector(a.position).lerp(vector(b.position), .5);
    mid.y += 95;
    const points = portal
      ? new THREE.QuadraticBezierCurve3(vector(a.position), mid, vector(b.position)).getPoints(24)
      : edge.centerline.map(vector);
    const width = portal ? 3 : edge.width;
    const profile = portal ? [[-.5, 1], [.5, 1]] :
      [[-2, 0], [-.5, .19], [-.5, 1], [-.28, 1], [-.28, .36],
       [.28, .36], [.28, 1], [.5, 1], [.5, .19], [2, 0]];
    const stride = profile.length;
    points.forEach((p, i) => {
      const tangent = new THREE.Vector3().subVectors(points[i + 1] ?? p, points[i - 1] ?? p);
      const across = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
      profile.forEach(([offset, opacity], j) => {
        const k = positions.length / 3;
        positions.push(...p.clone().addScaledVector(across, width * offset).toArray());
        rgba.push(color.r, color.g, color.b, opacity);
        if (i && j && (!portal || (i - 1) % 4 < 2 || i === 24)) {
          indices.push(k - stride - 1, k - 1, k, k, k - stride, k - stride - 1);
        }
      });
    });
    return points;
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(rgba, 4));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return { geometry, paths };
}

export function createMap(host: HTMLElement, graph: RouteGraph, select: (id: string) => void) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-label', 'Directed road network');
  const overlay = document.createElement('canvas');
  overlay.style.pointerEvents = 'none';
  overlay.setAttribute('aria-hidden', 'true');
  host.prepend(canvas, overlay);
  const ctx = overlay.getContext('2d')!;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 5000);
  const controls = new OrbitControls(camera, canvas);
  controls.maxPolarAngle = Math.PI * .42;
  controls.minZoom = .6;
  controls.maxZoom = 7;
  const material = new THREE.MeshBasicMaterial({
    side: THREE.DoubleSide, vertexColors: true, transparent: true, depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
  scene.add(mesh);
  const tags = [...host.querySelectorAll<HTMLElement>('.tag')];
  let width = 0, height = 0, plan = true, paused = false;
  let selected = graph.start, paths: THREE.Vector3[][] = [];
  let dirty = true;
  controls.addEventListener('change', () => { dirty = true; });

  function fit(flat = plan) {
    plan = flat;
    const portrait = width < height * .93;
    const scale = portrait ? Math.min((width - 38) / 555, (height - 125) / 1100)
      : Math.min((width - 56) / 1100, (height - 152) / 555);
    camera.left = -width / (2 * scale);
    camera.right = -camera.left;
    camera.top = height / (2 * scale);
    camera.bottom = -camera.top;
    camera.zoom = 1;
    controls.target.set(0, 0, 0);
    camera.position.set(plan ? 0 : 230, 1200, plan ? .01 : 1000);
    if (portrait) camera.position.applyAxisAngle(new THREE.Vector3(0,1,0), Math.PI / 2);
    controls.enableRotate = !plan;
    controls.mouseButtons.LEFT = plan ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
    controls.touches.ONE = plan ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
    camera.updateProjectionMatrix();
    controls.update();
    dirty = true;
  }

  new ResizeObserver(() => {
    width = host.clientWidth;
    height = host.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    overlay.width = width * ratio;
    overlay.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    fit();
  }).observe(host);

  function project(p: Point) {
    const v = vector(p).project(camera);
    return new THREE.Vector2((1 + v.x) * width / 2, (1 - v.y) * height / 2);
  }
  function nearest(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    const pos = new THREE.Vector2(e.clientX - rect.left, e.clientY - rect.top);
    let best = 15, id = '';
    for (const n of graph.nodes) {
      const d = project(n.position).distanceTo(pos);
      if (d < best) { best = d; id = n.id; }
    }
    return id;
  }
  let pressed = '';
  canvas.onpointerdown = e => { pressed = nearest(e); };
  canvas.onpointermove = e => { canvas.style.cursor = nearest(e) ? 'pointer' : 'grab'; };
  canvas.onpointerup = e => {
    if (pressed && nearest(e) === pressed) select(pressed);
    pressed = '';
  };

  function disk(p: THREE.Vector2, r: number, fill: string, stroke?: string) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // Screen-space direction marks and targets stay legible at different zooms.
  let time = 0, last = 0;
  function frame(now: number) {
    if (!width || !height || (paused && !dirty)) return;
    if (!paused) time += Math.min(now - last, 100);
    last = now;
    const size = width < 560 ? .7 : 1;
    if (dirty) {
      renderer.render(scene, camera);
      dimensions.forEach((d, i) => {
        const points = graph.nodes.filter(n => n.dimension === d).map(n => project(n.position));
        const box = new THREE.Box2().setFromPoints(points);
        const center = box.getCenter(new THREE.Vector2());
        const side = width < height * .93;
        const tag = tags[i];
        tag.classList.toggle('side', side);
        const outward = center.x < width / 2 ? box.min.x - 45 : box.max.x + 45;
        tag.style.left = (side ? THREE.MathUtils.clamp(outward, 40, width - 40) : center.x) + 'px';
        tag.style.top = (side ? center.y : box.min.y - size * 31) + 'px';
      });
      dirty = false;
    }
    ctx.clearRect(0, 0, width, height);
    paths.forEach((path, i) => {
      const k = path.length >> 1;
      const p = project(path[k]), dir = project(path[k + 1]).sub(project(path[k - 1]));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(dir.angle());
      ctx.scale(size, size);
      ctx.beginPath();
      ctx.moveTo(-4,-5); ctx.lineTo(5,0); ctx.lineTo(-4,5); ctx.lineTo(-1,0); ctx.closePath();
      ctx.strokeStyle = '#0c1528';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'white';
      ctx.fill();
      ctx.restore();
      if (!paused) {
        const t = ((time / 3800 + i * .379) % 1) * (path.length - 1);
        const j = Math.floor(t);
        disk(project(path[j].clone().lerp(path[j+1], t-j)), 1.9 * size, '#ffffffcf');
      }
    });
    for (const n of graph.nodes) {
      const p = project(n.position), color = colors[n.dimension];
      const hub = n.id.endsWith('/X');
      if (n.id === selected) {
        disk(p, 13 * size, color + '45', '#fff');
        disk(p, 7 * size, 'white', '#0b1423');
      } else {
        disk(p, (hub ? 8 : 5.5) * size, '#0b1423', color);
        if (hub) disk(p, 3 * size, color);
      }
    }
  }
  renderer.setAnimationLoop(frame);
  function show(next: RouteGraph) {
    graph = next;
    const data = network(graph);
    mesh.geometry.dispose();
    mesh.geometry = data.geometry;
    paths = data.paths;
    if (width) fit();
  }
  show(graph);
  return {
    show, fit,
    zoom(factor: number) {
      camera.zoom = THREE.MathUtils.clamp(camera.zoom * factor, controls.minZoom, controls.maxZoom);
      camera.updateProjectionMatrix();
      dirty = true;
    },
    mark(id: string) {
      selected = id;
      const node = graph.nodes.find(n => n.id === id)!;
      const p = project(node.position);
      if (width && (p.x < 20 || p.y < 20 || p.x > width - 20 || p.y > height - 20)) fit();
      dirty = true;
    },
    pause(value: boolean) { paused = value; dirty = true; },
  };
}
