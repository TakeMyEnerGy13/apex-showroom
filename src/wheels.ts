import {
  BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshStandardMaterial, type Group
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const paletteSize = 32

function finishes(colors: Float32Array, surfaces: Float32Array) {
  const material = new MeshStandardMaterial({ name: 'Wheel trim', vertexColors: true, side: DoubleSide })
  material.customProgramCacheKey = () => 'wheel-trim'
  material.onBeforeCompile = shader => {
    shader.uniforms.trimColors = { value: colors }
    shader.uniforms.trimSurfaces = { value: surfaces }
    const finish = 'flat varying vec3 vTrimColor;\nflat varying vec2 vTrimSurface;\n'
    shader.vertexShader = finish + `
      uniform vec3 trimColors[${paletteSize}];
      uniform vec2 trimSurfaces[${paletteSize}];
      attribute float trimIndex;
    ` + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vTrimColor = trimColors[int(trimIndex)];
      vTrimSurface = trimSurfaces[int(trimIndex)];
    `)
    shader.fragmentShader = finish + shader.fragmentShader
      .replace('#include <color_fragment>', 'diffuseColor.rgb = vTrimColor;\n#include <color_fragment>')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vTrimSurface.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vTrimSurface.y;')
  }
  return material
}

type Part = Mesh<BufferGeometry, MeshStandardMaterial>

export function batchWheels(root: Group, materials: Map<string, MeshStandardMaterial>) {
  const colors = new Float32Array(paletteSize * 3)
  const surfaces = new Float32Array(paletteSize * 2)
  const trim = finishes(colors, surfaces)
  const indices = new Map<MeshStandardMaterial, number>()
  const shared = new Map<BufferGeometry, BufferGeometry>()
  function attributes({ geometry, material }: Part) {
    if (!indices.has(material)) {
      const index = indices.size
      indices.set(material, index)
      material.color.toArray(colors, index * 3)
      surfaces.set([material.roughness, material.metalness], index * 2)
    }
    const { position, normal, color } = geometry.attributes
    const part = new BufferGeometry()
    part.setIndex(geometry.index)
    part.setAttribute('position', position)
    part.setAttribute('normal', normal)
    part.setAttribute('color', color ?? new BufferAttribute(new Uint8Array(position.count * 4).fill(255), 4, true))
    part.setAttribute('trimIndex', new BufferAttribute(new Uint8Array(position.count).fill(indices.get(material)!), 1))
    return part
  }

  for (const suffix of ['FL', 'FR', 'RL', 'RR']) {
    for (const name of ['Wheel', 'Caliper']) {
      const group = root.getObjectByName(name + suffix)!.children[0]
      const parts = (group.children as Part[]).filter(mesh => mesh.material.name !== 'Tyre')
      parts.sort((a, b) => a.material.id - b.material.id)
      const key = parts[0].geometry
      let geometry = shared.get(key)
      if (!geometry) {
        geometry = mergeGeometries(parts.map(attributes))!
        shared.set(key, geometry)
      }
      const mesh = new Mesh(geometry, trim)
      if (name === 'Caliper') mesh.renderOrder = 1
      mesh.castShadow = mesh.receiveShadow = true
      group.remove(...parts)
      group.add(mesh)
    }
  }
  materials.set(trim.name, trim)
}
