# Dimension Racer

Browser-based 3D dimensional racing game built with Three.js. The current workspace displays a minimal WebGL 2 scene as a foundation for future prototypes.

## Clone and open the environments

Use an authorized GitHub account for this private repository. Install Git LFS, Node.js 24 with npm and a desktop browser. Run these commands in a new directory.

```sh
git lfs install
git clone https://github.com/Ppp2048/dimension-racer.git
cd dimension-racer
git lfs pull
npm ci
npm ci --prefix experiments/refinement --ignore-scripts
npm run assets:setup
npm run dev -- --host 127.0.0.1 --port 5192 --strictPort
```

Open the [comparison gallery](http://127.0.0.1:5192/experiments/refinement/) and select a styled scene or the plain WebGPU viewer. The root page remains the Phase 0 cube. See the [saved gallery](experiments/refinement/Gallery.png) without running Vite. No Blender add-on or AI account is needed for playback.

Read [project context](docs/PROJECT_CONTEXT.md), [environment status](docs/ENVIRONMENT_STATUS.md), [refinement handoff](docs/ENVIRONMENT_REFINEMENT_HANDOFF.md), [collaboration](docs/COLLABORATION.md) and [Codex instructions](AGENTS.md). The tracked Blender files use the suffix `.shared.blend`. Setup verifies them and creates ignored legacy filenames without overwriting local edits. Run `npm run assets:check` for the separate asset checks.

## Application only

With Node.js 24 and npm, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite in a desktop browser with WebGL 2 support. A rotating cube should appear. Stop the server with Ctrl+C.

Run `npm run build` to type-check and build the production files in `dist/`. Run `npm run preview` to serve that build locally.

## Browser tests

Install Playwright's Chromium once after installing dependencies, then run the tests

```sh
npx playwright install chromium
npm test
```

`npm run test:headed` runs the same tests with a visible browser. Playwright starts and stops a local Vite server on port 4173, which must be available. The smoke test checks for a visible canvas, a WebGL draw call and browser errors. It is not a performance benchmark.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the project direction and provisional targets.

The laptop smoke-test observations, pending measurements, and methodology are recorded in [docs/PERFORMANCE_BASELINE.md](docs/PERFORMANCE_BASELINE.md).
