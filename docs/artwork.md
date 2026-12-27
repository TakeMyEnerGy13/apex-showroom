# APEX model credits

All six models are adaptations of [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) works. The [credits page](../public/credits.html) is available from the garage. Each GLB retains the author, licence, original title, source URL and change notice under `asset.extras`.

| Runtime asset | Original model | Artist | Download size |
| --- | --- | --- | ---: |
| [chiron.glb](../public/models/chiron.glb) | [20' Bugatti Chiron PurSport (Shinobi Collection)](https://sketchfab.com/3d-models/20-bugatti-chiron-pursport-shinobi-collection-ec42872c0e974f0087af9fe113c34e67) | [Crxw,_](https://sketchfab.com/crxwdesign) · [@crxw._](https://www.instagram.com/crxw._/) | 2.26 MB |
| [sf90.glb](../public/models/sf90.glb) | [ferrari sf90](https://sketchfab.com/3d-models/ferrari-sf90-af940e71d82b4887a8281fd78f3ec627) | [theo9728](https://sketchfab.com/theo9728) | 1.53 MB |
| [gt3.glb](../public/models/gt3.glb) | [Porsche 911 GT3](https://sketchfab.com/3d-models/porsche-911-gt3-78d5c47ab2554c2592b7e499179a0792) | [ChevroletSS](https://sketchfab.com/ChevroletSS) | 1.34 MB |
| [amg.glb](../public/models/amg.glb) | [Mercedes-Benz AMG GT-R (2017)](https://sketchfab.com/3d-models/mercedes-benz-amg-gt-r-2017-2c21b97ff3dc4fc3b1ef9e4bb0164318) | [SimonStrikesBack](https://sketchfab.com/SimonStrikesBack) | 0.49 MB |
| [svj.glb](../public/models/svj.glb) | [Lamborghini Aventador SVJ SDC ( FREE )](https://sketchfab.com/3d-models/lamborghini-aventador-svj-sdc-free-784e4656aca649cca55d6b18740a19b2) | [SDC PERFORMANCE™️](https://sketchfab.com/3Duae) | 1.64 MB |
| [765lt.glb](../public/models/765lt.glb) | [Mclaren-765lt ( With Windows ) V2](https://sketchfab.com/3d-models/mclaren-765lt-with-windows-v2-cc1876d0179b42aeb31e004c01a857da) | [Sloftm_Carz](https://sketchfab.com/SLBofficial) | 3.66 MB |

The first five models came through the [Objaverse archive](https://huggingface.co/datasets/allenai/objaverse). The McLaren came through [AutoSphere](https://github.com/vip007vishal/AutoSphere/blob/HEAD/mclaren-765lt___with_windows__v2.glb). The individual licences and original Sketchfab pages above apply to the source models.

## Changes

- The six cars use metres, Y up, nose along +Z and a common ground plane. Their source meshes have been regrouped into a chassis and four independently positioned wheel assemblies. The wheels, tyres, brake discs and calipers are custom geometry. Each steering hub carries both a rolling wheel and a fixed caliper. The chassis can pitch independently of the hubs.
- The Bugatti has revised fenders, a new fixed rear wing, a perforated grille finish and custom trim. Its headlight lenses are separate from the tinted windshield. The Ferrari has corrected mirrored panel orientation. The McLaren has resurfaced roof panels, repaired panel seams and rear glass fitted to the original curves.
- Finishes were rebuilt for the showroom. Geometry is quantized and compressed with [gltfpack](https://github.com/zeux/meshoptimizer/tree/master/gltf) using `EXT_meshopt_compression`. Three.js supplies the matching decoder. The GLBs are self-contained. No geometry, textures or decoders are fetched from third parties at runtime.
- The models are artistic interpretations. Trim, wheel design, paint and other details can differ from factory cars. [Performance figures](models.md) describe their real-world counterparts.

## Other artwork

The still studio walls and garage backgrounds were made with OpenAI ImageGen during the [initial design study](study/artwork.md). The front and rear cutouts and the earlier tunnel from that study are archived outside `public`. No frames of the reference video are included in the website.

The APEX mark, metallic lettering, studio lighting, tunnel, contact shadows, planar reflections and motion are composed in code. The manufacturer emblems come from [Car Logos Dataset v2.9.0](https://github.com/filippofilip95/car-logos-dataset/tree/v2.9.0/logos/optimized). They identify the makes shown and remain the property of their respective owners. [Manrope](https://github.com/googlefonts/manrope) is bundled with its [SIL Open Font License](../public/fonts/OFL.txt).
