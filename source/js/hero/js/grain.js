// Pencil grain: the finished frame is drawn once more, as graphite on the tooth of paper. It works on the device and its shadow; the
// project's screens are cut out and stay as they are, and so does the plain paper, so that the hero still runs into the page round it.
// The grain belongs to the paper: it does not flicker, and it costs nothing while the page is at rest.
import * as THREE from 'three';

const FULL = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const PENCIL = `varying vec2 vU; uniform sampler2D shot, mask; uniform vec2 px; uniform float dpr, amount; uniform vec3 paper;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float lum(vec2 u){ return dot(texture2D(shot, u).rgb, vec3(.3, .59, .11)); }
void main(){ vec3 c = texture2D(shot, vU).rgb; vec4 m = texture2D(mask, vU); float L = dot(c, vec3(.3, .59, .11)), P = dot(paper, vec3(.3, .59, .11)), dark = clamp((P - L) / P, 0., 1.);
  float on = max(m.r, smoothstep(.004, .06, dark)) * (1. - m.g) * amount; if (on < .004) { gl_FragColor = vec4(c, 1.); return; }
  vec2 p = gl_FragCoord.xy / dpr, s = mat2(.788, -.616, .616, .788) * p; // the hand strokes one way
  float tooth = noise(p * .95) * .45 + noise(p * 1.9 + 17.) * .35 + hash(floor(p * 2.)) * .2, stroke = noise(vec2(s.x * .055, s.y * .62)) * .6 + noise(vec2(s.x * .11 + 9., s.y * 1.25)) * .4, g = (tooth - .5) * 1.5 + (stroke - .5) * .9;
  vec2 e = px * 1.1; float gx = lum(vU + vec2(e.x, 0.)) - lum(vU - vec2(e.x, 0.)), gy = lum(vU + vec2(0., e.y)) - lum(vU - vec2(0., e.y)), line = clamp(length(vec2(gx, gy)) * 1.5 - .02, 0., .5);
  float hue = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)), tone = .11 + .19 * smoothstep(.0, .35, dark) * (1. - .55 * smoothstep(.6, 1., dark));
  vec3 d = mix(c, vec3(L) * vec3(.99, 1., 1.015), .5 * (1. - smoothstep(.08, .22, hue))); d -= g * tone; d -= m.r * .035 * (.5 + stroke); d -= line * (.45 + .8 * g) * m.r * .7; d += (1. - smoothstep(.0, .22, L)) * .09;
  gl_FragColor = vec4(mix(c, clamp(d, 0., 1.), on), 1.); }`;

/** group: the device. holes: its screens, each { mesh, w, h, r }, a flat mesh whose size is in its shader. */
export function pencil(R, group, holes, paper) {
  const shapes = new THREE.Scene(), white = new THREE.MeshBasicMaterial({ color: '#ff0000', toneMapped: false, side: 2 }), cuts = holes.map((hole) => new THREE.ShaderMaterial({ toneMapped: false, uniforms: { size: { value: new THREE.Vector2(hole.w, hole.h) }, r: { value: hole.r } }, vertexShader: 'varying vec2 vP; uniform vec2 size; void main(){ vP = position.xy * size; gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, .004, 1.); }', fragmentShader: 'varying vec2 vP; uniform vec2 size; uniform float r; void main(){ vec2 q = abs(vP) - size * .5 + r; if (length(max(q, 0.)) > r) discard; gl_FragColor = vec4(0., 1., 0., 1.); }' }));
  const twin = (geometry, material, of) => { const o = new THREE.Mesh(geometry, material); o.matrixAutoUpdate = false; o.matrixWorldAutoUpdate = false; o.matrixWorld = of.matrixWorld; o.frustumCulled = false; shapes.add(o); };
  group.traverse((o) => o.isMesh && !o.material.isShaderMaterial && twin(o.geometry, white, o)); holes.forEach((q, i) => twin(q.mesh.geometry, cuts[i], q.mesh));
  const mask = new THREE.WebGLRenderTarget(1, 1, { samples: 4 }), U = { shot: { value: null }, mask: { value: mask.texture }, px: { value: new THREE.Vector2() }, dpr: { value: 1 }, amount: { value: 0 }, paper: { value: new THREE.Vector3(...new THREE.Color(paper).convertLinearToSRGB().toArray()) } };
  const over = new THREE.Scene(), flat = new THREE.Camera(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: FULL, fragmentShader: PENCIL, uniforms: U, depthTest: false, depthWrite: false, toneMapped: false })), size = new THREE.Vector2(), black = new THREE.Color(0), was = new THREE.Color(); quad.frustumCulled = false; over.add(quad);
  return {
    /** Call after the scene is drawn. amount: 0 leaves the frame as it is. */
    draw(cam, amount) {
      if (amount <= 0) return; R.getDrawingBufferSize(size); if (!U.shot.value || mask.width !== size.x || mask.height !== size.y) { mask.setSize(size.x, size.y); U.shot.value?.dispose(); U.shot.value = new THREE.FramebufferTexture(size.x, size.y); U.shot.value.minFilter = U.shot.value.magFilter = THREE.LinearFilter; }
      U.px.value.set(1 / size.x, 1 / size.y).multiplyScalar(R.getPixelRatio()); U.dpr.value = R.getPixelRatio(); U.amount.value = amount; R.copyFramebufferToTexture(U.shot.value);
      const a = R.getClearAlpha(), auto = R.autoClear, sh = R.shadowMap.enabled; R.getClearColor(was); R.setClearColor(black, 0); R.shadowMap.enabled = false; R.setRenderTarget(mask); R.clear(); R.render(shapes, cam); R.setRenderTarget(null); R.setClearColor(was, a); R.shadowMap.enabled = sh; R.autoClear = false; R.render(over, flat); R.autoClear = auto;
    },
    free() { mask.dispose(); U.shot.value?.dispose(); white.dispose(); cuts.forEach((c) => c.dispose()); quad.geometry.dispose(); quad.material.dispose(); },
  };
}
