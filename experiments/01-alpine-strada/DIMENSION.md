# Dimension SP · Alpine 01

This branch uses the supplied Strada Passo Sera project. Its MIT license, QR and Three.js notices and upstream README are preserved. The separate 3 km experiment is historical. No need to run it for this crossing.

## Launch the linked route

Use Node 24, Git LFS and the other three linked builds. Serve Celestial Divide on port 5197, Glitched Reality on 5195 and Lost Ages on 5196. From this directory run

```sh
git lfs pull --include="experiments/01-alpine-strada/**"
npm ci
VITE_CELESTIAL_URL=http://localhost:5197/ npm run build
npm run preview -- --port 5198 --strictPort
```

Open [Alpine](http://127.0.0.1:5198/) in a WebGL 2 browser. The two local hostnames are intentional. In Chrome on the test machine, they let the embedded course prepare separately. Different browsers and hosted domains may behave differently. For deployment set the URL to your own trusted, frameable Celestial build with the same arrival protocol. Use HTTP locally or HTTPS in production. The destination checks the referring origin. Without the build variable or local override, Strada runs standalone.

## Drive

Use the original controls and garage. Only solo free drive enters Bifrost. The first two tunnels remain ordinary. At 5,912 m the game prepares the next world. The third bore runs from 7,112 to 7,352 m. The crossing follows the original banked road, including traffic and collisions. Drive forward past its exit to switch. If the destination fails, the game resumes on Passo Sera within 4.5 seconds of the exit. Restart to retry. Time trial, road race and paired mode retain their original finish.

Celestial uses its own Porsche and chase camera. A short wash of light covers the change from the original Alpine car. The handoff carries forward speed, a compatible gear, units, mute, reduced motion, supported driving keys and a held accelerator touch. Custom car appearance, cockpit, gamepad input, and damage do not transfer.

## Check

```sh
npm test
node tools/check-crossing.mjs
FULL=1 node tools/check-crossing.mjs
COCKPIT=1 TOUCH='' W=1280 H=720 DPR=1 node tools/check-crossing.mjs
FAIL=1 node tools/check-crossing.mjs
```

The short checks start at 6,980 m with traffic off. The full check uses accelerated game timestamps, the original cruise mode to tunnel three and held touch thereafter through the Zeus film into Lost Ages. These are functional checks. The separate phone measurements use real time. Screenshots land under temp/. Original editable Blender sources stay local as required by this repository. The complete exported assets are included for play.
