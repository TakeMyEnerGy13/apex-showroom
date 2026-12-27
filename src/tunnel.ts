import {
  BufferGeometry, Color, Float32BufferAttribute, Mesh, Scene, ShaderMaterial
} from 'three'

const vertexShader = `
  varying vec3 vWorld;
  varying vec2 vPanel;
  void main() {
    vWorld = position;
    vPanel = uv;
    gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.);
  }
`

const fragmentShader = `
  varying vec3 vWorld;
  varying vec2 vPanel;
  uniform float fade;
  float seam(float axis, float span) {
    return abs(mod(axis + span * .5, span) - span * .5);
  }
  float line(float d, float r) {
    float w = max(fwidth(d) * .63, .0002);
    return 1. - smoothstep(r - w, r + w, d);
  }
  void main() {
    float z = vWorld.z - 1.15;
    float arch = seam(z, 4.65);
    float edges = min(vPanel.x, vPanel.y);
    float groove = seam(z, .155);
    float height = vWorld.y;
    float slat = line(groove, .025) - .6 * line(groove, .016);
    float occlusion = smoothstep(.02, .38, edges);
    vec3 graphite = vec3(.022, .026, .035);
    vec3 ice = vec3(.83, .91, 1.);
    vec3 orange = vec3(1., .169, .025);
    vec3 panel = graphite * (.64 + .8 * occlusion) * (.8 + slat * .52);
    panel *= 1. - .68 * line(groove, .011);
    panel += vec3(.055) * line(abs(groove - .034), .0025);
    panel *= 1. - .84 * line(edges, .009);
    panel *= .45 + .55 * smoothstep(.32, .56, arch);
    panel += ice * (.053 * exp(-1.48 * arch) + .008 * exp(-6. * edges));
    panel += vec3(.038) * line(abs(arch - .267), .009);
    if (arch < .208) {
      panel = vec3(.007, .01, .014) + .026 * line(arch, .17) + .09 * line(abs(arch - .175), .006);
      panel *= 1. - .86 * line(arch, .123);
      panel += ice * 8. * line(arch, .058);
    }
    float strip = abs(height - .68);
    panel += orange * (4. * line(strip, .018) + .38 * exp(-15. * strip));
    panel += ice * (.69 * exp(-11. * arch) + .093 * exp(-2.28 * arch));
    panel += ice * .75 * line(abs(height - .125), .01);
    float fog = exp(-.041 * length(cameraPosition - vWorld));
    gl_FragColor = vec4(mix(vec3(.006, .008, .013), panel, fog), fade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function createTunnel() {
  const scene = new Scene()
  scene.background = new Color(.009, .011, .016)
  const path = [[-3.68, -.2], [-4.33, .45], [-4.33, 2.67], [-3.23, 3.77], [3.23, 3.77], [4.33, 2.67], [4.33, .45], [3.68, -.2]]
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let i = 1; i < path.length; i++) {
    const [x0, y0] = path[i - 1]
    const [x1, y1] = path[i]
    const length = Math.hypot(x1 - x0, y1 - y0)
    const n = positions.length / 3
    for (const z of [-112, 112]) {
      positions.push(x0, y0, z, x1, y1, z)
      uvs.push(0, length, length, 0)
    }
    indices.push(n, n + 1, n + 2, n + 2, n + 1, n + 3)
  }

  const shell = new BufferGeometry()
  for (const z of [-108, 108]) {
    const n = positions.length / 3
    for (const [x, y] of path) {
      positions.push(x, y, z)
      uvs.push(0, 0)
    }
    for (let i = 1; i < path.length - 1; i++) {
      if (z > 0) indices.push(n, n + i, n + i + 1)
      else indices.push(n, n + i + 1, n + i)
    }
  }
  shell.setAttribute('position', new Float32BufferAttribute(positions, 3))
  shell.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  shell.setIndex(indices)
  const fade = { value: 1 }
  const walls = new Mesh(shell, new ShaderMaterial({
    uniforms: { fade }, transparent: true,
    vertexShader, fragmentShader
  }))
  walls.renderOrder = -3
  scene.add(walls)
  return { scene, fade }
}
