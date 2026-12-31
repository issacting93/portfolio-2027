// The other device: the research recorder. It lives in a layer of its own (a shadow root, so that its look and names stay apart from the
// page's) and draws with the page's own renderer, camera and light. stage.js takes it apart and puts it together.
import * as THREE from 'three';
import { build, slots, U, GLASS } from './device.js';
import { RECORDS } from './data.js';
import CSS from './look.css';
import SCREEN from '../screen.css';
import HTML from './view.html';
import { page } from './screen.js';
import { D, mix, clamp, ease } from '../kit.js';
import { upright } from '../stage.js';

/** Builds the recorder and its layer. The page lends the renderer; `title` moves the name that stands over both devices. */
export async function mount({ R, scene, cam, title, settle, held: hold }) {
  const host = document.createElement('div');
  host.id = 'lab';
  document.body.append(host);
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${SCREEN}${CSS}</style>${HTML}`;
  const $ = (s) => root.querySelector(s),
    body = $('#lay'),
    still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let on = false;
  body.hidden = true;
  const STEP = 45 * D,
    N = RECORDS.length;

  // ---------- state ----------
  const S = { rec: 0, page: 'cover' };
  const V = {
    read: false,
    open: 0,
    wantOpen: 0,
    k: 1,
    from: null,
    pose: null,
    yaw: 0,
    pitch: 0,
    idle: 9,
    jog: 0,
    wantJog: 0,
    dirty: 3,
    down: {},
    scroll: 0,
  };
  let dev,
    W = 1,
    H = 1,
    top = 0,
    dock = false,
    low = false,
    held = null; // dock: display and keys under the device; low: a phone on its side

  // ---------- white walls for the reflections, and the shadow it stands on ----------
  const paint = (w, h, f) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  let air,
    floor,
    bare = !R; // bare: no 3D, so the display and its keys stand alone
  if (!bare) {
    const s = new THREE.Scene(),
      panel = (c, k, w, h, x, y, z) => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }),
        );
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        s.add(m);
      };
    s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: '#b9bcc0', side: THREE.BackSide })));
    panel('#ffffff', 4.2, 16, 9, 0, 14, 5);
    panel('#ffffff', 2.6, 5, 16, -15, 4, 8);
    panel('#ffffff', 1.6, 3, 16, 16, 3, 6);
    panel('#17181b', 1, 4, 22, -9, 0, 14);
    panel('#17181b', 1, 3, 22, 10, 0, 14);
    panel('#2a2c30', 1, 20, 5, 0, -5, 15);
    panel('#6f7277', 1, 16, 7, 0, 3, 17);
    panel('#ffffff', 1.1, 40, 30, 0, 4, -18);
    panel('#ffffff', 1.6, 30, 30, 0, -14, 0);
    air = new THREE.PMREMGenerator(R).fromScene(s, 0.015, 0.1, 100).texture;
    const t = paint(1024, 512, (x) => {
      x.filter = 'blur(34px)';
      x.fillStyle = 'rgba(52,56,64,.42)';
      x.fillRect(150, 214, 724, 60);
      x.filter = 'blur(70px)';
      x.fillStyle = 'rgba(60,64,72,.3)';
      x.fillRect(170, 210, 690, 110);
      x.filter = 'blur(7px)';
      x.fillStyle = 'rgba(30,33,40,.55)';
      x.fillRect(160, 238, 118, 17);
      x.fillRect(748, 238, 118, 17);
    });
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(13.4, 6.7).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }),
    );
    m.position.set(0.05, U(0, 687.5)[1], 0.2);
    m.renderOrder = -5;
    floor = m;
    m.visible = false;
    scene.add(m);
  }

  // ---------- the camera ----------
  /** The whole device, to the right of the name. */
  const beside = () => {
    const k = Math.min(H / 580, (W - 280) / 1080);
    return [672 - 140 / k, 440, 10, H / k];
  };
  function goal() {
    // which part of the picture to frame: [centre x, centre y, width, height], in its pixels
    const [x, y, w, h] = dock ? [674, 437, 980, 530] : low ? (V.read ? [740, 457, 10, 352] : beside()) : V.read ? [672, 481, 890, 486] : [672, 383, 1060, 700],
      a = W / H,
      d = Math.max(h, w / a) / 200 / Math.tan(10 * D),
      p = U(x, y),
      o = ease(V.open);
    return { x: p[0], y: p[1] - 0.55 * o, z: GLASS + 0.5 * o, d: d * mix(1, 1.06, o), a: -36 * o, e: 15 * o };
  }
  const fly = () => {
    V.from = V.pose && { ...V.pose };
    V.k = still ? 1 : 0;
    V.yaw = V.pitch = 0;
    wake();
  };
  const wake = (n = 3) => {
    V.dirty = Math.max(V.dirty, n);
  };

  // ---------- going somewhere ----------
  function show(p, o = {}) {
    // the one way to change what the display shows
    Object.assign(S, o);
    S.page = p;
    const read = o.read ?? p !== 'cover';
    if (read !== V.read && o.read !== null) {
      V.read = read;
      if (V.wantOpen && read) caseOpen(false);
      fly();
    }
    body.classList.toggle('read', V.read);
    document.body.classList.toggle('lab-in', !dock && (V.read || !!V.wantOpen));
    render(true);
    lamps();
    wake();
  }
  function render(fresh) {
    const m = $('#main'),
      at = root.activeElement,
      keep = m.contains(at) ? at.dataset : null,
      y = m.scrollTop,
      r = RECORDS[S.rec];
    m.innerHTML = page(S);
    m.scrollTop = fresh ? 0 : y;
    if (keep?.rec != null) m.querySelector(`[data-rec="${keep.rec}"]`)?.focus({ preventScroll: true });
    keys();
    $('#num').textContent = `${S.rec + 1} / ${N}`;
    $('#what').textContent = r.name;
    $('#mini').textContent = S.page === 'index' ? 'Index' : S.page === 'about' ? 'Issac Ting' : r.name;
    $('#back').hidden = !V.read;
    $('#case').hidden = V.read;
  }
  /** The keys over the 3D ones: the index, then a link for each place this project can be read or tried. */
  function keys() {
    const nav = $('#keys');
    if (nav.dataset.rec === String(S.rec)) return;
    const at = [...nav.children].indexOf(root.activeElement),
      l = RECORDS[S.rec].links,
      w = slots(l.length);
    nav.dataset.rec = S.rec;
    nav.innerHTML =
      `<button data-k="index">index</button>` +
      l
        .map(
          ([t, u, say], i) =>
            `<a data-k="${i}" href="${u}" target="_blank" rel="noopener" aria-label="${say} (opens in a new tab)" style="left:${(w[i].x - w[i].w / 2 - 247).toFixed(1)}px;width:${w[i].w.toFixed(1)}px">${t}</a>`,
        )
        .join('');
    if (at >= 0) nav.children[Math.min(at, l.length)].focus({ preventScroll: true });
  }
  function lamps() {
    // the lamp under a key is lit while it is being pressed, and only the keys of this project stand in the strip
    if (dev)
      dev.banks.forEach((b, i) => {
        b.set.visible = i === S.rec;
        b.keys.forEach((k, j) => {
          const a = (V.down[j] || 0) > 0.05;
          k.m.color.set(a ? '#ff9d38' : '#8b8e94');
          k.s.material.opacity = a ? 0.75 : 0;
        });
      });
    $('#keys [data-k=index]').setAttribute('aria-pressed', S.page === 'index');
    $('#keys [data-k=index]').toggleAttribute('data-on', S.page === 'index');
  }
  function record(i, p = 'cover', read) {
    const j = ((i % N) + N) % N;
    V.wantJog = Math.round(V.wantJog / STEP) * STEP + (Math.abs(i - S.rec) === 1 ? i - S.rec : 0) * STEP;
    V.down = {};
    show(p, { rec: j, read });
  }
  const say = (s) => {
    const t = $('#tip');
    t.textContent = s;
    t.style.opacity = 1;
    clearTimeout(say.t);
    say.t = setTimeout(() => (t.style.opacity = 0), 3200);
  };
  function caseOpen(on) {
    V.wantOpen = on ? 1 : 0;
    $('#case').setAttribute('aria-pressed', on);
    $('#case').textContent = on ? 'Close the case' : 'Open the case';
    body.classList.toggle('open', on);
    document.body.classList.toggle('lab-in', on);
    if (on && V.read) {
      V.read = false;
      body.classList.remove('read');
      $('#back').hidden = true;
      $('#case').hidden = false;
    }
    fly();
  }

  const stop = () => show('cover');
  const press = () => {
    show('index');
    wake(20);
  };
  // a link key goes down when it is used; the link itself does the rest
  $('#keys').addEventListener('click', (e) => {
    const k = e.target.dataset.k;
    if (k === 'index') return press();
    if (k == null) return;
    V.down[k] = 1;
    lamps();
    wake(20);
  });
  $('#back').onclick = stop;
  $('#case').onclick = () => caseOpen(!V.wantOpen);
  $('#main').addEventListener('click', (e) => {
    const n = e.target.closest('[data-rec]')?.dataset.rec;
    if (e.target.closest('[data-about]')) show('about');
    else if (n != null) record(+n, 'cover', true);
  });
  document.addEventListener('keydown', (e) => {
    if (!on || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') V.wantOpen ? caseOpen(false) : stop();
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') record(S.rec + (e.key === 'ArrowRight' ? 1 : -1), 'cover', V.read);
  });

  // ---------- hands on the device ----------
  const ray = new THREE.Raycaster(),
    hits = [],
    cv = $('#pad'),
    hit = (n, g, x0, y0, x1, y1, z0, z1) => {
      const a = U(x0, y0),
        b = U(x1, y1),
        m = new THREE.Mesh(new THREE.BoxGeometry(b[0] - a[0], a[1] - b[1], z1 - z0));
      m.visible = false;
      m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (z0 + z1) / 2);
      m.userData.hit = n;
      g.add(m);
      hits.push(m);
    };
  const under = (e) => {
    ray.setFromCamera(new THREE.Vector2((e.clientX / W) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), cam);
    return ray.intersectObjects(hits, false)[0]?.object.userData.hit;
  };
  const rim = () => spot(...U(447, 510), GLASS)[0] - spot(...U(391, 510), GLASS)[0], // the orb's radius on the screen
    spot = (x, y, z) => {
      v3.set(x, y, z).project(cam);
      return [((v3.x + 1) / 2) * W, ((1 - v3.y) / 2) * innerHeight];
    },
    v3 = new THREE.Vector3();
  cv.addEventListener('pointerdown', (e) => {
    if (!dev) return;
    held = { x: e.clientX, y: e.clientY, X: e.clientX, Y: e.clientY, on: under(e), far: 0, sum: 0 };
    cv.setPointerCapture(e.pointerId);
    cv.classList.add('held');
  });
  cv.addEventListener('pointermove', (e) => {
    if (!dev) return;
    if (!held) {
      const h = under(e);
      cv.className = !h ? '' : h === 'jog' ? 'turn' : 'hand';
      return;
    }
    const x = e.clientX - held.x,
      y = e.clientY - held.y;
    held.x = e.clientX;
    held.y = e.clientY;
    held.far = Math.max(held.far, Math.hypot(e.clientX - held.X, e.clientY - held.Y));
    if (held.far < 4) return;
    wake();
    if (held.on === 'jog') {
      const d = x / rim(); // it rolls under the finger, to the right for the next project
      V.jog += d;
      V.wantJog = V.jog;
      held.sum += d;
      if (Math.abs(held.sum) > STEP * 0.8) {
        const n = Math.sign(held.sum);
        held.sum -= n * STEP;
        const j = V.jog;
        record(S.rec + n, 'cover', V.read);
        V.wantJog = j;
      }
    } else {
      V.yaw = clamp(V.yaw - x * 0.2, -48, 48);
      V.pitch = clamp(V.pitch + y * 0.15, -8, 36);
      V.idle = 0;
    }
  });
  let tapped = null;
  const lift = () => {
    if (!held) return;
    tapped = held.far < 4 ? held.on : null;
    if (held.on === 'jog' && held.far >= 4) V.wantJog = Math.round(V.jog / STEP) * STEP;
    held = null;
    cv.classList.remove('held');
    wake();
  };
  cv.addEventListener('pointerup', lift);
  cv.addEventListener('pointercancel', lift);
  cv.addEventListener('click', () => {
    const h = tapped;
    tapped = null;
    if (!h) return;
    if (h === 'plate') press();
    else if (h === 'jog') record(S.rec + 1, 'cover', V.read);
    else if (h === 'lever') caseOpen(!V.wantOpen);
    else if (h === 'display' && !dock) {
      if (V.wantOpen) caseOpen(false);
      else if (!V.read) show(S.page, { read: true });
    }
  });
  cv.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      V.scroll += e.deltaY;
      if (Math.abs(V.scroll) > 90) {
        record(S.rec + Math.sign(V.scroll), 'cover', V.read);
        V.scroll = 0;
      }
    },
    { passive: false },
  );

  // ---------- laying HTML on the glass ----------
  const last = new Map();
  function lay(el, x0, y0, x1, y1, z, g) {
    // the matrix that takes the element's own rectangle to these four corners
    const w = x1 - x0,
      h = y1 - y0,
      q = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ].map(([x, y]) => {
        v3.set(...U(x, y), z)
          .applyMatrix4(g.matrixWorld)
          .project(cam);
        return [((v3.x + 1) / 2) * W, ((1 - v3.y) / 2) * innerHeight];
      }),
      [a, b, c, d] = q;
    const sx = a[0] - b[0] + c[0] - d[0],
      sy = a[1] - b[1] + c[1] - d[1];
    let m;
    if (Math.abs(sx) + Math.abs(sy) < 0.4)
      m = `matrix(${[(b[0] - a[0]) / w, (b[1] - a[1]) / w, (d[0] - a[0]) / h, (d[1] - a[1]) / h, a[0], a[1]].map((n) => +n.toFixed(5))})`; // flat to the viewer: an affine matrix keeps the lettering sharp
    else {
      const p = b[0] - c[0],
        r = d[0] - c[0],
        s = b[1] - c[1],
        t = d[1] - c[1],
        k = p * t - r * s,
        G = (sx * t - r * sy) / k,
        J = (p * sy - sx * s) / k;
      m = `matrix3d(${[(b[0] - a[0] + G * b[0]) / w, (b[1] - a[1] + G * b[1]) / w, 0, G / w, (d[0] - a[0] + J * d[0]) / h, (d[1] - a[1] + J * d[1]) / h, 0, J / h, 0, 0, 1, 0, a[0], a[1], 0, 1].map((n) => +n.toFixed(8))})`;
    }
    if (last.get(el) !== m) {
      last.set(el, m);
      el.style.transform = m;
    }
  }

  // ---------- each frame: nothing is drawn while nothing moves ----------
  const near = (a, b, dt, k) => {
    const n = a + (b - a) * (1 - Math.exp(-dt * k));
    return Math.abs(b - n) < 0.0005 ? b : (wake(), n);
  };
  function step(dt) {
    V.idle += dt;
    V.k = Math.min(1, V.k + dt / 1.05);
    if (V.k < 1) wake();
    V.open = near(V.open, V.wantOpen, dt, still ? 99 : 4);
    V.jog = held?.on === 'jog' ? V.jog : near(V.jog, V.wantJog, dt, 9);
    if (V.idle > 2.2 && !held) {
      V.yaw = near(V.yaw, 0, dt, 2.2);
      V.pitch = near(V.pitch, 0, dt, 2.2);
    }
    for (const k in V.down) {
      const was = V.down[k];
      V.down[k] = near(was, 0, dt, 9);
      if (was > 0.05 && V.down[k] <= 0.05) lamps();
    }
  }
  let shade = '';
  const turned = new THREE.Matrix4();
  /** Puts every part where it belongs. The parts that throw a shadow say so when they have moved. */
  function parts() {
    const o = ease(V.open),
      dn = V.down;
    dev.board.position.z = -1.3 * o;
    dev.keys.position.z = 2.3 * o;
    dev.glass.position.z = 1.3 * o;
    dev.orb.rotation.set(0.18, V.jog, 0.12);
    dev.orb.updateMatrix();
    dev.orb.material.userData.u.spin.value.setFromMatrix4(turned.extractRotation(dev.orb.matrix));
    dev.lever.rotation.z = mix(-0.3, 0.3, o);
    dev.gains.forEach((m) => {
      m.rotation.set(0, 0, Math.PI / 2);
      m.rotateY(-3);
    });
    dev.banks[S.rec].keys.forEach((k, i) => (k.g.position.z = -0.09 * (dn[i] || 0)));
    dev.root.updateMatrixWorld();
    const s = [o.toFixed(2), ...Object.values(dn).map((x) => x.toFixed(1)), S.rec].join();
    if (s !== shade) {
      shade = s;
      R.shadowMap.needsUpdate = true;
    }
  }
  function frame(dt) {
    step(dt);
    if (V.dirty <= 0 || bare) return false;
    V.dirty--;
    const g = goal(),
      t = ease(V.k),
      p = (V.pose = {});
    for (const q in g) p[q] = V.from ? mix(V.from[q], g[q], t) : g[q];
    const a = (p.a + V.yaw) * D,
      e = (p.e + V.pitch) * D,
      c = Math.cos(e);
    cam.position.set(p.x + Math.sin(a) * c * p.d, p.y + Math.sin(e) * p.d, p.z + Math.cos(a) * c * p.d);
    cam.lookAt(p.x, p.y, p.z);
    cam.updateMatrixWorld();
    parts();
    over();
    settle();
    R.render(scene, cam);
    return true;
  }
  function over() {
    lay($('#scope'), 254, 290, 525, 445, GLASS + 0.015, dev.glass);
    lay($('#keys'), 247, 588, 1092, 624, 0.4, dev.keys);
    if (dock) lay($('#mini'), 534, 290, 1087, 581, GLASS, dev.glass);
    else lay($('#main'), 534, 290, 1087, 581, GLASS, dev.glass);
    if (!dock) {
      const a = spot(...U(172, 52), GLASS),
        b = spot(...U(1172, 52), GLASS),
        k = (b[0] - a[0]) / 1000;
      if (!low && !V.read && !V.wantOpen && !V.yaw && !V.pitch) title((k * 43) / 56, a[1]);
    }
  }
  function size() {
    const w = innerWidth,
      h = innerHeight,
      was = dock;
    dock = bare || upright();
    low = !dock && h <= 520;
    body.classList.toggle('low', low);
    body.classList.toggle('dock', dock);
    W = w;
    H = bare ? 0 : dock ? Math.round(w * 0.56) : h;
    top = bare && !upright() ? 150 : dock ? 112 : 0;
    body.classList.toggle('bare', bare);
    document.documentElement.style.setProperty('--top', top + H + 6 + 'px');
    if (dock !== was) {
      last.clear();
      $('#main').style.transform = '';
      if (dock) {
        V.wantOpen = V.open = 0;
      }
    }
    if (on && !bare) view(cam);
    wake();
  }
  /** On phones the device stands in a strip at the top of the window, so the camera looks at more than the strip. */
  function view(c, h = H, y = top) {
    c.aspect = W / h;
    c.setViewOffset(W, h, 0, -y, W, innerHeight);
  }
  addEventListener('resize', size);
  size();
  render(true);
  if (dock) V.read = false;

  await Promise.race([
    Promise.all(['400 25px "Chakra Petch"', '500 12px "Inter"'].map((f) => document.fonts.load(f))).catch(() => {}),
    new Promise((r) => setTimeout(r, 2500)),
  ]);
  if (!bare) {
    dev = build(RECORDS.map((r) => r.links.map((l) => l[0])));
    scene.add(dev.root);
    {
      const s = dev.shell,
        g = dev.glass;
      hit('plate', s, 244, 201, 385, 269, 0.3, 0.62);
      hit('jog', g, 329, 448, 453, 572, 0.43, 0.85);
      hit('display', g, 534, 290, 1087, 581, 0.3, 0.43);
      hit('lever', s, 756, 224, 794, 276, -0.12, 0.4);
    }
    dev.root.updateMatrixWorld();
    lamps();
    parts();
  }
  const find = (n) => {
    const o = hits.find((h) => h.userData.hit === n);
    o.getWorldPosition(v3);
    return spot(v3.x, v3.y, v3.z);
  };
  return {
    S,
    V,
    press,
    record,
    dev,
    find,
    frame,
    floor,
    air,
    flying: dev?.flying,
    parts,
    view,
    size,
    wake,
    get on() {
      return on;
    },
    /** Where the camera stands when the device is whole and closed, and the strip of the window it stands in. */
    title() {
      if (dock || low) return null;
      const a = spot(...U(172, 52), GLASS),
        b = spot(...U(1172, 52), GLASS);
      return [(((b[0] - a[0]) / 1000) * 43) / 56, a[1]];
    },
    home() {
      size();
      V.read = false;
      V.wantOpen = V.open = 0;
      S.page = 'cover';
      V.yaw = V.pitch = 0;
      V.pose = V.from = null;
      V.k = 1;
      parts();
      return { ...goal(), h: H, top };
    },
    /** The words come once the glass they lie on is there. */
    enter() {
      on = true;
      body.hidden = false;
      document.body.classList.remove('lab-in');
      if (!bare) view(cam);
      last.clear();
      render(true);
      lamps();
      $('#case').hidden = false;
      wake(2);
      if (bare && !upright()) title(0.5, 18);
      if (low) show('cover', { read: true });
      if (!still && !hold) body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
      if (!dock && !low && !hold) say('Turn the orb to change project');
    },
    /** For tests: runs the clock forward and draws only the last frame. */
    run(ms) {
      if (bare) {
        for (let i = 0; i < ms; i += 50) frame(0.05);
        return;
      }
      const r = R.render;
      R.render = () => {};
      for (let i = 50; i < ms; i += 50) frame(0.05);
      R.render = r;
      wake(1);
      frame(0.05);
    },
    /** The 3D has stopped: go on without it. */
    plain() {
      bare = true;
      size();
      if (on) this.enter();
    },
    leave() {
      on = false;
      body.hidden = true;
      document.body.classList.remove('lab-in');
    },
  };
}
