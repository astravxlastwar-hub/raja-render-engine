// story.js Tier 1 Nostalgia "One Saturday in 1975" — STORYBOARD full 20 shot, 2850 frame (95 dtk).
// Tahap pra-render: kamera akhir + pose puncak tiap shot, gerak sederhana. Animasi penuh setelah storyboard dinilai Arief.
// Runtut: hook senja lampu jalan -> pagi kartun -> dapur -> screen door -> sepeda -> toko permen ->
// kapur -> selang -> teras Grandma -> Dad/telepon -> lampu jalan pulang. Voice detik 0, naskah v3 terkunci.
import { M, clamp, lerp, ramp, sin, cos, abs, PI, q, E, pop, ring, kick, dip, cam, K, m, Bk, JL, A, X, TX, daun, potret, mixL, film } from './director.js';
import { PAGI, SIANG, PETANG, MAGHRIB, DALAM, lampuMuka } from './lighting.js';
export const TOTAL = 2850;
const ST = [["1A", 0], ["1B", 129], ["2A", 261], ["2B", 441], ["3A", 597], ["3B", 711], ["4A", 840], ["5A", 1008], ["5B", 1122], ["6A", 1287], ["6B", 1395], ["7A", 1533], ["7B", 1698], ["8A", 1827], ["9A", 2019], ["9B", 2130], ["10A", 2292], ["10B", 2385], ["11A", 2556], ["11B", 2694]];
const TR = { '2A': ['Z'], '4A': ['W', 1, 0], '6A': ['Z'], '9A': ['W', -1, 0], '11A': ['Z'] };
const TOMMY = { cloth: '#f6e3c2', pant: '#3a5a8c', skin: '#e8b488', hat: 'none', h1: 'rambutMangkok', hb: 'rambutMangkokB', bx: 'kaosGaris', mid: 'cutbray', shoe: '#fff6e6', seed: 5 };
const TOMMY_PIYAMA = { ...TOMMY, cloth: '#bcd8ee', bx: 'piyama', mid: 'piyamaCelana' };
const LISA = { cloth: '#f2b33d', pant: '#c65a3a', skin: '#e8b488', hat: 'none', h1: 'kepangDua', hb: 'kepangDua', bx: 'gaunLisa', seed: 4 };
const MOM = { cloth: '#c65a3a', pant: '#8a4a3a', skin: '#e8b488', hat: 'bun', hair: '#5a3b26', bx: 'gaunMom', apron: '#f6e3c2', seed: 9 };
const DAD = { cloth: '#dfe8ee', pant: '#6d5a44', skin: '#e0a878', hat: 'hair', hair: '#3a2c20', bx: 'kemeja70', tie: '#8a3a4a', seed: 7 };
const GRANDMA = { cloth: '#8a6aa8', pant: '#6a5578', skin: '#eec39a', hat: 'bun', hair: '#d8d4cc', bx: 'gaunNenek', apron: '#f6efe0', specs: 1, seed: 11 };
const TEMAN1 = { cloth: '#3f9e58', pant: '#8a5a34', skin: '#8a5a3c', hat: 'none', h1: 'afro70', hb: 'afro70', hair: '#241a16', bx: 'kaosDada', stripe: '#f6e3c2', mid: 'celanaPendek', seed: 13 };
const TEMAN2 = { cloth: '#4a8fd0', pant: '#c94a3a', skin: '#f0c098', hat: 'cap', cap: '#c9342c', hair: '#8a5a34', bx: 'kaosDada', stripe: '#fff6e6', mid: 'celanaPendek', seed: 15 };
const TEMAN3 = { cloth: '#e87ab8', pant: '#4a6fa8', skin: '#c98a5e', hat: 'bun', hair: '#2c1e16', bx: 'kaosDada', stripe: '#f6e3c2', mid: 'celanaPendek', seed: 17 };
const PENJAGA = { cloth: '#f6efe0', pant: '#5a4a3a', skin: '#eec39a', hat: 'bald', bx: 'celemekToko', specs: 1, beard: '#d8d4cc', seed: 19 };
const SENJA = { ...PETANG, mutu: { pendar: 0.85, sinar: 0.45, env: 0.9 } };
const SORE = { ...MAGHRIB, ex: 0.86, kx: 0.9 };
// lampu jalan menyala berurutan + berkedip di awal nyala (deterministik dari s), mulai di t0
const ljAt = (s, t0 = 4.35) => [0, 0.8, 1.6, 2.4, 3.2].map((d) => {
  const t = t0 + d;
  if (s < t) return 0;
  const u = s - t;
  return u < 0.45 ? (sin(u * 55) > -0.2 ? 0.55 + u : 0.08) : 1;
});
// posisi Tommy bersepeda hook: z 6.5 -> -10.6, melambat menjelang rumah
const zTommy = (s) => 6.5 - 17.1 * (0.72 * E(s, 0, 8.7) + 0.28 * ramp(s, 0, 8.7));
// pengendara sepeda: kartu duduk di atas prop sepeda yang menghadap -z
// duduk santai ke belakang di banana seat Sting-Ray, tangan naik ke grip ape-hanger
// grip:1 = pose Tommy panel utama: duduk agak ke belakang banana seat (z+0.24),
 // kaki terlihat turun ke pedal (tanpa tk), tangan naik setinggi grip ape-hanger (y~1.23)
const GRIP_L = [58, -24, 158, -70], GRIP_R = [-96, 26, -222, -52];
const naikSepeda = (tokoh, x, z, s, o = {}) => { const { grip, ...oo } = o;
  return m({ ...tokoh, sit: 1, ...(grip ? {} : { tk: 1 }), L: grip ? GRIP_L : 'reach', R: grip ? GRIP_R : 'reach', step: q(s * 7.5, 3), lean: q(1 + 2 * sin(s * 7.5)), ...oo },
    [x, grip ? 0.4 : 0.38, grip ? z + 0.32 : z], oo.skala || 0.8); };
