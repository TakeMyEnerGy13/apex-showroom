# APEX performance comparison

[The approved build](https://github.com/TakeMyEnerGy13/apex-showroom/tree/f9831c987a878a0d8a98a289fa89d86f118bbf81) and the optimized build use the same six GLB files. The first visit now loads the Bugatti alone. Moving the pointer between garage bays redraws the moving cars and reuses the other viewports at their native pixel size.

![Desktop comparison with the Mercedes-AMG GT R, scene selector and measured performance](comparison.png)

## Measurements

Chrome 159.0.8154.113 ran on Windows with an AMD Radeon RX 7800 XT via ANGLE D3D11. The viewport was 1440 × 900 CSS pixels, with a 2160 × 1350 WebGL buffer and 4× MSAA. The two production builds ran on the same local HTTP server. Each run used a fresh browser profile. The [ten runs](measurements.json) alternate the order of the builds between pairs. Values below are medians of five runs per build. MB uses decimal units.

| Metric | Approved | Optimized |
| --- | ---: | ---: |
| Navigation to first interactive car | 1.94 s | 1.55 s |
| GLB requests after 5.35 s without input | 6 | 1 |
| GLB payloads at that point | 14.76 MB | 2.04 MB |
| ArrayBuffer and external string storage at that point | 44.45 MB | 5.63 MB |
| Same storage after visiting the garage and closing it | 44.45 MB | 38.88 MB |
| WebGL draws per frame, AMG rotation | 220 | 80 |
| WebGL submission time per frame, AMG rotation | 0.90 ms | 0.60 ms |
| GPU time per frame, AMG rotation | 0.667 ms | 0.668 ms |
| WebGL draws per frame, garage hover | 645 | 71 |
| Triangles submitted per frame, garage hover | 2,477,473 | 997,840 |
| GPU time per frame, garage hover | 1.989 ms | 0.556 ms |
| GPU time per frame, garage hover, 95th percentile | 2.445 ms | 0.686 ms |
| Total WebGL submission time for the three shifts | 399 ms | 247 ms |
| Total GPU time for the three shifts | 693 ms | 646 ms |
| New WebGL frames in a 650 ms idle window | 0 | 0 |

The orbit produced 344 renders in a 5.7 s turn in both builds. Per-frame GPU timings varied across shifts. Going to AMG took 1.718 → 1.774 ms, McLaren took 1.706 → 2.373 ms and the return to Bugatti took 1.307 → 2.535 ms. The timeline skips redundant draws after the car settles. Median GPU time summed over the entire interaction sequence after startup was 1,540 → 1,304 ms. The median of the single longest GPU sample in the three shifts was 15.02 → 36.83 ms. The timer can include contention with other GPU work. It does not measure displayed frame cadence.

### Animation and hardware acceleration

[Additional timing samples](timing.json) were recorded separately from the WebGL queries. Chrome ran three shifts, an AMG turn and a garage focus change once per viewport and build. At 1440 × 900 the browser issued about 60 animation callbacks per second in both builds. At 2560 × 1440, with a 3200 × 1800 drawing buffer, the first switch to AMG had a gap of 66.7 ms in the approved build and 83.3 ms in the optimized build. The longest interval in the remaining actions was 17.1 ms. In a separate 2560 × 1440 test with a single Chrome window the first shift showed a 67 ms interval. Each of three successive page loads in that window had a longest rounded interval of 17 ms during the shift. A browser trace placed the initial pause in GPU raster work for the incoming background. These measurements track `requestAnimationFrame` intervals. Displayed frame rates can differ.

With software rendering in Chromium (SwiftShader, 1024 × 640), a full-size rotation step still took roughly 600 ms in both builds. Changing the garage selection took 1,244 → 297 ms. These are medians of ten actions with reduced motion and a synchronous one-pixel readback. This is a stress test of the CPU rendering path. It cannot predict performance on an integrated GPU or a phone.

### Windows memory and CPU time

[Six separate sessions](windows.json) measured Chrome with one tab, without the WebGL instrumentation or forced garbage collection. Each run used a new browser instance. The medians below use three runs per build.

| Metric | Approved | Optimized |
| --- | ---: | ---: |
| Private working set with a blank tab | 121.88 MB | 121.66 MB |
| First car, after 5.35 s without input | 327.28 MB | 233.62 MB |
| All six cars visible in the garage | 410.41 MB | 393.70 MB |
| Back in the studio after visiting the garage | 417.90 MB | 400.33 MB |
| CPU time, 1.5 s idle | 13 ms | 12 ms |
| CPU time, Chiron rotation in a 5.9 s window | 1,413 ms | 1,132 ms |
| CPU time, three changes of garage focus | 1,196 ms | 521 ms |

[The Windows script](../../scripts/profile-windows.mjs) queries [Chrome process IDs and CPU time](https://chromedevtools.github.io/devtools-protocol/tot/SystemInfo/#method-getProcessInfo) and [Windows process counters](https://learn.microsoft.com/en-us/windows/win32/wmisdk/accessing-wmi-preinstalled-performance-classes). All seven processes in each isolated browser were included. The [private working set](https://learn.microsoft.com/en-us/archive/msdn-magazine/2012/windows-8-special-issue/javascript-managing-memory-in-windows-store-apps) counts private resident pages. It includes Chrome itself and excludes shared pages and dedicated GPU memory. The table shows snapshots, so transient peaks during loading can be higher. CPU time sums work across threads. Wall time and CPU time are separate measurements.

### First-use trade-off

The first keyboard jump to AMG started its animation after 67 ms, up from 30 ms locally. All six garage cars were ready after 186 ms, up from 44 ms. The previous car stays visible while a new model loads. Hover or focus can start a request early, and the drive to the garage starts loading during the exit animation. Data Saver suppresses speculative requests.

In [four extra runs](network.json) Chrome limited the connection to 20 Mbit/s down with 60 ms latency and applied 4× CPU throttling. Initial readiness was 2.11–2.23 s against 2.60–2.62 s. The last garage car appeared after 2.58 s against 100–103 ms after the same navigation sequence. The approved version already fetched the other cars in the background. Opening the garage directly, with more cars still to fetch, can take longer. These tests use the desktop GPU. Actual mobile hardware and battery consumption were not measured.

## Visual checks

The comparison read RGBA from the WebGL framebuffer at 1440 × 900 (DPR 1) and 390 × 844 (DPR 2), including resize, landscape, scrolling, six cars, garage focus, tunnel close-ups, 12 points in a shift and 10 points in a rotation. In 134 frame pairs, 2,872 of 267,433,030 pixels differed. No channel changed by more than 2 steps out of 255. Two independent runs of the approved build also showed up to two steps of variation. These numbers concern the 3D layer. Full-page screenshots in the comparison include typography and backgrounds.

The [tests](../../tests/performance.spec.ts) also compare the live triangle counts of each chassis, wheel and caliper with their GLB primitives. The original lighting, shadow map, mirror target, camera paths, render scale and antialiasing are retained.

## Rendering changes

- [Wheel batching](../../src/wheels.ts) follows [Three.js geometry merging](https://threejs.org/manual/pages/optimize-lots-of-objects.html). Separate groups preserve steering, wheel rotation and fixed calipers. A per-vertex index selects the original color, roughness and metalness. [The loader](../../src/vehicle.ts) repacks the surviving buffer views. Once the new arrays own the geometry, browsers with [ArrayBuffer.transfer](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer/transfer) can release the temporary download, embedded binary and decoded buffers immediately. Older browsers use garbage collection.
- [The garage](../../src/parking.ts) uses [FramebufferTexture](https://threejs.org/docs/pages/FramebufferTexture.html) to reuse unchanged viewport pixels on the GPU. It draws real geometry whenever the camera moves, updates the cache on scroll and resize and disposes textures on close. The cache uses up to about 3.35 MB of RGBA pixels at the tested desktop size, separate from JS memory.
- [The studio](../../src/studio.ts) prepares both car and tunnel reflection shaders alongside the main materials, shares transforms across the two cameras and skips redundant [shadow passes](https://threejs.org/manual/pages/shadows.html). The renderer keeps the existing [on-demand behavior](https://threejs.org/manual/pages/rendering-on-demand.html). The browser now chooses the GPU using its [default power preference](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/getContext).
- [Startup](../../src/main.ts) checks WebGL 2 support and starts the first model before creating the studio. Removing the separate fetch preload fixed a second full download observed in WebKit. All three tested browser engines requested the first GLB once.

## Reproduce

Install the dependencies with `npm ci`. Use a local Chrome installation for the profiling commands. To assemble the viewer from this revision in a fresh checkout, use PowerShell in the repository root. The reference worktree is detached from the active branch.

```powershell
git worktree add --detach .artifacts/reference f9831c987a878a0d8a98a289fa89d86f118bbf81
npm --prefix .artifacts/reference ci
npm --prefix .artifacts/reference run build
npm run build
New-Item -ItemType Directory -Force .artifacts/ab/before, .artifacts/ab/after
Copy-Item .artifacts/reference/dist/* .artifacts/ab/before -Recurse -Force
Copy-Item dist/* .artifacts/ab/after -Recurse -Force
Copy-Item docs/performance/report.html .artifacts/ab/index.html
Copy-Item docs/performance/measurements.json, docs/performance/network.json, docs/performance/windows.json, docs/performance/timing.json .artifacts/ab/
python -m http.server 5188 --bind 127.0.0.1 --directory .artifacts/ab
```

With the server running, use another terminal in the same directory. The report displays the recorded measurements above. The following commands capture fresh frames and save separate JSON profiles.

```powershell
$before = "http://127.0.0.1:5188/before/"
$after = "http://127.0.0.1:5188/after/"
$env:SCREENSHOTS = "gallery"
node scripts/compare-frames.mjs $before $after .artifacts/ab/screens
$env:SCREENSHOTS = ""
node scripts/compare-frames.mjs $before $after .artifacts/diff-final-phone 390x844 2
Copy-Item .artifacts/diff-final-phone/frames.json .artifacts/ab/screens/mobile.json
$env:APEX_MEMORY = "1"
node scripts/profile.mjs $before .artifacts/original.json 1440x900 1
node scripts/profile.mjs $after .artifacts/optimized.json 1440x900 1
```

Open [the viewer](http://127.0.0.1:5188/). Select a model from the title, choose a view and drag the slider. Enlarge the comparison for a closer look. To repeat the throttled runs, clear `APEX_MEMORY` and set `APEX_CPU_RATE=4` and `APEX_MBPS=20`. All measurements run outside the production bundle. The optional process comparison requires Windows and PowerShell 7 with access to local performance counters.

```powershell
node scripts/profile-windows.mjs .artifacts/browser-final.json $before $after $after $before $before $after
```

The [profiler](../../scripts/profile.mjs) groups synchronous WebGL calls from the first clear or draw until the next microtask. It times that submission window on the main thread. The [GPU timer](https://developer.mozilla.org/en-US/docs/Web/API/EXT_disjoint_timer_query) reports elapsed time asynchronously. Missing GPU samples remain empty. All ten primary runs had complete timers and no disjoint samples. Timings include instrumentation overhead and exclude most DOM and compositor work. Chrome reports backing storage after forced garbage collection. It excludes GPU allocations and other parts of the tab's memory footprint.

The sequence uses the keys 4, 6 and 1, with a complete rotation and two tunnel camera stops on AMG. It then opens the garage and targets AMG, McLaren and Ferrari. The [pixel comparison](../../scripts/compare-frames.mjs) runs independently with a retained framebuffer and controlled animation clocks.
