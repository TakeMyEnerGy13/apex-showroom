type Wheel = [x: number, y: number, radiusX: number, radiusY: number]
type Point = [x: number, y: number]

export interface Car {
  id: string
  maker: string
  badge: string
  name: string
  sign: string
  engine: string
  power: string
  acceleration: string
  speed: string
  torque: string
  room: string
  horizon: number
  light: boolean
  accent: string
  metal: string[]
  wheels: [Wheel, Wheel]
  lights: [Point, Point]
  tires: [number, number]
}

export const cars: Car[] = [
  {
    id: 'chiron', maker: 'Bugatti', badge: 'bugatti', name: 'Chiron Pur Sport',
    sign: 'CHIRON', engine: '8.0 L W16 · Quad-turbo',
    power: '1,500', acceleration: '2.3', speed: '350', torque: '1,600',
    room: 'carbon', horizon: 695, light: false, accent: '#ff8238',
    metal: ['#ffcc9a', '#ff9247', '#df5c17', '#7d310f', '#32170f', '#ed7f3b'],
    wheels: [[173, 500, 94, 151], [1000, 555, 130, 172]],
    lights: [[1340, 418], [1845, 401]], tires: [675, 760]
  },
  {
    id: 'gtb', maker: 'Ferrari', badge: 'ferrari', name: '296 GTB',
    sign: '296 GTB', engine: '3.0 L V6 · Plug-in hybrid',
    power: '830', acceleration: '2.9', speed: '330+', torque: '740',
    room: 'sienna', horizon: 716, light: true, accent: '#b3100d',
    metal: ['#ff8e69', '#e63a29', '#b00808', '#7b0709', '#490204', '#fa4435'],
    wheels: [[170, 484, 100, 160], [1000, 546, 126, 171]],
    lights: [[1350, 430], [1908, 427]], tires: [665, 748]
  },
  {
    id: 'gt3', maker: 'Porsche', badge: 'porsche', name: '911 GT3',
    sign: '911 GT3', engine: '4.0 L Flat-six · 7-speed PDK',
    power: '510', acceleration: '3.4', speed: '318', torque: '470',
    room: 'ivory', horizon: 708, light: true, accent: '#025367',
    metal: ['#92a7b3', '#3e5a69', '#112f3b', '#031725', '#04090e', '#13899a'],
    wheels: [[213, 508, 96, 153], [1000, 560, 133, 171]],
    lights: [[1267, 361], [1787, 339]], tires: [696, 763]
  },
  {
    id: 'amg', maker: 'Mercedes-AMG', badge: 'mercedes-benz', name: 'GT R PRO',
    sign: 'AMG', engine: '4.0 L V8 · Twin-turbo',
    power: '585', acceleration: '3.6', speed: '318', torque: '700',
    room: 'steel', horizon: 676, light: true, accent: '#073699',
    metal: ['#d3deef', '#71839b', '#36404d', '#060a10', '#15243a', '#d2e7ff'],
    wheels: [[200, 506, 105, 154], [1020, 556, 144, 178]],
    lights: [[1305, 405], [1881, 396]], tires: [684, 768]
  },
  {
    id: 'svj', maker: 'Lamborghini', badge: 'lamborghini', name: 'Aventador SVJ',
    sign: 'AVENTADOR', engine: '6.5 L V12 · Naturally aspirated',
    power: '770', acceleration: '2.8', speed: '350+', torque: '720',
    room: 'basalt', horizon: 752, light: false, accent: '#b6f448',
    metal: ['#f1ffac', '#cefa53', '#91b92a', '#465f12', '#162405', '#c8ff41'],
    wheels: [[158, 468, 78, 159], [1005, 551, 129, 165]],
    lights: [[1314, 419], [1866, 398]], tires: [654, 752]
  },
  {
    id: 'mclaren', maker: 'McLaren', badge: 'mclaren', name: '750S',
    sign: '750S', engine: '4.0 L V8 · Twin-turbo',
    power: '750', acceleration: '2.8', speed: '332', torque: '800',
    room: 'velvet', horizon: 696, light: false, accent: '#ffae98',
    metal: ['#fff8e9', '#dbccca', '#a2999d', '#584950', '#312328', '#f1dedb'],
    wheels: [[133, 480, 92, 161], [1010, 551, 155, 181]],
    lights: [[1341, 462], [1882, 437]], tires: [668, 771]
  }
]
