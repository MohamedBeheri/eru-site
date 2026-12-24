// مجسّم شعار الجامعة في افتتاحية الموقع. البناء: npm run intro (الناتج assets/js/intro3d.js)
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import J from './logo.json';

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const io = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2, out = x => 1 - (1 - x) ** 3;
const seg = (t, a, b, e = io) => e(cl((t - a) / (b - a)));
const LW = 286, LH = 270, CX = 143.2, CY = 143.6, R = 1.43;           // نفس أرقام trace.py

// خط ذهبي بيترسم على مسار مغلق
const lineMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { p: { value: 0 }, o: { value: 1 } },
  vertexShader: 'attribute float u;varying float w;void main(){w=u;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform float p,o;varying float w;void main(){if(w>p)discard;float h=smoothstep(p-.07,p,w)*step(p,.999);gl_FragColor=vec4(mix(vec3(.894,.725,.42),vec3(1.,.97,.88),h),o);}'
});
function ribbon(pts, wd, mat, z) {
  const P = [...pts, pts[0]], pos = [], us = [], ix = []; let L = 0; const D = [0];
  for (let i = 1; i < P.length; i++) D.push(L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  for (let i = 1; i < P.length; i++) {
    const [x1, y1] = P[i - 1], [x2, y2] = P[i], l = D[i] - D[i - 1] || 1, dx = (x2 - x1) / l * wd / 2, dy = (y2 - y1) / l * wd / 2, k = pos.length / 3;
    pos.push(x1 - dx - dy, y1 - dy + dx, z, x1 - dx + dy, y1 - dy - dx, z, x2 + dx - dy, y2 + dy + dx, z, x2 + dx + dy, y2 + dy - dx, z);
    us.push(D[i - 1] / L, D[i - 1] / L, D[i] / L, D[i] / L); ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('u', new THREE.Float32BufferAttribute(us, 1)); g.setIndex(ix);
  return new THREE.Mesh(g, mat);
}
// النجمة: كل شعاع له حرف بارز من المركز للطرف، بجوانب نازلة لحد القرص
function starGeo(P, lo, hi) {
  const c = [P.reduce((s, p) => s + p[0], 0) / 12, P.reduce((s, p) => s + p[1], 0) / 12, hi], v = [], n = P.length;
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; v.push(...c, b[0], b[1], lo, a[0], a[1], lo, a[0], a[1], lo, b[0], b[1], lo, b[0], b[1], 0, a[0], a[1], lo, b[0], b[1], 0, a[0], a[1], 0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
}

window.ERU_INTRO3D = async (canvas, textUrl) => {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const tex = await new THREE.TextureLoader().loadAsync(textUrl); tex.anisotropy = 8; tex.colorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 50); cam.position.z = 8.3;
  const pm = new THREE.PMREMGenerator(r), env = pm.fromScene(new RoomEnvironment(), .04); sc.environment = env.texture; sc.environmentIntensity = .55; pm.dispose();
  const key = new THREE.DirectionalLight(0xffffff, 1.45); key.position.set(-2.5, 3.5, 5); sc.add(key);
  const sweep = new THREE.PointLight(0xfff1d6, 0, 0, 1.6); sweep.position.set(-3, 1, 2.2); sc.add(sweep);

  const G = new THREE.Group(); sc.add(G);
  const std = o => new THREE.MeshStandardMaterial(o);
  const gold = std({ color: 0xE4B96B, metalness: .9, roughness: .28 }), white = std({ color: 0xffffff, metalness: 0, roughness: .55, emissive: 0xffffff, emissiveIntensity: .22 });
  const coin = new THREE.Group(); G.add(coin);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(R, R, .12, 128), white); face.rotation.x = Math.PI / 2; face.position.z = -.06; coin.add(face);
  const rim = new THREE.Mesh(new THREE.LatheGeometry([[R - .005, .0], [R + .01, .045], [R + .06, .045], [R + .085, .01], [R + .085, -.13], [R + .05, -.16], [R - .02, -.16]].map(p => new THREE.Vector2(...p)), 160), gold); rim.rotation.x = Math.PI / 2; gold.side = THREE.DoubleSide; coin.add(rim);

  const star = new THREE.Mesh(starGeo(J.star, .17, .36), std({ color: 0xB00008, metalness: .25, roughness: .34, flatShading: true, side: THREE.DoubleSide, emissive: 0x700004, emissiveIntensity: .35 })); G.add(star);
  const red = std({ color: 0xC40006, metalness: .2, roughness: .38, emissive: 0x800004, emissiveIntensity: .35 });
  const path = l => l.map(p => new THREE.Vector2(...p));
  const eru = J.eru.map(s => { const sh = new THREE.Shape(path(s[0])); sh.holes = s.slice(1).map(h => new THREE.Path(path(h)));
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: true, bevelThickness: .016, bevelSize: .01, bevelOffset: -.01, bevelSegments: 2 }), red); m.userData.x = s[0][0][0]; G.add(m); return m; }).sort((a, b) => a.userData.x - b.userData.x);

  // الكتابة الرسمية: الإنجليزي بيظهر مع عقارب الساعة، والعربي من اليمين للشمال
  const txt = new THREE.Mesh(new THREE.PlaneGeometry(LW / 100, LH / 100), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { m: { value: tex }, p: { value: 0 }, q: { value: 0 } },
    vertexShader: 'varying vec2 v,c;void main(){v=uv;c=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D m;uniform float p,q;varying vec2 v,c;void main(){vec2 d=c+vec2(${((LW / 2 - CX) / 100).toFixed(4)},${((CY - LH / 2) / 100).toFixed(4)});float a=texture2D(m,v).a,k;if(d.y<-.8){float e=mix(1.1,-1.1,q);k=smoothstep(e,e+.08,d.x);}else{float g=mod(atan(d.x,d.y)+3.14159,6.28318)/6.28318;k=1.-smoothstep(p-.03,p,g);}gl_FragColor=vec4(0.,0.,.78,a*k);}`
  })); txt.position.set((LW / 2 - CX) / 100, (CY - LH / 2) / 100, .004); G.add(txt);

  const lm = [lineMat(), lineMat(), lineMat()], ln = new THREE.Group(); G.add(ln);
  ln.add(ribbon(Array.from({ length: 160 }, (_, i) => { const a = i / 160 * 6.28318; return [Math.sin(a) * (R + .04), Math.cos(a) * (R + .04)]; }), .022, lm[0], .05));
  ln.add(ribbon(J.star, .02, lm[1], .02)); J.eru.forEach(s => s.forEach(l => ln.add(ribbon(l, .016, lm[2], .02))));

  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (w && h) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } };
  size(); const ro = new ResizeObserver(size); ro.observe(canvas);
  const Z = m => v => { m.scale.z = Math.max(.001, v); m.visible = v > .001; };
  const seek = t => {
    lm[0].uniforms.p.value = seg(t, 0, 1.35); lm[1].uniforms.p.value = seg(t, .2, 1.4); lm[2].uniforms.p.value = seg(t, .55, 1.6);
    const lo = 1 - seg(t, 1.7, 2.2); lm.forEach(m => m.uniforms.o.value = lo); ln.visible = lo > 0;
    const d = seg(t, 1.15, 1.8, out); coin.visible = d > .001; face.scale.set(d, 1, d); rim.visible = d > .6; rim.scale.setScalar(Math.max(.001, .96 + .04 * seg(t, 1.45, 1.8, out)));
    Z(star)(seg(t, 1.35, 2.1, out)); eru.forEach((m, i) => Z(m)(seg(t, 1.5 + i * .13, 2.2 + i * .13, out)));
    txt.material.uniforms.p.value = seg(t, 1.7, 2.8, x => x) * 1.05; txt.material.uniforms.q.value = seg(t, 2, 2.8);
    const s = seg(t, .1, 2.7), sway = seg(t, 2.7, 4);
    G.rotation.y = -1.05 * (1 - s) + sway * .16 * Math.sin((t - 2.7) * .8); G.rotation.x = .5 * (1 - s) - sway * .05 * Math.sin((t - 2.7) * .55);
    const w = cl((t - 2.6) / 1.3); sweep.intensity = 8 * Math.sin(Math.PI * w); sweep.position.x = -3 + 6 * w;
    r.render(sc, cam);
  };
  return { seek, dispose() { ro.disconnect(); env.dispose(); tex.dispose(); sc.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); }); r.dispose(); r.forceContextLoss(); } };
};
