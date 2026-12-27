# APEX model credits

All seven models are adaptations of [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) works. The [credits page](../public/credits.html) is available from the garage. Each GLB retains the author, licence, original title, source URL and change notice under `asset.extras`.

| Runtime asset | Original model | Artist | Paint triangles | Download size |
| --- | --- | --- | ---: | ---: |
| [chiron.glb](../public/models/chiron.glb) | [20' Bugatti Chiron PurSport (Shinobi Collection)](https://sketchfab.com/3d-models/20-bugatti-chiron-pursport-shinobi-collection-ec42872c0e974f0087af9fe113c34e67) | [Crxw,_](https://sketchfab.com/crxwdesign) · [@crxw._](https://www.instagram.com/crxw._/) | 69,977 | 2.04 MB |
| [sf90.glb](../public/models/sf90.glb) | [ferrari sf90](https://sketchfab.com/3d-models/ferrari-sf90-af940e71d82b4887a8281fd78f3ec627) | [theo9728](https://sketchfab.com/theo9728) | 84,893 | 2.02 MB |
| [gt3.glb](../public/models/gt3.glb) | [Porsche 911 GT3](https://sketchfab.com/3d-models/porsche-911-gt3-78d5c47ab2554c2592b7e499179a0792) | [ChevroletSS](https://sketchfab.com/ChevroletSS) | 65,916 | 1.48 MB |
| [amg.glb](../public/models/amg.glb) | [Mercedes AMG gt](https://sketchfab.com/3d-models/mercedes-amg-gt-5c02e1f7520e4c2fbb6db7f3d505cdea) (exterior) and [Mercedes-Benz AMG GT-R (2017)](https://sketchfab.com/3d-models/mercedes-benz-amg-gt-r-2017-2c21b97ff3dc4fc3b1ef9e4bb0164318) (interior) | [Mi-tO](https://sketchfab.com/metehanyilmaz33) and [SimonStrikesBack](https://sketchfab.com/SimonStrikesBack) | 145,852 | 2.53 MB |
| [svj.glb](../public/models/svj.glb) | [Lamborghini Aventador SVJ SDC ( FREE )](https://sketchfab.com/3d-models/lamborghini-aventador-svj-sdc-free-784e4656aca649cca55d6b18740a19b2) | [SDC PERFORMANCE™️](https://sketchfab.com/3Duae) | 81,684 | 2.13 MB |
| [765lt.glb](../public/models/765lt.glb) | [Mclaren-765lt ( With Windows ) V2](https://sketchfab.com/3d-models/mclaren-765lt-with-windows-v2-cc1876d0179b42aeb31e004c01a857da) | [Sloftm_Carz](https://sketchfab.com/SLBofficial) | 160,299 | 4.57 MB |
| [lada.glb](../public/models/lada.glb) | [Vaz 2105 3D model](https://sketchfab.com/3d-models/vaz-2105-3d-model-ba4382d8e258434a942333fa91fff7d2) | [cherep.nikita2156](https://sketchfab.com/cherep.nikita2156) | 223,442 | 3.22 MB |

The triangle counts cover the `Paint` finish in each compressed GLB. The [build check](../scripts/verify-build.mjs) measures this material separately so the wheels, cabin and hardware cannot inflate the panel counts. The seven files total 17,974,028 bytes.

The sources for the first five cars and the Lada came through the [Objaverse archive](https://huggingface.co/datasets/allenai/objaverse). The McLaren came through [AutoSphere](https://github.com/vip007vishal/AutoSphere/blob/HEAD/mclaren-765lt___with_windows__v2.glb). The individual licences and original Sketchfab pages above apply to the source models.

## Changes

- All seven cars use metres, Y up, nose along +Z and a common ground plane. Their source meshes have been regrouped into a chassis and four independently positioned wheel assemblies. The wheels, tyres, brake discs and calipers are custom geometry. Each steering hub carries both a rolling wheel and a fixed caliper. The chassis can pitch independently of the hubs.
- The [Mercedes comparison](amg-before-after.webp) shows the same view at two stages. The new car combines Mi-tO’s AMG GT exterior and a refitted interior from SimonStrikesBack’s GT R. The APEX conversion includes the vertical grille bars, bumper vanes, projector details, splitter, side skirts, wing, rear diffuser and exhaust.
- The Bugatti has reshaped fenders and wheel arches, a new fixed rear wing, a perforated grille finish and custom trim. Its headlight lenses are separate from the tinted windshield. The Ferrari has corrected mirrored panels and refitted intake grilles. The Porsche and Lamborghini have revised axle placement and detailed air ducts. The McLaren has resurfaced roof panels, repaired panel seams and rear glass fitted to the original curves.
- The 2105 has a new [race wrap](lada/livery.svg), flared arches, side skirts, a front splitter, a rear wing and diffuser, twin exhausts, a roll cage, seat harnesses, lights and eight-spoke wheels. The UVs map the door graphics independently on each side so the logos read correctly from both sides. A 3072 × 2304 lossless WebP image is embedded with `EXT_texture_webp`. The round GigaChat motif follows the supplied design reference. The number 07 scheme is an independent concept without official sponsorship.
- Panel work includes reconnecting smooth edges, refining curved surfaces and smoothing normals locally while preserving creases. The wheel assemblies have sculpted spokes, machined edges, sidewall details, tread, rotor faces and separate calipers. Local occlusion in recesses comes from ray sampling during asset preparation and travels with the vertices. The camera, highlights, cast shadows and floor reflections update live.
- Finishes were rebuilt for the showroom. Geometry is quantized and compressed with [gltfpack](https://github.com/zeux/meshoptimizer/tree/master/gltf) using `EXT_meshopt_compression`. Three.js supplies the matching decoder. The GLBs are self-contained. No geometry, textures or decoders are fetched from third parties at runtime.
- The models are artistic interpretations. Trim, wheel design, paint and other details can differ from factory cars. [Performance figures](models.md) describe their real-world counterparts.

## Other artwork

The first six studio walls and garage backgrounds were made with OpenAI ImageGen during the [initial design study](study/artwork.md). The seventh room, [Box 07](../public/studios/box07.webp), is a new ImageGen backdrop. The front and rear cutouts and the earlier tunnel from that study are archived outside `public`. No frames of the reference video are included in the website.

The APEX mark, metallic lettering, studio lighting, tunnel, contact shadows, planar reflections and motion are composed in code. The first six manufacturer emblems come from [Car Logos Dataset v2.9.0](https://github.com/filippofilip95/car-logos-dataset/tree/v2.9.0/logos/optimized). The [Lada emblem](https://commons.wikimedia.org/wiki/File:Lada_company_logo_image.png) is displayed in white with the wordmark cropped out. The emblems identify the makes shown and remain the property of their respective owners. [Manrope](https://github.com/googlefonts/manrope) is bundled with its [SIL Open Font License](../public/fonts/OFL.txt).
