// The six glass orbs of the dial, each with its project's icon engraved in the front. After the orb of Zac's "Memory Archive: red relic":
// light bends on its way in, a little more for blue than for red, and the glass throws the studio's lamps back.
// The icon has no colour: it is a cut in the glass, as a laser leaves it. Its depth comes from a height map (media/face/, drawn by faces.mjs).
import * as THREE from 'three';

const VERTEX = `vP = normalize(normal);
vD = mat3(inverse(modelMatrix)) * ((modelMatrix * vec4(position, 1.)).xyz - cameraPosition);`;
const FRAGMENT = `varying vec3 vP, vD;
uniform sampler2D relief;
uniform float foc, lit;
const float DEEP = .085, SIZE = .80; // how deep the engraving goes, and how wide it is
const vec3 L = vec3(-.46, .64, .615);
const vec2 FAR = vec2(.58, -.81); // the side away from the lamp
float high(vec2 p) { vec2 u = .5 + p / (2. * SIZE); return smoothstep(.10, .90, texture2D(relief, u).r) * step(abs(u.x - .5), .5) * step(abs(u.y - .5), .5); }
float lampAt(vec3 d, vec3 c, vec2 s, float soft) { // a square lamp in direction c
  vec3 x = normalize(cross(vec3(0., 1., .001), c)), y = cross(c, x); float t = dot(d, c); vec2 q = abs(vec2(dot(d, x), dot(d, y)) / max(t, .001)) - s;
  return step(0., t) * smoothstep(soft, -soft, max(q.x, q.y));
}
vec3 studio(vec3 d) {
  float k = mix(.05, .42, smoothstep(-.5, 1., d.y));
  k += 1.5 * lampAt(d, normalize(vec3(-.62, .78, .55)), vec2(.30, .17), .07) + .55 * lampAt(d, normalize(vec3(.95, .1, .35)), vec2(.10, .8), .05) + .35 * lampAt(d, normalize(vec3(.1, -.9, .5)), vec2(.7, .10), .08);
  return k * vec3(.98, .99, 1.02);
}
/** What shows through the glass at p, on the bottom of its cup: turned metal, lit from the far side. \`soft\` blurs it. */
float cup(vec2 p, float soft) {
  float r = length(p), k = mix(.30, .085, smoothstep(.0, .8, r)), w = .012 + soft;
  k += .16 * smoothstep(w, 0., abs(r - .60)) * (1. - soft * 6.) - .10 * smoothstep(w * 2., 0., abs(r - .50)) * (1. - soft * 6.);
  k += .62 * smoothstep(.12, .95, dot(p, FAR)) * smoothstep(1.05, .7, r);
  return k;
}
void main() {
  vec3 P = normalize(vP), d = normalize(vD), q = P;
  float c0 = clamp(-dot(d, P), 0., 1.), ds = DEEP / 10. / max(c0, .25);
  // into the cut: the ray goes on through the air until it meets the glass at the bottom or the side
  for (int i = 0; i < 12; i++) { if (length(q) <= 1. - DEEP * high(q.xy) + .0005) break; q += d * ds; }
  float h = high(q.xy), e = .010, hx = high(q.xy + vec2(e, 0.)) - high(q.xy - vec2(e, 0.)), hy = high(q.xy + vec2(0., e)) - high(q.xy - vec2(0., e));
  vec3 N = normalize(normalize(q) + vec3(hx, hy, 0.) * DEEP / (2. * e) * 1.15); // the walls lean inwards
  float c = clamp(-dot(d, N), 0., 1.), wall = clamp(length(vec2(hx, hy)) * 1.4, 0., 1.), frost = h * (1. - wall);
  // through the glass to the cup, blue bent more than red
  vec3 g, eta = vec3(1.40, 1.44, 1.48); float soft = frost * .13;
  for (int i = 0; i < 3; i++) { vec3 t = refract(d, N, 1. / eta[i]); vec2 at = q.xy + t.xy * (q.z + .55) / max(-t.z, .2); g[i] = cup(at, soft); }
  g *= vec3(.93, .98, 1.08) * mix(.30, 1., smoothstep(.02, .55, c0));
  g += vec3(.80, .86, .95) * smoothstep(.45, 1., dot(P.xy, FAR)) * smoothstep(.70, .32, c0) * smoothstep(.04, .24, c0) * .95; // a bright crescent where the light leaves
  // the laser leaves the bottom of the cut a little rough: no colour of its own, it only scatters the lamp
  float up = max(dot(N, L), 0.);
  g = mix(g, g * .80 + vec3(.95, .98, 1.02) * (.06 + .20 * up * (1. + .5 * foc)), frost);
  // walls away from the lamp fall dark, those that face it catch it
  float side = dot(vec2(hx, hy), normalize(L.xy)) / max(length(vec2(hx, hy)), .001);
  g *= 1. - .62 * wall * smoothstep(.2, -.9, side);
  g += vec3(.98, .99, 1.02) * wall * smoothstep(.1, 1., side) * (.80 + .3 * foc);
  vec3 R = reflect(d, N);
  float F = .05 + .95 * pow(1. - c, 3.2);
  g = g * (1. - F * .8) + studio(R) * (F * 1.9 * (1. - .5 * wall) + .17) * (1. - .75 * frost);
  g += pow(max(dot(R, L), 0.), 240.) * .9 * (1. - frost) + pow(max(dot(R, L), 0.), 14.) * .10 * frost;
  gl_FragColor = vec4(g * lit, 1.);
}`;

export function glassMaterial() {
  const uniforms = { relief: { value: null }, foc: { value: 0 }, lit: { value: 1 } },
    m = new THREE.MeshBasicMaterial({ toneMapped: false }); // not a ShaderMaterial, so that the orbs fly with the rest (burst.js)
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = 'varying vec3 vP, vD;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n' + VERTEX);
    s.fragmentShader = FRAGMENT;
  };
  m.customProgramCacheKey = () => 'orb';
  m.userData.u = uniforms;
  return m;
}
