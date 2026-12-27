import {
  AdditiveBlending, CanvasTexture, Color, FrontSide, Group, Mesh, MeshPhysicalMaterial,
  MeshStandardMaterial, Sprite, SpriteMaterial, Vector3
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import type { Car } from './cars'
import { detail } from './detail'
import { clamp } from './motion'

const lamps: Record<string, [number, number, number]> = {
  chiron: [.625, .574, 1.839],
  sf90: [.712, .597, 1.92],
  gt3: [.696, .70, 1.803],
  amg: [.67, .602, 1.963],
  svj: [.704, .526, 2.023],
  '765lt': [.73, .5, 1.97]
}

function halo() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  for (const [stop, alpha] of [[0, 1], [.04, .74], [.12, .32], [.28, .12], [.55, .033], [1, 0]]) {
    gradient.addColorStop(stop, 'rgba(255,255,255,' + alpha + ')')
  }
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 256, 256)
  return new CanvasTexture(canvas)
}

const glow = halo()
function flares(chassis: Group, id: string) {
  const [x, y, z] = lamps[id]
  const bloom = new SpriteMaterial({ map: glow, blending: AdditiveBlending, color: 0xc3e6ff, transparent: true, depthWrite: false, toneMapped: false })
  const streak = bloom.clone()
  const tail = bloom.clone()
  tail.color.set(0xfc1709)
  const rear: Record<string, number[]> = {
    chiron: [.568, .66, -2.135], sf90: [.643, .858, -2.27], gt3: [.601, .737, -2.058],
    amg: [.582, .77, -2.091], svj: [.57, .81, -2.29], '765lt': [.588, .74, -1.997]
  }
  const [tx, ty, tz] = rear[id]
  for (const side of [-1, 1]) {
    const soft = new Sprite(bloom)
    soft.position.set(side * x, y, z + .025)
    soft.scale.setScalar(.91)
    const line = new Sprite(streak)
    line.position.copy(soft.position)
    line.scale.set(2.26, .022, 1)
    const stop = new Sprite(tail)
    stop.position.set(tx * side, ty, tz)
    stop.scale.set(1.46, .42, 1)
    chassis.add(soft, line, stop)
  }
  return (amount: number, braking: number) => {
    tail.opacity = braking
    bloom.opacity = amount
    streak.opacity = amount * .72
  }
}

function finish(material: MeshStandardMaterial, id: string) {
  const { name, color, side } = material
  if (name === 'Paint' || name === 'BlackPaint') {
    return new MeshPhysicalMaterial({
      name, color, side, metalness: name === 'Paint' ? .48 : .65,
      roughness: .23, clearcoat: 1, clearcoatRoughness: .085
    })
  }
  if (name === 'Intake' || name === 'Carbon') {
    material.color.set(name === 'Carbon' ? 0x141619 : 0x31343a)
    material.roughness = name === 'Carbon' ? .38 : .53
    material.metalness = .78
    detail(material)
  } else if (name === 'Forged') {
    material.color.set(id === 'sf90' || id === 'amg' ? 0x6a6d74 : 0x40434a)
  } else if (name === 'Glass') {
    material.color.set(0x0b121a)
    material.side = FrontSide
    material.opacity = .81
    material.depthWrite = true
    material.roughness = .098
    material.metalness = .24
  } else if (name === 'Lens' || name === 'RedLens') {
    material.opacity = name === 'Lens' ? .16 : .43
    material.depthWrite = false
    material.forceSinglePass = true
  } else if (name === 'Caliper') {
    material.color.set(id === 'chiron' ? 0xff6702 : id === 'gt3' || id === 'sf90' ? 0xffba04 : 0xe10c0b)
  } else if (name === 'Lamp' || name === 'Brake') {
    material.toneMapped = false
    material.emissive = new Color(name === 'Lamp' ? 0xcbeaff : 0xff0103)
    material.emissiveIntensity = name === 'Lamp' ? 4.5 : 2
  }
  return material
}

function prepare(root: Group, car: Car) {
  const materials = new Map<string, MeshStandardMaterial>()
  root.name = car.id
  root.traverse(obj => {
    if (!(obj instanceof Mesh)) return
    const base: MeshStandardMaterial = obj.material
    if (!materials.has(base.name)) materials.set(base.name, finish(base, car.id))
    obj.material = materials.get(base.name)!
    obj.castShadow = !obj.material.transparent
    obj.receiveShadow = !['Paint', 'BlackPaint', 'Glass', 'Lens', 'RedLens', 'Lamp', 'Brake'].includes(base.name)
  })

  const chassis = root.getObjectByName('Chassis') as Group
  const illuminate = flares(chassis, car.id)
  const brakes = materials.get('Brake')!
  const wheels = ['FL', 'FR', 'RL', 'RR'].map(key => {
    const hub = root.getObjectByName('Hub' + key)!
    const rim = hub.getObjectByName('Wheel' + key)!
    return { hub, rim, front: key[0] === 'F', radius: hub.position.y }
  })
  const direction = new Vector3()
  const front = wheels[1].hub.position
  const rear = wheels[3].hub.position
  return {
    root, front, rear, car, materials,
    pose(distance: number, steering: number, pitch: number, roll: number, straight = false) {
      root.position.z = distance
      const slope = straight ? 0 : distance * .041
      root.position.x = -.5 * distance * slope
      root.rotation.y = -Math.atan(slope)
      chassis.rotation.set(pitch, 0, roll)
      chassis.position.y = -Math.abs(pitch) * .32
      for (const { hub, rim, radius, front } of wheels) {
        if (front) hub.rotation.y = steering
        const path = distance * (1 + slope * slope / 6) - hub.position.x * root.rotation.y
        rim.rotation.x = path / radius
      }
    },
    light(eye: Vector3, flash: number, brake: number, tunnel: number) {
      direction.subVectors(eye, root.position).normalize()
      const angle = direction.z * Math.cos(root.rotation.y) + direction.x * Math.sin(root.rotation.y)
      const strength = clamp((angle - .06) * 1.42) * (car.light ? .3 + tunnel * .45 : .74)
      illuminate(strength * (1 + flash * 1.2), clamp(-angle) * (.43 + .42 * brake))
      brakes.emissiveIntensity = 1.65 + brake * 2.9
    }
  }
}

export type Vehicle = ReturnType<typeof prepare>

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const assets = new Map<string, Promise<Vehicle>>()

export function loadVehicle(car: Car) {
  const cached = assets.get(car.id)
  if (cached) return cached
  const pending = loader.loadAsync(import.meta.env.BASE_URL + 'models/' + car.id + '.glb')
    .then(({ scene }) => prepare(scene, car))
    .catch(error => {
      assets.delete(car.id)
      throw error
    })
  assets.set(car.id, pending)
  return pending
}
