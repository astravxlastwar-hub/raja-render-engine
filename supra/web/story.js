// story.js: "Supra Jedag Jedug" — cinematic malam neon 45 detik, tanpa voice, tanpa hujan.
// Formula dari video update Kisalora fxrnxnds: tokoh 2D + mobil sport, jalan basah memantul,
// shot berganti ikut beat, bloom lampu/neon. Tokoh Arief jas hitam ikat kepala, mobil Supra MK4.
import { M, clamp, lerp, ramp, sin, cos, abs, J, mixL, kv, q, E, pop, ring, kick, dip, cam, K, m, Bk, JL, TX, X, potret, film, rig, pz, SENDER } from './director.js';
import { MALAM_NEON, lampuMuka } from './lighting.js';

export const TOTAL = 1350; // 45 detik x 30fps, 15 shot x 3 detik, beat 120bpm (potongan tiap 6 beat)
const IDS = ['1A','1B','1C','2A','2B','2C','3A','3B','3C','4A','4B','4C','5A','5B','5C'];
const ST = IDS.map((id, i) => [id, i * 90]);
const TR = { '1B': ['Z'], '1C': ['W', 1, 0], '2A': ['Z'], '2C': ['W', 0, -1], '3A': ['Z'], '3C': ['W', -1, 0], '4A': ['Z'], '4C': ['W', 1, 0], '5A': ['Z'], '5C': ['W', 0, 1] };

const ARIEF = { cloth: '#17171d', pant: '#141419', skin: '#d99a6c', hat: 'none', h1: 'rambut', hb: 'rambutB', rb: 'P', hair: '#141216', bx: 'jasArief', shoe: '#0e0e12', seed: 3 };
const SUPRA = [-5.2, 0, -8];
const NEON = { neonMerah: { p: [-2.6, 0.12, -13] }, neonBiru: { p: [2.8, 0.12, -16] }, mobilB: { p: [-8.45, 0, -20], r: [0, Math.PI, 0] }, motorO: { p: [-3.6, 0.12, -15], r: [0, 0.4, 0] } };
const beat = (s) => abs(sin(s * Math.PI * 2)); // 120bpm
const bob = (s) => q(7 * beat(s)); // badan ikut jedag-jedug
const W = (extra = {}, lampu = 0) => ({ p: { supra: { p: SUPRA }, ...NEON, ...(extra.p || {}) }, malam: 1.45, lampuSupra: lampu, ...(extra.w || {}) });
const L = (x, z) => ({ ...MALAM_NEON, titik: [lampuMuka(x, z, 0.12, 8), { c: '#ff2a3a', i: 10, p: [-2.6, 2.2, -12], d: 9 }, { c: '#2a7fff', i: 10, p: [2.4, 2.4, -14], d: 10 }] });

