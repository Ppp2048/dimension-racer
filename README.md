<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:090d16,45:1e1b4b,100:dc2626&height=130&section=header&text=Dimension%20Racer&fontSize=44&fontColor=ffffff&fontAlignY=45" width="100%" alt="Dimension Racer Header" />

<a href="https://dimension-racer.leaflessmacaw256.chatgpt.site/">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=19&duration=2800&pause=900&color=FF5733&center=true&vCenter=true&width=680&height=36&lines=Six+Worlds+%E2%80%A2+Ten+Cars+%E2%80%A2+One+Continuous+Tour;Three.js+%2B+120+Hz+Jolt+Physics+%2B+WebGL+2;Keyboard+%26+QR-Paired+Phone+Controller;Bifrost+%E2%86%92+Black+Hole+%E2%86%92+Origami+Skyline+%E2%86%92+Sphinx" alt="Typing SVG" />
</a>

<p align="center">
  <a href="https://dimension-racer.leaflessmacaw256.chatgpt.site/"><img src="https://img.shields.io/badge/PLAY_LIVE-World_Tour-ff4522?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Play Dimension Racer Live" /></a>
  <a href="https://github.com/Ppp2048/dimension-racer/releases/download/v1.0.0/Dimension-Racer-V1-Tour.zip"><img src="https://img.shields.io/badge/Download_V1-Tour_ZIP-0f172a?style=for-the-badge&logo=github&logoColor=white" alt="Download V1" /></a>
  <a href="https://github.com/Ppp2048/dimension-racer/releases/tag/v1.0.0"><img src="https://img.shields.io/badge/Release-v1.0.0-8957e5?style=for-the-badge&logo=git&logoColor=white" alt="Release v1.0.0" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Three.js-0.187-000000?style=flat-square&logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Jolt_Physics-120_Hz-22c55e?style=flat-square" alt="Jolt Physics 120 Hz" />
  <img src="https://img.shields.io/badge/Meshoptimizer-32.8%25_Packed-f59e0b?style=flat-square" alt="Meshoptimizer" />
  <img src="https://img.shields.io/badge/Worlds-6_Seamless_Chapters-38bdf8?style=flat-square" alt="6 Worlds" />
  <img src="https://img.shields.io/badge/Fleet-10_Cars_%C2%B7_8_Cockpits-ec4899?style=flat-square" alt="10 Cars" />
</p>

<p align="center">
  <a href="https://dimension-racer.leaflessmacaw256.chatgpt.site/"><b>Play in Browser</b></a> ·
  <a href="#-the-world-tour--six-worlds-one-loop"><b>World Tour</b></a> ·
  <a href="#-the-10-car-fleet--custom-cockpits"><b>10-Car Fleet</b></a> ·
  <a href="#-controls--paired-phone-controller"><b>Controls &amp; Phone Pad</b></a> ·
  <a href="#-under-the-hood"><b>Architecture</b></a> ·
  <a href="#-run-the-game-locally"><b>Run Locally</b></a>
</p>

<br />

<a href="https://dimension-racer.leaflessmacaw256.chatgpt.site/">
  <img src="experiments/dimension-loop/evidence-skyline/title.jpg" width="100%" alt="Dimension Racer start screen with the Porsche 911 Turbo S on the Skyline bridge — click to play live" />
</a>

<sub><i>Drive from an alpine lake to a city folded from paper. Cross the Bifrost, race a road of light into a black hole, and carve through dunes and jungle — <b>six worlds, ten cars, zero loading screens mid-drive</b>.</i></sub>

</div>

---

## 🎮 Your First Drive

