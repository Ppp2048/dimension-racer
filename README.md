# Dimension Racer

[**Play in your browser**](https://dimension-racer.leaflessmacaw256.chatgpt.site/) · [Download V1](https://github.com/Ppp2048/dimension-racer/releases/download/v1.0.0/Dimension-Racer-V1-Tour.zip) · [Release notes](https://github.com/Ppp2048/dimension-racer/releases/tag/v1.0.0) · [Phone controller](experiments/dimension-loop/phone/README.md)

Drive from an alpine lake to a city made of paper. Cross the Bifrost, race along a road of light and dive into a black hole. **Six worlds, ten cars and one continuous tour** that brings you back to Valdora.

[![Dimension Racer start screen with the 911 on the Skyline bridge](experiments/dimension-loop/evidence-skyline/title.jpg)](https://dimension-racer.leaflessmacaw256.chatgpt.site/)

## Your first drive

1. Open [Dimension Racer](https://dimension-racer.leaflessmacaw256.chatgpt.site/) in a desktop browser with WebGL 2. Choose **Keyboard** or **Phone**.
2. Leave **Valdora** selected and click **Start Tour**. In the garage, use the arrows to browse cars, drag to orbit and press **T** to hear the engine.
3. Press **E** or tap **Start engine** on your phone. Hold **W** to pull away. Manual steering is on by default.

**Use your phone as the controller** by scanning the QR code on the computer. Keep the controller page open, turn your phone sideways and wait for **Phone linked** before starting the Tour. The game runs on your computer. For the lowest latency, put both devices on the same Wi-Fi network.

| Action | Keyboard |
| --- | --- |
| Accelerate, brake and steer | W / S / A / D or arrow keys |
| Handbrake | Space |
| Cycle through cameras | C |
| Look left, right or behind | Q / E / B |
| Toggle steering assistance | F |
| Recover and repair | R |
| Pause, change cars or adjust settings | Esc |

**Want a different car halfway through?** Choose **Esc → Change car**. You'll keep your position and speed. Stop first if you want to stay parked. Car changes are unavailable during locked crossings and space flight.

## The World Tour

| Leg | What to look for |
| --- | --- |
| 01 · Valdora | The lakeside start and a ribbon of light climbing into the Bifrost. |
| 02 · Celestial Divide | An elevated causeway and an electric tunnel whose arcs become road markings. |
| 03 · Glitched Reality | A track assembled from light. The black hole at the end leads into space flight. |
| 04 · Unfinished World | A folded dragon, an ink-drawn skyline and a clock tower concealing a stone tunnel. |
| 05 · Lost Ages | A run across the dunes and a passage through the open mouth of the Sphinx. |
| 06 · Living Wilds | Forest roads and El Dorado before the return to Valdora. |

| Celestial Divide | Lost Ages |
| --- | --- |
| ![Driving the elevated causeway](experiments/dimension-loop/evidence-sun-vault/causeway.jpg) | ![Approaching the Sphinx across the dunes](experiments/dimension-loop/evidence-tour/sphinx.jpg) |

[Preview space flight](https://dimension-racer.leaflessmacaw256.chatgpt.site/?start=paper&flight=preview) and click **Play space flight**. During a normal Tour, **Reduce motion** skips this sequence. Glitched Reality and Lost Ages disable vehicle damage.

## Run the game locally

Use **Node.js 24** and a WebGL 2 browser. Choose one source below.

- **To play V1**, extract the [Tour ZIP](https://github.com/Ppp2048/dimension-racer/releases/download/v1.0.0/Dimension-Racer-V1-Tour.zip) and open a terminal in the folder containing `package.json`. The game assets are included. Skip the Git commands.
- **To develop**, install Git LFS and clone the repository. GitHub's automatic source archives may contain pointers in place of models.

```sh
git lfs install
git clone https://github.com/Ppp2048/dimension-racer.git
cd dimension-racer
git lfs pull
```

From either source, install the locked dependencies, build the Tour and start the server.

```sh
npm ci
npm ci --prefix experiments/jolt-vehicle-integration
npm ci --prefix experiments/physics-benchmark
npm ci --prefix experiments/dimension-loop/phone
node experiments/dimension-loop/run.mjs build
node experiments/dimension-loop/run.mjs serve 5273
```

Open [localhost on port 5273](http://127.0.0.1:5273/). For later sessions, repeat the serve command. Rebuild after changing the game or its assets. Local phone pairing uses unencrypted traffic on your **trusted** Wi-Fi network.

> **Seeing a rotating cube?** The root `npm run dev` starts the original WebGL smoke test. Use the Tour commands above to play the game.

## Inside the project

The Tour uses TypeScript, Three.js and Jolt Physics. The build packs models with Meshoptimizer. The host manages chapter changes, phone input and continuous engine sound.

| Start here | Purpose |
| --- | --- |
| [Tour guide](experiments/dimension-loop/README.md) | Chapter drivers, camera work, transitions and performance notes |
| [Garage and fleet](experiments/dimension-loop/FLEET.md) · [Engine audio](experiments/dimension-loop/ENGINES.md) | Models, wheel rigs, cockpit views and sound sources |
| [Vehicle prototype](experiments/jolt-vehicle-integration/) | Jolt integration and driving tests |
| [Architecture](ARCHITECTURE.md) · [Project context](docs/PROJECT_CONTEXT.md) | Original design goals and development history |
| [V1 package](docs/V1.md) · [Play counts](experiments/dimension-loop/INSIGHTS.md) | Release scope, checks and hosted counter |
| [Collaboration](docs/COLLABORATION.md) · [Agent instructions](AGENTS.md) | Branches, binary ownership and review |

<details>
<summary>Development checks and earlier experiments</summary>

Use a full clone for the historical projects. After installing dependencies, run the root build and tests.

```sh
npm run build
npx playwright install chromium
npm test
```

The root tests cover the route graph, cube and route preview. Playwright needs port 4173 free. Run `npm run test:headed` to see the browser tests, or `npm run dev:routes` to open [Route Lab with seed 2048](http://127.0.0.1:5194/?seed=2048).

The earlier Blender environment studies have their own [status](docs/ENVIRONMENT_STATUS.md) and [refinement guide](docs/ENVIRONMENT_REFINEMENT_HANDOFF.md). To prepare their local working files and inspect the galleries, run

```sh
npm ci --prefix experiments/refinement --ignore-scripts
npm run assets:setup
npm run assets:check
npm run dev -- --host 127.0.0.1 --port 5192 --strictPort
```

Setup verifies the sanitized `.shared.blend` sources and preserves existing working files. The [original performance baseline](docs/PERFORMANCE_BASELINE.md) measures the smoke test only.

</details>

## Credits

See the [in-game credits](https://dimension-racer.leaflessmacaw256.chatgpt.site/credits/), [Strada notice](experiments/dimension-loop/STRADA-MIT.txt), [vehicle credits](experiments/dimension-loop/fleet/ZONDA-CREDITS.txt) and [engine recording credits](experiments/dimension-loop/fleet/3c683b8/ENGINE-CREDITS.txt). Models, recordings and other third-party assets retain their individual terms.
