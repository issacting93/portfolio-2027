// A device is modelled from hundreds of parts, but only a few of them move by themselves. Everything that moves as one is joined here, by
// material, into one shape with shared corners: a frame is then a few dozen drawings, and the graphics card holds every corner once.
import * as THREE from 'three';

const MAPS = ['map', 'bumpMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'alphaMap', 'emissiveMap'];
/** `nodes`: the groups that something turns, moves or hides later. Call it when the pieces have their numbers (burst.js). */
export function join(root, nodes) {
  const keep = new Set([root, ...nodes]),
    sets = new Map();
  root.updateMatrixWorld(true);
  const walk = (o, node) => {
    if (keep.has(o)) node = o;
    if (o.isMesh && !o.material.isShaderMaterial && !o.userData.keep) {
      const M = new THREE.Matrix4().copy(node.matrixWorld).invert().multiply(o.matrixWorld),
        g = o.geometry,
        many = Array.isArray(o.material),
        n = (g.index ?? g.attributes.position).count;
      for (const { start, count, materialIndex } of many ? g.groups : [{ start: 0, count: n }]) {
        const m = many ? o.material[materialIndex] : o.material,
          // clear parts are drawn from back to front, so only those of one group are joined; the sunray metal is drawn from each part's own middle
          id = [node.uuid, m.uuid, o.renderOrder, o.castShadow, o.receiveShadow, m.transparent || m.transmission ? o.parent.uuid : '', m.userData.own ? o.uuid : ''].join();
        sets.set(id, [...(sets.get(id) ?? []), { o, g, m, M, node, start, count: Math.min(count, n - start) }]);
      }
    }
    for (const c of o.children) walk(c, node);
  };
  walk(root, root);
  const old = new Set();
  for (const l of sets.values()) {
    const { o, m, node } = l[0];
    if (l.length === 1 && !o.isInstancedMesh && !Array.isArray(o.material)) {
      if (!o.geometry.index) o.geometry = weld([{ ...l[0], M: new THREE.Matrix4() }], m); // it stays where it is
      continue;
    }
    const one = new THREE.Mesh(weld(l, m), m);
    one.renderOrder = o.renderOrder;
    one.castShadow = o.castShadow;
    one.receiveShadow = o.receiveShadow;
    node.add(one);
    l.forEach((p) => old.add(p.o));
  }
  old.forEach((o) => o.removeFromParent());
}

/** One shape out of many, in which equal corners are kept once. */
function weld(parts, m) {
  const has = (n) => parts.some((p) => p.g.attributes[n]),
    names = ['position', 'normal', ...(MAPS.some((k) => m[k]) ? ['uv'] : []), ...['aI', 'aE'].filter(has)],
    size = names.map((n) => ({ uv: 2, aI: 1 })[n] ?? 3),
    S = size.reduce((a, b) => a + b),
    total = parts.reduce((n, { o, count }) => n + count * (o.isInstancedMesh ? o.count : 1), 0),
    raw = new Float32Array(total * S),
    v = new THREE.Vector3(),
    M = new THREE.Matrix4(),
    N = new THREE.Matrix3();
  let w = 0;
  for (const { o, g, M: base, start, count } of parts)
    for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
      if (o.isInstancedMesh) o.getMatrixAt(i, M), M.premultiply(base);
      else M.copy(base);
      N.getNormalMatrix(M);
      const from = names.map((n) => g.attributes[n]);
      for (let c = start; c < start + count; c++) {
        const k = g.index ? g.index.array[c] : c;
        names.forEach((n, j) => {
          const a = from[j];
          if (j < 2) {
            v.fromBufferAttribute(a, k);
            if (j) v.applyNormalMatrix(N);
            else v.applyMatrix4(M);
            raw[w] = v.x + 0; // + 0: no negative zeros, they would count as another corner
            raw[w + 1] = v.y + 0;
            raw[w + 2] = v.z + 0;
          } else if (a) for (let s = 0; s < size[j]; s++) raw[w + s] = a.array[(a.isInstancedBufferAttribute ? i : k) * size[j] + s] + 0;
          w += size[j];
        });
      }
    }
  const bits = new Int32Array(raw.buffer),
    room = 2 ** Math.ceil(Math.log2(total * 2 + 1)),
    table = new Int32Array(room).fill(-1),
    index = new Uint32Array(total);
  let kept = 0;
  for (let i = 0; i < total; i++) {
    const p = i * S;
    let h = 2166136261;
    for (let s = 0; s < S; s++) h = Math.imul(h ^ bits[p + s], 16777619) ^ (h >>> 15);
    for (h = (h ^ (h >>> 13)) & (room - 1); ; h = (h + 1) & (room - 1)) {
      const at = table[h];
      if (at < 0) {
        table[h] = index[i] = kept;
        raw.copyWithin(kept++ * S, p, p + S);
        break;
      }
      let s = 0;
      while (s < S && bits[at * S + s] === bits[p + s]) s++;
      if (s === S) {
        index[i] = at;
        break;
      }
    }
  }
  const out = new THREE.BufferGeometry();
  let at = 0;
  names.forEach((n, j) => {
    const a = new Float32Array(kept * size[j]);
    for (let i = 0; i < kept; i++) for (let s = 0; s < size[j]; s++) a[i * size[j] + s] = raw[i * S + at + s];
    at += size[j];
    out.setAttribute(n, new THREE.BufferAttribute(a, size[j]));
  });
  out.setIndex(new THREE.BufferAttribute(kept < 65536 ? new Uint16Array(index) : index, 1));
  return out;
}
