# Showroom

Goal — an independent, full-screen 3D car showroom for desktop and mobile in a dedicated GitHub repository. The [opening sequence](https://www.youtube.com/shorts/MXitpR24-uA) sets the visual and motion targets.

## Ferrari SF90 surface refit

- [x] Reproduce the glass and body defects at matched angles and isolate their cause in the source meshes or materials.
- [x] Repair the glazing, intake surrounds, wheel arches and rear corners of the SF90. Retain the independent running gear and the other six cars.
- [x] Check the compressed Ferrari in the showroom and the focused geometry test. Prepare matched views for GitHub review.

## Open on car 07 and publish to ChatGPT Sites

- [x] Enter through the Lada studio by default and keep the original gear order and direct links.
- [x] Check the initial load, active gear and adjacent transitions in Chrome. Build the production site.
- [x] Publish the static build to private ChatGPT Sites and sync the change to the GigaChat branch.

## GigaChat racing Zhiguli

- [x] Preserve the optimized six-car build at `6b3cb32` and start a separate branch. Keep the 3D interaction, shadows, resolution and on-demand loading.
- [x] Choose a licensed classic sedan, prepare a detailed racing version with independent wheels, a GigaChat wrap, number 07 and a new studio.
- [x] Integrate gear seven, transitions, garage, camera stops, car data and credits.
- [x] Verify the Lada GLB, gear selector, wraparound and desktop and mobile garage. The production build and six focused browser checks passed. The [showroom clip](docs/lada/drive.mp4) captures the 765LT transition, full orbit and tour.

## Performance pass

- [x] Freeze the approved version at `f9831c9`. Verify the original production archive, preserve a source archive and work on a separate feature branch.
- [x] Profile cold start, background requests, static frames, car changes, orbit, tunnel and garage. Count actual WebGL passes and measure time where supported.
- [x] Reduce redundant rendering and loading. Keep the six GLBs, full model detail, image resolution, lighting, reflection, shadow quality and interaction paths.
- [x] Compare the original and new builds in the same browser with matched camera positions, pixel checks and repeated measurements. Provide a local comparison and a reproducible procedure.
- [x] Check small-screen scrolling against a fresh garage render and measure first-use tunnel frame times. Refresh cached pixels after scrolling and warm up the mirror shader.
- [x] Measure Windows private working set and CPU time across independent Chrome profiles. Release temporary buffers after decoding, then repeat measurements. Skip model requests without WebGL 2.
- [x] Re-run the comparison on the final production builds and verify the downloadable archive. Record frame timing on a second viewport and the software rendering path.
- [x] Verify TypeScript, the production build and the browser suite. Use a separate performance branch for review against the preserved branch.

## Surface quality revision

- [x] Reproduce the broken highlights on the blue AMG GT R. Compare the paint meshes, normals, reflections and silhouette of all six cars at matching angles.
- [x] Select or rebuild a detailed, licensed AMG with smooth panels, clean arches, lights, grille, trim and rolling wheels. Guard the body mesh quality independently of wheel detail.
- [x] Refine the other five bodies, materials and lighting where the comparisons reveal defects. Inspect orbits, close-ups, shifts and moving reflections.
- [x] Verify desktop and mobile layouts, production assets, automated tests and frame timings. Capture the updated walkthrough and comparison for the feature branch and PR #1.

The [AMG comparison](docs/amg-before-after.webp) uses the same camera at 1540 × 900. At `b11a80e`, 54.7% of the paint area was on triangles spanning more than 20 cm. The 2,048 triangles in the paint material were masked by the overall count including the four wheels. The new Mercedes has 145,852 paint triangles. On three strips across the visible door, the peak change in surface normal over 2 cm fell from 1.00° to 0.28°. The production check covers both doors.

The other five cars have refined surface normals, wheel assemblies and trim. Close-ups revealed clearance issues on the Bugatti fenders and Mercedes splitter. The revised arches, axle positions and suspension travel were checked against the tyres. The 390 × 844 orbit check sampled every three degrees. The tightest horizontal margin was 10 CSS pixels. The six [production models](docs/artwork.md) total 14,757,476 bytes.

In Chrome on a Radeon RX 7800 XT at 1440 × 900, two cycles through the cars averaged 60 animation callbacks per second with cached assets. The garage opening averaged 59. After the first cycle, the renderer held 394 geometries, seven textures and 32 programs. The second cycle ended with the same counts. These measurements are specific to the test machine.

The 84 Playwright cases passed across Chromium, Firefox and WebKit. All 28 also passed in installed Chrome. Production verification covers all six assets and emulated Pixel 7 touch controls. The 43-second [walkthrough](docs/demo.mp4) starts with the Mercedes orbit and wheel close-up, then shows the car changes, tunnel and garage.

## Real-time 3D revision at `b11a80e`

The previous build at `be4f7af` used photographic car cutouts and does not meet the depth and motion brief. The approved renderer is Three.js. Keep the six-position selector, direct switching, scrolling tour and garage.

- [x] Review the existing cutouts, animation paths and tests. Confirm the engine choice with the owner.
- [x] Select six detailed licensed source models, preserve the originals outside the runtime and audit geometry, material slots and wheel placement.
- [x] Prepare optimized GLBs in metres, with an upright body, separate rolling wheels and identifiable finishes. Preserve authorship, attribution, interiors, brakes and trim.
- [x] Render the same car from all perspectives with a movable camera, studio reflections, moving shadows, a reflective floor and physically based materials.
- [x] Animate departures, arrivals, steering, wheel rotation and body pitch. Make the orbit discoverable and integrate the full tour, drive away and garage.
- [x] Compare real frames from several angles, check contacts, materials and movement in the browser, and profile frame times and memory.
- [x] Verify desktop and phone layouts, input, reduced motion, build and assets. Run the production checks in a fresh checkout of the Git index with dependencies installed from the lock file.
- [x] Record a [full 3D walkthrough](docs/demo.mp4) with the six cars, 360° orbit, tunnel stops and garage. Verify both video files.

The review branch is `feature/cinematic-showroom` in [PR #1](https://github.com/TakeMyEnerGy13/apex-showroom/pull/1). Merging and deployment remain with the owner.

### Placement and lighting

One car at rest and at most two during a shift. Use metres, Y up, floor at Y = 0. Keep wheel centres on the axles, tyres tangent to the floor, glass and clearcoat distinct. Direct lighting and reflections should travel over the curved body with the camera. The front three-quarter view should retain the reference framing while a drag should expose the sides, roof, rear and unseen half of the vehicle. Use the existing colour and typography study below. Check the motion on the host GPU at 1440 × 900 and on narrow viewports.

### Browser observations at `b11a80e`

The test run passed all 81 Playwright cases across Chromium, Firefox and WebKit and the same 27 cases in installed Chrome. Production checks passed in both Chromium and Chrome under the `/apex-showroom/` path.

The manual orbit, shift from the rear view, garage and return to the Chiron were checked in the in-app browser. At 1440 × 900 on a Radeon RX 7800 XT, the final Chrome run averaged 60 animation callbacks per second across two cycles of the six cars. The renderer reported 250 geometries, seven textures and 29 shader programs after each cycle. This measures the test machine with cached assets. The phone checks use browser emulation.

McLaren panel seams were welded and checked under an unlit inspection material. The final model retains brake disc perforations. Projection checks at three-degree intervals covered full rotations at 390 × 844. The six GLBs total 10,919,280 bytes.

## Initial study at be4f7af

- [x] Inspect the host project, isolate the new repository and set verification scope.
- [x] Check the opening sequence frame by frame and plan the layout and motion.
- [x] Produce local artwork, check model specifications and prepare optimized assets.
- [x] Build the scene transitions, navigation and model exploration.
- [x] Check the three tour stops and improve frame times by drawing the lettering texture and shadows once.
- [x] Test motion, keyboard, touch, loading, reduced motion and responsive layouts in a browser. Refine against the reference.
- [x] Check TypeScript, the production build under a subdirectory and all 63 Playwright cases across Chromium, Firefox and WebKit.
- [x] Record the six cars, camera stops and garage in a [24-second walkthrough](https://github.com/TakeMyEnerGy13/apex-showroom/blob/be4f7af/docs/demo.mp4).
- [x] Check the diff, push the feature branch and open [PR #1](https://github.com/TakeMyEnerGy13/apex-showroom/pull/1) for review. Leave merging and deployment to the owner.

### Original art direction

The hero is a studio photograph with an interactive stage. A stationary dashboard frames six cars. Keep the vehicle, its shadow, the wall lettering and its reflection on separate planes. Moving the car should reveal solid letters behind the roofline. An illuminated seam travels across the floor to join different studios.

```text
 APEX                               Fullscreen   Garage
                     maker emblem
      C      H      I      R      O      N
  ‹             three-quarter car                    ›
                 reflected lights
 Model + explore       H gate        power   time   speed   torque
```

Use graphite #101114, brushed steel #879098, copper #EC702A, pale stone #E8E2D9, racing red #BE1C20 and porcelain #F6F7F9. Vary each room with its car. Use sculpted condensed capitals for the wall, a wide geometric face for the vehicle name and legible sans-serif numerals for the instruments. On small screens the car retains its full silhouette and the selector sits within thumb reach.

The 5–8 second transition in the reference sets the rhythm. The outgoing car moves first. The letters sink in sequence, a second studio glides in, the new car brakes near the center and the new lettering rises behind it. The emblem and instruments settle last. Test the reverse direction, short drags and repeated commands.
