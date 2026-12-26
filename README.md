# Dimension Racer V1

[Play the World Tour](https://dimension-racer.leaflessmacaw256.chatgpt.site/) · [Controls and chapters](experiments/dimension-loop/README.md) · [Pair a phone](experiments/dimension-loop/phone/README.md)

Drive ten cars through Valdora, Celestial Divide, Glitched Reality, Unfinished World, Lost Ages and Living Wilds in one looping Tour. Choose **Keyboard** or **Phone**, select **Start Tour** and press **E** in the garage. Use **WASD** or the arrow keys to drive, **Space** for the handbrake and **Esc** to pause.

## Run V1 from source

Install Node.js 24, Git LFS and a desktop browser with WebGL 2. Use the release tag to reproduce this version with hydrated assets. The automatic GitHub source archives can contain LFS pointers.

```sh
git lfs install
git clone --branch v1.0.0 --single-branch https://github.com/Ppp2048/dimension-racer.git
cd dimension-racer
git lfs pull
npm ci
npm ci --prefix experiments/jolt-vehicle-integration
npm ci --prefix experiments/physics-benchmark
npm ci --prefix experiments/dimension-loop/phone
node experiments/dimension-loop/run.mjs build
node experiments/dimension-loop/run.mjs serve 5273
```

Open [the local game](http://127.0.0.1:5273/). Local QR pairing uses trusted Wi-Fi. The public game supports direct connections and an encrypted fallback. V1 uses the shared engine bank and leaves out local-only audio, pairing credentials and analytics data. The [release notes](docs/V1.md) describe validation, credits and packaging.

## Environment tools and earlier experiments

The root Vite page runs the original WebGL smoke scene. To explore the earlier environment projects separately, use the existing clone or start with a new folder.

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
