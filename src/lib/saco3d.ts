// El saco: péndulo doble (cadena y cuerpo), giro sobre sí mismo y cuero que se hunde donde recibe el golpe. Metros.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const R = .185, H = 1.18, NUDO = H / 2 + .27, ANCLA = NUDO + 1.25, N = 6, CAM = 4.4;
type Golpe = { t: number; f: number };

const DEFORMA = /* glsl */ `
uniform vec4 uP[${N}]; uniform vec3 uD[${N}]; varying float vH; varying vec3 vL;
vec3 hunde(vec3 p, out float h) {
  vec3 q = p, r = normalize(vec3(p.x, 0., p.z) + 1e-5); h = 0.;
  for (int i = 0; i < ${N}; i++) {
    float a = uP[i].w; if (abs(a) < .0002) continue;
    vec3 v = p - uP[i].xyz; float d = length(v), g = exp(-d * d / .0128), borde = exp(-pow((d - .165) / .06, 2.));
    float ang = atan(v.y, dot(v, vec3(-r.z, 0., r.x)));
    q += uD[i] * a * g;
    q += r * a * borde * (.17 + .085 * sin(ang * 7. + float(i) * 1.7) + .04 * sin(ang * 13.));
    q += uD[i] * a * .34 * exp(-v.y * v.y / .14);
    h += a * (g - .35 * borde);
  }
  return q;
}`;

