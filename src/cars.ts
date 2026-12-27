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
}

export const cars: Car[] = [
  {
    id: 'chiron', maker: 'Bugatti', badge: 'bugatti', name: 'Chiron Pur Sport',
    sign: 'CHIRON', engine: '8.0 L W16 · Quad-turbo',
    power: '1,500', acceleration: '2.3', speed: '350', torque: '1,600',
    room: 'carbon', horizon: 695, light: false, accent: '#ff8238',
    metal: ['#ffcc9a', '#ff9247', '#df5c17', '#7d310f', '#32170f', '#ed7f3b']
  },
  {
    id: 'sf90', maker: 'Ferrari', badge: 'ferrari', name: 'SF90 Stradale',
    sign: 'SF90', engine: '4.0 L V8 · Plug-in hybrid',
    power: '1,000', acceleration: '2.5', speed: '340', torque: '800',
    room: 'sienna', horizon: 716, light: true, accent: '#b3100d',
    metal: ['#ff8e69', '#e63a29', '#b00808', '#7b0709', '#490204', '#fa4435']
  },
  {
    id: 'gt3', maker: 'Porsche', badge: 'porsche', name: '911 GT3 RS',
    sign: '911 GT3', engine: '4.0 L Flat-six · 7-speed PDK',
    power: '500', acceleration: '3.3', speed: '310', torque: '460',
    room: 'ivory', horizon: 708, light: true, accent: '#025367',
    metal: ['#92a7b3', '#3e5a69', '#112f3b', '#031725', '#04090e', '#13899a']
  },
  {
    id: 'amg', maker: 'Mercedes-AMG', badge: 'mercedes-benz', name: 'GT R',
    sign: 'AMG', engine: '4.0 L V8 · Twin-turbo',
    power: '585', acceleration: '3.6', speed: '318', torque: '700',
    room: 'steel', horizon: 676, light: true, accent: '#073699',
    metal: ['#d3deef', '#71839b', '#36404d', '#060a10', '#15243a', '#d2e7ff']
  },
  {
    id: 'svj', maker: 'Lamborghini', badge: 'lamborghini', name: 'Aventador SVJ',
    sign: 'AVENTADOR', engine: '6.5 L V12 · Naturally aspirated',
    power: '770', acceleration: '2.8', speed: '350+', torque: '720',
    room: 'basalt', horizon: 752, light: false, accent: '#b6f448',
    metal: ['#f1ffac', '#cefa53', '#91b92a', '#465f12', '#162405', '#c8ff41']
  },
  {
    id: '765lt', maker: 'McLaren', badge: 'mclaren', name: '765LT',
    sign: '765LT', engine: '4.0 L V8 · Twin-turbo',
    power: '765', acceleration: '2.8', speed: '330', torque: '800',
    room: 'velvet', horizon: 696, light: false, accent: '#ffae98',
    metal: ['#fff8e9', '#dbccca', '#a2999d', '#584950', '#312328', '#f1dedb']
  },
  {
    id: 'lada', maker: 'Lada', badge: 'lada', name: '2105 VFTS',
    sign: 'ЖИГУЛИ', engine: '1.6 L I4 · GigaChat Racing',
    power: '160', acceleration: '8.4', speed: '192', torque: '165',
    room: 'box07', horizon: 682, light: false, accent: '#c4ff24',
    metal: ['#d6fff1', '#52f6d2', '#00ceb1', '#026e6c', '#042938', '#bfff32']
  }
]
