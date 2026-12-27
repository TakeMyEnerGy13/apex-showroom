import {
  Color, DirectionalLight, DoubleSide, HemisphereLight, Mesh, MeshBasicMaterial, PlaneGeometry,
  PMREMGenerator, Scene, ShaderChunk, Vector3, type MeshStandardMaterial, type WebGLRenderer
} from 'three'

function softboxes(generator: PMREMGenerator) {
  const room = new Scene()
  room.background = new Color(.035, .041, .052)
  const plane = new PlaneGeometry(1, 1)
  const panels: Mesh<PlaneGeometry, MeshBasicMaterial>[] = []
  function panel(x: number, y: number, z: number, width: number, height: number, power: number, color = 0xffffff) {
    const material = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: DoubleSide })
    const mesh = new Mesh(plane, material)
    mesh.position.set(x, y, z)
    mesh.scale.set(width, height, 1)
    mesh.lookAt(0, 0, 0)
    panels.push(mesh)
    room.add(mesh)
  }
  panel(0, -4, 0, 45, 45, .088, 0x9ca6b7)
  panel(0, 6, 0, 10, 5, 1.15, 0xe9efff)
  panel(0, 4.7, -2.05, 12, .42, 7)
  panel(0, 4.7, 2.3, 10, .18, 8)
  panel(-3.95, 4, .45, 2.1, 8, 3.2)
  panel(3, 4.5, 0, .54, 7.8, 8, 0xe9f4ff)
  panel(-6, 1.8, 0, 13, .43, 4.2, 0xe0edff)
  panel(6, 2.5, 0, 10, 1.5, 3.4)
  panel(0, 1.52, -5, 6.7, .54, 6.4)
  panel(-1.3, 2.3, 5.2, 7, .44, 3.1, 0xfff1de)
  panel(4.2, .8, 3.5, .25, 4, 5)
  panel(-3.7, .45, -4.5, .44, 3.1, 3)
  const environment = generator.fromScene(room, .012)
  plane.dispose()
  for (const panel of panels) panel.material.dispose()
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
    scene.environmentIntensity = .84 + .1 * light + .67 * tunnel
    key.position.set(-2.2, 7, z + 4)
    key.target.position.z = z
    key.intensity = 1.24 + .33 * light - .25 * tunnel
    sky.intensity = .35 + .21 * light + .11 * tunnel
    back.intensity = 1.12 + .31 * tunnel
  }

  return { set, bind, blend }
}