const N = {
  // 1A hook detik 0: "In nineteen seventy-five, our parents didn't track us. They gave us one rule:"
  '1A': (f, l, s) => { const z = zTommy(s); return {
    cam: cam([-4.5 + 0.4 * E(s, 0, 4.3), 1.25 + 0.03 * sin(s * 5.2), z + 3.3], [1.3, 1.2, z - 0.9], 44, q(1.5 * sin(s * 2.6))),
    foc: [1.25, 1.0, z], ap: 0.0016, sh: [1.2, 0, z - 2], light: { ...SENJA, titik: [lampuMuka(1.25, z, 0, 6)] },
    world: { p: { sepeda: { p: [1.25, 0, z] } }, lj: ljAt(s), roda: q(-s * 7.5, 3), malam: 0.45, screen: 0 },
    act: [naikSepeda(TOMMY, 1.25, z, s, { grip: 1, expr: 'rindu', headTilt: q(3 * sin(s * 3.1)), look: q(0.35 + 0.2 * sin(s * 1.7)), facing: 0.25 }),
      daun(s - 1.2, [-1.5, 2.6, z + 3.5], [0.5, -0.45, -0.8], 4, 0.09, '#c98a2e')] }; },
  // 1B "be home when the streetlights come on. That rule gave us the whole Saturday."
  '1B': (f, l, s) => { const z = zTommy(s), buka = E(s, 5.6, 6.6); return {
    cam: K(s, [[4.3, cam([-5.6, 1.7, -2.5], [2.6, 1.3, -10.5], 43, -2)], [8.7, cam([-4.9, 1.9, -4.6], [2.9, 1.25, -11.6], 42, 1), 'halus']]),
    foc: [1.6, 1.0, z], ap: 0.0013, sh: [1.5, 0, -10], light: { ...mixL(SENJA, MAGHRIB, E(s, 4.3, 8.7)), titik: [lampuMuka(1.25, z, 0, 7), { c: '#ffb45e', i: 13, p: [3.9, 2.3, -13.1], d: 8 }] },
    world: { p: { sepeda: { p: [1.25, 0, z] } }, lj: ljAt(s), roda: q(-s * 7.5, 3), malam: 0.45 + 0.5 * E(s, 4.3, 8.7), screen: q(-1.85 * buka + 0.06 * ring(s, 6.6, 2.2, 4), 3) },
    act: [naikSepeda(TOMMY, 1.25, z, s, { expr: s < 6.2 ? 'rindu' : 'takjub', R: s > 6.9 ? 'up' : 'reach', wa: s > 6.9 ? q(16 * sin(s * 7)) : undefined, lean: q(1 - 2 * E(s, 7.2, 8.6)), look: q(0.85 * E(s, 5.8, 6.6)), facing: q(0.6 * E(s, 5.8, 6.6)), headTilt: q(-4 * E(s, 6.2, 7)) }),
      m({ ...MOM, expr: 'rindu', L: 'down', R: s > 6.4 ? 'up' : 'reach', wa: s > 6.4 ? q(15 * sin(s * 6.2)) : undefined, look: -0.8, facing: -0.65, headTilt: q(4 + 2 * sin(s * 2.4)) }, [4.35 - 0.35 * buka, 0.16, -13.9], 0.96),
      ...TX('1975', [3.4, 3.6, -13.5], 0.5, '#ffd23a', s - 6.15, 1.6)] }; },
  // 2A mundur ke pagi: "It started with cartoons you couldn't stream."
  '2A': (f, l, s) => { const jernih = E(s, 12.55, 13.35), sentuh = E(s, 10.6, 11.4) * (1 - E(s, 13.5, 14.1)); return {
    cam: K(s, [[8.7, cam([57.9, 1.65, 3.6], [60.3, 0.95, -1.7], 43, 2)], [11.5, cam([58.3, 1.58, 2.9], [60.35, 0.98, -1.75], 42, 0), 'halus'], [14.7, cam([58.7, 1.5, 2.35], [60.4, 1.0, -1.8], 41, -1), 'lin']]),
    foc: [60.35, 0.95, -1.7], ap: 0.0014, sh: [60.3, 0, -1.5], light: { ...DALAM, titik: [{ c: '#ffd9a0', i: 9, p: [62.35, 1.25, -1.7], d: 6 }] },
    world: { p: { tvKonsol: { p: [60.75, 0, -1.95] }, sofa: { p: [58.55, 0, 1.35], r: [0, PI, 0] } },
      statik: q((1 - jernih) * (0.75 + 0.45 * sin(s * 47) * sin(s * 31)), 3), kartun: q(jernih, 3),
      antena: q(sentuh * 0.16 * sin(s * 9) + 0.1 * jernih, 3), malam: 0 },
    act: [m({ ...TOMMY_PIYAMA, expr: s < 12.6 ? 'kepo' : 'takjub', L: 'down', R: s < 13.6 ? 'up' : 'hip', wa: s < 13.6 ? q(7 * sin(s * 9)) : undefined, lean: q(6 * sentuh), look: q(0.7 - 0.5 * jernih), facing: q(0.55 - 0.35 * jernih), headTilt: q(-6 * sentuh + 3 * jernih), cr: q(-9 * dip(s, 13.35, 8)) }, [59.85, 0.04, -1.45], 0.8),
      m({ ...LISA, expr: s < 12.6 ? 'kepo' : 'rindu', sit: 1, L: s > 13.2 ? 'clap' : 'down', R: s > 13.2 ? 'clap' : 'down', look: 0.8, facing: 0.6, headTilt: q(5 * sin(s * 2.8)), cr: q(7 * abs(sin(s * 7)) * jernih) }, [58.35, 0.38, 1.12], 0.6)] }; },
  // 2B "You woke up for them, and if the picture turned to snow, you were the remote."
  // sudut rendah dari karpet: Tommy duduk mangkuk sereal, gambar semut lagi, dia bangkit pegang antena, Lisa nunjuk ketawa
  '2B': (f, l, s) => { const semut = E(s, 16.3, 16.9) * (1 - E(s, 18.2, 18.9)); return {
    cam: K(s, [[14.7, cam([62.2, 1.15, 3.0], [60.15, 0.85, -1.75], 45, -2)], [19.9, cam([61.9, 1.3, 2.55], [60.2, 0.9, -1.8], 43, 1), 'halus']]),
    foc: [60.3, 0.85, -1.6], ap: 0.0015, sh: [60.3, 0, -1.2], light: { ...DALAM, titik: [{ c: '#ffd9a0', i: 9, p: [62.35, 1.25, -1.7], d: 6 }] },
    world: { p: { tvKonsol: { p: [60.75, 0, -1.95] }, sofa: { p: [58.55, 0, 1.35], r: [0, PI, 0] },
        mangkukSereal: { p: [59.95, 0.32, -0.5] } },
      statik: q(semut * (0.8 + 0.4 * sin(s * 43)), 3), kartun: q(1 - semut, 3),
      antena: q(0.1 + semut * 0.14 * sin(s * 8), 3), malam: 0 },
    act: [m({ ...TOMMY_PIYAMA, expr: semut > 0.5 ? 'panik' : 'rindu', sit: s < 16.6 ? 1 : 0, L: 'hold', R: s > 17 ? 'up' : 'suap', wa: s > 17 ? q(8 * sin(s * 8)) : undefined, look: 0.75, facing: 0.55, lean: q(5 * semut), cr: q(10 * dip(s, 18.9, 7)) }, [59.95, s < 16.6 ? 0.3 : 0.04, -0.85], 0.8),
      m({ ...LISA, expr: 'laugh', sit: 1, L: 'down', R: 'point', look: -0.6, facing: -0.5, headTilt: q(6 * sin(s * 3.4)), cr: q(6 * abs(sin(s * 6))) }, [60.95, 0.3, -0.55], 0.62)] }; },
  // 3A "Mom was in the kitchen, radio on, everybody at the table."
  '3A': (f, l, s) => ({
    cam: K(s, [[19.9, cam([117.1, 2.05, 5.4], [120.35, 1.0, -0.7], 45, 2)], [23.7, cam([117.4, 1.95, 4.95], [120.4, 0.98, -0.75], 44, 0), 'halus']]),
    foc: [120.0, 1.0, 0.2], ap: 0.0012, sh: [120, 0, 0], light: { ...DALAM, titik: [{ c: '#ffd9a0', i: 10, p: [120, 2.2, 0.6], d: 7 }] },
    world: { p: { koran: { p: [120.78, 1.02, 1.02], r: [-0.25, 0, 0] }, kotakSereal: { p: [119.55, 0.8, 0.5], r: [0, 0.4, 0] } }, radio: q(0.5 + 0.3 * sin(s * 0.9), 3), tvKecil: 0.25, malam: 0 },
    act: [m({ ...MOM, expr: 'rindu', L: 'serve', R: 'reach', wa: q(9 * sin(s * 5.5)), lean: q(4 * sin(s * 2.75)), look: 0.55, facing: 0.45, headTilt: q(5 * sin(s * 2.2)) }, [120.1, 0, -1.85], 0.96),
      m({ ...TOMMY, expr: 'smile', sit: 1, L: 'hold', R: 'suap', look: -0.5, facing: -0.4 }, [119.25, 0.45, 0.23], 0.8),
      m({ ...LISA, expr: 'grin', sit: 1, L: 'reach', R: 'hold', look: -0.7, facing: -0.55, headTilt: q(5 * sin(s * 3)) }, [120.0, 0.45, 0.23], 0.62),
      m({ ...DAD, expr: 'santai', sit: 1, L: 'hold', R: 'hold', look: 0.15, facing: 0.1, headTilt: q(3 * sin(s * 1.4)) }, [120.78, 0.45, 1.42], 0.98)] }),
  // 3B "There was only one screen, and Dad controlled it."
  '3B': (f, l, s) => ({
    cam: K(s, [[23.7, cam([117.2, 2.05, 5.9], [120.65, 1.05, -0.95], 45, -2)], [28.0, cam([117.5, 1.95, 5.45], [120.7, 1.03, -1.0], 44, 0), 'halus']]),
    foc: [120.4, 1.1, -0.8], ap: 0.0014, sh: [120.2, 0, -0.6], light: { ...DALAM, titik: [{ c: '#ffd9a0', i: 10, p: [120, 2.2, 0.6], d: 7 }] },
    world: { p: { koran: { p: [120.78, 0.82, 0.95], r: [-1.2, 0, 0] }, kotakSereal: { p: [119.55, 0.8, 0.5], r: [0, 0.4, 0] } }, radio: 0.35, tvKecil: q(0.7 + 0.3 * sin(s * 9), 3), malam: 0 },
    act: [m({ ...DAD, expr: 'songong', sit: 1, L: 'down', R: 'point', wa: q(6 * sin(s * 3.2)), look: 0.8, facing: 0.65, headTilt: -3 }, [120.78, 0.45, 1.42], 0.98),
      m({ ...TOMMY, expr: 'kepo', sit: 1, L: 'down', R: 'point', look: 0.85, facing: 0.7 }, [119.25, 0.45, 0.23], 0.8),
      m({ ...LISA, expr: 'takjub', sit: 1, L: 'clap', R: 'clap', look: 0.85, facing: 0.7, cr: q(6 * abs(sin(s * 7))) }, [120.0, 0.45, 0.23], 0.62),
      m({ ...MOM, expr: 'smirk', L: 'hip', R: 'down', look: 0.6, facing: 0.5, headTilt: q(4 * sin(s * 2)) }, [120.15, 0, -1.85], 0.96)] }),
  // 4A "Mom opened the screen door: Go outside. But she pointed at the streetlight."
  '4A': (f, l, s) => { const buka = E(s, 28.5, 29.3), lari = E(s, 29.6, 32.6); return {
    cam: K(s, [[28.0, cam([-1.6, 1.35, -8.6], [3.9, 1.25, -13.6], 44, 2)], [33.6, cam([-2.1, 1.6, -7.4], [3.4, 1.2, -13.2], 43, -1), 'halus']]),
    foc: [3.6, 1.1, -13.2], ap: 0.0012, sh: [3.2, 0, -12.5], light: { ...PAGI },
    world: { p: {}, lj: [0, 0, 0, 0, 0], malam: 0, screen: q(-1.85 * buka + 0.08 * ring(s, 29.3, 2.4, 4), 3) },
    act: [m({ ...MOM, expr: s > 31.6 ? 'stern' : 'grin', L: 'down', R: s > 31.6 ? 'point' : 'open', look: s > 31.6 ? -0.95 : -0.5, facing: -0.8, headTilt: q(3 * sin(s * 2.4)) }, [4.05, 0.16, -13.9], 0.96),
      m({ ...TOMMY, expr: 'grin', ...JL(s, 1.25), L: 'open', R: 'up', look: -0.4, facing: -0.45 }, [4.0 - 1.5 * lari, 0.1 - 0.1 * lari, -13.4 + 1.7 * lari], 0.8),
      m({ ...LISA, expr: 'laugh', ...JL(s + 0.4, 1.35), L: 'up', R: 'open', look: -0.4, facing: -0.45 }, [4.25 - 1.3 * lari, 0.1 - 0.1 * lari, -12.7 + 1.5 * lari], 0.62),
      m({ ...TEMAN1, expr: 'grin', ...JL(s, 1.2), R: 'up', look: 0.6, facing: 0.55 }, [-4.2 + 1.1 * lari, 0, -6.2], 0.8),
      m({ ...TEMAN2, expr: 'grin', ...JL(s + 0.3, 1.2), L: 'up', look: -0.6, facing: -0.55 }, [4.3 - 0.9 * lari, 0, -4.6], 0.8)] }; },
  // 5A "We had no phones, so bikes were our cars."
  '5A': (f, l, s) => { const z = 7.5 - 2.6 * (s - 33.6); return {
    cam: cam([-2.85, 1.5, z + 5.6], [0.95, 1.1, z - 2.4], 46, q(1.6 * sin(s * 2.4))),
    foc: [1.1, 1.0, z], ap: 0.0015, sh: [0.8, 0, z - 2], light: { ...PAGI },
    world: { p: { sepeda: { p: [1.15, 0, z] }, sepeda2: { p: [-0.75, 0, z - 2.2] }, sepeda3: { p: [0.25, 0, z - 3.9] }, sepeda4: { p: [1.85, 0, z + 1.9] } },
      lj: [0, 0, 0, 0, 0], roda: q(-s * 8.5, 3), roda2: q(-s * 8.5 + 1, 3), roda3: q(-s * 8.5 + 2, 3), roda4: q(-s * 8.5 + 3, 3), malam: 0 },
    act: [naikSepeda(TOMMY, 1.15, z, s, { grip: 1, expr: 'grin', look: 0.3, facing: 0.3 }),
      naikSepeda(TEMAN1, -0.75, z - 2.2, s + 0.4, { expr: 'laugh', R: 'up', wa: q(15 * sin(s * 6.5)), look: 0.6, facing: 0.55 }),
      naikSepeda(TEMAN2, 0.25, z - 3.9, s + 0.8, { expr: 'grin', look: 0.4, facing: 0.4 }),
      naikSepeda(TEMAN3, 1.85, z + 1.9, s + 1.2, { expr: 'rindu', skala: 0.72, look: -0.4, facing: -0.4 })] }; },
  // 5B "If your legs could pedal there, it was yours, as long as you beat the lights home."
  '5B': (f, l, s) => { const z = -3.5 - 1.9 * (s - 37.4); return {
    cam: K(s, [[37.4, cam([-3.3, 2.35, z + 7.8], [0.6, 1.0, z - 2.4], 46, -2)], [42.9, cam([-3.0, 2.15, z + 6.8], [0.6, 1.0, z - 2.9], 45, 1), 'halus']]),
    foc: [0.8, 1.0, z], ap: 0.0011, sh: [0.5, 0, z - 3], light: { ...mixL(PAGI, SIANG, 0.65) },
    world: { p: { sepeda: { p: [0.9, 0, z] }, sepeda2: { p: [-0.9, 0, z - 2.4] }, sepeda3: { p: [1.9, 0, z - 4.2] }, sepeda4: { p: [-0.1, 0, z + 2.2] } },
      lj: [0, 0, 0, 0, 0], roda: q(-s * 8.5, 3), roda2: q(-s * 8.5 + 1, 3), roda3: q(-s * 8.5 + 2, 3), roda4: q(-s * 8.5 + 3, 3), malam: 0 },
    act: [naikSepeda(TOMMY, 0.9, z, s, { grip: 1, expr: 'grin', R: 'up', wa: q(14 * sin(s * 7)), look: 0.65, facing: 0.6 }),
      naikSepeda(TEMAN1, -0.9, z - 2.4, s + 0.4, { expr: 'grin', look: 0.5, facing: 0.5 }),
      naikSepeda(TEMAN3, 1.9, z - 4.2, s + 0.8, { expr: 'laugh', skala: 0.72, L: 'up', wa: q(13 * sin(s * 6.8)), look: -0.5, facing: -0.5 }),
      naikSepeda(TEMAN2, -0.1, z + 2.2, s + 1.2, { expr: 'grin', look: 0.4, facing: 0.4 }),
      ...TX('DING!', [1.7, 2.1, z - 0.6], 0.34, '#ffd23a', (s - 39.2) % 1.8, 0.55)] }; },
  // 6A "A returned soda bottle could make you rich."
  '6A': (f, l, s) => { const tukar = E(s, 44.3, 45.2); return {
    cam: K(s, [[42.9, cam([176.5, 2.0, 4.4], [179.9, 1.2, -1.0], 45, 2)], [46.5, cam([176.9, 1.9, 3.95], [180.0, 1.18, -1.05], 44, 0), 'halus']]),
    foc: [179.7, 1.2, -0.8], ap: 0.0014, sh: [179.8, 0, -0.6], light: { ...DALAM, titik: [{ c: '#ffd9a0', i: 9, p: [180, 2.5, 0.4], d: 7 }] },
    world: { p: { botolKosong: { p: [179.25 + 0.55 * tukar, 1.55 + 0.12 * sin(tukar * PI), -0.55 - 0.45 * tukar] } }, malam: 0 },
    act: [m({ ...TOMMY, expr: 'takjub', L: 'down', R: 'reach', wa: q(6 * sin(s * 4)), look: 0.75, facing: 0.65, lean: 5 }, [179.05, 0, 0.45], 0.8),
      m({ ...PENJAGA, expr: 'rindu', L: 'down', R: 'serve', wa: q(5 * sin(s * 3)), look: -0.65, facing: -0.55, headTilt: q(4 * sin(s * 1.8)) }, [181.25, 0.62, -1.75], 0.98),
      m({ ...TEMAN1, expr: 'kepo', L: 'down', R: 'point', look: 0.7, facing: 0.6 }, [178.25, 0, 0.75], 0.8),
      m({ ...LISA, expr: 'grin', L: 'clap', R: 'clap', look: 0.7, facing: 0.6, cr: q(6 * abs(sin(s * 7))) }, [179.85, 0, 0.85], 0.62),
      ...TX('2¢', [180.1, 2.25, -1.2], 0.4, '#ffd23a', s - 45.3, 1.0)] }; },
  // 6B "Rich enough for penny candy, and one soda everybody shared."
  '6B': (f, l, s) => ({
    cam: K(s, [[46.5, cam([0.1, 1.55, 13.4], [3.05, 1.05, 17.85], 44, -2)], [51.1, cam([0.45, 1.65, 13.95], [3.1, 1.03, 17.9], 43, 1), 'halus']]),
    foc: [2.9, 1.0, 17.6], ap: 0.0013, sh: [2.8, 0, 17], light: { ...SIANG },
    world: { p: { botolSoda: { p: [3.05, 1.02, 17.35], r: [0, 0, q(0.5 * sin(s * 1.6), 3)] },
        kantongPermen: { p: [3.95, 0.5, 17.55] },
        sepeda: { p: [-3.2, 0, 16.9], r: [0, 0.5, 0.12] }, sepeda2: { p: [-2.3, 0, 17.2], r: [0, 0.35, -0.1] } },
      lj: [0, 0, 0, 0, 0], malam: 0 },
    act: [m({ ...TOMMY, expr: 'grin', sit: 1, L: 'hold', R: 'reach', look: 0.6, facing: 0.55 }, [2.75, 0.45, 17.75], 0.8),
      m({ ...TEMAN1, expr: 'lick', sit: 1, L: 'down', R: 'suap', look: -0.55, facing: -0.5, headTilt: -6 }, [3.55, 0.45, 17.75], 0.8),
      m({ ...LISA, expr: 'laugh', sit: 1, L: 'hold', R: 'suap', look: -0.6, facing: -0.55, cr: q(6 * abs(sin(s * 6.5))) }, [4.3, 0.45, 17.75], 0.62),
      m({ ...TEMAN2, expr: 'grin', L: 'open', R: 'up', wa: q(12 * sin(s * 6)), look: -0.6, facing: -0.55 }, [1.85, 0, 17.3], 0.8)] }),
  // 7A "Our toys didn't light up or talk back. So we drew lines in chalk,"
  '7A': (f, l, s) => { const gambar = E(s, 54.6, 56.4); return {
    cam: K(s, [[51.1, cam([-4.0, 1.2, 7.3], [0.35, 0.55, 2.1], 45, 3)], [56.6, cam([-3.6, 1.35, 6.6], [0.35, 0.6, 1.95], 44, 0), 'halus']]),
    foc: [0.2, 0.5, 2.8], ap: 0.0016, sh: [0.2, 0, 2.2], light: { ...SIANG },
    world: { p: { kapurBatang: { p: [0.42, 0.05, 3.15 - 0.7 * gambar], r: [1.2, 0, 0.3] },
        sepeda: { p: [2.6, 0, 5.2], r: [0, -0.6, 0.14] }, sepeda2: { p: [2.75, 0, 4.3], r: [0, 0.7, -0.12] } },
      lj: [0, 0, 0, 0, 0], kapur: q(0.25 + 0.75 * gambar, 3), malam: 0 },
    act: [m({ ...TOMMY, expr: 'fokus', cr: 34, lean: 16, L: 'down', R: 'reach', wa: q(7 * sin(s * 5)), look: 0.45, facing: 0.4, headTilt: 8 }, [0.05, 0, 3.35], 0.8),
      m({ ...TEMAN1, expr: 'kepo', L: 'hip', R: 'point', look: -0.55, facing: -0.5 }, [-1.25, 0, 2.5], 0.8),
      m({ ...TEMAN2, expr: 'grin', L: 'down', R: 'down', look: -0.5, facing: -0.45, headTilt: q(5 * sin(s * 2.6)) }, [1.35, 0, 2.7], 0.8),
      m({ ...LISA, expr: 'rindu', cr: 22, lean: 10, L: 'reach', R: 'down', look: 0.5, facing: 0.45 }, [-1.55, 0, 3.95], 0.62)] }; },
  // 7B "made up the rules, and argued like it was the World Series."
  '7B': (f, l, s) => { const ayun = E(s, 58.4, 58.85); return {
    cam: K(s, [[56.6, cam([5.7, 1.95, 6.9], [0.05, 0.9, 1.7], 45, -2)], [60.9, cam([5.3, 2.05, 6.3], [0.05, 0.9, 1.55], 44, 1), 'halus']]),
    foc: [0.1, 0.9, 2.4], ap: 0.0013, sh: [0.1, 0, 1.8], light: { ...mixL(SIANG, SORE, 0.35) },
    world: { p: { tongkat: { p: [0.42, 0.75, 3.3], r: [q(-0.5 - 2.1 * ayun + 0.15 * sin(s * 2), 3), 0, q(0.55 - 0.9 * ayun, 3)] },
        bola: { p: [0.1 - 1.5 * ayun, 0.95 + 1.5 * sin(ayun * PI * 0.75), 2.9 - 3.6 * ayun] },
        sepeda: { p: [2.6, 0, 5.2], r: [0, -0.6, 0.14] } },
      lj: [0, 0, 0, 0, 0], kapur: 1, malam: 0 },
    act: [m({ ...TOMMY, expr: ayun > 0.5 ? 'grin' : 'fokus', L: 'reach', R: 'reach', lean: q(6 + 10 * ayun), look: -0.7, facing: -0.6, cr: q(8 * dip(s, 58.85, 7)) }, [0.05, 0, 3.4], 0.8),
      m({ ...TEMAN1, expr: 'stern', L: 'hip', R: 'point', wa: q(10 * sin(s * 6)), look: 0.75, facing: 0.65, lean: 7 }, [-1.55, 0, 1.1], 0.8),
      m({ ...TEMAN2, expr: 'laugh', L: 'open', R: 'open', look: -0.6, facing: -0.55, cr: q(8 * abs(sin(s * 7))) }, [1.55, 0, 1.5], 0.8),
      m({ ...LISA, expr: 'takjub', L: 'clap', R: 'clap', look: -0.75, facing: -0.65, cr: q(7 * abs(sin(s * 7.5))) }, [1.15, 0, 3.6], 0.62),
      ...TX('SAFE!', [-1.3, 1.85, 0.9], 0.38, '#ff6a4a', s - 59.3, 1.2)] }; },
  // 8A "When the heat won, nobody bought water. We drank from the hose, and it tasted like summer."
  '8A': (f, l, s) => { const semprot = E(s, 63.6, 64.3); return {
    cam: K(s, [[60.9, cam([0.55, 1.8, -14.75], [3.4, 0.95, -8.65], 45, 2)], [67.3, cam([0.8, 1.85, -14.35], [3.4, 0.95, -8.65], 44, -1), 'halus']]),
    foc: [3.25, 0.9, -8.8], ap: 0.0015, sh: [3.3, 0, -8.8],
    light: { ...mixL(SIANG, SORE, 0.55), mutu: { pendar: 0.7, sinar: 0.4, env: 0.9 } },
    world: { p: { selang: { p: [3.95, 0.98, -8.35], r: [q(-0.12 * semprot, 3), 1.12, 0] }, sepeda: { p: [3.05, 0, -11.15], r: [0, 0.3, 0.12] } },
      lj: [0, 0, 0, 0, 0], semprot: q(semprot, 3), malam: 0 },
    act: [m({ ...TOMMY, expr: semprot > 0.5 ? 'laugh' : 'pained', sweat: semprot < 0.5 ? 1 : 0, L: 'open', R: 'eye', lean: q(-6 * semprot), look: 0.7, facing: 0.6, headTilt: q(-9 * semprot), cr: q(9 * abs(sin(s * 6)) * semprot) }, [3.0, 0, -8.75], 0.8),
      m({ ...LISA, expr: 'grin', L: 'reach', R: 'reach', look: -0.7, facing: -0.6, lean: 6, cr: q(6 * abs(sin(s * 7))) }, [4.05, 0, -8.15], 0.62),
      m({ ...TEMAN1, expr: 'laugh', ...JL(s, 1.1), L: 'up', R: 'open', look: 0.6, facing: 0.55 }, [2.25, 0, -7.55], 0.8),
      m({ ...TEMAN2, expr: 'takjub', cr: 14, L: 'open', R: 'open', look: 0.65, facing: 0.6 }, [3.7, 0, -10.35], 0.8)] }; },
  // 9A "Grandma's porch was where the day slowed down."
  '9A': (f, l, s) => ({
    cam: K(s, [[67.3, cam([1.3, 1.85, -3.5], [-4.25, 0.95, -8.1], 45, -2)], [71.0, cam([0.95, 1.9, -4.1], [-4.3, 0.95, -8.15], 44, 0), 'halus']]),
    foc: [-4.35, 1.0, -8.2], ap: 0.0012, sh: [-4.2, 0, -8], light: { ...mixL(SIANG, SORE, 0.72) },
    world: { p: { kursiGoyang: { p: [-4.55, 0.18, -7.55] }, piringKue: { p: [-4.5, 0.66, -6.85] },
        sepeda: { p: [-2.5, 0, -6.4], r: [0, 0.9, 0.13] } },
      lj: [0, 0, 0, 0, 0], goyang: q(0.055 * sin(s * 2.1), 4), malam: 0.08 },
    act: [m({ ...GRANDMA, expr: 'rindu', sit: 1, L: 'down', R: 'serve', wa: q(4 * sin(s * 2.1)), look: 0.75, facing: 0.65, headTilt: q(4 * sin(s * 1.6)) }, [-4.55, 0.62, -7.55], 0.92),
      m({ ...TOMMY, expr: 'rindu', sit: 1, L: 'down', R: 'suap', look: -0.7, facing: -0.6, headTilt: q(4 * sin(s * 1.9)) }, [-3.45, 0.22, -7.55], 0.8),
      m({ ...LISA, expr: 'smile', L: 'hold', R: 'suap', look: -0.65, facing: -0.55 }, [-3.6, 0.18, -9.35], 0.62)] }),
  // 9B "She always had time, and cookies. The sun was sinking by then."
  '9B': (f, l, s) => ({
    cam: K(s, [[71.0, cam([-0.5, 1.65, -12.4], [-4.4, 0.95, -8.35], 44, 2)], [76.4, cam([-0.85, 1.75, -11.9], [-4.45, 0.93, -8.4], 43, 0), 'halus']]),
    foc: [-4.45, 1.0, -8.5], ap: 0.0015, sh: [-4.3, 0, -8.3],
    light: { ...mixL(SORE, MAGHRIB, E(s, 71, 76.4)), titik: [lampuMuka(-4.3, -8.5, 0, 5)] },
    world: { p: { kursiGoyang: { p: [-4.55, 0.18, -7.55] }, piringKue: { p: [-4.42, 0.92, -7.9] },
        sepeda: { p: [-2.5, 0, -6.4], r: [0, 0.9, 0.13] } },
      lj: [0, 0, 0, 0, 0], goyang: q(0.05 * sin(s * 2.1), 4), malam: q(0.1 + 0.25 * E(s, 71, 76.4), 3) },
    act: [m({ ...GRANDMA, expr: 'rindu', sit: 1, L: 'serve', R: 'reach', wa: q(3 * sin(s * 2.1)), look: 0.8, facing: 0.7, headTilt: 5 }, [-4.55, 0.62, -7.55], 0.92),
      m({ ...TOMMY, expr: 'smile_closed', L: 'hold', R: 'suap', look: -0.75, facing: -0.65, headTilt: q(6 + 2 * sin(s * 1.7)) }, [-3.85, 0.18, -8.15], 0.8),
      m({ ...LISA, expr: 'rindu', sit: 1, L: 'down', R: 'suap', look: -0.7, facing: -0.6 }, [-3.55, 0.22, -9.5], 0.62),
      daun(s - 72.5, [-2.6, 2.7, -10.6], [0.35, -0.4, 0.55], 7, 0.09, '#c98a2e')] }),
  // 10A "Dad came home, dinner filled one table,"
  '10A': (f, l, s) => { const jalan = E(s, 76.4, 79.5); return {
    cam: K(s, [[76.4, cam([-2.7, 1.95, -6.6], [3.35, 1.05, -13.1], 45, 2)], [79.5, cam([-3.0, 2.05, -5.9], [3.3, 1.03, -13.0], 44, 0), 'halus']]),
    foc: [3.6, 1.1, -13.5], ap: 0.0012, sh: [3.4, 0, -13],
    light: { ...mixL(SORE, MAGHRIB, 0.55), titik: [{ c: '#ffb45e', i: 12, p: [3.9, 2.3, -13.1], d: 8 }] },
    world: { p: { tasDad: { p: [2.55 + 1.15 * jalan, 0.32, -11.6 - 1.5 * jalan] } },
      lj: [0, 0, 0, 0, 0], malam: 0.5, screen: q(-1.5 * E(s, 77.2, 78.0), 3) },
    act: [m({ ...DAD, expr: 'rindu', ...JL(s, 1.05), L: 'down', R: 'up', wa: q(13 * sin(s * 6.4)), look: 0.7, facing: 0.6 }, [2.7 + 1.15 * jalan, 0, -11.7 - 1.5 * jalan], 0.98),
      m({ ...MOM, expr: 'grin', L: 'down', R: 'up', wa: q(14 * sin(s * 6.2)), look: -0.75, facing: -0.65 }, [4.05, 0.16, -13.9], 0.96),
      m({ ...TOMMY, expr: 'laugh', cr: q(9 * abs(sin(s * 7.5))), L: 'up', R: 'up', wa: q(14 * sin(s * 7.5)), look: -0.7, facing: -0.6 }, [3.55, 0.16, -13.15], 0.8),
      m({ ...LISA, expr: 'grin', cr: q(8 * abs(sin(s * 8))), L: 'clap', R: 'clap', look: -0.7, facing: -0.6 }, [4.35, 0.16, -12.75], 0.62)] }; },
  // 10B "and one phone hung on the wall. If it rang, everyone in the house could hear it."
  '10B': (f, l, s) => { const dering = E(s, 82.15, 82.45), angkat = E(s, 83.3, 84.2); return {
    cam: K(s, [[79.5, cam([117.0, 2.15, 6.0], [121.45, 1.05, -1.35], 46, -2)], [85.2, cam([117.3, 2.05, 5.55], [121.5, 1.03, -1.4], 45, 0), 'halus']]),
    foc: [120.6, 1.1, -0.7], ap: 0.0012, sh: [120.3, 0, -0.4],
    light: { ...DALAM, ex: 0.6, titik: [{ c: '#ffd9a0', i: 12, p: [120, 2.2, 0.6], d: 8 }] },
    world: { p: { gagangTelepon: { p: [122.95 - 0.55 * angkat, 1.78 - 0.35 * angkat, -2.42 + 0.75 * angkat], r: [0, 0, q(0.35 * angkat, 3)] },
      },
      radio: 0.2, tvKecil: 0.15, dering: q(dering * (1 - angkat), 3), malam: 0.65 },
    act: [m({ ...LISA, expr: angkat > 0.5 ? 'takjub' : 'kepo', ...JL(s, 1.3), L: 'down', R: 'eye', look: 0.9, facing: 0.75 }, [121.55 + 0.75 * angkat, 0, -0.7 - 1.15 * angkat], 0.62),
      m({ ...TOMMY, expr: 'takjub', sit: 1, L: 'down', R: 'point', look: 0.9, facing: 0.75, headTilt: -4 }, [119.25, 0.45, 0.23], 0.8),
      m({ ...MOM, expr: 'kepo', sit: 1, L: 'hold', R: 'down', look: 0.9, facing: 0.75, headTilt: q(4 * sin(s * 2.2)) }, [120.0, 0.45, 0.23], 0.96),
      m({ ...DAD, expr: 'stern', sit: 1, L: 'down', R: 'hip', look: 0.9, facing: 0.75 }, [120.78, 0.45, 1.42], 0.98),
      ...TX('RING!', [122.75, 2.45, -2.35], 0.42, '#ffd23a', (s - 82.2) % 1.1, 0.8)] }; },
  // 11A "Then the streetlights flickered on, and every bike turned for home."
  '11A': (f, l, s) => { const z = 8.5 - 2.2 * (s - 85.2); return {
    cam: K(s, [[85.2, cam([0.3, 3.25, 11.6], [0.15, 0.85, -8.5], 46, -2)], [89.8, cam([0.45, 3.0, 11.0], [0.15, 0.85, -8.8], 45, 1), 'halus']]),
    foc: [0.9, 1.0, z], ap: 0.0011, sh: [0.8, 0, -6],
    light: { ...mixL(SENJA, MAGHRIB, E(s, 85.2, 89.8)), titik: [lampuMuka(0.9, z, 0, 7)] },
    world: { p: { sepeda: { p: [0.95, 0, z] }, sepeda2: { p: [-0.85, 0, z + 2.1] }, sepeda3: { p: [1.85, 0, z + 3.6] }, sepeda4: { p: [-0.05, 0, z + 5.0] } },
      lj: ljAt(s, 85.65), roda: q(-s * 8.5, 3), roda2: q(-s * 8.5 + 1, 3), roda3: q(-s * 8.5 + 2, 3), roda4: q(-s * 8.5 + 3, 3),
      malam: q(0.55 + 0.4 * E(s, 85.2, 89.8), 3), screen: 0 },
    act: [naikSepeda(TOMMY, 0.95, z, s, { expr: 'takjub', look: 0.8, facing: 0.65, headTilt: -6 }),
      naikSepeda(TEMAN1, -0.85, z + 2.1, s + 0.4, { expr: 'grin', R: 'up', wa: q(14 * sin(s * 6.5)), look: 0.6, facing: 0.55 }),
      naikSepeda(TEMAN3, 1.85, z + 3.6, s + 0.8, { expr: 'rindu', skala: 0.72, look: 0.5, facing: 0.5 }),
      naikSepeda(TEMAN2, -0.05, z + 5.0, s + 1.2, { expr: 'grin', L: 'up', wa: q(13 * sin(s * 6.8)), look: 0.55, facing: 0.5 })] }; },
  // 11B "They trusted us to come back. What time did you have to be home?"
  '11B': (f, l, s) => { const z = -5.2 - 5.2 * E(s, 89.8, 93.4), buka = E(s, 90.6, 91.4); return {
    cam: K(s, [[89.8, cam([-4.2, 1.55, -4.9], [2.7, 1.2, -12.6], 44, 2)], [95.0, cam([-3.7, 1.75, -6.1], [2.9, 1.18, -12.9], 43, 0), 'halus']]),
    foc: [1.8, 1.05, z], ap: 0.0013, sh: [1.8, 0, -11],
    light: { ...MAGHRIB, mutu: { pendar: 0.8, sinar: 0.4, env: 0.9 }, titik: [lampuMuka(1.15, z, 0, 7), { c: '#ffb45e', i: 14, p: [3.9, 2.3, -13.1], d: 8 }] },
    world: { p: { sepeda: { p: [1.15, 0, z] }, sepeda2: { p: [-0.7, 0, z + 4.6] } },
      lj: [1, 1, 1, 1, 1], roda: q(-s * 8.5 * (1 - E(s, 92.2, 93.6)), 3), roda2: q(-s * 8.5, 3),
      malam: 0.95, screen: q(-1.85 * buka + 0.05 * ring(s, 91.4, 2.2, 4), 3) },
    act: [naikSepeda(TOMMY, 1.15, z, s, { grip: 1, expr: 'rindu', R: s > 91.8 ? 'up' : 'reach', wa: s > 91.8 ? q(15 * sin(s * 6.6)) : undefined, lean: q(1 - 3 * E(s, 92.2, 93.6)), look: q(0.85 * E(s, 90.6, 91.6)), facing: q(0.65 * E(s, 90.6, 91.6)), headTilt: q(-4 * E(s, 91, 92)) }),
      m({ ...MOM, expr: 'rindu', L: 'down', R: 'up', wa: q(14 * sin(s * 6.2)), look: -0.8, facing: -0.65 }, [4.0, 0.16, -13.9], 0.96),
      m({ ...DAD, expr: 'rindu', L: 'down', R: 'up', wa: q(11 * sin(s * 5.8)), look: -0.75, facing: -0.6 }, [4.5, 0.16, -12.15], 0.98),
      m({ ...LISA, expr: 'grin', L: 'clap', R: 'clap', look: -0.75, facing: -0.6, cr: q(7 * abs(sin(s * 7))) }, [3.5, 0.16, -14.35], 0.62),
      naikSepeda(TEMAN1, -0.7, z + 4.6, s + 0.4, { expr: 'grin', R: 'up', wa: q(13 * sin(s * 6.4)), look: 0.6, facing: 0.55 })] }; },
};
const LAIN = {
  THUMB: () => ({ cam: cam([-4.4, 1.5, -5.5], [2.4, 1.2, -11.5], 43, -2), foc: [1.4, 1.05, -9.6], ap: 0.0011, hand: 0, sh: [1.4, 0, -10],
    light: { ...SENJA, titik: [lampuMuka(1.25, -9.6, 0, 8), { c: '#ffb45e', i: 13, p: [3.9, 2.3, -13.1], d: 8 }] },
    world: { p: { sepeda: { p: [1.25, 0, -9.6] } }, lj: [1, 1, 1, 1, 1], roda: 2.4, malam: 0.9, screen: -1.8 },
    act: [m({ ...TOMMY, expr: 'rindu', sit: 1, tk: 1, L: 'reach', R: 'up', wa: 12, lean: 0, look: 0.8, facing: 0.55, blink: 0, na: 1 }, [1.25, 0.38, -9.6], 0.8),
      m({ ...MOM, expr: 'rindu', L: 'down', R: 'up', wa: 10, look: -0.8, facing: -0.65, blink: 0, na: 1 }, [4.0, 0.16, -13.9], 0.96)] }),
  TOMMY: potret({ ...TOMMY, expr: 'rindu', L: 'hip', R: 'point' }),
  LISA: potret({ ...LISA, expr: 'grin', L: 'clap', R: 'clap' }),
  MOM: potret({ ...MOM, expr: 'rindu', L: 'down', R: 'up' }),
  DAD: potret({ ...DAD, expr: 'rindu', L: 'down', R: 'up' }),
  GRANDMA: potret({ ...GRANDMA, expr: 'rindu', L: 'serve', R: 'down' }),
  TEMAN1: potret({ ...TEMAN1, expr: 'grin', L: 'hip', R: 'up' }),
  PENJAGA: potret({ ...PENJAGA, expr: 'rindu', L: 'down', R: 'serve' }),
};
export const { SHOTS, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt } = film({ TOTAL, ST, TR, N, cahaya: SENJA, lain: LAIN });
