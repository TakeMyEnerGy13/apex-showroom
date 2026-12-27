interface Profile {
  title: string
  overview: string
  metric: string
  caption: string
  detail: string
  engineering: string
  tailHeight: number
  tailOffset: number
}

export const profiles: Record<string, Profile> = {
  chiron: {
    title: 'Built for corners',
    overview: 'Bugatti shortened the gearing to keep the W16 pulling hard as the road unwinds. A fixed rear wing adds grip through the next bend.',
    metric: '15%',
    caption: 'shorter gearing',
    detail: 'Magnesium wheels',
    engineering: 'The four magnesium wheels save 16 kg. With less mass moving up and down, the suspension can follow the surface more closely.',
    tailHeight: 45,
    tailOffset: 17
  },
  gtb: {
    title: 'Electric torque',
    overview: 'A single electric motor sits between the twin-turbo V6 and the gearbox. It fills in the first instant of acceleration while the turbos build boost.',
    metric: '120°',
    caption: 'between cylinder banks',
    detail: 'Brake by wire',
    engineering: 'Ferrari pairs energy recovery at the rear axle with friction braking. The front discs measure 398 mm across.',
    tailHeight: 37,
    tailOffset: 20
  },
  gt3: {
    title: 'Six throttles',
    overview: 'The naturally aspirated flat-six has a throttle for each cylinder. The GT3 takes this layout straight from the racetrack.',
    metric: '9,000',
    caption: 'rpm redline',
    detail: 'Six pistons',
    engineering: 'A six-piston caliper grips each 408 mm front disc. Double wishbones guide the wheel as the nose settles under braking.',
    tailHeight: 42,
    tailOffset: 20
  },
  amg: {
    title: 'Circuit setup',
    overview: 'An adjustable coilover at each corner lets the driver set compression and rebound separately. The dials click into place without tools.',
    metric: '4.0 L',
    caption: 'twin-turbo V8',
    detail: 'Ceramic discs',
    engineering: 'Lightweight wheels and ceramic composite brakes reduce the mass carried by the suspension. A carbon-fibre anti-roll bar links the front wheels.',
    tailHeight: 44,
    tailOffset: 21
  },
  svj: {
    title: 'Active aero',
    overview: 'The SVJ routes air through channels in the body and rear wing. Its flaps open on the straights to cut drag and close for downforce in the bends.',
    metric: '8,500',
    caption: 'rpm at peak power',
    detail: 'Four wheels steer',
    engineering: 'A second steering system turns the wheels at the rear. It works with the all-wheel drive system, which varies the torque sent to each axle as grip changes.',
    tailHeight: 38,
    tailOffset: 19
  },
  mclaren: {
    title: 'Less to carry',
    overview: 'McLaren took 30 kg out of the 720S formula. A shorter final drive puts more of the twin-turbo V8’s torque through the rear wheels.',
    metric: '15%',
    caption: 'shorter final drive',
    detail: 'A wider stance',
    engineering: 'The front wheels sit 6 mm farther apart than on the 720S. Twin-valve dampers and a quicker steering rack complete the front-end changes.',
    tailHeight: 39,
    tailOffset: 17
  }
}
