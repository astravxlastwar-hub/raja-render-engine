// story.js: "Pelan-Pelan Saja" — motor cinematic 30 detik TANPA SUARA.
// Rasa dari referensi Arumi 1-7 (senja, tracking, teks kecil, emosional), cerita & tokoh asli kita. Bukan Jaka, bukan kotak Minecraft.
import { M, clamp, lerp, ramp, sin, abs, J, mixL, kv, q, E, pop, ring, kick, dip, cam, K, m, Bk, JL, balon, TX, bunga, ikut, lajur, naik, potret, film } from './director.js';
import { MAGHRIB, SORE, PETANG, SORE_BASAH } from './lighting.js';

export const TOTAL = 900; // 30 detik x 30fps
const ST = [["1A",0],["1B",75],["2A",150],["2B",225],["3A",300],["3B",375],["4A",450],["4B",525],["5A",600],["5B",675],["6A",750],["6B",825]];
const TR = { '2A': ['Z'], '4A': ['W', 1, 0], '5A': ['Z'] };

// ---------- tokoh baru (bukan Jaka) ----------
const BIMA = { cloth: '#274156', pant: '#2b2f45', skin: '#d99a6c', hat: 'none', h1: 'rambut', hb: 'rambutB', rb: 'E', hair: '#1d1a20', bx: 'jaketDenim', shoe: '#f2efe6', seed: 11 };
const BIMA_HELM = { ...BIMA, h1: 'helmM', hb: 'hbM' };
const SINTA = { cloth: '#7d9b76', pant: '#4a4460', skin: '#e2a878', hat: 'hijab', scarf: '#e8dcc8', shoe: '#f2efe6', seed: 5, f0: 'sintaCewek' };
const SINTA_HELM = { ...SINTA, h1: 'helmA', hb: 'hbA' }; // helm putih dipakai di atas hijab krem

// motor berjalan di lajur x=-5 menuju +z; penumpang di belakang pengendara
const ride = (s, z, o = {}) => {
  const vib = 0.008 * abs(sin(s * 23));
  const a = naik('motorA', { ...BIMA_HELM, expr: o.expr || 'santai', facing: q(o.face || 0), look: q(o.look || 0), headTilt: q(2 * sin(s * 5) + (o.tilt || 0)), lean: q(o.lean || 0), blink: o.blink }, [-5, vib, z], o.ry || 0, o.nungging || 0, 0.92, o.oleng ?? 0.02 * sin(s * 7));
  const pen = m({ ...SINTA_HELM, expr: o.expr2 || 'sintaRamah', tk: 1, na: 1, L: o.tanganKiri || 'hold', R: o.tanganKanan || 'hold', facing: q(o.face2 || 0), look: q(o.look2 || 0), headTilt: q(3 * sin(s * 4.3 + 1) + (o.tilt2 || 0)), blink: o.blink2 }, [-5, 0.52 + vib, z - 0.82], 0.88, { blob: false });
  return { a, pen, p: { ...a.p, perbaikanMotor: { p: [-5, vib, z], r: [o.nungging || 0, o.ry || 0, o.oleng ?? 0.02 * sin(s * 7)] } } };
};
const PARKIR = { mobilB: { p: [-5.05, 0, -34] }, angkot: { p: [-8.4, 0, -26], r: [0, Math.PI, 0] } };

