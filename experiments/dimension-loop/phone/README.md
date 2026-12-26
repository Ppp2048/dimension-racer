# Phone controller

## Public Tour

Open the [game](https://dimension-racer.leaflessmacaw256.chatgpt.site/) on the computer, choose **Phone**, scan the QR with the phone camera and open the link. Keep the controller tab open. When the desktop says **Phone linked**, click **Start Tour** on the computer. Use the controller in landscape for driving. Choose **Keyboard** on the home screen to end the pairing. To replace an expired code, click **New code**. No game account or companion install is required.

For lower latency use the same Wi-Fi. The Site can also relay the controls over HTTPS if direct WebRTC is unavailable. A relay may respond more slowly, especially on high-latency mobile networks. If a QR reader opens an embedded browser with limited capabilities, open the scanned link in Safari or Chrome. The first browser to redeem a code owns that pairing. Obtain a fresh code when switching browsers.

### How the public link works

- The desktop and phone reuse the Tour control protocol. Only the public distribution enables `data-online`. The local Tour retains its Wi-Fi WebSocket server.
- A two-minute, one-use invitation is carried in the URL fragment. The phone strips the fragment and keeps the rotated reconnect ticket in tab storage. Keep the code private. Anyone who sees an unused code can redeem it.
- `phone/online.mjs` tries a direct WebRTC data channel with local ICE candidates and no third-party discovery service. `/phone/link` exchanges encrypted signaling and provides an HTTPS fallback. Each side sends the latest controls or view and checks the session generation and sequence. The desktop releases stale inputs and suspends driving when the phone is lost.
- The Worker stores only temporary pairing state in `phone_links`, separate from the creator report. The link expires after inactivity. The host deletes it on a normal close and new pairing requests remove expired rows. The server does not maintain a control history. Keep controller URLs, credentials and QR screenshots out of logs.
- From `experiments/dimension-loop` run `node insights/stage.mjs` after the shared Tour build and Site setup. Build the isolated release using `node build.mjs` inside `.site-build`. Run `node --test phone/online.test.mjs insights/summary.test.mjs` from the Tour folder. Set `$env:TOUR_PAD_MODE='peer'` or `'relay'` before `node phone/check.mjs` to test either transport locally. Modes `'live'` and `'live-relay'` test the deployed game with normal and forced relay connections. These repeat checks intercept the counter endpoint in Playwright. Remove the variable to run the original LAN check.

### Release checks

Sites version 2, d295dd704f5f17aa70ef0d414a01b2c6d7828e5f. In signed-out Chrome contexts, direct and forced HTTPS runs both decoded the on-screen QR, rejected reuse, operated the garage and car, transferred into Celestial Divide, reconnected on phone reload and paused after phone disconnect. Desktop and emulated touch browsers ran on one laptop. Physical phones and mobile carrier latency were not measured. Local tests also covered the existing LAN listener, concurrent room isolation, expiry and the independent aggregate report. The first hosted drive counted as a test visit and play.

## Local Wi-Fi mode

The [Tour](http://127.0.0.1:5273/) runs on the laptop. Open the root menu to choose **Keyboard** or **Phone**. Direct chapter and car links skip the menu.

1. Connect both devices to the same trusted home Wi-Fi. Select **Phone** on the laptop.
2. Scan the QR with the phone camera and open it in a browser. Wait for **Phone linked** on the laptop.
3. Choose a car and starting world on the laptop. Click **Start Tour**. In the Valdora garage, select the previous or next car with the phone arrows. The name follows the laptop’s selection. Use **−** and **+** to change the garage camera zoom on the laptop. Tap **Fit car** to return to 100%. Try **Lights**, then tap **Start engine**. Other starting worlds go straight to the driving controls.

Turn the phone sideways for a wider grip. Hold a steering arrow and Gas together. Slide from Gas to Brake to slow or reverse. The centre button is the handbrake. The fullscreen buttons expand their respective screens on supported browsers. View, Lights, Assist, Sound, Reset and Pause use the existing Tour commands. Keep the controller tab visible. The desktop keyboard remains available.

## Connection and privacy

- The game and chapter servers stay on loopback. Selecting Phone opens a separate HTTP and WebSocket listener on the selected private IPv4 address, using the Tour port. It serves only the controller page, script, stylesheet, icon and input socket. Use a trusted network. Local HTTP traffic is unencrypted. No cloud service, app or account is involved.
- A two-minute QR contains a random one-time ticket in the URL fragment. The phone removes it from the address bar. The first successful connection gets a separate reconnect token for the current tab. Keep the QR private. A second controller cannot join.
- The controller sends button state on change and every 200 ms. The desktop releases stale buttons after approximately one second. Closing or hiding the phone page during a drive requests pause. A short interruption allows up to 60 seconds to reconnect. Tap Resume after reconnecting. To change phones, return to the main menu and pair again.
- To cancel pairing or unpair in the start menu, choose **Use keyboard** or **Keyboard**. Closing the desktop session also closes the listener.
- If a phone cannot reach the page, check for a guest network, client isolation or a firewall blocking inbound TCP on the Tour port. The setup does not change Windows Firewall. Try a trusted home network. For several physical adapters, set `$env:TOUR_PHONE_IP` to the laptop's Wi-Fi IPv4 address before starting the server. No public or loopback address is accepted for the controller listener.

## Implementation and verification

Follow the [Tour build steps](../README.md). The optional phone dependencies have their own lockfile. For an existing installation, run `npm.cmd ci --prefix experiments/dimension-loop/phone` and restart the Tour server. Without these packages the keyboard game is still available. The local relay uses ws and qrcode-generator (MIT). The QR verification uses pngjs (MIT) and jsQR (Apache-2.0) as development dependencies.

The top-level host owns the socket. The active frame receives an allowlisted action or a five-bit button state. It applies the same commands as the keyboard. Only held driving buttons transfer to the next chapter. The physics and chapter renderers are unchanged.

From the integration worktree with Chrome installed, the packed server running and the phone slot free, run these checks sequentially.

```powershell
$env:TOUR_PORT='5273'
node --test experiments/dimension-loop/phone/pairing.test.mjs
node experiments/dimension-loop/phone/check.mjs
node experiments/dimension-loop/grid.test.mjs
```

The pairing tests decoded different QR images at 1920 × 1080, 1280 × 720, 844 × 390 and 390 × 844 and checked that cancellation closes the LAN listener. The browser test used independent desktop and emulated mobile Chrome contexts on the same laptop. It read the actual QR pixels, opened the Wi-Fi URL, rejected a second pairing, selected the Obsidian and returned to the 911, entered and exited phone fullscreen, started the 911, operated simultaneous steering and gas, slid to brake, cancelled touch, changed the camera, toggled sound, paused and resumed. It requested an early handoff between the real Valdora and Celestial Divide drivers, then checked acceleration, phone-page reload, reconnect and disconnect pause. Screenshots go to `output/playwright/phone/`. A separate physical handset, network latency over Wi-Fi and inbound firewall access from another device still need a real-device check.
