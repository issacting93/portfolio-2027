// The two kinds of glass in the dial.
//   iconMaterial  a small dark lens with a project's icon in glowing lines. The chosen one is amber and brighter.
//   orbMaterial   the ball in the middle: dark frosted glass with the chosen project's icon etched in it. It can be turned by hand, its
//                 etching wears off and grows back as another icon. An amber ember glows in it; with nothing chosen it has no etching. It clears to show the project's picture before a project opens.
// The lines of an icon come from a height map (media/face/, drawn by faces.mjs). Bending of the light after the orb of Zac's "Memory
// Archive: red relic", whose band of small signs is on this ball too.
import * as THREE from 'three';

const VERTEX = `vP = normalize(normal);
vD = mat3(inverse(modelMatrix)) * ((modelMatrix * vec4(position, 1.)).xyz - cameraPosition);`;
const COMMON = `varying vec3 vP, vD;
const vec3 L = vec3(-.46, .64, .615);
float line(sampler2D t, vec2 u, float blur) { return textureLod(t, u, blur).r * step(abs(u.x - .5), .5) * step(abs(u.y - .5), .5); }
float lampAt(vec3 d, vec3 c, vec2 s, float soft) { // a square lamp in direction c
  vec3 x = normalize(cross(vec3(0., 1., .001), c)), y = cross(c, x); float t = dot(d, c); vec2 q = abs(vec2(dot(d, x), dot(d, y)) / max(t, .001)) - s;
  return step(0., t) * smoothstep(soft, -soft, max(q.x, q.y));
}`;

const ICON = `${COMMON}
uniform sampler2D relief;
uniform float on, near, lit;
void main() {
  vec3 P = normalize(vP), d = normalize(vD);
  float c = clamp(-dot(d, P), 0., 1.), r = length(P.xy);
  vec2 u = .5 + P.xy / 1.56, w = vec2(fwidth(u.x) + fwidth(u.y)) * .5;
  float lod = max(0., log2(w.x * 512.)), ink = smoothstep(.34, .62, line(relief, u, lod)),
    close = line(relief, u, max(lod, 4.4)), wide = line(relief, u, max(lod, 6.1));
  // black glass behind the lines, a little lighter at its rim
  vec3 g = mix(vec3(.030, .032, .038), vec3(.085, .09, .10), smoothstep(.55, .98, r));
  g += vec3(.75, .8, .88) * lampAt(reflect(d, P), normalize(vec3(-.62, .78, .55)), vec2(.34, .14), .10) * .16;
  g += vec3(.8, .85, .92) * pow(1. - c, 4.) * .35;
  vec3 pale = vec3(.84, .91, 1.) * (.82 + .18 * near), warm = vec3(1., .64, .20), core = mix(pale, vec3(1., .80, .46), on), aura = mix(vec3(.62, .76, .95), warm, on);
  g += aura * (close * mix(.52, .95, on) + wide * mix(.36, .85, on)) * (1. - ink);
  g = mix(g, core * mix(1., 1.12, on), ink);
  gl_FragColor = vec4(g * lit, 1.);
}`;