export function creaSaco(lienzo: HTMLCanvasElement, caja: HTMLElement, zona: HTMLElement, listo: () => void) {
  const g = new T.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: 'high-performance' });
  g.toneMapping = T.ACESFilmicToneMapping; g.toneMappingExposure = 1.05;
  const esc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .5, 20); cam.position.z = CAM;

  // Reflejos: los focos de la nave, la lona roja debajo y la pared clara
  const nave = new T.Scene(); nave.background = new T.Color(.035, .03, .032);
  const panel = (x: number, y: number, z: number, w: number, h: number, c: [number, number, number]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(...c), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); nave.add(m); };
  panel(-3.4, 1.6, 2.2, .9, 4.4, [15, 13.8, 12.4]); panel(3.8, .8, .2, .7, 4.6, [8, 9.6, 12]); panel(-2.6, .6, -3, .8, 4, [7, 6.4, 5.8]); panel(0, 4.4, 1, 3, 1.2, [8, 7.4, 6.8]); panel(0, -3.6, 1.4, 6, 4, [1.5, .05, .07]); panel(1.6, .4, 5, 2, 2.6, [.75, .72, .7]);
  const pm = new T.PMREMGenerator(g); esc.environment = pm.fromScene(nave, .02).texture; pm.dispose();
  const foco = new T.DirectionalLight(0xfff1e0, 1.5); foco.position.set(-2.4, 2.6, 3.4); esc.add(foco);

  const uP = { value: Array.from({ length: N }, () => new T.Vector4()) }, uD = { value: Array.from({ length: N }, () => new T.Vector3()) };
  const mg = new T.LoadingManager(() => { g.compileAsync(esc, cam).then(() => { pinta(); listo(); }); }), tl = new T.TextureLoader(mg);
  const arte = tl.load('/img/saco-arte.webp'), piel = tl.load('/img/piel.webp'); arte.colorSpace = T.SRGBColorSpace; arte.anisotropy = 8; piel.wrapS = piel.wrapT = T.RepeatWrapping; piel.repeat.set(5, 5); piel.anisotropy = 8;

  const conGolpe = (m: T.MeshPhysicalMaterial, normales: boolean) => { m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uP, uD, uArte: { value: arte } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + DEFORMA)
      .replace('#include <beginnormal_vertex>', normales ? `vec3 n0 = normal, ta = normalize(abs(n0.y) > .9 ? vec3(1., 0., 0.) : vec3(-n0.z, 0., n0.x)), tb = cross(n0, ta); float hx; vec3 c0 = hunde(position, vH), c1 = hunde(position + ta * .004, hx), c2 = hunde(position + tb * .004, hx); vec3 objectNormal = normalize(cross(c1 - c0, c2 - c0)); if (dot(objectNormal, n0) < 0.) objectNormal = -objectNormal; vL = position;` : 'vec3 objectNormal = normal; vL = position;')
      .replace('#include <begin_vertex>', normales ? 'vec3 transformed = c0;' : 'vec3 transformed = hunde(position, vH);');
    if (normales) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uArte; varying float vH; varying vec3 vL;')
      .replace('#include <map_fragment>', `float an = atan(vL.x, vL.z); vec2 uvA = vec2(an / 2.65 + .5, (vL.y + .185) / .49); vec4 tinta = vec4(0.); if (vL.z > 0. && uvA.x > .001 && uvA.x < .999 && uvA.y > .001 && uvA.y < .999) tinta = texture2D(uArte, uvA);
        float man = sin(vL.y * 9. + an * 2.) * sin(an * 5. - vL.y * 4.) * .5 + .5; diffuseColor.rgb = mix(diffuseColor.rgb * mix(.8, 1.35, man), tinta.rgb * .92, tinta.a); diffuseColor.rgb *= clamp(1. - vH * 7., .35, 1.12);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness + .16 * tinta.a + .1 * man - .05;');
  }; return m; };

  const cuerpo = new T.Group(); esc.add(cuerpo);
  // Perfil torneado: cantos redondos y algo más de panza abajo, donde se asienta el relleno
  const movil = Math.min(innerWidth, innerHeight) < 600, pf: T.Vector2[] = [new T.Vector2(.0001, -H / 2 - .012)], nv = movil ? 110 : 170, rc = .03;
  for (let i = 1; i <= 5; i++) pf.push(new T.Vector2((R - rc) * i / 5, -H / 2 - .012 * (1 - (i / 5) ** 2)));
  for (let i = 1; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pf.push(new T.Vector2(R - rc + Math.sin(a) * rc, -H / 2 + rc - Math.cos(a) * rc)); }
  for (let i = 1; i < nv; i++) { const t = i / nv, y = -H / 2 + rc + (H - 2 * rc) * t, k = 1 + .03 * Math.sin(Math.PI * (1 - t) ** 1.35) - .02 * Math.exp(-(((t - .935) / .02) ** 2)) - .018 * Math.exp(-(((t - .055) / .02) ** 2)); pf.push(new T.Vector2(R * k, y)); }
  for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pf.push(new T.Vector2(R - rc + Math.cos(a) * rc, H / 2 - rc + Math.sin(a) * rc)); }
  pf.push(new T.Vector2(.0001, H / 2));
  const geo = new T.LatheGeometry(pf, movil ? 120 : 190); const cuero = new T.MeshPhysicalMaterial({ color: 0x100e0f, roughness: .43, normalMap: piel, normalScale: new T.Vector2(.55, .55), clearcoat: .22, clearcoatRoughness: .34, envMapIntensity: 1 });
  cuerpo.add(new T.Mesh(geo, conGolpe(cuero, true)));

  const yB = [H / 2 - .075, -H / 2 + .065], rib: T.BufferGeometry[] = [], hil: T.BufferGeometry[] = [];
  for (const y of yB) { const t = new T.TorusGeometry(R * .985, .0052, 8, 140); t.rotateX(Math.PI / 2); t.translate(0, y, 0); rib.push(t); for (const d of [-.017, .017]) for (let i = 0; i < 92; i++) { const a = i / 92 * Math.PI * 2, c = new T.CapsuleGeometry(.0017, .0062, 2, 6); c.rotateZ(Math.PI / 2); c.translate(0, y + d, R * 1.004); c.rotateY(a); hil.push(c); } }
  cuerpo.add(new T.Mesh(mergeGeometries(rib), conGolpe(new T.MeshPhysicalMaterial({ color: 0x0b0a0a, roughness: .6 }), false)), new T.Mesh(mergeGeometries(hil), conGolpe(new T.MeshPhysicalMaterial({ color: 0xcfcac2, roughness: .85 }), false)));

  // Correas, remaches, anillas y cadenas
  const acero = new T.MeshStandardMaterial({ color: 0xb9babd, metalness: 1, roughness: .24, envMapIntensity: 1.25 }), nylon = new T.MeshStandardMaterial({ color: 0x141213, roughness: .75 }), met: T.BufferGeometry[] = [], cor: T.BufferGeometry[] = [];
  const eslabon = new T.TorusGeometry(.0125, .0031, 8, 22); eslabon.scale(1, 1.5, 1);
  const une = (a: T.Vector3, b: T.Vector3, n: number) => { const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); for (let i = 0; i < n; i++) { const e = eslabon.clone(); e.rotateY(i % 2 ? Math.PI / 2 + .4 : .4); e.applyQuaternion(q); const p = a.clone().lerp(b, (i + .5) / n); e.translate(p.x, p.y, p.z); met.push(e); } };
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2 + .12, c = new T.BoxGeometry(.036, .125, .008, 1, 6, 1); c.translate(0, H / 2 - .035, R + .003); c.rotateY(a); cor.push(c);
    for (const d of [.01, .062]) { const s = new T.SphereGeometry(.0078, 14, 10); s.scale(1, 1, .6); s.translate(0, H / 2 - d - .012, R + .008); s.rotateY(a); met.push(s); }
    const o = new T.TorusGeometry(.019, .0036, 10, 28); o.translate(0, H / 2 + .038, R + .002); o.rotateY(a); met.push(o);
    une(new T.Vector3(Math.sin(a) * R, H / 2 + .05, Math.cos(a) * R), new T.Vector3(Math.sin(a) * .018, NUDO - .012, Math.cos(a) * .018), 9);
  }
  const an = new T.TorusGeometry(.027, .0056, 12, 40); an.translate(0, NUDO, 0); met.push(an);
  cuerpo.add(new T.Mesh(mergeGeometries(cor), nylon), new T.Mesh(mergeGeometries(met), acero));
  const cadena = new T.Group(), ec: T.BufferGeometry[] = [], gr = new T.TorusGeometry(.0185, .0046, 10, 26); gr.scale(1, 1.5, 1);
  const mos = new T.CylinderGeometry(.0165, .0165, .062, 28); mos.translate(0, -.062, 0); ec.push(mos.toNonIndexed());
  for (let y = -.115, i = 0; y > -1.25 - .05; y -= .0455, i++) { const e = gr.clone(); e.rotateY(i % 2 ? Math.PI / 2 + .35 : .35); e.translate(0, y, 0); ec.push(e.toNonIndexed()); }
  const mc = new T.Mesh(mergeGeometries(ec), acero); mc.rotation.x = Math.PI; cadena.add(mc); esc.add(cadena);

  // Física: ancla fija, nudo ligero y cuerpo pesado
  const A = new T.Vector3(0, ANCLA, 0), n = new T.Vector3(0, NUDO, 0), c = new T.Vector3(0, 0, 0), vn = new T.Vector3(), vc = new T.Vector3(), L1 = ANCLA - NUDO, L2 = NUDO;
  let giro = 0, vg = 0, t0 = 0, vivo = false, visible = true, sig = 0; const golpes: (Golpe | null)[] = Array(N).fill(null);
  const v = new T.Vector3(), w = new T.Vector3(), ARR = new T.Vector3(0, 1, 0), q1 = new T.Quaternion(), q2 = new T.Quaternion();
  const ata = (p: T.Vector3, q: T.Vector3, l: number, a: number, b: number) => { v.subVectors(q, p); const d = v.length(), k = (d - l) / d / (a + b); p.addScaledVector(v, k * a); q.addScaledVector(v, -k * b); };
  const paso = (h: number) => {
    vn.y -= 9.8 * h; vc.y -= 9.8 * h; vn.multiplyScalar(1 - 1.2 * h); vc.multiplyScalar(1 - .85 * h);
    const pn = n.clone(), pc = c.clone(); n.addScaledVector(vn, h); c.addScaledVector(vc, h);
    for (let i = 0; i < 8; i++) { ata(A, n, L1, 0, 1); ata(n, c, L2, 1, .035); }
    vn.subVectors(n, pn).divideScalar(h); vc.subVectors(c, pc).divideScalar(h);
    vg += (-3.2 * giro - .9 * vg) * h; giro += vg * h;
  };
  const amp = (g: Golpe, t: number) => { const s = (t - g.t) / 1000; if (s < 0) return 0; const e = Math.min(1, s / .045); return g.f * (e * (2 - e)) * (.84 * Math.exp(-s / .2) * (1 + .22 * Math.sin(s * 30)) + .16 * Math.exp(-s / 1.7)); };
  const coloca = () => {
    q1.setFromUnitVectors(ARR, v.subVectors(n, c).normalize()); q2.setFromAxisAngle(ARR, giro); cuerpo.position.copy(c); cuerpo.quaternion.copy(q1).multiply(q2);
    cadena.position.copy(n); cadena.quaternion.setFromUnitVectors(ARR, w.subVectors(A, n).normalize());
  };
  const pinta = () => { coloca(); g.render(esc, cam); };
  let quieto = 0;
  const cuadro = (t: number) => {
    if (!vivo) return; if (!visible) { vivo = false; return; }
    let d = Math.min((t - t0) / 1000, .04); t0 = t; for (; d > 1e-5; d -= .004) paso(Math.min(d, .004));
    let max = 0; golpes.forEach((o, i) => { const a = o ? amp(o, t) : 0; uP.value[i].w = a; max = Math.max(max, a); if (o && t - o.t > 6000) golpes[i] = null; });
    pinta(); estado.hundido = max; estado.angulo = Math.hypot(c.x, c.z) + Math.abs(giro);
    quieto = vc.length() + Math.abs(vg) + estado.angulo < .012 && max < .0015 ? quieto + 1 : 0; if (quieto > 20) { vivo = false; return; }
    requestAnimationFrame(cuadro);
  };
  const anda = () => { if (vivo) return; vivo = true; quieto = 0; t0 = performance.now(); requestAnimationFrame(cuadro); };

  // Encuadre: el cuerpo en reposo coincide con la caja del CSS
  let ppm = 400;
  const mide = () => {
    const z = zona.getBoundingClientRect(), b = caja.getBoundingClientRect(), W = z.width, HH = z.height; if (!W || !HH) return; ppm = b.height / H;
    g.setPixelRatio(Math.min(devicePixelRatio, movil ? 2 : 1.75)); g.setSize(W, HH, false); cam.fov = 2 * Math.atan(HH / ppm / 2 / CAM) * 180 / Math.PI; cam.aspect = W / HH;
    cam.setViewOffset(W, HH, W / 2 - (b.left - z.left + b.width / 2), HH / 2 - (b.top - z.top + b.height / 2), W, HH); cam.updateProjectionMatrix(); if (!vivo) pinta();
  };
  new ResizeObserver(mide).observe(zona); new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) anda(); }).observe(zona); mide();

  // El rayo choca con un cilindro en los ejes del saco
  const ray = new T.Raycaster(), inv = new T.Matrix4(), bola = new T.Mesh(new T.CylinderGeometry(R * 1.02, R * 1.02, H, 40)); bola.matrixAutoUpdate = false;
  const toca = (x: number, y: number) => { const z = lienzo.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((x - z.left) / z.width * 2 - 1, 1 - (y - z.top) / z.height * 2), cam); cuerpo.updateMatrixWorld(true); bola.matrix.copy(cuerpo.matrixWorld); bola.matrixWorld.copy(cuerpo.matrixWorld); return ray.intersectObject(bola)[0]; };
  const pega = (x: number, y: number, f = 1) => {
    const h = toca(x, y); if (!h) return false; inv.copy(cuerpo.matrixWorld).invert();
    const p = h.point.clone().applyMatrix4(inv), nl = new T.Vector3(p.x, 0, p.z).normalize(), nm = nl.clone().transformDirection(cuerpo.matrixWorld), dir = ray.ray.direction.clone().multiplyScalar(.55).addScaledVector(nm, -.75); dir.y *= .3; dir.normalize();
    const now = performance.now(), i = sig++ % N; golpes[i] = { t: now, f: .088 * f }; uP.value[i].set(nl.x * R, p.y, nl.z * R, 0); uD.value[i].copy(dir).transformDirection(inv);
    const lado = Math.abs(p.x) < .03 ? (sig % 2 ? 1 : -1) * .3 : -Math.sign(nm.x) * Math.min(1, Math.abs(nm.x) * 1.5); vc.addScaledVector(dir, .8 * f); vc.x += lado * .55 * f; vn.addScaledVector(dir, p.y * 1.6 * f); vg += nm.x * -2.1 * f; vc.clampLength(0, 2.3);
    anda(); return true;
  };
  const empuja = (dx: number, dy: number) => { vc.x += dx / ppm * 3.2; vc.z -= dy / ppm * 1.2; vc.clampLength(0, 2.6); vg += dx / ppm * 2.4; anda(); };
  const estado = { hundido: 0, angulo: 0, toca: (x: number, y: number) => !!toca(x, y), pega, empuja, saluda: () => { vc.x += .34; vg += .5; anda(); },
    // Un punto del saco donde esté ahora, para golpear sin ratón: si se está moviendo, hay que ir a buscarlo
    centro: () => { cuerpo.updateMatrixWorld(true); const z = lienzo.getBoundingClientRect(), p = new T.Vector3(R * (.6 * Math.random() - .3), H * (.2 - .35 * Math.random()), 0).applyMatrix4(cuerpo.matrixWorld).project(cam); return [z.left + (p.x + 1) / 2 * z.width, z.top + (1 - p.y) / 2 * z.height] as const; } };
  return estado;
}
