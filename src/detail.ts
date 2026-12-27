import type { MeshStandardMaterial } from 'three'

const grille = `
  vec2 p = localPanel.xy * 59.;
  vec2 cell = vec2(1., 1.732);
  vec2 u = abs(mod(p, cell) - .5 * cell);
  vec2 v = abs(mod(p + .5 * cell, cell) - .5 * cell);
  vec2 q = dot(u, u) < dot(v, v) ? u : v;
  float hex = max(q.x, dot(q, vec2(.5, .866)));
  float aa = max(.012, fwidth(hex) * .59);
  float mask = smoothstep(.417 - aa, .417 + aa, hex);
  mask = mix(mask, .21, smoothstep(.28, 1.1, fwidth(p.y)));
  outgoingLight = vec3(.0019) + mask * (outgoingLight * .7 + vec3(.024, .027, .031));
`

const weave = `
  vec2 p = vec2(localPanel.x + localPanel.z * .59, localPanel.y - localPanel.z * .86) * 190.;
  float area = max(fwidth(p.x), fwidth(p.y));
  float checker = mod(floor(p.x) + floor(p.y), 2.);
  float twill = sin(mix(p.x, p.y, checker) * 6.283);
  outgoingLight *= .51 + .19 * twill * (1. - smoothstep(.23, .79, area));
`

export function detail(material: MeshStandardMaterial) {
  const pattern = material.name === 'Carbon' ? weave : grille
  material.customProgramCacheKey = () => material.name
  material.onBeforeCompile = shader => {
    const varying = 'varying vec3 localPanel;\n'
    shader.vertexShader = varying + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      localPanel = position * length(modelMatrix[0].xyz);
    `)
    shader.fragmentShader = varying + shader.fragmentShader.replace('#include <opaque_fragment>', pattern + '\n#include <opaque_fragment>')
  }
}
