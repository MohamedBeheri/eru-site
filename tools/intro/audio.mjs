// صوت الافتتاحية: موسيقى مولّدة بالكامل + التعليق. node tools/intro/audio.mjs ../eru-video/assets/vo/intro out.wav (المقاطع v0..v4 بصيغة wav 44.1k mono)
// الأزمنة لازم تفضل مطابقة لـ NUMS في assets/js/auth.js
import fs from 'node:fs';
const [dir, outF] = process.argv.slice(2), SR = 44100, DUR = 15.6, N = SR * DUR | 0, TAU = 6.283185;
const MUSIC = .7;                                      // علوّ الموسيقى تحت التعليق
export const AT = { v0: 2.5, v1: 5.1, v2: 6.6, v3: 9.1, v4: 12.1 };
const F = () => [new Float32Array(N), new Float32Array(N)], mu = F(), wet = F(), vo = new Float32Array(N);
let sd = 7; const rnd = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const f = m => 440 * 2 ** ((m - 69) / 12), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const put = (i, v, p, w) => { if (i < 0 || i >= N) return; const l = v * Math.cos(p * 1.5708), r = v * Math.sin(p * 1.5708); mu[0][i] += l; mu[1][i] += r; wet[0][i] += l * w; wet[1][i] += r * w; };
// وتريات ناعمة
const pad = (m, t0, d, g, p) => { const q = t0 * SR | 0, L = (d + 1.2) * SR | 0, ph = [0, 1, 2].map(() => rnd() * TAU); for (let i = 0; i < L; i++) { const t = i / SR, e = Math.sin(1.5708 * cl(t / .9)) * (t > d ? Math.cos(1.5708 * cl((t - d) / 1.2)) : 1); let v = 0; for (let k = 0; k < 3; k++) { const w = TAU * f(m) * (1 + (k - 1) * .0028) * t + ph[k]; v += Math.sin(w) + .38 * Math.sin(2 * w) + .16 * Math.sin(3 * w) + .06 * Math.sin(4 * w); } put(q + i, v * e * g, p, .5); } };
// هارب وجرس
const harp = (m, t0, g, p = .5) => { const P = Math.round(SR / f(m)), z = new Float32Array(P); let l = 0, k = 0; for (let i = 0; i < P; i++) { l += .45 * ((rnd() * 2 - 1) - l); z[i] = l; } const q = t0 * SR | 0; for (let i = 0; i < SR * 2.4; i++) { const n = (k + 1) % P, y = z[k]; z[k] = (z[k] + z[n]) * .498; k = n; put(q + i, y * g, p, .6); } };
const bell = (m, t0, g, p = .5) => { const w = TAU * f(m), q = t0 * SR | 0; for (let i = 0; i < SR * 2.6; i++) { const t = i / SR; put(q + i, g * cl(t / .003) * (Math.sin(w * t) * Math.exp(-t * 1.9) + .3 * Math.sin(2.76 * w * t) * Math.exp(-t * 4)), p, .7); } };
const boom = (t0, g) => { let ph = 0; const q = t0 * SR | 0; for (let i = 0; i < SR * 2; i++) { const t = i / SR; ph += TAU * (42 + 34 * Math.exp(-t * 9)) / SR; put(q + i, Math.sin(ph) * Math.exp(-t * 2.3) * g * cl(t / .006), .5, .2); } };
const air = (t0, d, g) => { let a = 0, b = 0; const q = t0 * SR | 0, n = d * SR | 0; for (let i = 0; i < n; i++) { const u = i / n, e = Math.sin(Math.PI * u ** 1.6) ** 2; a += (.03 + .1 * e) * ((rnd() * 2 - 1) - a); b += .02 * (a - b); put(q + i, (a - b) * e * g, .25 + .5 * u, .5); } };
[[0, 2.5, [38, 50, 57, 62, 66]], [2.5, 2.5, [43, 50, 59, 62, 67]], [5, 4, [47, 54, 59, 62, 66]], [9, 3, [43, 50, 55, 59, 62]], [12, 2, [45, 52, 57, 61, 64]], [14, .6, [38, 50, 57, 62, 66]]].forEach(([t, d, c]) => c.forEach((m, i) => pad(m, t, d, i ? .016 : .03, .25 + .12 * i)));
[62, 66, 69, 74, 78, 81].forEach((m, i) => harp(m, .2 + i * .2, .2, .25 + i * .1));        // ستة أشعة للنجمة
air(.9, 1.5, .5); [69, 74, 78].forEach((m, i) => harp(m, 1.5 + i * .13, .16, .35 + i * .15)); // حروف ERU
air(4.3, 1.3, .3); boom(2.35, .3); bell(86, 2.38, .05); bell(74, 2.38, .05);
[['v1', 74, 81], ['v2', 78, 83], ['v3', 79, 86], ['v4', 81, 88]].forEach(([k, a, b], i) => { harp(a, AT[k] - .1, .24, .7 - i * .13); harp(b, AT[k] + .02, .14, .7 - i * .13); bell(b, AT[k] - .1, .022, .6 - i * .1); });
[62, 66, 69, 74, 78].forEach((m, i) => harp(m, 14.35 + i * .07, .16, .3 + i * .1)); bell(86, 14.4, .03);
const ends = {};
for (const k in AT) { const b = fs.readFileSync(`${dir}/${k}.wav`), n = (b.length - 44) / 2, x = new Float32Array(n); let a = 0, z = n; for (let i = 0; i < n; i++) x[i] = b.readInt16LE(44 + i * 2) / 32768;
  while (Math.abs(x[a]) < .008) a++; while (Math.abs(x[z - 1]) < .005) z--; a = Math.max(0, a - 900); z = Math.min(n, z + 3000);
  let e = 0, c = 0; for (let i = a; i < z; i++) if (Math.abs(x[i]) > .02) { e += x[i] * x[i]; c++; } const g = .15 / Math.sqrt(e / c), q = AT[k] * SR | 0;
  for (let i = a; i < z; i++) vo[q + i - a] += x[i] * g * cl((i - a) / 300) * cl((z - i) / 2500); ends[k] = +(AT[k] + (z - a) / SR).toFixed(2); }
