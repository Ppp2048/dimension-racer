# Drift Delirium

Six worlds, nine cars, one continuous drive in a computer or TV browser, with an optional phone controller. This branch holds the
Drift Delirium version of the game, built on the `cars` branch. It is separate from the Dimension Racer V1 release on `main`.

- **Main folder:** [experiments/04-lost-ages](experiments/04-lost-ages/README.md) holds Lost Ages, the [garage](experiments/04-lost-ages/garage/README.md) and everything the worlds share.
- **The other five worlds:** [connections](experiments/04-lost-ages/connections) holds our changes. Check out each branch at the commit in `pins.json`, run `git lfs pull` there and in this branch, then run `python3 connections/install.py WORLD CHECKOUT` from the main folder.
- **The finished game:** [drift-delirium-site](drift-delirium-site/README.md) holds the built site, ready to publish.
- **Ports:** the Lost Ages README lists the build commands and preview ports.
- **Credits:** engine recordings, car models and the MIT-licensed road project are credited in `public/ENGINE-CREDITS.txt`, `public/NOTICES.txt` and `public/ZONDA-CREDITS.txt`.

The original project notes follow.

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

## Phase 2 route prototype

With root dependencies installed, run `npm run dev:routes` and open [Route Lab](http://127.0.0.1:5194/?seed=2048). Select a junction and follow a road or portal. Change the seed to generate another network, switch to 3D to orbit, or export the graph as JSON. This experiment runs independently of the asset setup and production scene.

Run `npm run test:routes` for strict type checking and graph tests without a browser. Run `npm run build:routes` for the standalone preview build. See [the route architecture](docs/ROUTE_GRAPH.md) for deterministic traversal, validation and the Rapier/Jolt benchmark boundary.

## Automated tests

Install Playwright's Chromium once after installing dependencies, then run the tests

```sh
npx playwright install chromium
npm test
```

`npm test` runs the graph checks and both Chromium tests. `npm run test:headed` runs just the browser tests with a visible browser. Playwright starts and stops a local Vite server on port 4173, which must be available. It checks the cube and route preview for rendering and browser errors, exercises route choices and compares a downloaded graph with the Node generator.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the project direction and provisional targets.

The laptop smoke-test observations, pending measurements, and methodology are recorded in [docs/PERFORMANCE_BASELINE.md](docs/PERFORMANCE_BASELINE.md).
