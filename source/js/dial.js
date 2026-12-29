// The memory orb dial: what the core opens into. The orb, the contour halo, the binary ring and the contour maps come from Zac's "Memory Archive: red relic", redrawn here in the greys and amber of the device.
import * as THREE from 'three';
import { HALO } from './halo.js';
const TAU = Math.PI * 2,
  clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const canvas = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
const seeded = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822519)), ((h ^= h >>> 13) >>> 0) / 4294967296);
};
// a project with no picture gets its own contour map, grown from its code
export function contours(g, x, y, r, code, t, c) {
  const q = seeded(code),
    k = [2 + ((q() * 2) | 0), 3 + ((q() * 3) | 0), 5 + ((q() * 4) | 0)],
    p = [q() * TAU, q() * TAU, q() * TAU];
  for (let i = 0; i < 15; i++) {
    const b = r * (0.2 + i * 0.075);
    g.strokeStyle = i % 5 ? c.dim : c.fg;
    g.lineWidth = Math.max(1, r * (i % 5 ? 0.008 : 0.016));
    g.beginPath();
    for (let a = 0; a <= TAU + 0.05; a += 0.06) {
      const w =
        1 + Math.sin(a * k[0] + p[0] + i * 0.13 + t * 0.12) * 0.12 + Math.sin(a * k[1] + p[1] - i * 0.09) * 0.07 + Math.sin(a * k[2] + p[2] + t * 0.2) * 0.03;
      g.lineTo(x + Math.cos(a) * b * w, y + Math.sin(a) * b * w);
    }
    g.stroke();
  }
}

// ---------- what an orb shows: the project's picture, or a contour map with its code; a small orb takes the relief of its icon ----------
const seen = new Map();
export function memory(r, ready, lens) {
  const img = lens && r.face ? `face/${r.code.toLowerCase()}` : r.img,
    id = img === r.img ? r.code : `${r.code} face`;
  if (seen.has(id)) return seen.get(id);
  const S = 512,
    t = canvas(S, S, (x) => {
      const g = x.createRadialGradient(S / 2, S * 0.45, 20, S / 2, S / 2, S * 0.7);
      g.addColorStop(0, '#4a4f59');
      g.addColorStop(1, '#121317');
      x.fillStyle = g;
      x.fillRect(0, 0, S, S);
      if (img) return;
      contours(x, S / 2, S / 2, S * 0.46, r.code, 0, { fg: 'rgba(255,205,140,.95)', dim: 'rgba(226,230,238,.4)' });
      x.font = `600 ${r.code.length > 3 ? 104 : 138}px "Space Grotesk", sans-serif`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.lineWidth = 22;
      x.strokeStyle = '#22252b';
      x.strokeText(r.code, S / 2, S / 2);
      x.fillStyle = '#fff4e2';
      x.fillText(r.code, S / 2, S / 2 + 6);
    });
  if (img !== r.img) t.colorSpace = THREE.NoColorSpace; // heights, not a picture
  seen.set(id, t);
  if (img) {
    const i = new Image();
    i.onload = () => {
      const x = t.image.getContext('2d'),
        k = Math.max(S / i.width, S / i.height);
      x.drawImage(i, (S - i.width * k) / 2, (S - i.height * k) * (img === r.img ? (r.focus ?? 0.5) : 0.5), i.width * k, i.height * k);
      t.needsUpdate = true;
      ready?.();
    };
    i.src = `media/${img}.webp`;
  }
  return t;
}
// glyphs cut into the glass, round the orb above and below its middle
const ETCH = canvas(1024, 512, (x) => {
  x.fillStyle = '#000';
  x.fillRect(0, 0, 1024, 512);
  x.fillStyle = x.strokeStyle = '#fff';
  x.lineWidth = 2.4;
  for (let k = 0; k < 48; k++) {
    const b = (k * 1024) / 48 + 4,
      s = (k * 7) % 5;
    x.beginPath();
    if (s === 0) {
      x.moveTo(b, 122);
      x.lineTo(b + 6, 108);
      x.lineTo(b + 12, 122);
    } else if (s === 1) x.arc(b + 6, 115, 5.5, 0, 7);
    else if (s === 2) {
      x.moveTo(b, 109);
      x.lineTo(b + 12, 121);
      x.moveTo(b + 12, 109);
      x.lineTo(b, 121);
    } else if (s === 3) x.rect(b + 1, 109, 11, 11);
    else {
      x.moveTo(b + 6, 108);
      x.lineTo(b + 6, 122);
    }
    x.stroke();
  }
  x.fillRect(0, 138, 1024, 2.4);
  x.fillRect(0, 372, 1024, 2.4);
  for (let k = 0; k < 96; k++) x.fillRect((k * 1024) / 96, 382, 1.8, k % 4 ? 8 : 16);
});
ETCH.wrapS = THREE.RepeatWrapping;
ETCH.colorSpace = THREE.NoColorSpace;
export const orbMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: {
      a: { value: null },
      b: { value: null },
      m: { value: 0 },
      etch: { value: ETCH },
      foc: { value: 0 },
      yaw: { value: 0 },
      pitch: { value: 0 },
      zoom: { value: 1 },
      cut: { value: 1 },
      near: { value: 0 },
    },
    vertexShader:
      'varying vec3 vN,vV,vO;void main(){vO=normal;vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying vec3 vN,vV,vO;uniform sampler2D a,b,etch;uniform float m,foc,yaw,pitch,zoom,cut,near;
