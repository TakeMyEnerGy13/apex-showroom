# Showroom

Goal — an independent, full-screen car showroom for desktop and mobile in a dedicated GitHub repository. The [opening sequence](https://www.youtube.com/shorts/MXitpR24-uA) sets the visual and motion targets.

- [x] Inspect the host project, isolate the new repository and set verification scope.
- [x] Check the opening sequence frame by frame and plan the layout and motion.
- [x] Produce local artwork, check model specifications and prepare optimized assets.
- [x] Build the scene transitions, navigation and model exploration.
- [x] Check the three tour stops and improve frame times by drawing the lettering texture and shadows once.
- [x] Test motion, keyboard, touch, loading, reduced motion and responsive layouts in a browser. Refine against the reference.
- [x] Check TypeScript, the production build under a subdirectory and all 63 Playwright cases across Chromium, Firefox and WebKit.
- [x] Record the six cars, camera stops and garage in a [24-second walkthrough](docs/demo.mp4).
- [x] Check the diff, push the feature branch and open [PR #1](https://github.com/TakeMyEnerGy13/apex-showroom/pull/1) for review. Leave merging and deployment to the owner.

## Art direction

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
