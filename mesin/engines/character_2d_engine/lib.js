// Alat gambar vektor 2D murni -> string SVG
export const INK = '#2a1b1e', SW = 5, SKIN = '#ffffff';
export const HX = 300, HY = 198, R = 118; // kepala
let n = 0; export const uid = () => 'k' + (++n);
const f = (x) => +x.toFixed(1);
export const lerp = (a, b, t) => a + (b - a) * t;
export const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join(''); };
export const lum = (h) => { const p = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); return .3 * p[0] + .59 * p[1] + .11 * p[2]; };
export const dark = (c, t = .3) => mix(c, '#1a1020', t), light = (c, t = .3) => mix(c, '#ffffff', t);
// kurva mulus lewat titik; titik ketiga = 1 berarti sudut tajam
export function curve(p, closed = true) {
  if (closed) { const i = p.findIndex(q => q[2]); if (i > 0) p = [...p.slice(i), ...p.slice(0, i)]; }
  const N = p.length, at = (i) => closed ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))], m = closed ? N : N - 1;
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < m; i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]) * .36;
    const dir = (u, v) => { const x = v[0] - u[0], y = v[1] - u[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
    const eb = b[2] || (!closed && i === 0), ec = c[2] || (!closed && i === m - 1);
    const t2 = ec ? null : dir(b, e), t1 = eb ? null : dir(a, c);
    const c2 = t2 ? [c[0] - t2[0] * L, c[1] - t2[1] * L] : null, c1 = t1 ? [b[0] + t1[0] * L, b[1] + t1[1] * L] : null;
    const q1 = c1 || (c2 ? [lerp(b[0], c2[0], .5), lerp(b[1], c2[1], .5)] : [lerp(b[0], c[0], .33), lerp(b[1], c[1], .33)]);
    const q2 = c2 || (c1 ? [lerp(c[0], c1[0], .5), lerp(c[1], c1[1], .5)] : [lerp(b[0], c[0], .67), lerp(b[1], c[1], .67)]);
    d += `C${[...q1, ...q2, c[0], c[1]].map(f).join(' ')}`;
  }
  return d + (closed ? 'Z' : '');
}
export const circle = (x, y, r, ry = r, rot = 0) => { const k = .5523, c = Math.cos(rot), s = Math.sin(rot), P = (a, b) => `${f(x + a * c - b * s)} ${f(y + a * s + b * c)}`; return `M${P(r, 0)}C${P(r, ry * k)} ${P(r * k, ry)} ${P(0, ry)}C${P(-r * k, ry)} ${P(-r, ry * k)} ${P(-r, 0)}C${P(-r, -ry * k)} ${P(-r * k, -ry)} ${P(0, -ry)}C${P(r * k, -ry)} ${P(r, -ry * k)} ${P(r, 0)}Z`; };
export const poly = (p, z = true) => 'M' + p.map(q => `${f(q[0])} ${f(q[1])}`).join('L') + (z ? 'Z' : '');
export const rect = (x, y, w, h, r = 0) => r ? `M${x + r} ${y}L${x + w - r} ${y}Q${x + w} ${y} ${x + w} ${y + r}L${x + w} ${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}L${x + r} ${y + h}Q${x} ${y + h} ${x} ${y + h - r}L${x} ${y + r}Q${x} ${y} ${x + r} ${y}Z` : poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
export const move = (d, dx, dy) => { let i = 0; return d.replace(/-?\d+\.?\d*/g, (v) => f(+v + (i++ % 2 ? dy : dx))); };
export const flipX = (d, cx = 300) => { let i = 0; return d.replace(/-?\d+\.?\d*/g, (v) => i++ % 2 ? v : f(2 * cx - v)); };
export const line = (p, w = 3.4, c = INK, o = '') => `<path d="${typeof p === 'string' ? p : curve(p, false)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
export const fill = (d, c, o = '') => `<path d="${d}" fill="${c}" ${o}/>`;
const SH = '#26305e';
export const shadeOf = (d, o = {}) => o.sh === 0 ? '' : `<path d="${d}${move(d, -(o.dx ?? 12), -(o.dy ?? 7))}" fill-rule="evenodd" fill="${SH}" fill-opacity="${o.sh ?? .22}"/>`;
export const clip = (d, body, extra = '') => { const i = uid(); return `<clipPath id="${i}"><path d="${d}" ${extra}/></clipPath><g clip-path="url(#${i})">${body}</g>`; };
export const outline = (d, w = SW, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
// satu bidang: isi + motif + bayangan sel + garis tepi
export const part = (d, c, o = {}) => clip(d, fill(d, c) + (o.inner || '') + shadeOf(d, o)) + (o.sw === 0 ? '' : outline(d, o.sw || SW));
// gabungan beberapa bidang jadi satu siluet
export const union = (ds, c, o = {}) => ds.map(d => outline(d, 2 * (o.sw || SW - .8))).join('') + ds.map((d, i) => clip(d, fill(d, Array.isArray(c) ? c[i] : c) + (o.inner || ''))).join('') + (o.sh === 0 ? '' : ds.map(d => clip(d, shadeOf(d, o))).join(''));
// tungkai: pusat garis dari 3 titik dengan sendi membulat
export function bone(a, b, c, k = .42, N = 40) {
  const L = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], p = L(b, a, k), q = L(b, c, k), raw = [];
  for (let i = 0; i < 14; i++) raw.push(L(a, p, i / 14)); for (let i = 0; i <= 14; i++) { const t = i / 14; raw.push(L(L(p, b, t), L(b, q, t), t)); } for (let i = 1; i <= 14; i++) raw.push(L(q, c, i / 14));
  const s = [0]; for (let i = 1; i < raw.length; i++) s.push(s[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const T = s[s.length - 1], out = []; let j = 0; for (let i = 0; i <= N; i++) { const t = T * i / N; while (j < s.length - 2 && s[j + 1] < t) j++; const u = (t - s[j]) / (s[j + 1] - s[j] || 1); out.push(L(raw[j], raw[j + 1], u)); } return out;
}
// buang simpul pada sisi dalam tekukan sendi
function unloop(p) { for (let i = 0; i < p.length - 3; i++) for (let j = p.length - 2; j > i + 1; j--) { const [a, b, c, d] = [p[i], p[i + 1], p[j], p[j + 1]], x = b[0] - a[0], y = b[1] - a[1], u = d[0] - c[0], v = d[1] - c[1], k = x * v - y * u; if (Math.abs(k) < 1e-9) continue; const t = ((c[0] - a[0]) * v - (c[1] - a[1]) * u) / k, s = ((c[0] - a[0]) * y - (c[1] - a[1]) * x) / k; if (t > 0 && t < 1 && s > 0 && s < 1) { p.splice(i + 1, j - i, [a[0] + x * t, a[1] + y * t]); break; } } }
export function limb(pts, r, o = {}) { // -> {d, a, b} a/b = sisi kiri/kanan
  const t0 = o.from ?? 0, t1 = o.to ?? 1, N = pts.length - 1, i0 = Math.round(t0 * N), i1 = Math.round(t1 * N), a = [], b = [];
  const rr = (t) => { if (typeof r === 'number') return r; const x = t * (r.length - 1), i = Math.min(r.length - 2, Math.floor(x)); return lerp(r[i], r[i + 1], x - i); };
  const nor = (i) => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(N, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };
  for (let i = i0; i <= i1; i++) { const m = nor(i), k = rr((i - i0) / Math.max(1, i1 - i0)); a.push([pts[i][0] + m[0] * k, pts[i][1] + m[1] * k]); b.push([pts[i][0] - m[0] * k, pts[i][1] - m[1] * k]); }
  unloop(a); unloop(b);
  const cap = (i, k, s) => { const m = nor(i), c = [], an = Math.atan2(m[1], m[0]); for (let j = 1; j < 22; j++) { const q = an + s * Math.PI * j / 22; c.push([pts[i][0] + Math.cos(q) * k, pts[i][1] + Math.sin(q) * k]); } return c; };
  const st = o.start === 'flat' ? [] : cap(i0, rr(0), 1).reverse(), en = o.end === 'round' ? cap(i1, rr(1), -1) : (() => { const m = nor(i1), k = rr(1), B = o.bow ?? 3; return [[pts[i1][0] + m[1] * B, pts[i1][1] - m[0] * B]]; })();
  return { d: poly([...a, ...en, ...[...b].reverse(), ...st]), a, b, end: [a[a.length - 1], ...en, b[b.length - 1]] };
}
export const pattern = (w, h, body, tf = '') => { const i = uid(); return { def: `<pattern id="${i}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${tf && `patternTransform="${tf}"`}>${body}</pattern>`, url: `url(#${i})` }; };
export const H = (u, v, c) => [HX + R * u, HY + R * v, c]; // satuan kepala
export const h = (l) => l.map(q => H(...q));
export const arc = (a0, a1, k, step = 22) => { const o = [], m = Math.round(Math.abs(a1 - a0) / step); for (let i = 0; i <= m; i++) { const a = lerp(a0, a1, i / m), q = a * Math.PI / 180, r = typeof k === 'function' ? k(a) : k; o.push([r * Math.sin(q), -r * Math.cos(q)]); } return o; };
export const mir = (l) => l.map(([u, v, c]) => [-u, v, c]);
export const wave = (l, b) => { const o = []; for (let i = 0; i < l.length; i++) { o.push([l[i][0], l[i][1], 1]); if (i < l.length - 1) { const p = l[i], q = l[i + 1], k = Array.isArray(b) ? b[i % b.length] : b; o.push([(p[0] + q[0]) / 2 - (q[1] - p[1]) * k, (p[1] + q[1]) / 2 + (q[0] - p[0]) * k]); } } return o; };
