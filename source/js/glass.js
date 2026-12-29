// The six glass orbs of the dial, each with its project's icon embossed inside. After the orb of Zac's "Memory Archive: red relic":
// light bends on its way in, a little more for blue than for red, and the glass throws the studio's lamps back.
// The icon is a height map (media/face/, drawn by faces.mjs). The bent ray walks down to it, so the relief has sides and shifts as you look round it.
import * as THREE from 'three';

const VERTEX = `vP = normalize(normal);
vD = mat3(inverse(modelMatrix)) * ((modelMatrix * vec4(position, 1.)).xyz - cameraPosition);`;
const FRAGMENT = `varying vec3 vP, vD;
uniform sampler2D relief;
uniform float foc, lit;
const float LOW = -.26, TALL = .24, SIZE = .60; // the floor in the glass, how far the icon stands on it, and how wide it is
const vec3 L = vec3(-.46, .64, .615);
float high(vec2 p) { vec2 u = .5 + p / (2. * SIZE) ; return smoothstep(.12, .88, texture2D(relief, u).r) * step(abs(u.x - .5), .5) * step(abs(u.y - .5), .5); }
float lampAt(vec3 d, vec3 c, vec2 s, float soft) { // a square lamp in direction c
  vec3 x = normalize(cross(vec3(0., 1., .001), c)), y = cross(c, x); float t = dot(d, c); vec2 q = abs(vec2(dot(d, x), dot(d, y)) / max(t, .001)) - s;
  return step(0., t) * smoothstep(soft, -soft, max(q.x, q.y));
}
vec3 studio(vec3 d) {
  float k = mix(.05, .42, smoothstep(-.5, 1., d.y));
  k += 1.5 * lampAt(d, normalize(vec3(-.62, .78, .55)), vec2(.40, .26), .07) + .55 * lampAt(d, normalize(vec3(.95, .1, .35)), vec2(.10, .8), .05) + .35 * lampAt(d, normalize(vec3(.1, -.9, .5)), vec2(.7, .10), .08);
  return k * vec3(.98, .99, 1.02);
}
/** What lies in the glass at p: the floor or the icon. */
vec3 inside(vec2 p) {
  float h = high(p), e = .012, hx = high(p + vec2(e, 0.)) - high(p - vec2(e, 0.)), hy = high(p + vec2(0., e)) - high(p - vec2(0., e)), r = length(p);
  vec3 n = normalize(vec3(-vec2(hx, hy) * TALL / (2. * e), 1.));
  float shade = max(high(p + L.xy * .07), high(p + L.xy * .15) * .8);
  float pool = smoothstep(.15, .95, dot(p, normalize(vec2(.58, -.81)))) * smoothstep(1., .7, r); // light gathered on the far side
  vec3 ground = mix(vec3(.225, .245, .285), vec3(.060, .067, .085), smoothstep(.0, .85, r)) * (1. - .7 * shade) + vec3(.50, .55, .62) * pool * (.55 + .3 * foc);
  float dif = max(dot(n, L), 0.), glint = pow(max(dot(reflect(-L, n), vec3(0., 0., 1.)), 0.), 22.);
  vec3 icon = vec3(.95, .965, 1.) * (.20 + (.92 + .16 * foc) * dif) + glint * .35;
  return mix(ground, icon, smoothstep(.06, .5, h));
}
void main() {
  vec3 N = normalize(vP), d = normalize(vD), t = refract(d, N, 1. / 1.42);
  float c = clamp(-dot(d, N), 0., 1.);
  // down the bent ray to the relief
  float z0 = LOW + TALL, s = (N.z - z0) / max(-t.z, .05), dz = TALL / 18.; vec3 p = N + t * max(s, 0.), st = t * dz / max(-t.z, .05);
  for (int i = 0; i < 18; i++) { if (p.z <= LOW + TALL * high(p.xy)) break; p += st; }
  st *= .5; p -= st;
  for (int i = 0; i < 4; i++) { st *= .5; p += p.z <= LOW + TALL * high(p.xy) ? -st : st; }
  vec2 off = N.xy * dot(N.xy, N.xy) * .022;
  vec3 g = vec3(inside(p.xy + off).r, inside(p.xy).g, inside(p.xy - off).b);
  g *= mix(.30, 1., smoothstep(.02, .55, c)); // the edge looks through the most glass
  // the lamps again, small and upside down, on the back of the orb
  g += studio(normalize(vec3(-N.xy * 1.2, .8))) * .06;
  g += vec3(.80, .86, .95) * smoothstep(.45, 1., dot(N.xy, normalize(vec2(.58, -.81)))) * smoothstep(.70, .32, c) * smoothstep(.04, .24, c) * .95; // a bright crescent where the light leaves
  float F = .05 + .95 * pow(1. - c, 3.2);
  g = g * (1. - F * .8) + studio(reflect(d, N)) * (F * 1.9 + .17);
  g += pow(max(dot(reflect(d, N), L), 0.), 240.) * .9;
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
