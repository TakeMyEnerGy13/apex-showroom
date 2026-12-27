# APEX

[![A copper Bugatti Chiron Pur Sport in the APEX showroom](docs/showroom.webp)](docs/demo.mp4)

[Watch the walkthrough](docs/demo.mp4) · [Model data](docs/models.md) · [Artwork and credits](docs/artwork.md)

APEX is an interactive showroom for six performance cars. Each shift sends the current car out of frame, moves the adjoining studio into view and raises a new metal sign behind the arriving car. Scroll down for a closer look at the car, the front wheel and the view from behind. Drive through the tunnel to reach the garage.

## Run locally

Use Node.js 22.12 or later and npm. The site has no runtime package dependencies.

```sh
npm ci
npm run dev -- --port 5187
```

Open [the showroom](http://127.0.0.1:5187/). For a production build, run `npm run build` and serve the contents of `dist` over HTTP. The assets use relative paths so the same build works under a subdirectory.

## Controls

| Action | Mouse and touch | Keyboard |
| --- | --- | --- |
| Change car | Use the side arrows or swipe across the car | ← and → |
| Jump to a model | Tap a number or drag the gear knob | 1 through 6 |
| Enter the tunnel | Select Explore or scroll down | ↓ or Page Down |
| Move the camera | Scroll, swipe vertically or select Next view | ↑, ↓, Page Up, Page Down |
| See the rear | Advance to the final camera stop | End |
| Return to the studio | Select Back to showroom | Home or Escape |
| Choose from all six | Select Garage, or Drive to garage from the rear view | In the garage, use the arrows and Enter. Escape closes it. |

The site follows the system setting for reduced motion. The fullscreen control appears where the browser supports it.

## Verification

```sh
npx playwright install chromium firefox webkit
npm test -- --browser=all --workers=3
npm run test:dist
```

The Playwright suite checks the timing and geometry of the transitions, the gear selector, quick repeated selections, responsive layouts, the garage, the tour, keyboard access and recovery from an image download error. The production check runs TypeScript, builds the site, serves it under `/apex-showroom/`, checks the 26 image resources and exercises touch drag and tap on an emulated phone.

## How it works

- [The stage](src/stage.ts) keeps the room, lettering, bodywork, wheels, lighting and floor reflection on separate planes. [The motion timeline](src/main.ts) coordinates them with the instruments.
- [Canvas lettering](src/lettering.ts) uses custom outlines, a brushed surface and pre-rendered shadows. Each letter and its reflection share a vertical track.
- [The tour](src/tour.ts) maps scroll positions to [camera compositions](src/camera.ts). It uses layered 2D imagery and a separate rear view for each car. The experience is silent.

The [motion study](PLANS.md) takes its opening rhythm from [WebLoved’s car dealership concept](https://www.youtube.com/shorts/MXitpR24-uA). Interaction references from Open UI include the [Bevel picker](https://github.com/21ar/open-ui/blob/main/guides/references/1641945550/DESIGN.md) for drag distance, [Apple’s style carousel](https://github.com/21ar/open-ui/blob/main/guides/references/1540973130/DESIGN.md) for synchronised colour changes and [Ferrari Luce](https://github.com/21ar/open-ui/blob/main/guides/references/3325970406/DESIGN.md) for instrument transitions.

This is an independent design study. The automakers have no affiliation with the project.
