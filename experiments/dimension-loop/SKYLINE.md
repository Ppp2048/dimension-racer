# Skyline · Tour opening film

[Play locally](http://127.0.0.1:5283/) · [Desktop film](skyline.mp4) · [1080p60 master](evidence-skyline/skyline-60.mp4) · [Phone framing](skyline-portrait.mp4) · [Previous film](midnight.mp4)

Skyline keeps the blue 911, wet road reflections, sunset, red and blue lighting, and four camera angles from Midnight Pass. The fly-by now passes occupied glass towers and illuminated observation galleries. Reflective façades, setbacks and a ribbed tunnel entrance replace the dark rock formations. Camera roll is gentler. A focus pass follows the car and softens the windows behind it. The tracking shot carries through the loop boundary.

The 1920 × 1080, 60 fps master is retained separately. The menu uses a 1600 × 900, 30 fps copy with closer keyframes and a lower bitrate. At aspect ratios up to 4:5 the browser uses a separately composed 720 × 1280, 30 fps film. Both are 12-second silent H.264 loops. Only the active framing is requested. When the viewport changes between the two, the player seeks to the same point in the new film. Both fill the viewport with cover sizing. Transparent shading behind the menu keeps the text legible. Reduced motion and playback errors use stills from the same shot.

The title, garage loading text, controls, sound and driving systems are unchanged. The host releases the video on entry to the first playable scene. The new city only exists in the offline Three.js film set. It adds no geometry to the playable Tour. [Original film and vehicle audio notes](OPENING.md) remain available.

## Review

[Home](evidence-skyline/title.jpg) · [Phone layout](evidence-skyline/portrait-skyline.jpg) · [Tunnel](evidence-skyline/tunnel.jpg) · [Garage loading](evidence-skyline/opening-garage.jpg) · [Chrome playback counts](evidence-skyline/playback.json)

Reviewed frames from both encoded edits and the actual menu. Chrome verified byte ranges, motion preferences, rotation while playing, edge-to-edge coverage, the loop point, uninterrupted playback during initial loading and player removal at garage entry. Both Tour drivers built and all three Meshoptimizer delivery checks passed.

The 23,488,584-byte master stalled in the first desktop test. Chrome counted 87 dropped frames out of 162 over 12.12 seconds on that run. The menu therefore uses the lighter 12,506,054-byte edit. The portrait file is 7,906,828 bytes.

Chrome 159.0.8154.108 on the i7-1255U, 16 GB and Iris Xe reported the following counts over roughly one loop after playback began. The desktop film is scaled to fill both desktop sizes. The portrait test resizes Chrome on the laptop. A physical phone was not tested.

| Viewport | Video frames | Dropped | Displayed frames per second |
| --- | ---: | ---: | ---: |
| 1280 × 720 | 364 | 2 | 29.71 |
| 1920 × 1080 | 363 | 0 | 29.98 |
| 390 × 844 | 364 | 0 | 30.07 |

These figures use the change in browser video frame counts minus drops over wall time. Small timing differences around 30 fps are expected. They measure video playback only. They do not describe physical screen refresh or in-game driving performance.

## Reproduce

Use Node 24, the project's lockfiles and hydrated LFS assets. In one terminal from the Tour checkout run

```powershell
node experiments/dimension-loop/run.mjs build
node experiments/dimension-loop/run.mjs serve 5283
```

With the server running, verify the asset delivery and player in another terminal.

```powershell
$env:TOUR_PORT='5283'
node --test experiments/dimension-loop/delivery.test.mjs
node experiments/dimension-loop/opening.test.mjs
node experiments/dimension-loop/skyline-playback.mjs
node experiments/dimension-loop/grid.test.mjs
```

For an offline re-render, [skyline.mjs](skyline.mjs) defines the set and cameras. [shoot-skyline.mjs](shoot-skyline.mjs) loads the Meshoptimizer-packed 911 in Chrome, then samples the scene twice per output frame. FFmpeg combines the samples within each exposure. The capture tool writes candidates to `test-results/skyline` and `test-results/skyline-portrait`. Inspect those files before promoting any release. No capture tools run during ordinary playback.

```powershell
node experiments/dimension-loop/shoot-skyline.mjs
node experiments/dimension-loop/shoot-skyline.mjs --portrait
node experiments/dimension-loop/shoot-skyline.mjs --render
node experiments/dimension-loop/shoot-skyline.mjs --render --portrait
ffmpeg -v error -nostdin -n -threads 3 -i test-results/skyline/skyline.mp4 -an -vf 'tmix=frames=2:weights=1 1,select=mod(n\,2),setpts=N/(30*TB),scale=1600:900:flags=lanczos' -r 30 -c:v libx264 -threads 4 -preset fast -crf 17 -g 30 -maxrate 8M -bufsize 10M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart test-results/skyline/menu.mp4
```
