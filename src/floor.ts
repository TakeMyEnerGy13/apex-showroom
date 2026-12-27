import {
  Group, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, ShaderMaterial,
  ShadowMaterial, Vector2, Vector4, WebGLRenderTarget,
  type Scene, type Vector3, type WebGLRenderer
} from 'three'
import type { Vehicle } from './vehicle'

const vertexShader = `
  uniform mat4 mirror;
  varying vec4 projected;
  varying vec2 ground;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.);
    projected = mirror * world;
    ground = world.xz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const fragmentShader = `
  uniform sampler2D reflection;
  uniform vec4 rig;
  uniform vec4 axles;
  uniform vec2 texel;
  uniform float tunnel;
  uniform float daylight;
  uniform float brake;
  varying vec4 projected;
  varying vec2 ground;
  float gauss(vec2 p, vec2 radius) {
    vec2 d = p / radius;
    return exp(-dot(d, d));
  }
  float grain(vec2 p) {
    vec3 a = fract(p.xyx * vec3(.1031, .1030, .0973));
    a += dot(a, a.yzx + 33.33);
    return fract((a.x + a.y) * a.z) - .5;
  }
  void main() {
    vec2 p = ground - rig.xy;
    p = mat2(rig.w, rig.z, -rig.z, rig.w) * p;
    p.x = abs(p.x);
    vec2 wheelF = p - axles.xy;
    vec2 wheelR = p - axles.zw;
    float contact = gauss(wheelF, vec2(.194, .113)) + gauss(wheelR, vec2(.194, .113));
    float underside = length(pow(abs(p) / vec2(1.02, 2.26), vec2(4.)));
    float ao = .75 * (1. - smoothstep(.12, 1.65, underside)) + .35 * gauss(p, vec2(1.31, 2.95));
    ao = clamp(ao + contact * 1.1, 0., .98);
    float noise = grain(floor(ground * vec2(275., 190.)));
    vec2 uv = projected.xy / projected.w * .5 + .5;
    vec2 blur = (vec2(.91, 1.18) + tunnel * vec2(.65, 1.05)) * texel;
    uv.y += (noise * .39 + .27 * grain(floor(ground * 38.))) * blur.y;
    vec4 reflected = texture2D(reflection, uv) * .28;
    reflected += texture2D(reflection, uv + vec2(blur.x, blur.y)) * .18;
    reflected += texture2D(reflection, uv - vec2(blur.x, blur.y)) * .18;
    reflected += texture2D(reflection, uv + vec2(-blur.x, blur.y)) * .18;
    reflected += texture2D(reflection, uv + vec2(blur.x, -blur.y)) * .18;
    float strength = (.365 - daylight * .2) * smoothstep(.025, .28, uv.y) * (1. - tunnel) + .275 * tunnel;
    float shine = strength * reflected.a;
    vec3 floorLight = vec3(.018, .021, .028) * (.94 + noise * .14);
    float strip = abs(p.x - 1.81);
    floorLight += vec3(.39, .48, .62) * (.92 * exp(-234. * strip) + .024 * exp(-10. * strip));
    float rear = gauss(p - vec2(.75, -2.37), vec2(.48, 1.28));
    float front = gauss(p - vec2(.75, 2.98), vec2(.58, 1.95));
    float spill = (1. - daylight * .67);
    vec3 beam = rear * vec3(.65, .025, .014) * (.64 + brake) + front * vec3(.32, .44, .54);
    float opacity = mix(shine, 1., tunnel);
    opacity = mix(opacity, 1., max(rear, front) * spill * .29);
    vec3 color = mix(floorLight * tunnel, reflected.rgb / max(.001, reflected.a), shine / max(opacity, .001));
    color += beam * spill * .17 / max(opacity, .035);
    float alpha = mix(opacity, 1., ao);
    color *= (1. - ao) * opacity / max(alpha, .001);
    gl_FragColor = vec4(color, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function createFloor(renderer: WebGLRenderer, world: Scene) {
  const floor = new Group()
  const target = new WebGLRenderTarget(1, 1)
  const camera = new PerspectiveCamera()
  const uniforms = {
    reflection: { value: target.texture }, mirror: { value: new Matrix4() }, texel: { value: new Vector2() },
    rig: { value: new Vector4() }, axles: { value: new Vector4() },
    tunnel: { value: 0 }, daylight: { value: 0 }, brake: { value: 0 }
  }
  const coating = new ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: false })
  const geometry = new PlaneGeometry(190, 190)
  geometry.rotateX(-Math.PI / 2)
  const pavement = new Mesh(geometry, coating)
  pavement.renderOrder = -2
  const shade = new Mesh(geometry, new ShadowMaterial({ opacity: .32, depthWrite: false, color: 0x010207 }))
  shade.receiveShadow = true
  shade.renderOrder = -1
  floor.add(pavement, shade)
  world.add(floor)

  function resize(width: number, height: number) {
    const ratio = Math.min(.6, 1050 / Math.max(width, height))
    target.setSize(Math.round(width * ratio), Math.round(height * ratio))
    uniforms.texel.value.set(1 / target.width, 1 / target.height)
  }

  function prepare(root: Group | Scene) {
    renderer.setRenderTarget(target)
    renderer.compile(root, camera, world)
    renderer.setRenderTarget(null)
  }

  function reflect(view: PerspectiveCamera, focus: Vector3, vehicle: Vehicle, tunnel: number, day: number, brake: number) {
    const { front, rear, root } = vehicle
    uniforms.rig.value.set(root.position.x, root.position.z, Math.sin(root.rotation.y), Math.cos(root.rotation.y))
    uniforms.axles.value.set(-front.x, front.z, -rear.x, rear.z)
    uniforms.daylight.value = day
    uniforms.tunnel.value = tunnel
    uniforms.brake.value = brake
    camera.position.copy(view.position)
    camera.position.y *= -1
    camera.lookAt(focus.x, -focus.y, focus.z)
    camera.projectionMatrix.copy(view.projectionMatrix)
    camera.projectionMatrix.elements[9] *= -1
    camera.updateMatrixWorld()
    uniforms.mirror.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    floor.visible = false
    renderer.setRenderTarget(target)
    renderer.render(world, camera)
    renderer.setRenderTarget(null)
    floor.visible = true
  }

  return { reflect, resize, prepare }
}
