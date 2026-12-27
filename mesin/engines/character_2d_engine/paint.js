// penggambar SVG mini -> canvas 2D (peramban maupun node)
const cache = new Map(); let mk = null, P2 = null;
export function setup(makeCanvas, Path) { mk = makeCanvas; P2 = Path; }
const path = (d) => new P2(d);
const RX = /<(\/?)([a-zA-Z]+)((?:\s+[a-zA-Z:-]+="[^"]*")*)\s*(\/?)>/g, AX = /([a-zA-Z:-]+)="([^"]*)"/g;
export function parse(s) { const root = { t: 'svg', a: {}, c: [] }, st = [root]; let m; RX.lastIndex = 0; while ((m = RX.exec(s))) { if (m[1]) { st.pop(); continue; } const a = {}; let q; AX.lastIndex = 0; while ((q = AX.exec(m[3]))) a[q[1]] = q[2]; const n = { t: m[2], a, c: [] }; st[st.length - 1].c.push(n); if (!m[4]) st.push(n); } return root; }
function tf(ctx, s) { for (const m of s.matchAll(/(\w+)\(([^)]*)\)/g)) { const v = m[2].split(/[\s,]+/).filter(Boolean).map(Number); if (m[1] === 'translate') ctx.translate(v[0], v[1] || 0); else if (m[1] === 'matrix') ctx.transform(...v); else if (m[1] === 'scale') ctx.scale(v[0], v.length > 1 ? v[1] : v[0]); else if (m[1] === 'rotate') { if (v.length > 2) { ctx.translate(v[1], v[2]); ctx.rotate(v[0] * Math.PI / 180); ctx.translate(-v[1], -v[2]); } else ctx.rotate(v[0] * Math.PI / 180); } } }
function shape(n) { const a = n.a, N = (k) => +a[k] || 0; if (n.t === 'path') return path(a.d); const p = path(''); if (n.t === 'rect') p.rect(N('x'), N('y'), N('width'), N('height')); else if (n.t === 'circle') p.arc(N('cx'), N('cy'), N('r'), 0, 7); else if (n.t === 'ellipse') p.ellipse(N('cx'), N('cy'), N('rx'), N('ry'), 0, 0, 7); else return null; return p; }
function pat(ctx, node, defs) { const K = 4, a = node.a, w = +a.width, h = +a.height, key = JSON.stringify(node.c) + w + h; let c = cache.get(key); if (!c) { c = mk(Math.round(w * K), Math.round(h * K)); const x = c.getContext('2d'); x.scale(K, K); node.c.forEach(n => draw(x, n, defs)); cache.set(key, c); } const p = ctx.createPattern(c, 'repeat'); p.setTransform(new (globalThis.DOMMatrix)([1 / K, 0, 0, 1 / K, 0, 0])); return p; }
function draw(ctx, n, defs) {
  const a = n.a;
  if (n.t === 'clipPath') { defs[a.id] = path(n.c[0].a.d); defs[a.id + ':r'] = n.c[0].a['clip-rule'] || 'nonzero'; return; } if (n.t === 'pattern') { defs[a.id] = n; return; } if (n.t === 'mask') { defs[a.id] = n.c[1].a.d; return; }
  if (n.t === 'g' || n.t === 'svg') {
    const cp = a['clip-path'], ms = a.mask, need = cp || ms || a.transform || a.opacity; if (need) ctx.save(); if (a.transform) tf(ctx, a.transform); if (a.opacity) ctx.globalAlpha *= +a.opacity;
    if (cp) ctx.clip(defs[cp.slice(5, -1)], defs[cp.slice(5, -1) + ':r']); if (ms) ctx.clip(path('M-400 -400L1200 -400L1200 1600L-400 1600Z' + defs[ms.slice(5, -1)]), 'evenodd');
    for (const c of n.c) draw(ctx, c, defs); if (need) ctx.restore(); return;
  }
  const p = shape(n); if (!p) return; const sv = a.transform || a.opacity; if (sv) { ctx.save(); if (a.transform) tf(ctx, a.transform); if (a.opacity) ctx.globalAlpha *= +a.opacity; }
  const col = (v) => v.startsWith('url') ? pat(ctx, defs[v.slice(5, -1)], defs) : v;
  if (a.fill !== 'none') { const g = ctx.globalAlpha; if (a['fill-opacity']) ctx.globalAlpha = g * +a['fill-opacity']; ctx.fillStyle = col(a.fill || '#000'); ctx.fill(p, a['fill-rule'] === 'evenodd' ? 'evenodd' : 'nonzero'); ctx.globalAlpha = g; }
  if (a.stroke && a.stroke !== 'none') { ctx.strokeStyle = col(a.stroke); ctx.lineWidth = +(a['stroke-width'] || 1); ctx.lineCap = a['stroke-linecap'] || 'butt'; ctx.lineJoin = a['stroke-linejoin'] || 'miter'; if (a['stroke-dasharray']) ctx.setLineDash(a['stroke-dasharray'].split(' ').map(Number)); ctx.stroke(p); if (a['stroke-dasharray']) ctx.setLineDash([]); }
  if (sv) ctx.restore();
}
export function drawTree(ctx, r, d) { for (const c of r.c) draw(ctx, c, d); }
export function paint(ctx, s) { const r = parse(s), d = {}; for (const c of r.c) draw(ctx, c, d); }