1. Open **[Dimension Racer](https://dimension-racer.leaflessmacaw256.chatgpt.site/)** in a desktop browser with **WebGL 2** (Chrome, Edge, Firefox, or Safari) and choose **Keyboard** or **Phone**.
2. Keep **Valdora** selected and click **Start Tour**. In the garage, cycle through **10 cars**, drag to orbit, press <kbd>H</kbd> to toggle headlights, and press <kbd>T</kbd> to rev the engine for 5.5 s.
3. Press <kbd>E</kbd> (or tap **Start engine** on your phone) and hold <kbd>W</kbd> to launch onto the Valdora lakeside straight.
4. **Swap cars mid-drive:** press <kbd>Esc</kbd> → **Change car** anytime outside locked crossings and space flight to swap models without losing your position or speed.

---

## 🌍 The World Tour — Six Worlds, One Loop

Every dimension runs inside the same continuous 120 Hz Jolt simulation loop (`Valdora → Celestial Divide → Glitched Reality → Unfinished World → Lost Ages → Living Wilds → Valdora`), handing off speed, gear, RPM, steering preferences, and engine audio across live WebGL frames.

<table>
  <tr>
    <td width="50%">
      <img src="experiments/dimension-loop/evidence-tour/bridge.jpg" width="100%" alt="01 Valdora lakeside viaduct" />
    </td>
    <td width="50%">
      <img src="experiments/dimension-loop/evidence/valdora.jpg" width="100%" alt="Bifrost rainbow tunnel transition" />
    </td>
  </tr>
  <tr>
    <td align="center"><b>01 · Valdora</b> — 3.9 km wet alpine viaduct &amp; mountain lake</td>
    <td align="center"><b>The Bifrost Crossing</b> — Ribbon-of-light portal into Celestial Divide</td>
  </tr>
  <tr>
    <td width="50%">
      <img src="experiments/dimension-loop/evidence-tour/orrery.jpg" width="100%" alt="02 Celestial Divide armillary orrery and sky waterfalls" />
    </td>
    <td width="50%">
      <img src="experiments/dimension-loop/evidence-sun-vault/causeway.jpg" width="100%" alt="02 Celestial Divide elevated causeway and electric gate" />
    </td>
  </tr>
  <tr>
    <td align="center"><b>02 · Celestial Divide</b> — Floating armillary spheres &amp; waterfalls</td>
    <td align="center"><b>Sun Vault Causeway</b> — Elevated marble arches &amp; 224 m electric tunnel</td>
  </tr>
  <tr>
    <td width="50%">
      <img src="experiments/dimension-loop/evidence/glitched.jpg" width="100%" alt="03 Glitched Reality road of light toward the black hole" />
    </td>
    <td width="50%">
      <img src="experiments/dimension-loop/evidence-transit/flight.jpg" width="100%" alt="Space flight and wireframe ink assembly into Unfinished World" />
    </td>
  </tr>
  <tr>
    <td align="center"><b>03 · Glitched Reality</b> — Reactor-lit tracks &amp; singularity event horizon</td>
    <td align="center"><b>Space Flight Handoff</b> — Gravitational capture → wireframe assembly</td>
  </tr>
  <tr>
    <td width="50%">
      <img src="experiments/dimension-loop/evidence-festival/dragon.jpg" width="100%" alt="04 Unfinished World origami dragon over paper trees" />
    </td>
    <td width="50%">
      <img src="experiments/dimension-loop/evidence/paper.jpg" width="100%" alt="04 Unfinished World ink-drawn skyline and clock tower" />
    </td>
  </tr>
  <tr>
    <td align="center"><b>04 · Unfinished World</b> — Folded origami dragon &amp; paper grove</td>
    <td align="center"><b>Ink Skyline &amp; Clock Tower</b> — Stone vault leading out to the desert</td>
  </tr>
  <tr>
    <td width="50%">
      <img src="experiments/dimension-loop/evidence-tour/sphinx.jpg" width="100%" alt="05 Lost Ages desert dunes and Sphinx corridor" />
    </td>
    <td width="50%">
      <img src="experiments/dimension-loop/evidence/wilds.jpg" width="100%" alt="06 Living Wilds rain-soaked forest arches" />
    </td>
  </tr>
  <tr>
    <td align="center"><b>05 · Lost Ages</b> — Shifting sand dunes &amp; passage through the Sphinx</td>
    <td align="center"><b>06 · Living Wilds</b> — Rain-slicked stone arches, jungle &amp; El Dorado</td>
  </tr>
</table>

<details>
<summary><b>Chapter Highlights &amp; Direct Launch Links</b></summary>
<br />

| Leg | Dimension | Signature Experience | Direct Jump |
| :--- | :--- | :--- | :--- |
| `01` | **Valdora** | Lakeside launch straight, alpine viaducts, and rainbow Bifrost climb | [Start in Valdora](https://dimension-racer.leaflessmacaw256.chatgpt.site/) |
| `02` | **Celestial Divide** | Elevated sky causeways, armillary spheres, and a 224 m electric arc tunnel | [Tour Guide](experiments/dimension-loop/README.md) |
| `03` | **Glitched Reality** | Luminous reactor road, spectral car split, and black-hole space flight (damage disabled) | [Preview Space Flight](https://dimension-racer.leaflessmacaw256.chatgpt.site/?start=paper&flight=preview) |
| `04` | **Unfinished World** | Vermilion origami dragon, ink skyline, and bronze-ribbed clock-tower vault | [Play Space Flight → Paper](https://dimension-racer.leaflessmacaw256.chatgpt.site/?start=paper&flight=preview) |
| `05` | **Lost Ages** | Central dune corridor, sweeping desert bends, and passage straight through the Sphinx | [Passage Survey](experiments/dimension-loop/PASSAGE.md) |
| `06` | **Living Wilds** | Jungle canopy, El Dorado return road, and seamless loop back to Valdora | [Tour Review](experiments/dimension-loop/TOUR-REVIEW.md) |

> **Tip:** During a normal Tour, enabling **Reduce motion** skips the animated space-flight sequence. **Glitched Reality** and **Lost Ages** disable body and tyre wear; damage resumes on the first Living Wilds road past the Sphinx.

</details>

---

## 🏎️ The 10-Car Fleet & Custom Cockpits

Every vehicle rides on a shared **120 Hz Jolt chassis** with individually calibrated wheel rolling radii, steering front hubs and brake calipers, working headlights/taillights, custom driver eye offsets, and layered Web Audio + AudioWorklet engine soundtracks.

<img src="experiments/dimension-loop/evidence-fleet/garage.jpg" width="100%" alt="All 10 playable vehicles in the Dimension Racer garage" />

<details>
<summary><b>Inspect All 8 Revised Cockpits &amp; Full 10-Car Roster (Click to Expand)</b></summary>
<br />

<img src="experiments/dimension-loop/evidence-engines/cabins.jpg" width="100%" alt="Eight custom vehicle cockpit interiors in Dimension Racer" />
<br /><br />

| Slot | Vehicle | Engine Voice / Donor Audio | Cockpit &amp; Asset Notes |
| :---: | :--- | :--- | :--- |
| `01` | **Porsche 911 Turbo S** | Isolated flat-six AudioWorklet | Default Tour car; active lights &amp; five cameras |
| `02` | **Obsidian GT** | Custom V8 harmonic profile | Alpine GT silhouette (`01-alpine-pass`) |
| `03` | **Koenigsegg Carbon** | McLaren P1 recordings | Gold center stripe, compact digital dash ([`carbon.glb`](experiments/dimension-loop/fleet/3c683b8/carbon.glb)) |
| `04` | **1969 Ford Mustang Mach 1** | 2021 Mustang Mach 1 | Wood-grain trim &amp; analog gauges ([`fastback.glb`](experiments/dimension-loop/fleet/3c683b8/fastback.glb)) |
| `05` | **Pagani Zonda R** | Pagani Huayra | Round vents, roll cage &amp; shift LEDs ([`zonda.glb`](experiments/dimension-loop/fleet/3c683b8/zonda.glb)) |
| `06` | **Toyota GR Supra Widebody** | Supra A80 | Raised display &amp; center tachometer ([`nocturne.glb`](experiments/dimension-loop/fleet/3c683b8/nocturne.glb)) |
| `07` | **Lamborghini Aventador Roadster** | Lamborghini Aventador | Angular instrument cowl &amp; console switches ([`aventador.glb`](experiments/dimension-loop/fleet/3c683b8/aventador.glb)) |
| `08` | **Mercedes-AMG GT3** | AMG GT w/ Fi Exhaust | Button wheel &amp; race cage ([`amg.glb`](experiments/dimension-loop/fleet/3c683b8/amg.glb)) |
| `09` | **All-Terrain Hybrid Concept** | 2017 Acura NSX | Raised seating &amp; terrain display ([`hybrid.glb`](experiments/dimension-loop/fleet/3c683b8/hybrid.glb)) |
| `10` | **Ferrari Daytona SP3** | Daytona SP3 w/ NOVITEC | Blue dash insert &amp; selector channels ([`daytona.glb`](experiments/dimension-loop/fleet/3c683b8/daytona.glb)) |

See [Garage &amp; Fleet](experiments/dimension-loop/FLEET.md) and [Engine Audio](experiments/dimension-loop/ENGINES.md) for Meshoptimizer compression metrics (`66.5 MB → 44.6 MB` on the `3c683b8` fleet) and audio crossfade graphs.

</details>

---

## 📱 Controls & Paired Phone Controller

<table>
  <tr>
    <td width="55%" valign="top">
      <table>
        <thead>
          <tr>
            <th>Action</th>
            <th>Keyboard</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Accelerate, brake &amp; steer</td><td><kbd>W</kbd> / <kbd>S</kbd> / <kbd>A</kbd> / <kbd>D</kbd> or Arrow keys</td></tr>
          <tr><td>Start engine / Sound test</td><td><kbd>E</kbd> (drive) · <kbd>T</kbd> (garage 5.5 s rev)</td></tr>
          <tr><td>Handbrake (deliberate drift)</td><td><kbd>Space</kbd></td></tr>
          <tr><td>Cycle 5 camera views</td><td><kbd>C</kbd></td></tr>
          <tr><td>Look left / right / behind</td><td><kbd>Q</kbd> / <kbd>E</kbd> / <kbd>B</kbd></td></tr>
          <tr><td>Headlights / Toggle assist</td><td><kbd>H</kbd> / <kbd>F</kbd></td></tr>
          <tr><td>Recover &amp; repair</td><td><kbd>R</kbd></td></tr>
          <tr><td>Pause, swap cars, settings</td><td><kbd>Esc</kbd></td></tr>
        </tbody>
      </table>
    </td>
    <td width="45%" valign="top" align="center">
      <img src="experiments/dimension-loop/evidence-engines/controller.png" width="100%" alt="Paired phone controller UI showing garage selector, Fit Car, Start Engine, Test Sound, and Lights" />
      <br />
      <sub><b>QR-Paired Phone Controller:</b> Select <b>Phone</b> on the start screen, scan the QR code on the same Wi-Fi, rotate sideways, and wait for <b>Phone linked</b>. Details in <a href="experiments/dimension-loop/phone/README.md">phone/README.md</a>.</sub>
    </td>
  </tr>
</table>

---

## ⚙️ Under the Hood

- **120 Hz Jolt Physics & Seamless Chapter Handoffs:** Runs a fixed-timestep Jolt vehicle simulation with raycast suspension, wall/surface containment, and state-preserving portal transitions (velocity, gearbox state, active car, and held controls carry across WebGL frames).
- **Meshoptimizer Asset Pipeline:** Compresses the 3D fleet (`61.4 MB → 41.3 MB`, **32.8% smaller** on the initial 8-car pack; `66.5 MB → 44.6 MB` on revised interiors) and enforces verified packed GLBs before serving.
- **Dual-Layer Engine Audio:** Combines custom `AudioWorklet` synthesis (road, tyre slip, contact thumps, wind) with crossfaded dual-WAV engine recordings that adapt to RPM, load, gear shifts, and cockpit treble filtering.
- **Automated Verification:** Validated with TypeScript checks, route-graph tests, Playwright browser smoke tests, containment sweeps, and full six-world circuit replays.

<details>
<summary><b>Documentation &amp; Architecture Map</b></summary>
<br />

| Document | Covers |
| :--- | :--- |
| [Tour Guide (`experiments/dimension-loop/README.md`)](experiments/dimension-loop/README.md) | Chapter handoffs, camera pans, damage/repair loop, and host mechanics |
| [Fleet (`FLEET.md`)](experiments/dimension-loop/FLEET.md) &amp; [Engines (`ENGINES.md`)](experiments/dimension-loop/ENGINES.md) | 10-car rigs, wheel radii, cockpits, Meshoptimizer stats, and audio worklets |
| [Phone Controller (`phone/README.md`)](experiments/dimension-loop/phone/README.md) | QR pairing protocol, WebSocket relay, and touch layout checks |
| [Architecture (`ARCHITECTURE.md`)](ARCHITECTURE.md) &amp; [V1 Scope (`docs/V1.md`)](docs/V1.md) | System boundaries, browser targets, and `v1.0.0` release checks |
| [Vehicle Prototype (`experiments/jolt-vehicle-integration/`)](experiments/jolt-vehicle-integration/) | Standalone Jolt vehicle handling &amp; benchmark suite |

</details>

---

## 💻 Run the Game Locally

Requires **Node.js 24** and a **WebGL 2** browser.

- **Fastest way (V1 Tour ZIP):** Download and extract **[Dimension-Racer-V1-Tour.zip](https://github.com/Ppp2048/dimension-racer/releases/download/v1.0.0/Dimension-Racer-V1-Tour.zip)** (all packed Tour assets are included; skip the Git steps).
- **From source (Git LFS):**

```sh
git lfs install
git clone https://github.com/Ppp2048/dimension-racer.git
cd dimension-racer
git lfs pull
```

Install locked dependencies, pack/build the Tour, and start the local server:

```sh
npm ci
npm ci --prefix experiments/jolt-vehicle-integration
npm ci --prefix experiments/physics-benchmark
npm ci --prefix experiments/dimension-loop/phone
node experiments/dimension-loop/run.mjs build
node experiments/dimension-loop/run.mjs serve 5273
```

Open **[`http://127.0.0.1:5273/`](http://127.0.0.1:5273/)** to play. *(Rebuild after modifying models or assets. Note: root `npm run dev` launches the original WebGL cube smoke test rather than the full Tour.)*

<details>
<summary><b>Development Checks, Playwright Tests &amp; Blender Asset Pipeline</b></summary>
<br />

```sh
# Root build, route-graph tests, and Playwright smoke checks (port 4173 free)
npm run build
npx playwright install chromium
npm test

# Interactive Route Lab & headful Playwright
npm run dev:routes       # http://127.0.0.1:5194/?seed=2048
npm run test:headed

# Historical Blender environment gallery (requires Git LFS checkout)
npm ci --prefix experiments/refinement --ignore-scripts
npm run assets:setup
npm run assets:check
npm run dev -- --host 127.0.0.1 --port 5192 --strictPort
```

See [Environment Status](docs/ENVIRONMENT_STATUS.md), [Refinement Guide](docs/ENVIRONMENT_REFINEMENT_HANDOFF.md), and [Performance Baseline](docs/PERFORMANCE_BASELINE.md) for earlier study metrics.

</details>

---

## 📜 Credits & Attributions

- **Live Credits:** [dimension-racer.leaflessmacaw256.chatgpt.site/credits/](https://dimension-racer.leaflessmacaw256.chatgpt.site/credits/)
- **Notices & Licenses:** [Strada MIT Notice](experiments/dimension-loop/STRADA-MIT.txt) · [Pagani Zonda R Credits (CC BY 4.0)](experiments/dimension-loop/fleet/ZONDA-CREDITS.txt) · [Engine Recording Credits](experiments/dimension-loop/fleet/3c683b8/ENGINE-CREDITS.txt)
- Models, engine audio recordings, and third-party assets retain their respective licenses and attribution terms.
