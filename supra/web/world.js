// world.js: jalan kota malam basah (tanpa hujan) + Supra MK4 buatan proyek + properti kecil.
import * as THREE from './lib/three.module.js';
import { alat, muatTekstur } from './world-tools.js';
import { jalan, kota, kendaraan, perabotJalan, latarDepan } from './world-sets.js';
import { halus, telur, peti } from './smooth-tools.js';
export { muatTekstur };
export function bangun(scene) {
  const A = alat(scene);
  jalan(A); kota(A); kendaraan(A); perabotJalan(A); latarDepan(A);
  supra(A); kunciEmas(A); jamDash(A); neon(A);
  return A.selesai();
}
/** Toyota Supra MK4: coupe rendah melengkung, spoiler belakang besar, lampu membulat, lampu belakang 4 bulat.
    Depan +z, roda menapak y=0. world.lampuSupra 0/1 lampu, world.roda sudut putar roda. Tanpa logo/merek. */
function supra(A) {
  const { S, add, bx, cy, sp, tor, G, pr, plat, tiap, krom } = A, g = pr('supra');
  const ORANYE = '#e86a10';
  halus(A, g, [
    telur([0, 0.52, 0.1], [0.9, 0.36, 2.2], 0, 0.12),            // badan utama
    telur([0, 0.58, 1.6], [0.84, 0.28, 0.95], 0, 0.1),          // hidung/kap menurun
    telur([0, 0.66, -1.55], [0.93, 0.35, 0.85], 0, 0.1),        // pinggul belakang lebar
    telur([0, 1.0, -0.2], [0.7, 0.33, 1.12], 1, 0.08),          // kabin kaca gelap
    telur([0, 1.2, -0.38], [0.6, 0.16, 0.92], 0, 0.06),         // atap
    peti([0, 0.3, 0], [0.86, 0.16, 2.18], 0.14, 0, 0.05),       // rok bawah
  ], { warna: [ORANYE, '#10161f', '#15151a'], kasar: 0.22, kilap: 1, h: 0.011 });
  const cat = S('', ORANYE, 0.22, { env: 1.4 }), hitam = S('', '#141419', 0.5);
  // spoiler besar khas MK4: dua tiang + sayap melengkung + pelat ujung
  for (const s of [-1, 1]) {
    add(bx(0.09, 0.52, 0.3, 1, 0.03), cat, s * 0.58, 1.06, -2.08, g, [0.28, 0, s * -0.06]);
    add(bx(0.04, 0.3, 0.52, 1, 0.015), cat, s * 0.86, 1.34, -2.2, g, [0.1, 0, 0]);
  }
  add(bx(1.76, 0.06, 0.46, 1, 0.025), cat, 0, 1.38, -2.2, g, [0.12, 0, 0]);
  add(bx(1.76, 0.035, 0.1, 1, 0.012), hitam, 0, 1.33, -2.4, g, [0.12, 0, 0]);
  // lampu depan membulat + DRL
  const lampuMat = new THREE.MeshStandardMaterial({ color: '#fff6dc', roughness: 0.1, emissive: '#ffedb8', emissiveIntensity: 0.5 });
  const drlMat = new THREE.MeshStandardMaterial({ color: '#eaf6ff', roughness: 0.1, emissive: '#bfe4ff', emissiveIntensity: 0.8 });
  for (const s of [-1, 1]) {
    const h = add(sp(0.17), hitam, s * 0.54, 0.72, 2.18, g); h.scale.set(1.35, 0.62, 0.55); h.rotation.y = s * -0.25;
    for (const [dx, r] of [[-0.09, 0.055], [0.02, 0.065], [0.12, 0.05]]) {
      const l = add(sp(r), lampuMat, s * 0.54 + dx, 0.72, 2.3, g); l.scale.z = 0.45;
    }
    add(bx(0.34, 0.028, 0.03, 1, 0.01), drlMat, s * 0.54, 0.63, 2.32, g, [0, s * -0.2, 0]);
    // spion
    add(bx(0.2, 0.11, 0.07, 1, 0.03), cat, s * 0.92, 1.02, 0.62, g, [0, s * -0.2, 0]);
    add(bx(0.1, 0.03, 0.03, 1, 0.01), hitam, s * 0.8, 0.98, 0.62, g);
    // gagang pintu + garis samping
    add(bx(0.03, 0.035, 0.2, 1, 0.012), hitam, s * 0.9, 0.88, -0.55, g);
  }
  // lampu belakang 4 bulat khas MK4
  const tailMat = new THREE.MeshStandardMaterial({ color: '#c8121a', roughness: 0.12, emissive: '#ff1a10', emissiveIntensity: 0.7 });
  add(bx(1.5, 0.24, 0.05, 1, 0.02), hitam, 0, 0.8, -2.3, g);
  for (const x of [-0.58, -0.32, 0.32, 0.58]) { const t = add(sp(0.085), tailMat, x, 0.8, -2.34, g); t.scale.z = 0.4; }
  // knalpot + plat (plat() memasang tanda KISALORA sendiri)
  add(cy(0.055, 0.055, 0.22, 24), krom, -0.55, 0.32, -2.36, g, [Math.PI / 2, 0, 0]);
  const pp = plat('B 47 JDG');
  add(bx(0.5, 0.15, 0.012, 1, 0.004), hitam, 0, 0.52, 2.36, g);
  add(A.pl(0.47, 0.13), pp, 0, 0.52, 2.37, g);
  add(A.pl(0.47, 0.13), pp, 0, 0.55, -2.34, g, [0, Math.PI, 0]);
  // roda: ban, velg 5 palang, kaliper merah; berputar lewat world.roda
  const rodaGrup = [];
  for (const s of [-1, 1]) for (const z of [1.45, -1.45]) {
    const w = G(s * 0.84, 0.37, z, g); rodaGrup.push(w);
    add(new THREE.TorusGeometry(0.27, 0.105, 64, 128), S('', '#17171c', 0.85), 0, 0, 0, w, [0, Math.PI / 2, 0]);
    add(cy(0.19, 0.19, 0.05, 96), S('', '#8a8f99', 0.3, { m: 0.85, env: 1.4 }), 0, 0, 0, w, [0, 0, Math.PI / 2]);
    add(bx(0.07, 0.16, 0.1, 1, 0.02), S('', '#d8231c', 0.35), s * 0.03, 0.1, -0.13, w); // kaliper
    for (let i = 0; i < 5; i++) add(bx(0.055, 0.52, 0.085, 1, 0.02), S('', '#c9ccd4', 0.25, { m: 0.85, env: 1.5 }), s * 0.045, 0, 0, w, [i * Math.PI * 2 / 5, 0, 0]);
    add(cy(0.06, 0.06, 0.09, 64), S('', '#2a2a32', 0.4, { m: 0.6 }), s * 0.045, 0, 0, w, [0, 0, Math.PI / 2]);
  }
  tiap((s) => {
    const nyala = s.lampuSupra || 0;
    lampuMat.emissiveIntensity = 0.5 + 3.4 * nyala;
    drlMat.emissiveIntensity = 0.8 + 3.2 * nyala;
    tailMat.emissiveIntensity = 0.7 + 2.2 * nyala;
    for (const w of rodaGrup) w.rotation.x = s.roda || 0;
  });
}
/** Gantungan kunci emas: cincin + kunci + hati kecil */
function kunciEmas(A) {
  const { S, add, bx, tor, sp, pr } = A, g = pr('kunciEmas'), emas = S('', '#e8b93a', 0.22, { m: 0.9, env: 1.8 });
  add(tor(0.09, 0.016, Math.PI * 2, 96), emas, 0, 0.16, 0, g);
  add(bx(0.045, 0.2, 0.02, 1, 0.008), emas, 0.05, -0.05, 0, g, [0, 0, 0.25]);
  add(bx(0.07, 0.035, 0.02, 1, 0.006), emas, 0.1, -0.12, 0, g, [0, 0, 0.25]);
  add(bx(0.055, 0.035, 0.02, 1, 0.006), emas, 0.085, -0.17, 0, g, [0, 0, 0.25]);
  const h1 = add(sp(0.045), emas, -0.09, 0.02, 0, g); h1.scale.set(1, 1.15, 0.45);
  const h2 = add(sp(0.045), emas, -0.03, 0.02, 0, g); h2.scale.set(1, 1.15, 0.45);
  add(bx(0.09, 0.09, 0.02, 1, 0.008), emas, -0.06, -0.045, 0, g, [0, 0, Math.PI / 4]);
}
/** Dasbor gelap + jam digital 23:47 (tulisan, tanda Kisalora dipasang) */
function jamDash(A) {
  const { S, add, bx, pr, cv, tanda } = A, g = pr('jamDash');
  add(bx(1.7, 0.5, 0.3, 1, 0.06), S('', '#17151c', 0.7), 0, 0.25, 0, g);
  const tex = cv(512, 200, (c) => {
    c.fillStyle = '#0a0f16'; c.fillRect(0, 0, 512, 200);
    c.fillStyle = '#7fe0ff'; c.font = 'bold 110px monospace'; c.textAlign = 'center';
    c.fillText('23:47', 256, 128);
    tanda(c, 256, 178, 26, '#7fe0ff', 300);
  });
  add(A.pl(0.62, 0.24), tex, 0, 0.3, 0.16, g);
}
/** Tabung neon merah & biru buat pantulan kota malam */
function neon(A) {
  const { add, bx, pr } = A;
  for (const [nama, warna] of [['neonMerah', '#ff2a3a'], ['neonBiru', '#2a7fff']]) {
    const g = pr(nama);
    const m = new THREE.MeshStandardMaterial({ color: warna, roughness: 0.2, emissive: warna, emissiveIntensity: 2.6 });
    add(bx(0.07, 2.6, 0.07, 1, 0.03), m, 0, 1.3, 0, g);
    add(bx(0.07, 0.07, 1.1, 1, 0.03), m, 0, 2.55, 0, g);
  }
}
