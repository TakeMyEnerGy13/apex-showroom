# APEX

[![A copper Bugatti Chiron Pur Sport in the APEX showroom](docs/showroom.webp)](docs/demo.mp4)

[Watch the walkthrough](docs/demo.mp4) · [Compare the Mercedes bodywork](docs/amg-before-after.webp) · [Performance comparison](docs/performance/README.md) · [Model data](docs/models.md) · [Artwork and credits](docs/artwork.md)

APEX is a real-time Three.js showroom. Drag the car to orbit it, tap 360° for a full turn, or pick a gear to change cars. The outgoing car accelerates, the next one turns in and settles under braking. Each has a separate chassis, four rolling wheels, steering hubs and brake calipers.

Explore follows the same 3D model into a light tunnel. The camera approaches the front axle, travels along the side and settles behind the rear lights. Drive away to see all seven cars in the garage.

## Car 07 · Lada 2105 VFTS

[![The GigaChat Racing 2105 in the seventh studio](docs/lada/hero.webp)](docs/lada/drive.mp4)

[Watch the transition and orbit](docs/lada/drive.mp4) · [Open the local room](http://127.0.0.1:5187/?car=lada) · [View the wrap artwork](docs/lada/livery.svg)

This independent rally concept pairs a VAZ-2105 shell with riveted arches, a roll cage and a custom GigaChat livery. Tilt the view as you turn the car to see the bonnet and roof graphics. Choose **Explore** to inspect the wheels and rear.

## Run locally

Use Node.js 22.12 or later, npm and a browser with WebGL 2 enabled. Hardware acceleration is recommended. Three.js is the only production dependency.

```sh
npm ci
npm run dev -- --port 5187
```

Open [the showroom](http://127.0.0.1:5187/). For a production build, run `npm run build` and serve the contents of `dist` over HTTP. The assets use relative paths so the same build works under a subdirectory.

## Controls

| Action | Mouse and touch | Keyboard |
| --- | --- | --- |
| Change car | Use the side arrows or swipe the wall above the car | ← and → |
| Look around | Drag the car horizontally and vertically, or tap 360° | Tab to Rotate car and press Enter |
| Restore the camera | Tap the reset arrow | Escape |
| Jump to a model | Tap a number or drag the gear knob | 1 through 7 |
| Enter the tunnel | Select Explore or scroll down | ↓ or Page Down |
| Move the camera | Scroll, swipe vertically or select Next view | ↑, ↓, Page Up, Page Down |
| See the rear | Advance to the final camera stop | End |
| Return to the studio | Select Back to showroom | Home or Escape |
| Choose a car | Select Garage, or Drive to garage from the rear view | In the garage, use the arrows and Enter. Escape closes it. |

With reduced motion enabled, model and camera changes are immediate. The 360° control switches to a rear view and back. The fullscreen control appears where the browser supports it.

## Verification

```sh
npx playwright install chromium firefox webkit
npm test -- --browser=all --workers=3
npm run test:dist
```

The Playwright suite exercises orbit and reset, transitions, the gear selector, rapid selections, narrow and wide layouts, the garage, the tour, keyboard access, reduced motion and error recovery. Frame checks read the WebGL canvas in the test browser. A separate test checks that the body panels clear the tread on all 28 wheels at rest, while steering and as the suspension moves.

The production check runs TypeScript and Vite, decodes all seven GLBs and verifies panel density, paint shading data, scale, axle locations, tyre contact and stationary calipers. It also samples the surface normals along both Mercedes doors to catch sudden bends in reflections. It then opens the build under `/apex-showroom/`. It verifies locally served assets, the credits link, both ends of each car and touch controls on an emulated Pixel 7. Set `APEX_CHROME=chrome` to run that check in an installed Chrome browser.

For a single model, run `npm run build` followed by `node scripts/verify-build.mjs lada`. This checks the selected GLB’s geometry and credits. The Playwright test `opening the Lada alone` checks the decoded texture and UVs in WebGL.

## How it works

- [The studio](src/studio.ts) renders one active [vehicle](src/vehicle.ts) with physically based finishes, [graduated studio lights](src/lighting.ts), real-time shadow maps and a second [camera below the floor](src/floor.ts) for reflections. The chassis can pitch without lifting the tyres off the ground.
- [The motion timeline](src/main.ts) links the car's path, steering, rolling distance, suspension and lights to the incoming room, selector and instruments. The renderer rests when the scene is still.
- [The tour](src/tour.ts) maps scroll input to a [perspective camera](src/camera.ts) and a [modelled tunnel](src/tunnel.ts). [Garage views](src/parking.ts) reuse the same renderer and geometry in seven separate viewports.
- The walls and garage backgrounds are still artwork. [The sign](src/lettering.ts) uses custom outlines, brushed shading and a moving reflection. All cars, including the garage previews, use local GLBs. The site is silent.

The showroom opens on the GigaChat Racing Lada 2105 VFTS (3.22 MB including the livery), with gear 7 engaged. The next gear wraps to the Bugatti in slot 1 and the previous gear selects the McLaren in slot 6. Direct links such as `?car=chiron` still open the chosen vehicle. The seven GLBs total 18.91 MB. Hovering over or focusing a gear or arrow starts loading its car. The garage loads the collection. Data Saver defers speculative requests until selection. The assets, decoder and font are served locally. The [credits](docs/artwork.md) identify each model, artist, licence and adaptation.

[The performance report](docs/performance/README.md) covers the original six-car builds and includes the before and after measurements, first-use delays, visual checks and the commands to reproduce them. When running the browser suite with software rendering, use `npm test -- --browser=all --workers=1` to avoid contention between test workers.

The [motion study](PLANS.md) takes its opening rhythm from [WebLoved’s car dealership concept](https://www.youtube.com/shorts/MXitpR24-uA). Interaction references from Open UI include the [Bevel picker](https://github.com/21ar/open-ui/blob/main/guides/references/1641945550/DESIGN.md) for drag distance, [Apple’s style carousel](https://github.com/21ar/open-ui/blob/main/guides/references/1540973130/DESIGN.md) for synchronised colour changes and [Ferrari Luce](https://github.com/21ar/open-ui/blob/main/guides/references/3325970406/DESIGN.md) for instrument transitions.

This is an independent design study. The automakers have no affiliation with the project.
