import {
  Color, DirectionalLight, DoubleSide, Float32BufferAttribute, HemisphereLight, Mesh, MeshBasicMaterial, PlaneGeometry,
  PMREMGenerator, Scene, ShaderChunk, Vector3, type MeshStandardMaterial, type WebGLRenderer
} from 'three'

function softboxes(generator: PMREMGenerator) {
  const room = new Scene()
  room.background = new Color(.028, .033, .045)
  const panels: Mesh<PlaneGeometry, MeshBasicMaterial>[] = []
  function panel(x: number, y: number, z: number, width: number, height: number, power: number, color = 0xffffff, feather = 0) {
    const plane = new PlaneGeometry(1, 1, 1, 24)
    const lamp = new Color(color).multiplyScalar(power)
    const values: number[] = []
    for (let row = 0; row <= 24; row++) {
      const t = feather > 0 ? row / 24 : 1 - row / 24
      const light = lamp.clone().multiplyScalar(Math.exp(-Math.abs(feather) * t * t))
      values.push(light.r, light.g, light.b, light.r, light.g, light.b)
    }
    plane.setAttribute('color', new Float32BufferAttribute(values, 3))
    const material = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide })
    const mesh = new Mesh(plane, material)
    mesh.position.set(x, y, z)
    mesh.scale.set(width, height, 1)
    mesh.lookAt(0, 0, 0)
    panels.push(mesh)
    room.add(mesh)
  }
  panel(0, -4, 0, 68, 68, .14, 0x9ca6b7)
  panel(0, 6, 0, 14, 10, 1.15, 0xe9efff, 4)
  panel(0, 4.7, -2.05, 12, .23, 5)
  panel(0, 4.7, 2.3, 10, .145, 7)
  panel(-3.95, 4, .45, 10, 3.2, 4.5, 0xf6faff, -5)
  panel(3, 4.5, 0, 12, 1.7, 3.8, 0xe9f4ff, 3)
  panel(-6, 2.45, 0, 20, 1.46, 3.2, 0xe4efff, -3)
  panel(-6, 1.37, 0, 19, .134, 3.6)
  panel(6, 2.5, 0, 15, 1.85, 3.8, 0xfff9f2, 5)
  panel(0, 1.8, -5, 10, 1.65, 4.5, 0xe5edff, -5)
  panel(0, 3.2, -4.7, 6.7, .18, 5)
  panel(-1.3, 2.3, 5.2, 9, 1.7, 2.5, 0xfff1de, 4)
  panel(4.2, .8, 3.5, .25, 4, 4)
  panel(-4.2, .21, -4.2, .54, 3.1, 2.8)
  panel(4.3, -.9, -4.7, 7, .53, 1.44, 0xbaccdf, -2)
  panel(-6, -1.32, 0, 16, 1.55, .45, 0xb9cbe3, 5)
  const environment = generator.fromScene(room, .01)
  for (const panel of panels) {
    panel.geometry.dispose()
    panel.material.dispose()
  }
  return environment
}

const reflections = `
  uniform float tunnelMix;
  uniform samplerCube arches;
  #ifdef ENVMAP_TYPE_PMREM
    vec4 studioProbe(vec3 dir, float mip) {
      vec4 radiance = textureLod(envMap, dir, mip);
      if (tunnelMix > 0.) radiance = mix(radiance, textureLod(arches, dir, mip), tunnelMix);
      return radiance;
    }
  #endif
` + ShaderChunk.envmap_physical_pars_fragment.replaceAll('textureLod( envMap,', 'studioProbe(')

export function lights(scene: Scene, renderer: WebGLRenderer, corridor: Scene) {
  const generator = new PMREMGenerator(renderer)
  const studio = softboxes(generator)
  const road = generator.fromScene(corridor, .01, .1, 125, { position: new Vector3(0, .8, 0) })
  generator.dispose()
  const blend = { value: 0 }
  const key = new DirectionalLight(0xfff8ee, 1.32)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { near: .5, far: 26, left: -4, right: 4, top: 4, bottom: -4 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = .018
  key.shadow.bias = -.00025
  key.shadow.radius = 4
  const sky = new HemisphereLight(0xe4eeff, 0xa39ca0, .32)
  const back = new DirectionalLight(0xcadeff, 1.26)
  back.position.set(1.7, 3, -4.5)
  scene.add(key, key.target, sky, back)
  scene.environment = studio.texture
  function bind(material: MeshStandardMaterial) {
    const finish = material.onBeforeCompile
    material.onBeforeCompile = function (shader, renderer) {
      finish.call(this, shader, renderer)
      shader.uniforms.arches = { value: road.texture }
      shader.uniforms.tunnelMix = blend
      shader.fragmentShader = shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>', reflections)
    }
  }

  function set(z: number, turn: number, light: number, tunnel: number) {
    blend.value = tunnel
    scene.environmentRotation.y = turn * .76
    scene.environmentIntensity = .8 + .046 * light + .66 * tunnel
    key.position.set(-2.2, 7, z + 4)
    key.target.position.z = z
    key.intensity = 1.14 + .23 * light - .21 * tunnel
    sky.intensity = .35 + .21 * light + .11 * tunnel
    back.intensity = 1.12 + .31 * tunnel
  }

  return { set, bind, blend }
}