const ORB = `${COMMON}
uniform sampler2D ea, eb, a, b, signs;
uniform float m, memo, poke, idle, scale;
uniform mat3 spin;
float hash(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
const float SIZE = .66;
float bare; // where there is no etching, with nothing chosen
float wear; // where the old etching has already given way to the new one
vec2 icon(vec3 P) { return .5 + vec2(P.x * sign(P.z), P.y) / (2. * SIZE); } // on the back too, the right way round
// engraved marks that show how far the ball has turned: a graduated belt, as on an instrument, with a long mark for each step
float coarse; // how wide a pixel is on the ball: where it is drawn small, the finest marks are left out
float groove(float x, float w, float s) { return smoothstep(w + s, w - s * .5, abs(x)); }
float mark(float a, float n, float r, float y, float w, float tall, float s) { return groove((fract(a * n + .5) - .5) / n * 6.28318 * r, w, s) * smoothstep(tall + s, tall - s, y); }
float lines(vec3 P, float s) {
  float a = atan(P.x, P.z) / 6.28318, r = length(P.xz), y = abs(P.y);
  return max(mark(a, 8., r, y, .010, .46, s), max(mark(a, 24., r, y, .0065, .20, s) * smoothstep(.07, .045, coarse), mark(a, 72., r, y, .0045, .085, s) * smoothstep(.034, .022, coarse)));
}
float cut(vec3 P, float blur) { float ruled = scale > 0. ? scale * lines(P, blur > 4. ? .05 : max(.0055, exp2(blur) * .0014)) * (blur > 4. ? .6 : 1.) : 0.; vec2 u = icon(P); return max(ruled, mix(line(ea, u, blur), line(eb, u, blur), wear) * smoothstep(.02, .2, abs(P.z)) * (1. - bare)); }
float sign8(vec3 P) { return textureLod(signs, vec2(atan(P.x, P.z) / 6.28318 + .5, 1. - acos(clamp(P.y, -1., 1.)) / 3.14159), 0.).r; }
vec3 seen(vec2 u) { u = clamp(u, .004, .996); return pow(mix(texture2D(a, u).rgb, texture2D(b, u).rgb, m), vec3(.4545)); }
void main() {
  vec3 P = normalize(vP), d = normalize(spin * normalize(vD)), N = spin * P; // P turns with the ball, N and d stand still
  float c = clamp(-dot(d, N), 0., 1.);
  wear = smoothstep(-.12, .12, m * 1.3 - .15 - noise(P * 7.) * .7 - .3 * (.5 - .5 * P.y));
  bare = smoothstep(-.12, .12, idle * 1.3 - .15 - noise(P * 7. + 3.) * .7 - .3 * (.5 + .5 * P.y));
  float going = 4. * max(wear * (1. - wear), bare * (1. - bare));
  // the ground surface: fine grain, a coarser cloud, and strokes that run round the ball
  float px = fwidth(P.x) + fwidth(P.y); coarse = length(fwidth(N.xy)) / max(.3, N.z);
  float fine = mix(noise(P * 95.), .5, smoothstep(.004, .02, px)), cloud = noise(P * 5.) * .6 + noise(P * 13.) * .4,
    strokes = noise(vec3(P.y * 90., atan(P.x, P.z) * 2.5, 3.));
  float grain = .5 * fine + .5 * mix(strokes, .5, smoothstep(.006, .03, px));
  float e = max(.0055, px * .45), lod = max(0., log2(px * .5 / (2. * SIZE) * 512.)), h = smoothstep(.25, .7, cut(P, lod)), halo = cut(P, 5.2);
  vec3 slope = vec3(cut(P + vec3(e, 0., 0.), lod) - cut(P - vec3(e, 0., 0.), lod), cut(P + vec3(0., e, 0.), lod) - cut(P - vec3(0., e, 0.), lod), 0.);
  if (scale > 0.) slope.z = cut(P + vec3(0., 0., e), lod) - cut(P - vec3(0., 0., e), lod); // the lines run round the sides too
  float marks = sign8(P), wall = clamp(length(slope) * 1.1, 0., 1.);
  vec3 F = normalize(N + spin * slope * .7 + (grain - .5) * .16 + (cloud - .5) * .10); // the normal of the rough surface
  float up = max(dot(F, L), 0.), below = max(dot(F, normalize(vec3(.62, -.74, .25))), 0.);
  // dark glass, with depth: contour lines on a smaller ball inside
  vec3 g = mix(vec3(.030, .034, .042), vec3(.075, .083, .098), cloud);
  vec3 t = refract(d, normalize(N + spin * slope * .55), 1. / 1.42); float k = dot(N, t), q = k * k - (1. - .46);
  if (q > 0.) { vec3 H = transpose(spin) * (N + t * (-k - sqrt(q))); float f = noise(H * 1.9 + 4.) * 7. + noise(H * 4.3) * 1.2, w = fwidth(f) + .04;
    float iso = smoothstep(w + .07, w * .4, abs(fract(f) - .5)); g += vec3(.42, .50, .62) * iso * .085 * smoothstep(0., .25, q) * (1. + 1.6 * h); }
  g = mix(g, g * .72 + vec3(.012, .017, .024), h); // the cut is polished: no frost in it, so it is the clearest part of the ball
  // an ember in the middle of the ball, seen through uneven smoke; an etching dims it a little, and its grooves more
  float glow = mix(.80, 1., idle);
  {
    float smoke = 0., depth = -2. * k;
    for (int i = 0; i < 5; i++) { vec3 H = N + t * depth * (float(i) + .5) / 5.; float r2 = dot(H, H); H = transpose(spin) * H;
      smoke += exp(-r2 * 3.2) * (.35 + 1.3 * smoothstep(.25, .8, noise(H * 2.3 + 7.) * .65 + noise(H * 7.3) * .35)); }
    smoke /= 5.; float off = length(cross(N, t)), heart = exp(-off * off * 16.);
    vec3 fire = vec3(1., .45, .06) * smoke * 1.5 + vec3(1., .66, .26) * heart * (.34 + .5 * smoke) + vec3(.60, .24, .03) * pow(1. - c, 2.5) * .30;
    g = g * .55 + fire * glow * (.90 + .20 * grain) * (1. - .45 * h);
  }
  // frost: what the lamp leaves on the rough surface
  float rough = 1. - .94 * h;
  g += vec3(.80, .86, .94) * (pow(up, 1.5) * (.25 + .34 * (grain - .35)) + .045 * grain) * (.7 + .6 * cloud) * rough * vec3(.40, .27, .17);
  g += vec3(.60, .70, .85) * pow(below, 2.4) * .34 * smoothstep(.75, .15, c) * rough;
  // the etching: a clear groove. Only its walls show: the one under the lamp in shadow, the one across from it alight, and a little of the light spills past it
  float side = dot(normalize((spin * slope).xy + 1e-5), normalize(L.xy)), lip = smoothstep(.16, .74, wall);
  g *= 1. - .72 * lip * smoothstep(-.15, .7, side);
  g += vec3(1., .95, .86) * lip * (.24 + .95 * pow(smoothstep(-.35, .9, -side), 1.3)) * (.66 + .3 * up);
  // and they mirror the lamps of the studio, so that glints run along them as the ball turns
  vec3 W = normalize(N + spin * slope * 1.5), M = reflect(d, W);
  float glint = lampAt(M, normalize(vec3(-.55, .72, .42)), vec2(.42, .20), .10) + lampAt(M, normalize(vec3(.80, .35, .48)), vec2(.10, .55), .08) * .8 + lampAt(M, normalize(vec3(.35, -.80, .48)), vec2(.45, .10), .08) * .5;
  g += vec3(.95, .98, 1.) * glint * lip * .8;
  g += vec3(1., .62, .24) * halo * (1. - h) * .18;
  g = mix(g, vec3(.70, .76, .84) * (.30 + .5 * up), marks * .55 * smoothstep(.1, .4, c));
  g += vec3(1., .66, .26) * going * .30 * (.4 + h); // a warm edge while one etching gives way to the next
  // lamps of the studio, spread by the frost; a clear skin over it throws a thin one back
  vec3 R = reflect(d, F), S = reflect(d, N); float edge = pow(1. - c, 3.4);
  g += pow(max(dot(R, L), 0.), 16.) * .20 * vec3(.95, .98, 1.);
  g += (lampAt(S, normalize(vec3(-.62, .78, .55)), vec2(.30, .13), .05) * .16 + lampAt(S, normalize(vec3(.95, .1, .35)), vec2(.05, .7), .05) * .12) * (.6 + .8 * grain) * (1. - .5 * h);
  // a polished skin: a small window with its cross bar, high on the left, and a thin line of light low on the right
  vec3 K = normalize(vec3(-.70, .70, .10)); vec2 kq = vec2(dot(S, normalize(cross(vec3(0., 1., .001), K))), 0.) / max(dot(S, K), .001);
  g += vec3(.92, .96, 1.) * lampAt(S, K, vec2(.21, .12), .014) * smoothstep(.012, .026, abs(kq.x)) * (.30 + .22 * S.y);
  g += vec3(.75, .84, 1.) * smoothstep(.022, .004, abs(length(N.xy) - .90)) * smoothstep(.80, .99, dot(normalize(N.xy + 1e-5), normalize(vec2(.72, -.69)))) * .42;
  g = mix(g, mix(vec3(.12, .13, .15), vec3(.62, .68, .76), smoothstep(-.4, .9, N.y)), edge * .75);
  g += vec3(1., .74, .40) * poke * (.10 + .30 * h + .5 * smoothstep(.07, 0., abs(length(N.xy) - poke)) * (1. - poke));
  // cleared: the project's picture stands in the ball
  float open = smoothstep(-.18, .10, memo * 1.45 - length(N.xy) - .22 * noise(P * 9.) - .06);
  if (open > 0.) {
    vec2 u = .5 + N.xy * .47 * mix(.72, 1., c);
    vec3 s = vec3(seen(u + N.xy * edge * -.10).r, seen(u).g, seen(u + N.xy * edge * .10).b);
    s = mix(vec3(dot(s, vec3(.3, .59, .11))), s, .35 + .65 * memo) * (.35 + .65 * smoothstep(.0, .55, c)) * mix(.62, .94, memo);
    s += pow(max(dot(S, L), 0.), 180.) * .7 + lampAt(S, normalize(vec3(-.62, .78, .55)), vec2(.30, .13), .02) * .16;
    s = mix(s, vec3(.80, .86, .94), edge * .7);
    g = mix(g, s, open);
    g += vec3(1., .74, .40) * 4. * open * (1. - open) * .30;
  }
  gl_FragColor = vec4(g, 1.);
}`;

// not ShaderMaterials, so that they fly with the rest of the device (burst.js)
const glass = (name, fragment, uniforms) => {
  const m = new THREE.MeshBasicMaterial({ toneMapped: false });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = 'varying vec3 vP, vD;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n' + VERTEX);
    s.fragmentShader = fragment;
  };
  m.customProgramCacheKey = () => name;
  m.userData.u = uniforms;
  return m;
};
/** `on` 0..1: chosen. `near`: under the pointer or close to the top. */
export const iconMaterial = () => glass('icon', ICON, { relief: { value: null }, on: { value: 0 }, near: { value: 0 }, lit: { value: 1 } });
/** `ea`, `eb` the icons, `a`, `b` the pictures, `m` from one to the other; `memo` 0..1 clears the ball; `idle` 0..1 nothing chosen, no icon; `scale` 1 engraves lines that show it turning; `spin` how it is turned. */
export const orbMaterial = (signs) =>
  glass('ball', ORB, Object.fromEntries(Object.entries({ ea: null, eb: null, a: null, b: null, m: 0, memo: 0, idle: 0, poke: 0, scale: 0, signs, spin: new THREE.Matrix3() }).map(([k, value]) => [k, { value }])));
