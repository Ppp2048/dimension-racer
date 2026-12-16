import * as THREE from 'three';
import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('App container is missing');

const canvas = document.createElement('canvas');
const context = canvas.getContext('webgl2');

if (!context) {
  app.textContent = 'WebGL 2 is unavailable. Please try a compatible desktop browser.';
} else {
  app.append(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101a2b);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(3, 2, 5);
  camera.lookAt(0, 0, 0);

  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(),
    new THREE.MeshStandardMaterial({ color: 0x5dd6c0 }),
  );
  scene.add(cube, new THREE.HemisphereLight(0xffffff, 0x334455, 2));

  function resize(): void {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();
  renderer.setAnimationLoop((time: number) => {
    cube.rotation.y = time * 0.0005;
    renderer.render(scene, camera);
  });
}