vec3 mem(vec2 u){u=clamp(u,.004,.996);return mix(texture2D(a,u).rgb,texture2D(b,u).rgb,m);}
void main(){vec3 N=normalize(vN);float fr=clamp(dot(N,normalize(vV)),0.,1.);
 float c=cos(pitch),s=sin(pitch);vec3 q=vec3(N.x,c*N.y-s*N.z,s*N.y+c*N.z);
 vec2 e=vec2(atan(q.x,q.z)/6.2832+.5+yaw,1.-acos(clamp(q.y,-1.,1.))/3.1416);float face=smoothstep(.05,.45,fr)*cut;
 float k=texture2D(etch,e).r,ex=texture2D(etch,e+vec2(.004,0.)).r-texture2D(etch,e-vec2(.004,0.)).r,ey=texture2D(etch,e+vec2(0.,.004)).r-texture2D(etch,e-vec2(0.,.004)).r;
 vec3 B=normalize(N+vec3(ex,-ey,0.)*.9*face),I=vec3(0.,0.,-1.);float w=mix(.5,.16,near);vec2 u=.5+N.xy*.5*zoom+vec2(-sin(yaw*6.2832)*.06,sin(pitch)*.12);
 vec3 g=vec3(mem(u+refract(I,B,1./1.40).xy*w).r,mem(u+refract(I,B,1./1.45).xy*w).g,mem(u+refract(I,B,1./1.51).xy*w).b);
 g=pow(g,vec3(.4545))*1.02;float l=dot(g,vec3(.3,.59,.11));g=mix(vec3(l)*vec3(.94,.97,1.03)*.85,g,.5+.5*foc);g*=mix(.72,.94,foc);g*=smoothstep(-.1,.5,fr)*.45+.6;
 g*=1.-.26*smoothstep(.55,1.,l);g=mix(g,vec3(1.,.93,.82),k*.3*face);
 vec3 L=normalize(vec3(-.45,.62,.64));float sp=pow(max(dot(reflect(-L,B),vec3(0.,0.,1.)),0.),70.);g+=sp*.85;
 float win=smoothstep(.02,.0,abs(length(N.xy-vec2(-.30,.42))-.30)-.035)*smoothstep(-.1,-.4,N.x);g+=win*.13;
 float F=pow(1.-fr,3.6);g=mix(g,mix(vec3(.72,.76,.82),vec3(1.,.72,.38),foc*.75),F*.85);
 gl_FragColor=vec4(g,1.);}`,
  });
// ---------- behind the dial ----------
const plane = (s, map, o) => {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(s, s),
    new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, ...o }),
  );
  m.castShadow = false;
  return m;
};
/** `glass`: the outline of the device's window. The dial lies in it, or over the whole page where the window is too small. */
export function backdrop(parent, glass, picture) {
  const veil = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { o: { value: 0 } },
      vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 p;uniform float o;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}void main(){float r=length(p*vec2(.8,1.));vec3 c=mix(vec3(.225,.238,.268),vec3(.066,.070,.082),smoothstep(.6,5.2,r));c+=(h(gl_FragCoord.xy)-.5)*.012;gl_FragColor=vec4(c,o);}',
    }),
  );
  veil.renderOrder = 14;
  const pane = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(glass.map(([x, y]) => new THREE.Vector2(x, y)))), veil.material.clone());
  pane.material.fragmentShader = pane.material.fragmentShader
    .replace('vec3(.225,.238,.268)', 'vec3(.150,.163,.205)')
    .replace('vec3(.066,.070,.082)', 'vec3(.070,.077,.100)')
    .replace('.6,5.2', '.4,3.6');
  pane.renderOrder = 14;
  const xs = glass.map((p) => p[0]),
    ys = glass.map((p) => p[1]),
    edge = (x, y, c) => new THREE.Plane(new THREE.Vector3(x, y, 0), c),
    inside = [edge(1, 0, -Math.min(...xs)), edge(-1, 0, Math.max(...xs)), edge(0, 1, -Math.min(...ys)), edge(0, -1, Math.max(...ys))];
  // the contours are traced once and only turned after that: tracing them again and again was most of the old page's lag
  Object.assign(HALO.P, { warp: 0.01, scale: 5, density: 0.24, spread: 0.054, layers: 3, spin: 0.24 });
  HALO.render(1000, 0.4, 0, 0, 170);
  const map = new THREE.CanvasTexture(HALO.c);
  map.colorSpace = THREE.SRGBColorSpace;
  const halo = plane(7.6, map);
  halo.renderOrder = 16;
  // the selected project's picture, large and faint, behind the halo and the dial. It shares the orb's textures, so it cross-fades with each turn
  const mid = new THREE.Vector2((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2),
    wide = Math.max(...xs) - Math.min(...xs);
  const show = (geometry, centre, size) => {
    const m = new THREE.Mesh(
      geometry,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { a: picture.a, b: picture.b, m: picture.m, o: { value: 0 }, c: { value: centre }, s: { value: size } },
        vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 p;uniform sampler2D a,b;uniform float m,o,s;uniform vec2 c;void main(){vec2 q=(p-c)/s,u=clamp(q+.5,0.,1.);vec3 k=mix(texture2D(a,u).rgb,texture2D(b,u).rgb,m);k=pow(k,vec3(.4545));k=mix(vec3(dot(k,vec3(.3,.59,.11))),k,.75);gl_FragColor=vec4(k,o*smoothstep(.52,.24,length(q*vec2(1.,1.25))));}',
      }),
    );
    m.renderOrder = 15;
    return m;
  };
  const inGlass = show(pane.geometry, mid, wide),
    overPage = show(new THREE.PlaneGeometry(7.6, 7.6), new THREE.Vector2(), 7.6);
  parent.add(veil, pane, inGlass, overPage, halo);
  return {
    halo,
    set(t, ang, full) {
      const v = clamp((t - 0.1) / 0.5),
        h = clamp((t - 0.45) / 0.55),
        e = 1 - (1 - h) ** 3;
      veil.material.uniforms.o.value = pane.material.uniforms.o.value = v * v * (3 - 2 * v);
      veil.visible = v > 0 && full;
      pane.visible = v > 0 && !full;
      veil.position.z = full ? 0.8 : 0.56;
      pane.position.z = 0.56;
      halo.position.z = veil.position.z + 0.02;
      inGlass.position.z = overPage.position.z = veil.position.z + 0.01;
      inGlass.material.uniforms.o.value = overPage.material.uniforms.o.value = e * 0.3;
      inGlass.visible = h > 0 && !full;
      overPage.visible = h > 0 && full;
      halo.material.clippingPlanes = full ? null : inside;
      halo.visible = h > 0;
      halo.material.opacity = e * (full ? 0.34 : 0.24);
      halo.scale.setScalar((0.6 + 0.4 * e) * (full ? 1 : 0.8));
      halo.rotation.z = ang * 0.3 - (1 - e) * 0.6;
    },
  };
}