const rev = (x, ds) => { const o = new Float32Array(N); for (const d of ds) { const b = new Float32Array(d); let p = 0, l = 0; for (let i = 0; i < N; i++) { const y = b[p]; l += .35 * (y - l); b[p] = x[i] + l * .8; p = (p + 1) % d; o[i] += y * .2; } } return o; };
const W = [rev(wet[0], [1557, 1717, 1889, 2069]), rev(wet[1], [1597, 1753, 1931, 2111])], o = Buffer.alloc(44 + N * 4); let dk = 0, pk = 0; const Y = F();
for (let i = 0; i < N; i++) { dk += (Math.abs(vo[Math.min(N - 1, i + 3000)]) > .015 ? .004 : .00006) * ((Math.abs(vo[Math.min(N - 1, i + 3000)]) > .015 ? 1 : 0) - dk); const g = MUSIC * (1 - .55 * dk) * cl((DUR - i / SR) / .9); for (const c of [0, 1]) { const v = Math.tanh((mu[c][i] + W[c][i] * .7) * g + vo[i] * 1.25); Y[c][i] = v; pk = Math.max(pk, Math.abs(v)); } }
o.write('RIFF', 0); o.writeUInt32LE(36 + N * 4, 4); o.write('WAVEfmt ', 8); o.writeUInt32LE(16, 16); o.writeUInt16LE(1, 20); o.writeUInt16LE(2, 22); o.writeUInt32LE(SR, 24); o.writeUInt32LE(SR * 4, 28); o.writeUInt16LE(4, 32); o.writeUInt16LE(16, 34); o.write('data', 36); o.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) for (const c of [0, 1]) o.writeInt16LE(Math.round(Y[c][i] * .89 / pk * 32767), 44 + i * 4 + c * 2);
fs.writeFileSync(outF, o); console.log('ends', ends, 'peak', pk.toFixed(2));
