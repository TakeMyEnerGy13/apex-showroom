# Original artwork study

This page archives the pre-WebGL exploration. These car cutouts and the old tunnel are outside the build. See [current artwork credits](../artwork.md) for the live scene.

The front views, rear views, studio backdrops, garage bay and tunnel were created with the built-in OpenAI ImageGen tool for this independent design study. The WebP files in `public` are the runtime assets. There are no video frames from the reference in the site. The renders are illustrations of the cars and may differ in detail from production vehicles.

The front cutouts measure 1983 × 793 px, the rear cutouts 1672 × 941 px. Both preserve alpha. Each rear view used the corresponding front image as the visual reference. The rooms and the tunnel measure 1672 × 941 px. The garage uses a 1536 × 1024 px plate. FFmpeg encoded the original PNGs with libwebp, compression level 6 and quality 92 for the front views, 90 for the rear views, 85 for the studios and 89 for the tunnel and garage.

The APEX mark, metallic lettering, extrusions, reflections, contact shadows, lighting and motion are drawn or composed in code. The manufacturer emblems come from [Car Logos Dataset v2.9.0](https://github.com/filippofilip95/car-logos-dataset/tree/v2.9.0/logos/optimized). They identify the makes shown and remain the property of their respective owners. [Manrope](https://github.com/googlefonts/manrope) is bundled with its [SIL Open Font License](../../public/fonts/OFL.txt).

## Front view prompts

Substitute each description below for `CAR` in the following prompt. Use a transparent background.

> Use case: ads-marketing. Asset type: PHOTO, isolated full car cutout on actual alpha transparency, for compositing in a premium automotive showroom. WIDE LANDSCAPE 2.5:1.
>
> Primary subject: CAR.
>
> Automotive art direction: breathtaking real high-end car advertising photograph by a master of studio lighting. Authentic factory body, no modifications. Very premium sharp clear image. Exact side and front THREE-QUARTER view with the front of the car pointing RIGHT and slightly toward camera, rear on the LEFT. Camera positioned 36 degrees forward from the side of the car so we see both the nose and the full length of the near side in beautiful proportion. Camera height 68 cm, telephoto 72mm lens, horizontal, no tilt. No overhead view. Aggressive low wide stance, realistic tires planted on an invisible level plane. Entire car including tyres, mirrors, nose and rear inside the frame in a single shot. Car spans about 94 percent of image width. Centered.
>
> Light it as if in a luxurious dramatic photo studio at night: beautiful controlled long clean softbox highlights skimming the painted roof, glass and shoulder line following the curved metal, brilliant glints on deep high gloss multilayer paint, rich deep shadows with just enough detail, dark tinted windows, precise rims and brakes, photographic material detail. Make it an irresistibly beautiful, powerful, tangible and expensive object. Lit LED signature headlights, pin-sharp but no glow beyond the body. No human, no license plate, no slogans, no type or graphics outside the car, no stray objects, no pedestal. Transparent cutout with crisp edges, absolutely NO ground, NO floor, NO ground shadow, NO mirrored reflection under vehicle. NOT an illustration, not toy, not flat, not sketch, not stylized. Just the automobile.

### [chiron.webp](./cars/chiron.webp)

one highly accurate 2021 BUGATTI CHIRON PUR SPORT hypercar finished in lustrous, saturated metallic tangerine COPPER ORANGE, visible black carbon fiber lower body, black skirts and splitter, black wheels, horseshoe grille with the distinctive red 16, fixed black rear wing, accurate characteristic C curve, four crisp white rectangular LED facets per headlight, orange upper hood and doors, black roof. The car is orange and black. The front is at the RIGHT

### [gt3.webp](./cars/gt3.webp)

one highly accurate PORSCHE 911 GT3 992.1 touring the track, standard 992 GT3 body WITH fixed swan-neck rear wing. Rich glossy bright turquoise Miami Blue body, two dark vents on front hood, satin black double spoke forged wheels with bright red brake calipers and gray rotors. Traditional Porsche round headlights, small original hood crest. No stripes. Iconic 911 silhouette. The front is at the RIGHT

### [gtb.webp](./cars/gtb.webp)

a single highly accurate Ferrari 296 GTB coupe (NOT convertible) in intensely rich luminous candy lacquer Rosso Corsa racing red. Black forged five split-spoke wheels with yellow brake calipers, red roof and black diffuser, small yellow Ferrari shields on fenders, curved sculpted red flying buttresses behind side windows, distinct 296 LED headlights. No stripes. The front is at the RIGHT

### [amg.webp](./cars/amg.webp)

one highly accurate Mercedes-AMG GT R PRO (C190 GT R PRO from 2019). Rich, lustrous deep metallic electric blue body with black aerodynamic trim, black carbon roof and fixed rear wing, black multi-spoke Y-shaped forged wheels and yellow brake calipers. Traditional dramatic Mercedes-Benz star and vertical chrome bars on the AMG grille, a long hood and unmistakable low slung GT R silhouette. No stripes. The front is at the RIGHT

### [svj.webp](./cars/svj.webp)

one highly accurate Lamborghini Aventador SVJ coupe LP 770-4 hypercar in intense glossy Verde Mantis chartreuse lime green. Black forged Y spoke wheels with bright green brake calipers, aerodynamic carbon fins, triangular Y shaped headlights, authentic fixed SVJ wing, very low aggressive and wide stance, black aerodynamic intakes, small authentic golden Lamborghini hood shield. No stripes. The front is at the RIGHT

### [mclaren.webp](./cars/mclaren.webp)

one highly accurate McLaren 750S coupe in pearl white with a gloss black roof, black wheels and orange brakes, aerodynamic carbon fiber intakes and precise black signature McLaren eye socket lamps. Very low stance, realistic contours, modern and menacing. No stripes. The front is at the RIGHT

## Rear view prompts

Substitute each description below for `VEHICLE`. Use a transparent background and the matching front view as the input image.

> Use case: ads-marketing. Asset type: A premium automotive advertising photograph cutout of the very same vehicle as the supplied image, seen from the EXACT REAR instead of front, isolated on transparent alpha. LANDSCAPE 16:9.
>
> Camera is directly and precisely behind the car at an extremely low 52 centimeter height centered on the bumper, dead level, focal length 75 mm. Exact straight-on REAR ELEVATION with perfect bilateral symmetry. Perspective as if the car is about to drive straight away from us down a tunnel. Zero angle, absolutely no side view. Show the correct factory REAR of the vehicle.
>
> Vehicle: VEHICLE
>
> Retain the exact factory model and color scheme from the source image, identical trim package, low wide stance, wide black tires. The red tail lamps are ON, vivid and bright. Realistic studio photograph with dark reflections, bright cool white overhead strip lights tracing the polished paint and glass, rich blacks and strong contrast. Original factory details and sharp reflections of studio lighting. Authentic badge but NO license plate, no plate numbers, no text outside the car. Entire vehicle including both side mirrors, wing, exhaust and tires inside the frame, flat and level, no cropping. Car filling about 94 percent of image width with very thin transparent margins surrounding it, and about 94 percent of image height. Crisp isolated cutout of vehicle only on fully transparent alpha. No floor, no shadow, no ground, no scene, no human, no other subjects or text, no reflection beneath the car. No glow outside the car. Single rear view only.

### [chiron-rear.webp](./rear/chiron-rear.webp)

2021 Bugatti Chiron Pur Sport. Metallic copper orange, orange body with black lower carbon body, black roof, large raised fixed black rear wing. Its iconic SINGLE continuous razor-thin bright red taillight strip runs from edge to edge across the width, centered silver EB emblem beneath it, dark mesh and central double titanium exhaust. Authentic Chiron Pur Sport factory details.

### [gtb-rear.webp](./rear/gtb-rear.webp)

Ferrari 296 GTB coupe in deep vivid Rosso Corsa racing red with black aerodynamic glass. 296 GTB signature lamps are a single pair of narrow, rounded rectangular red LED taillights inside the wide black horizontal strip of the rear fascia, a central factory silver prancing horse emblem. Central high outlet exhaust. No fixed spoiler, no stripes.

### [gt3-rear.webp](./rear/gt3-rear.webp)

Porsche 911 GT3 992.1 in glossy Miami blue turquoise, tall fixed black swan-neck wing, continuous horizontal bright red light strip connecting both modern tail lights and integrated Porsche lettering. Two central round exhaust pipes and lower black diffuser.

### [amg-rear.webp](./rear/amg-rear.webp)

Mercedes-AMG GT R PRO C190 two door coupé with rich metallic deep electric blue finish, fixed black wing, black carbon roof and centered silver Mercedes-Benz star. Two very slim horizontal red LED tail lights with rounded ends, centrally placed angular exhaust outlet in the black diffuser. No stripes.

### [svj-rear.webp](./rear/svj-rear.webp)

Lamborghini Aventador SVJ coupe in intense glossy Verde Mantis chartreuse lime green and exposed black carbon fiber, with its big black fixed SVJ wing, angular Y shaped red LED taillights on either side under wing, distinctive high-mounted two round exhaust outlets above the black diffuser. Aggressive and angular.

### [mclaren-rear.webp](./rear/mclaren-rear.webp)

McLaren 750S coupe in pearl white with a black roof. Rear air brake DOWN, perfectly integrated wing, two incredibly thin boomerang arches of red LED taillights delicately set on the sweeping outer edges of either side of the black grille. One high central large chrome exhaust outlet below the down wing. No fixed wing, no stripes.

## Studio prompts

Append the room description to this common prompt. Use an opaque background.

> Use case: photorealistic-natural. Asset type: single full-frame high-end architectural background plate for a luxury hypercar advertising shoot. Widescreen horizontal photograph, 16:9. NO CAR. Empty minimalist interior. Camera dead straight looking square onto an extremely wide flat single wall, a perfect symmetrical front elevation. No side walls or corners showing at either edge. No ceiling. Composition is only a textured wall in upper 68 percent of frame, meeting a glossy polished floor in the bottom 32 percent along a dead straight level horizontal line. No props, no displays, no people, no furniture, no windows in frame, no doors, no podium, no text, no writing or signage. A massive empty premium automotive photo studio. Very detailed materials, beautiful moody controlled cinematic art direction by a top architecture photographer. Realistic material surfaces with finely nuanced roughness, high dynamic range, very clean and minimal. Real photograph, impeccable detail.

### [carbon.webp](../../public/studios/carbon.webp)

Industrial, very dark, strong chiaroscuro. Almost black vertically board-formed textured concrete wall. Hairline vertical seams, patches of slightly reflective brushed concrete. Realistic midnight-charcoal semi-gloss polished stone floor. A single bright narrow continuous horizontal white strip of light along the very top of the wall from edge to edge, raking down over the top of the vertical concrete grain, illuminating irregular texture and gradually fading into very deep black near the floor. Rich nuanced cool gunmetal gray changing to black. A soft pool of dim, cold silver overhead spotlight in the middle foreground with a subdued mirror reflection on a very sleek charcoal floor. Like a fashion house staging a Bugatti launch. No visible light fixtures besides the very thin luminous strip. No markings.

### [ivory.webp](../../public/studios/ivory.webp)

High key, gallery-like atmosphere with expressive natural shadows, a textured hand-applied creamy white plaster wall and smooth pale greige large polished floor. The late afternoon sun projects a large architecturally precise pale rectangle of light, crossed by a very soft window frame shadow, diagonally across the center of the ivory wall from upper right to bottom left, pale warm grey contrast. Warm sunshine pools on the glossy very light warm grey floor subtly reflecting the wall and light. The physical window is beyond the edge of frame. Minimal, artful, evokes a modern Italian museum of architecture.

### [steel.webp](../../public/studios/steel.webp)

A dramatic gradient of lighting on a finely brushed silver titanium aluminum metallic panel wall with extremely fine parallel vertical ribbing and minimal vertical joints every 2 meters. Dramatic controlled vertical columns of soft light from bright silver to cool gray-blue near black, bright center and darkened edges. Polished, reflective brushed stainless steel floor. Clean vast empty contemporary architectural photography gallery, expensive minimal materials, premium contrast. Muted steel blue and silver. Do not depict any exposed lamp or light bulb.

### [sienna.webp](../../public/studios/sienna.webp)

Italian modernist space, milky sun-washed pale terracotta / sandy peach colored hand-troweled Venetian plaster wall with subtle real texture reflecting golden hour light. Restrained tones of rich Tuscan burnt sienna, to warmer bright cream in the center. A faint soft diagonal shaft of sunlight cuts across. The warm light beige floor made of shiny polished cream limestone reflects it, a very narrow line of recessed lighting where the wall meets floor. An evocative, quiet warm designer space to display a bright red sports car (do not show car).

### [velvet.webp](../../public/studios/velvet.webp)

Dramatic draped deep dark burgundy wine-red velvet theater curtains as a backdrop wall, ceiling-to-floor, serene heavy cascading vertical dark folds of lush dark plum red fabric, with a large soft pool of deep red light in the upper center fading to black at the sides. Burgundy, black and merlot. Glossy dark near-black polished reflective stone floor with beautiful soft mirror reflections of the velvet towards us, intense downlighting, evokes the romance of a luxury premiere in a historic italian opera house. No curtain ties. No stage. No lights or fixtures within the frame.

### [basalt.webp](../../public/studios/basalt.webp)

Extreme minimal brutalist architecture. Dark grey graphite exposed cast concrete wall with moulded panel lines and tiny visible circular tie holes. A bold angled shaft of soft icy pale olive daylight rakes down diagonally across the concrete, dark shadows dominate the frame. Corners are very dark, floor is dark gray shiny black reflective polished concrete with worn fine texture and subtle gleaming grey highlights. A very thin dramatic chartreuse-yellow strip light runs right across the straight seam at the base of the wall, barely any glow. It feels like a car racing prototype lab in a hangar inside a mountain, bold, clean architectural lines, graphic and moody.

## [Garage bay](../../public/studios/pit.webp)

> Use case: photorealistic-natural. Asset type: Background plate, premium private car gallery. Horizontal 3:2 photograph. EMPTY ARCHITECTURE, NO CARS. Camera exactly dead centered at 0.7 meters looking level straight at one completely empty premium automobile display bay, like an exclusive high-end underground motorsport garage for a supercar collector. Aggressively minimalist brutalism. Pitch-black outermost left and right edges blending into black. Central charcoal architectural concrete back wall in shadow. The polished dark gunmetal seamless stone floor occupies the lower 40 percent, gently reflecting the beautiful lighting. From a dark rig in the upper area near the top edge come 3 extremely crisp, luminous, horizontal very narrow white fluorescent LED light bars, in a row from back to front in perfect horizontal symmetry and perspective, suspended high above where the car would be. Very faint soft cool white pool of light on the empty floor below the lights in the middle. Richly textured concrete. Very atmospheric photography, deep blacks, subdued shadows, shot on film. Empty, restrained, simple. No vehicle at all, no people, no props, no writing or room numbers, no typography, signage, symbols, doors, windows, columns or clutter, no pedestals, no lines on the floor, no color besides cool grey.

## [Tunnel](./tunnel.webp)

> Use case: photorealistic-natural. Asset type: cinematic photographic environment background plate for premium car advertising. An entirely EMPTY straight long tunnel like a top secret aerodynamic wind tunnel joining a luxurious hypercar gallery to a modern grand prix race track, at night. 16:9 horizontal wide-angle photograph from very low down just above a dark, reflective polished asphalt surface. Point of view from the exact central axis of the road, facing directly down its length, the vanishing point at the absolute CENTER of the frame. Rectilinear precision and perfect symmetrical composition. Entire scene is a dark, deep black architectural interior. Dramatic white linear lights forming a few large perfect eight-sided octagonal portal-shaped angled chamfered frames of progressively decreasing size going into the distance. Thin, brilliant, continuous cool white lines of light set into the very dark brushed charcoal metallic tunnel ribs, with subtle optical bloom. An entirely dark black distant opening. Subtle real, softly specular and blurred broken reflections of the pure white light strips on the refined pitch black glossy roadway taking up the lower 37 percent of the frame. Excellent low key lighting and richly detailed real dark gunmetal wall panel surfaces. Premium expensive minimalist set design. Controlled, spacious and very minimal. A real photograph, strong clarity. NO car, no objects, no people, no camera motion blur, no lettering or signage, no arrows or lines on the road, no racing decoration, no color, no red, no blue, no daylight.