const N = {
  // 1A ECU wajah: menoleh ke kamera (eye tracking), kepala ikut beat
  '1A': (f, l, s) => ({ cam: K(s, [[0, cam([-2.55, 1.42, -4.55], [-3.3, 1.35, -5.8], 38, 2)], [3, cam([-2.75, 1.36, -4.85], [-3.3, 1.32, -5.8], 40, -2), 'lin']]),
    foc: [-3.3, 1.35, -5.8], ap: 0.0022, hand: 1.1, sh: [-3.3, 0, -5.8], light: L(-3.3, -5.8), world: W({}, 1),
    act: [rig(s, ARIEF, { expr: 'ariefSantai', ikut: 1, py: bob(s), headTilt: q(4 * sin(s * Math.PI * 2)), tR: [604, 712, 0, 98, 640], tL: [396, 712, 0, 98, 640] }, [-3.3, 0.12, -5.8])] }),
  // 1B full body jalan mendekati kamera di bawah lampu, Supra di belakang
  '1B': (f, l, s) => { const z = -10.5 + 1.35 * (s - 3); return { cam: K(s, [[3, cam([-1.9, 1.15, -3.4], [-3.6, 1.0, -8], 42, 1)], [6, cam([-2.1, 1.05, -3.1], [-3.5, 1.0, -7], 42, -1), 'lin']]),
    foc: [-3.4, 1.0, z], ap: 0.0012, hand: 1, sh: [-4, 0, -8], light: L(-3.4, z), world: W({}, 1),
    act: [rig(s, ARIEF, { expr: 'ariefSantai', jln: q(s * 6.4, 3), lat: 0, py: bob(s), tR: [612, 700, 0, 104, 648], tL: [388, 700, 0, 104, 648] }, [-3.4, 0.12, z])] }; },
  // 1C close-up roda depan basah + kaliper merah, kamera rendah merayap
  '1C': (f, l, s) => ({ cam: K(s, [[6, cam([-3.35, 0.48, -4.95], [-4.36, 0.37, -6.55], 40, 3)], [9, cam([-3.55, 0.4, -5.45], [-4.36, 0.37, -6.55], 42, -2), 'lin']]),
    foc: [-4.36, 0.37, -6.55], ap: 0.0018, hand: 0.9, sh: SUPRA, light: L(-4.3, -6.5), world: W({}, 1), act: [] }),
  // 2A menatap ponsel sedih, tangan naik, kepala menunduk lalu menoleh
  '2A': (f, l, s) => { const n = clamp(pop(s, 11.4, 0.25, 1.2), 0, 1.1); return { cam: K(s, [[9, cam([-2.2, 1.3, -4.3], [-3.3, 1.2, -5.9], 40, 1)], [12, cam([-2.4, 1.24, -4.6], [-3.3, 1.18, -5.9], 41, -1), 'lin']]),
    foc: [-3.3, 1.25, -5.9], ap: 0.0016, hand: 1, sh: [-3.3, 0, -6], light: L(-3.3, -5.9), world: W({}, 0),
    act: [rig(s, { ...ARIEF, hr: 'hpB' }, pz(s, [[9, { expr: 'ariefSedih', nd: 16, headTilt: 5, tR: [548, 612, 1, 140, 700], tL: [396, 712, 0, 98, 640] }], [11.4, { expr: 'ariefSedih', nd: 2, headTilt: -3, ikut: 1, tR: [580, 680, 1, 120, 680] }, 0.5]]), [-3.3, 0.12, -5.9])] }; },
  // 2B hembusan napas, kepala menengadah, betulkan dasi
  '2B': (f, l, s) => ({ cam: K(s, [[12, cam([-2.35, 1.38, -4.7], [-3.3, 1.3, -5.9], 39, -2)], [15, cam([-2.55, 1.3, -4.95], [-3.3, 1.28, -5.9], 41, 2), 'lin']]),
    foc: [-3.3, 1.32, -5.9], ap: 0.002, hand: 0.9, sh: [-3.3, 0, -6], light: L(-3.3, -5.9), world: W({}, 0),
    act: [rig(s, ARIEF, pz(s, [[12, { expr: 'ariefSedih', nd: -10, headTilt: -4 }], [13.2, { expr: 'ariefSantai', nd: 0, headTilt: 2, tR: [522, 610, 1, 130, 690] }, 0.6], [14.2, { expr: 'ariefSantai', ikut: 1, py: bob(s) }, 0.5]]), [-3.3, 0.12, -5.9]),
      ...[0, 1].map((i) => X('asapB', { a: q(clamp((s - 12.5 - i * 0.35) / 1.1), 3) }, [-3.05 + i * 0.12, 1.52 + i * 0.1, -5.55], 0.32 + i * 0.14))] }),
  // 2C refleksi terbalik di genangan: kamera setinggi aspal
  '2C': (f, l, s) => ({ cam: K(s, [[15, cam([-3.9, 0.22, -2.6], [-4.4, 0.55, -8], 44, 1)], [18, cam([-4.1, 0.18, -3.1], [-4.4, 0.5, -8], 44, -1), 'lin']]),
    foc: [-4.2, 0.4, -7], ap: 0.001, hand: 0.7, sh: SUPRA, light: L(-3.4, -6), world: W({}, 1),
    act: [rig(s, ARIEF, { expr: 'ariefSantai', jln: q(s * 6.4, 3), py: bob(s) }, [-3.4, 0.12, -6.6 + 0.5 * (s - 15)])] }),
  // 3A full body bersandar di Supra, tangan di bodi, menoleh kamera
  '3A': (f, l, s) => ({ cam: K(s, [[18, cam([-1.7, 1.1, -3.2], [-4.2, 0.95, -6.6], 42, 2)], [21, cam([-1.95, 1.02, -3.55], [-4.2, 0.92, -6.6], 42, -2), 'lin']]),
    foc: [-4.1, 1.0, -6.5], ap: 0.0012, hand: 1, sh: SUPRA, light: L(-4.0, -6.4), world: W({}, 1),
    act: [rig(s, ARIEF, { expr: 'ariefSantai', ikut: 1, py: bob(s), headTilt: q(3 * sin(s * Math.PI * 2)), tL: [352, 640, 1, 120, 660], tR: [604, 712, 0, 98, 640] }, [-4.0, 0.12, -6.4], 1, { lk: SENDER, maju: 0.16 })] }),
  // 3B interior gelap: jam digital 23:47 + wajah Arief di balik dasbor
  '3B': (f, l, s) => ({ cam: K(s, [[21, cam([-5.2, 1.05, -5.55], [-5.35, 0.95, -8.2], 42, 1)], [24, cam([-5.05, 1.0, -5.85], [-5.35, 0.92, -8.2], 43, -1), 'lin']]),
    foc: [-5.2, 0.85, -7], ap: 0.0016, hand: 0.8, sh: SUPRA, light: { ...MALAM_NEON, titik: [lampuMuka(-5.5, -8.4, 0.3, 6), { c: '#7fe0ff', i: 5, p: [-5.2, 1.0, -6.6], d: 4 }] },
    world: W({ p: { jamDash: { p: [-5.2, 0.55, -6.75] } } }, 0),
    act: [m({ ...ARIEF, expr: 'ariefSedih', sit: 1, facing: q(0.4 * sin(s * 1.6)), look: q(0.5 * sin(s * 1.6)), headTilt: q(3 * sin(s * Math.PI * 2)) }, [-5.55, 0.28, -8.35])] }),
  // 3C wajah terkejut, zoom punch ikut beat
  '3C': (f, l, s) => ({ cam: K(s, [[24, cam([-2.6, 1.4, -4.7], [-3.3, 1.34, -5.8], 38, 3)], [24.5, cam([-2.8, 1.36, -5.0], [-3.3, 1.33, -5.8], 36, -3), 'snap'], [27, cam([-2.7, 1.34, -4.9], [-3.3, 1.32, -5.8], 39, 1), 'lin']]),
    foc: [-3.3, 1.34, -5.8], ap: 0.0022, hand: 1.3, shake: kick(s, 24.5, 0.014), sh: [-3.3, 0, -5.8], light: L(-3.3, -5.8), world: W({}, 1),
    act: [rig(s, ARIEF, pz(s, [[24, { expr: 'ariefSedih', nd: 12 }], [24.5, { expr: 'ariefKaget', nd: -4, headTilt: -5, tR: [640, 600, 1, 150, 680], tL: [360, 600, 1, 150, 680] }, 0.3], [25.6, { expr: 'ariefSantai', ikut: 1, py: bob(s) }, 0.6]]), [-3.3, 0.12, -5.8])] }),
  // 4A ayunan gantungan kunci emas di tangan, close-up
  '4A': (f, l, s) => { const ay = 0.5 * sin(s * Math.PI * 2); return { cam: K(s, [[27, cam([-2.45, 1.32, -4.75], [-3.15, 1.22, -5.85], 40, 2)], [30, cam([-2.6, 1.26, -4.95], [-3.15, 1.2, -5.85], 41, -2), 'lin']]),
    foc: [-3.1, 1.2, -5.8], ap: 0.0018, hand: 1, sh: [-3.3, 0, -5.9], light: L(-3.3, -5.9), world: W({ p: { kunciEmas: { p: [-3.02 + 0.07 * sin(s * Math.PI * 2), 1.18, -5.62], r: [0, 0.3, q(ay, 3)] } } }, 1),
    act: [rig(s, ARIEF, { expr: 'ariefSantai', ikut: 1, py: bob(s), tR: [598, 560, 1, 148, 660], headTilt: q(4 * sin(s * Math.PI * 2)) }, [-3.3, 0.12, -5.9])] }; },
  // 4B dari belakang menatap Supra, plat terpantul di genangan
  '4B': (f, l, s) => ({ cam: K(s, [[30, cam([-3.2, 0.75, -2.9], [-4.8, 0.8, -9], 43, 1)], [33, cam([-3.45, 0.65, -3.3], [-4.8, 0.78, -9], 43, -1), 'lin']]),
    foc: [-4.6, 0.7, -8.5], ap: 0.001, hand: 0.8, sh: SUPRA, light: L(-3.6, -5.6), world: W({}, 1),
    act: [rig(s, { ...ARIEF, back: true }, { expr: 'ariefSantai', py: bob(s), headTilt: q(3 * sin(s * Math.PI * 2 + 1)) }, [-3.6, 0.12, -5.4])] }),
  // 4C depan Supra DRL berkedip ikut beat, Arief jalan masuk frame melambai santai
  '4C': (f, l, s) => { const x = -1.9 - 0.55 * (s - 33); return { cam: K(s, [[33, cam([-3.4, 0.85, -2.2], [-5.0, 0.8, -7], 43, 2)], [36, cam([-3.6, 0.78, -2.5], [-5.0, 0.78, -7], 43, -2), 'lin']]),
    foc: [-4.8, 0.8, -6.8], ap: 0.0011, hand: 1, sh: SUPRA, light: L(-3.2, -5.2), world: W({}, Math.floor(s * 2) % 2),
    act: [rig(s, ARIEF, pz(s, [[33, { expr: 'ariefSantai', jln: q(s * 6.4, 3), lat: -1 }], [34.6, { expr: 'ariefSantai', ikut: 1, py: bob(s), tR: [648, 520, 1, 160, 620], headTilt: 4 }, 0.5]]), [x, 0.12, -5.2])] }; },
  // 5A Supra melintasi genangan tracking samping, cipratan, Arief menoleh mengikuti
  '5A': (f, l, s) => { const z = -15 + 4.6 * (s - 36); return { cam: K(s, [[36, cam([-1.8, 0.95, z + 3.4], [-5.2, 0.7, z], 42, 2)], [39, cam([-2.0, 0.88, z + 2.9], [-5.2, 0.68, z], 42, -2), 'lin']]),
    foc: [-5.2, 0.7, z], ap: 0.0012, hand: 1.1, sh: [-5.2, 0, z], light: L(-3.3, -6),
    world: { p: { supra: { p: [-5.2, 0, z] }, ...NEON }, malam: 1.45, lampuSupra: 1, roda: q(-(z + 15) / 0.37, 3), gel: [[-4.4, 0.02, z - 2.2, 0.7, 0.5], [-6.0, 0.02, z - 2.6, 0.9, 0.4]] },
    act: [rig(s, ARIEF, { expr: 'ariefSantai', facing: q(clamp((z + 8) / 6, -1, 1)), look: q(clamp((z + 8) / 6, -1, 1)), py: bob(s), headTilt: q(3 * sin(s * Math.PI * 2)) }, [-3.3, 0.12, -6.2])] }; },
  // 5B di balik kaca depan (tanpa tetes hujan): wajah dekat, dasbor buram di bawah
  '5B': (f, l, s) => ({ cam: K(s, [[39, cam([-5.35, 1.12, -6.35], [-5.5, 1.05, -8.3], 40, 1)], [42, cam([-5.2, 1.08, -6.55], [-5.5, 1.03, -8.3], 41, -1), 'lin']]),
    foc: [-5.5, 1.05, -8.3], ap: 0.0018, hand: 0.8, sh: SUPRA, light: { ...MALAM_NEON, titik: [lampuMuka(-5.5, -8.3, 0.3, 7), { c: '#2a7fff', i: 6, p: [-3.4, 1.8, -7], d: 6 }] },
    world: W({ p: { jamDash: { p: [-5.2, 0.5, -6.8] } } }, 1),
    act: [m({ ...ARIEF, expr: 'ariefSantai', sit: 1, facing: q(0.55 * sin(s * 1.3)), look: q(0.7 * sin(s * 1.3)), headTilt: q(4 * sin(s * Math.PI * 2)) }, [-5.55, 0.28, -8.35])] }),
  // 5C kunci emas di genangan, kaki Arief melangkah pergi, Supra buram di belakang
  '5C': (f, l, s) => ({ cam: K(s, [[42, cam([-3.75, 0.3, -3.6], [-4.15, 0.22, -5.6], 42, 1)], [45, cam([-3.9, 0.26, -3.95], [-4.15, 0.2, -5.6], 42, -1), 'lin']]),
    foc: [-4.15, 0.15, -5.6], ap: 0.0014, hand: 0.7, sh: SUPRA, light: L(-3.6, -5.4),
    world: W({ p: { kunciEmas: { p: [-4.15, 0.03, -5.6], r: [-Math.PI / 2 + 0.15, 0, 0.6] } } }, 1),
    act: [rig(s, ARIEF, { expr: 'ariefSantai', jln: q(s * 6.4, 3), py: bob(s) }, [-3.55, 0.12, -5.9 + 0.85 * (s - 42)])] }),
};
const LAIN = {
  THUMB: () => ({ cam: cam([-1.7, 1.05, -3.1], [-4.3, 0.95, -6.7], 42, -2), foc: [-4.2, 1.0, -6.6], ap: 0.0012, hand: 0, sh: SUPRA, light: L(-4.0, -6.4), world: W({}, 1),
    act: [rig(19.5, ARIEF, { expr: 'ariefSantai', ikut: 1, tL: [352, 640, 1, 120, 660] }, [-4.0, 0.12, -6.4], 1, { lk: SENDER, maju: 0.16 })] }),
  ARIEF: potret({ ...ARIEF, expr: 'ariefSantai' }),
};
export const { SHOTS, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt } = film({ TOTAL, ST, TR, N, cahaya: MALAM_NEON, lain: LAIN });
