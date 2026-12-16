# Laptop performance baseline

Status: incomplete. A foreground performance measurement is still required before Phase 0 can be marked complete.

## Hardware and conditions

- Primary laptop, as supplied: Intel Core i7-1255U, 16 GB RAM, Windows 10.
- Windows reported Intel Iris Xe Graphics, driver 31.0.101.4255, and a 1920 × 1080 display.
- Chrome executable version 158.0.8127.108. The browser tab was opened in Chrome on 15 December 2026.
- Vite development server on localhost, rotating cube, antialiasing enabled, pixel ratio capped at 2. Other browser tabs and applications were open. Power mode and refresh rate were not recorded.

## Observations

- Production build and strict TypeScript check passed. Vite warned that the minified JavaScript chunk exceeds 500 kB.
- Chrome displayed the cube, and separate screenshots showed its orientation changing. Since the application requests a WebGL 2 context before creating the canvas, this confirms WebGL 2 was available for this run.
- The scene filled both the original viewport and an emulated 1920 × 1080 viewport after resizing. The display was visually intact in both screenshots. Extended rendering stability remains unverified.
- No browser console errors were captured. A warning from a browser extension was observed.
- An automated 30.85-second sample recorded 58 animation callbacks, approximately 1.88 callbacks per second and 532 ms per callback interval. The browser was evidently subject to background or automation throttling, so this is **not a valid foreground FPS or frame-time baseline**. It does not demonstrate a performance failure.
- CPU usage, RAM usage, actual foreground FPS and frame time were not measured. Canvas backing resolution and device pixel ratio were not recorded during the automated sample.

## Foreground measurement procedure

1. Run `npm install`, then `npm run dev`, and open the printed URL in Chrome. Maximize the window and keep the scene visible and active. Record whether the laptop is plugged in, Windows power mode, display scaling, refresh rate, and other significant workloads.
2. Press F12 and use Chrome DevTools Performance panel. Record about 30 seconds while the cube runs, then stop. Record the FPS and frame-duration observations from the Frames track, including any obvious stalls. Note the viewport and canvas backing dimensions in DevTools. A 1920 × 1080 display does not guarantee a 1920 × 1080 canvas because browser chrome and display scaling affect it.
3. With the scene still running, open Chrome's task manager with Shift+Esc. Record the Dimension Racer tab's CPU and memory footprint, and note that shared GPU and browser processes are excluded. Record values over a similar interval rather than treating one instantaneous value as a full profile.
4. Check the Console for errors. Resize and maximize the window, confirming that the cube remains visible and undistorted. Record the results and measurement conditions here.

The cube is a rendering smoke test. Its results cannot establish performance for vehicle physics, detailed environments, portals, loading, or the full game. The measurement above is a development build and should be repeated with `npm run build` and `npm run preview` for a production comparison.

## Provisional targets

- 60 FPS at 1080p.
- At least 30 FPS at 720p with reduced graphics settings.

These are goals for later representative prototypes. Reduced graphics settings do not yet exist in this scene.