const N = {
  '1A': (f, l, s) => { const z = -20 + 5.2 * s, r = ride(s, z, { expr: 'fokus' }); return {
    cam: K(s, [[0, cam([-3.15, 0.5, z - 2.9], [-5, 0.55, z - 0.5], 40, 2)], [2.5, cam([-3.65, 0.55, z - 2.3], [-5, 0.62, z - 0.3], 41, -1), 'lin']]),
    foc: [-5, 0.45, z - 0.6], ap: 0.0016, hand: 1.2, sh: [-5, 0, z], light: SORE_BASAH,
    world: { p: { ...PARKIR, ...r.p }, kaki: ['motorA'], malam: 0.55 }, act: [r.a.a, r.pen] }; },
  '1B': (f, l, s) => { const z = -7 + 5.2 * (s - 2.5), r = ride(s, z, { expr: 'ramah', expr2: 'sintaRamah', face: 0.35, face2: 0.5, look: 0.4, look2: 0.6 }); return {
    cam: K(s, [[2.5, cam([-1.7, 1.3, z + 1.2], [-5, 1.05, z - 0.2], 42, 1)], [5, cam([-1.9, 1.2, z + 0.4], [-5, 1.05, z - 0.3], 42, -1), 'lin']]),
    foc: [-5, 1.1, z - 0.2], ap: 0.0014, hand: 1.1, sh: [-5, 0, z], light: MAGHRIB,
    world: { p: { ...PARKIR, ...r.p, ...bunga(-2.5, 0.5, z + 2.6, 0.2, 0.85) }, kaki: ['motorA'], malam: 0.45 }, act: [r.a.a, r.pen] }; },
  '2A': (f, l, s) => { const z = 6 + 5.2 * (s - 5), r = ride(s, z, { expr: 'santai', expr2: 'sintaRamah' }); return {
    cam: K(s, [[5, cam([-5.7, 0.55, z - 5.2], [-5, 1.0, z + 3], 40, 1)], [7.5, cam([-5.4, 0.7, z - 4.6], [-5, 1.05, z + 3], 41, -1), 'lin']]),
    foc: [-5, 1.0, z], ap: 0.0011, hand: 1, sh: [-5, 0, z], light: SORE_BASAH,
    world: { p: { ...PARKIR, ...r.p }, kaki: ['motorA'], malam: 0.6 }, act: [r.a.a, r.pen] }; },
  '2B': (f, l, s) => { const z = -16 + 5.2 * (s - 7.5), r = ride(s, z, { expr: 'santai', expr2: 'sintaRamah', face2: 0.55, look2: 0.7, tilt2: 4 }); return {
    cam: K(s, [[7.5, cam([-3.85, 1.4, z - 0.1], [-5, 1.25, z - 0.85], 42, 2)], [10, cam([-3.95, 1.32, z + 0.25], [-5, 1.22, z - 0.85], 42, 0), 'lin']]),
    foc: [-5, 1.3, z - 0.88], ap: 0.0016, hand: 1.2, sh: [-5, 0, z], light: MAGHRIB,
    world: { p: { ...PARKIR, ...r.p, ...bunga(-3.1, 0.45, z + 2.2, 0.15, 0.7) }, kaki: ['motorA'], malam: 0.5 }, act: [r.a.a, r.pen] }; },
  '3A': (f, l, s) => { const z = -3 + 5.2 * (s - 10), r = ride(s, z, {}); return {
    cam: K(s, [[10, cam([-0.5, 5.5, z - 8], [-5.5, 0.3, z + 2], 42, 1)], [12.5, cam([-1.5, 8.5, z - 11], [-5.5, 0.2, z + 3], 42, -1), 'halus']]),
    foc: [-5, 0.8, z], ap: 0.0004, hand: 0.6, sh: [-5, 0, z], light: SORE,
    world: { p: { ...PARKIR, ...r.p }, kaki: ['motorA'], malam: 0.5, ant: [...lajur(-8.42, -30, 5, Math.PI, 7)] }, act: [r.a.a, r.pen] }; },
  '3B': (f, l, s) => { const z = -18 + 5.6 * (s - 12.5), r = ride(s, z, { expr: 'fokus', expr2: 'sintaRamah' }); return {
    cam: K(s, [[12.5, cam([-4.1, 0.72, z + 7.5], [-5, 1.0, z], 38, 1)], [15, cam([-4.3, 0.85, z + 5.2], [-5, 1.05, z], 42, -2), 'lin']]),
    foc: [-5, 1.0, z + 0.4], ap: 0.0012, hand: 1.2, sh: [-5, 0, z], light: MAGHRIB,
    world: { p: { ...PARKIR, ...r.p }, kaki: ['motorA'], malam: 0.65 }, act: [r.a.a, r.pen] }; },
  '4A': (f, l, s) => { const tb = 16.1, u = ramp(s, tb, tb + 0.85), z = s < tb ? -6.8 + 5.2 * (s - 15) : -1.08 + 0.68 * (1 - (1 - u) ** 2), br = E(s, tb, tb + 0.12) * (1 - E(s, tb + 0.85, tb + 1.05)), mx = -13.9 + 5.6 * (s - 15), r = ride(s, z, { expr: s < tb ? 'fokus' : 'oh', expr2: s < tb ? 'sintaRamah' : 'sintaKaget', lean: 7 * br, nungging: 0.15 * br, blink: s > tb ? 0 : undefined, blink2: s > tb ? 0 : undefined }); return {
    cam: K(s, [[15, cam([-1.5, 1.5, z - 3.7], [-5.6, 0.9, z + 0.9], 47, 2)], [16.1, cam([-1.7, 1.45, z - 3.5], [-5.6, 0.9, z + 0.9], 47, 4), 'lin'], [17.5, cam([-2.0, 1.4, z - 3.3], [-5.5, 0.9, z + 0.8], 46, 2), 'lin']]), // kamera DEKAT tenggara tracking: Bima+Sinta besar, mobil melintas tepat di depan roda depan
    foc: [-5, 1.0, -0.4], ap: 0.0010, hand: 1.3, shake: kick(s, tb, 0.012), sh: [-5, 0, z], light: PETANG,
    world: { p: { ...PARKIR, ...r.p, mobilE: { p: [mx, 0, 1.05], r: [0, Math.PI / 2, 0] }, persimpangan: { p: [0, 0, 0] }, apil: { p: [-10.8, 0, 4.8], r: [0, Math.PI, 0] }, ...(s > tb + 0.1 ? { rem: { p: [-5.18, 0, z - 0.5], r: [0, 0.06, 0] } } : {}) }, kaki: ['motorA'], malam: 0.7, apil: 0 }, act: [r.a.a, r.pen] }; },
  '4B': (f, l, s) => { const z = -0.40, r = ride(s, z, { expr: 'oh', expr2: 'sintaKaget', face: 0.3, face2: 0.45, look: 0.5, look2: 0.6, blink: 0, blink2: 0, tilt: 3 * ring(s, 17.5, 2.2, 3) }); return {
    cam: K(s, [[17.5, cam([-3.6, 1.35, z + 1.5], [-5, 1.2, z - 0.35], 42, 2)], [20, cam([-3.75, 1.28, z + 1.2], [-5, 1.18, z - 0.35], 42, 0), 'lin']]),
    foc: [-5, 1.25, z - 0.3], ap: 0.0016, hand: 1.1, sh: [-5, 0, z], light: PETANG,
    world: { p: { ...PARKIR, ...r.p, persimpangan: { p: [0, 0, 0] }, apil: { p: [-10.8, 0, 4.8], r: [0, Math.PI, 0] }, rem: { p: [-5.18, 0, z - 0.5], r: [0, 0.06, 0] } }, kaki: ['motorA'], malam: 0.7, apil: 0 }, act: [r.a.a, r.pen] }; },
  '5A': (f, l, s) => { const z = -0.40, n = clamp(pop(s, 20.6, 0.3, 1.2), 0, 1.1), r = ride(s, z, { expr: s < 21.2 ? 'oh' : 'relief', expr2: s < 21.2 ? 'sintaKaget' : 'sintaRamah', face: q(-0.75 * n), face2: q(0.75 * n), look: q(-n), look2: q(n), tilt: 4 * n, tilt2: -4 * n }); return {
    cam: K(s, [[20, cam([-2.35, 1.3, z + 3.4], [-5, 1.15, z - 0.4], 42, 1)], [22.5, cam([-2.55, 1.22, z + 3.0], [-5, 1.12, z - 0.4], 42, -1), 'lin']]),
    foc: [-5, 1.2, z - 0.4], ap: 0.0014, hand: 0.9, sh: [-5, 0, z], light: MAGHRIB,
    world: { p: { ...PARKIR, ...r.p,  }, kaki: ['motorA'], malam: 0.65, apil: 1 }, act: [r.a.a, r.pen] }; },
  '5B': (f, l, s) => { const z = -0.40, tp = clamp(pop(s, 23.2, 0.25, 1.4), 0, 1.1), r = ride(s, z, { expr: 'ramah', expr2: 'sintaRamah', face: -0.55, face2: 0.55, look: -0.7, look2: 0.7, tanganKanan: 'up', tilt2: -5 * tp }); return {
    cam: K(s, [[22.5, cam([-3.3, 1.45, z - 1.6], [-5, 1.25, z - 0.55], 42, 2)], [25, cam([-3.45, 1.38, z - 1.3], [-5, 1.22, z - 0.55], 42, 0), 'lin']]),
    foc: [-5, 1.3, z - 0.6], ap: 0.0016, hand: 0.9, sh: [-5, 0, z], light: MAGHRIB,
    world: { p: { ...PARKIR, ...r.p }, kaki: ['motorA'], malam: 0.65 }, act: [r.a.a, r.pen] }; },
  '6A': (f, l, s) => { const z = -0.40 + 3.0 * (s - 25), r = ride(s, z, { expr: 'ramah', expr2: 'sintaRamah' }); return {
    cam: K(s, [[25, cam([-1.2, 2.2, z - 7.5], [-5.2, 0.9, z + 2], 40, 1)], [27.5, cam([-1.8, 2.8, z - 9], [-5.2, 0.85, z + 2], 40, -1), 'halus']]),
    foc: [-5, 1.0, z], ap: 0.0007, hand: 0.8, sh: [-5, 0, z], light: SORE_BASAH,
    world: { p: { ...PARKIR, ...r.p }, kaki: ['motorA'], malam: 0.7 }, act: [r.a.a, r.pen] }; },
  '6B': (f, l, s) => { const z = 7.3 + 3.4 * (s - 27.5), r = ride(s, z, { expr: 'ramah', expr2: 'sintaRamah' }); return {
    cam: K(s, [[27.5, cam([-5.8, 0.65, -2], [-5, 1.1, 14], 38, 1)], [30, cam([-5.7, 0.8, -2], [-5, 1.15, 16], 38, 0), 'lin']]),
    foc: [-5, 1.0, z], ap: 0.0009, hand: 0.7, sh: [-5, 0, z], light: PETANG,
    world: { p: { ...PARKIR, ...r.p }, kaki: ['motorA'], malam: 0.8 }, act: [r.a.a, r.pen] }; },
};
const LAIN = {
  THUMB: () => { const r = ride(1.2, -6, { expr: 'ramah', expr2: 'sintaRamah', face: 0.4, face2: 0.55 }); return { cam: cam([-2.2, 1.25, -4.2], [-5, 1.1, -6.4], 42, -2), foc: [-5, 1.1, -6.2], ap: 0.0012, hand: 0, sh: [-5, 0, -6], light: MAGHRIB, world: { p: { ...PARKIR, ...r.p }, kaki: ['motorA'], malam: 0.6 }, act: [r.a.a, r.pen] }; },
  BIMA: potret({ ...BIMA, expr: 'ramah' }),
  BIMA_HELM: potret({ ...BIMA_HELM, expr: 'ramah' }),
  SINTA: potret({ ...SINTA, expr: 'sintaRamah', blink: 0 }),
  SINTA_HELM: potret({ ...SINTA_HELM, expr: 'sintaRamah', blink: 0 }),
};
export const { SHOTS, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt } = film({ TOTAL, ST, TR, N, lain: LAIN });
