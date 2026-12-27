interface Profile {
  title: string
  overview: string
  metric: string
  caption: string
  detail: string
  engineering: string
}

export const profiles: Record<string, Profile> = {
  chiron: {
    title: 'Built for corners',
    overview: 'Bugatti shortened the gearing to keep the W16 pulling hard as the road unwinds. A fixed rear wing adds grip through the next bend.',
    metric: '15%',
    caption: 'shorter gearing',
    detail: 'Magnesium wheels',
    engineering: 'The four magnesium wheels save 16 kg. With less mass moving up and down, the suspension can follow the surface more closely.'
  },
  sf90: {
    title: 'Three motors',
    overview: 'Two electric motors drive the front wheels independently. A third sits between the V8 and the gearbox. Together they can add 220 PS to the engine’s output.',
    metric: '1,000',
    caption: 'PS combined',
    detail: 'Electric front axle',
    engineering: 'In electric mode the SF90 drives through its front wheels. In a fast corner, each motor can change its torque to help the car turn.'
  },
  gt3: {
    title: 'A lower centre',
    overview: 'Porsche used magnesium for the roof and carbon fibre for both lids. Saving weight at the highest point brings the centre of gravity closer to the road.',
    metric: '4.0 L',
    caption: 'naturally aspirated flat-six',
    detail: 'Open arches',
    engineering: 'The vents above the front wheels let air escape from the wheel arches. Lower pressure inside the arches helps keep the nose planted at speed.'
  },
  amg: {
    title: 'Inside the V',
    overview: 'Both turbochargers sit between the cylinder banks. Short exhaust paths feed the turbines as soon as the driver opens the throttle.',
    metric: '700',
    caption: 'Nm of torque',
    detail: 'Rear steering',
    engineering: 'At low speeds the rear wheels turn against the fronts to tighten a corner. At higher speeds they steer in the same direction for stability.'
  },
  svj: {
    title: 'Active aero',
    overview: 'The SVJ routes air through channels in the body and rear wing. Its flaps open on the straights to cut drag and close for downforce in the bends.',
    metric: '8,500',
    caption: 'rpm at peak power',
    detail: 'Four wheels steer',
    engineering: 'A second steering system turns the wheels at the rear. It works with the all-wheel drive system, which varies the torque sent to each axle as grip changes.'
  },
  '765lt': {
    title: 'Less to carry',
    overview: 'McLaren cut 80 kg from the 720S. Carbon fibre extends from the longer front splitter to the active rear wing. Four titanium exhaust outlets sit high above the diffuser.',
    metric: '80 kg',
    caption: 'lighter than the 720S',
    detail: 'Forged wheels',
    engineering: 'Ten slim spokes connect each hub to the rim. Forged wheels and titanium wheel bolts help the suspension respond to changes in the road surface.'
  },
  lada: {
    title: 'Rally roots',
    overview: 'In Vilnius, the VFTS team turned the rear-wheel-drive 2105 into a Group B rally car. Twin Weber carburettors fed a 1.6-litre four that made 160 PS at 7,000 rpm.',
    metric: '1,588',
    caption: 'cc of displacement',
    detail: 'Wide track',
    engineering: 'On our GigaChat Racing concept, riveted flares cover the wider wheels. Look through the eight spokes to see the drilled discs and lime calipers.'
  }
}
