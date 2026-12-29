// world.js: lokasi dan properti film ini. Panggil set yang perlu saja, lalu tambahkan benda khusus cerita di bawahnya.
// Set lain di world-sets.js: kampung(A, { x: 60 }) gang kampung, ruangan(A, { x: 120 }) ruang tamu, lubangGalian(A), alatProyek(A).
import * as THREE from './lib/three.module.js';
import { alat, muatTekstur } from './world-tools.js';
import { jalan, kota, kendaraan, perabotJalan, latarDepan } from './world-sets.js';
export { muatTekstur };
export function bangun(scene) {
  const A = alat(scene);
  jalan(A); kota(A); kendaraan(A); perabotJalan(A); latarDepan(A);
  properti(A); perbaikanMotor(A); persimpangan(A); hujan(A);
  return A.selesai();
}
/** Contoh properti baru: bangku taman beton. Bentuk dari kotak bersudut bulat, bahan bertekstur, alas tepat di y = 0. Tampilkan lewat world.p: { bangkuB: { p, r } } */
function properti(A) {
  const { S, add, bx, gab, pr } = A;
  const g = pr('bangkuB');
  add(bx(1.5, 0.09, 0.44, 1.2, 0.02), S('beton', '#f0e8da', 0.8), 0, 0.45, 0, g);
  for (const s of [-1, 1]) add(bx(0.16, 0.42, 0.36, 1.2, 0.02), S('beton', '#d8cfc0', 0.9), s * 0.52, 0.21, 0, g);
  for (let i = 0; i < 3; i++) add(bx(1.5, 0.09, 0.05, 1.2, 0.012), S('kayu', '#f0d0a8'), 0, 0.66 + i * 0.13, -0.2, g, [-0.12, 0, 0]);
  gab(g); // gabungkan semua bagian diam supaya cepat
}
/** Contoh cuaca: world.hujan 0..1. Aspal dan trotoar ikut basah. Benda tembus pandang diberi userData.ndSkip supaya tidak ikut lintasan kedalaman */
function hujan(A) {
  const { W, tiap, rnd, aspM, pavM } = A, n = 1100, m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.007, 0.55, 0.007), new THREE.MeshBasicMaterial({ color: '#e6eef8', transparent: true, opacity: 0.5, depthWrite: false }), n), M = new THREE.Matrix4();
  m.material.onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace('void main() {', 'void main() { if (gl_FragCoord.w > 0.5) discard;'); }; // tetes yang lebih dekat dari 2 m ke kamera tidak digambar
  m.userData.ndSkip = true; m.frustumCulled = false; m.renderOrder = 8; W.add(m);
  tiap((s) => { const k = s.hujan || 0, t = s.t || 0, c = s.pusat || [0, 0, 0]; m.visible = k > 0.02; m.count = Math.round(n * k); aspM.roughness = 0.88 - 0.6 * k; pavM.roughness = 0.9 - 0.5 * k;
    if (m.visible) { for (let i = 0; i < m.count; i++) { const y = 9 - ((t * (11 + 2 * rnd(i, 4)) + rnd(i, 1) * 9) % 9); M.makeRotationZ(0.06); M.setPosition(c[0] + (rnd(i, 2) - 0.5) * 12 - 0.06 * y, c[1] + y, c[2] + (rnd(i, 3) - 0.5) * 14); m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; } });
}

/** Perbaikan v3 (storyboard dulu): kit motorA standarnya menyatu terlipat ke bawah dan tidak bisa dilipat dari story,
    jadi sisi bawah motor diberi cover fairing proyek yang menutup standar turun itu, ditambah standar terlipat
    horizontal yang terbaca di sisi kanan dan pijakan penumpang belakang untuk kaki Sinta.
    Prop ini mengikuti persis posisi/rotasi motorA dari story.js. */
function perbaikanMotor(A) {
  const { THREE, S, add, bx, cy, prof, gab, pr } = A;
  const g = pr('perbaikanMotor');
  const gelap = S('', '#2a2228', 0.65), krom = S('', '#c9ced6', 0.2, { m: 0.9 });
  const celana = S('', '#4a4460', 0.8), sepatu = S('', '#f7f4ee', 0.6), aksen = S('', '#7d9b76', 0.6);
  // ruas kaki antara dua titik persis: pinggul -> lutut (ke depan, +z) -> pergelangan
  const ruas = (a, b, r, m) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length();
    const q = add(new THREE.CapsuleGeometry(r, Math.max(0.02, l - r), 20, 48), m, 0, 0, 0, g);
    q.position.copy(A).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return q; };
  for (const sd of [-1, 1]) {
    // cover mesin bawah kedua sisi: menutup standar kit yang turun sampai dekat aspal
    add(prof([[0.18, 0.34], [0.10, 0.06], [-0.28, 0.04], [-0.38, 0.16], [-0.34, 0.36], [0.02, 0.38]], 0.12, 0.03), gelap, sd * 0.23, 0, 0, g);
    // kaki Sinta 3D arah BENAR (motor menghadap +z): paha pinggul jok belakang -> lutut KE DEPAN,
    // betis turun dari lutut, sepatu putih ujungnya menghadap ke depan (+z), tumit di belakang.
    ruas([sd * 0.19, 0.88, -0.78], [sd * 0.28, 0.74, -0.44], 0.075, celana); // paha
    add(new THREE.SphereGeometry(0.078, 48, 32), celana, sd * 0.28, 0.74, -0.44, g); // lutut di depan
    ruas([sd * 0.28, 0.74, -0.44], [sd * 0.29, 0.64, -0.50], 0.060, celana); // betis turun dari lutut
    // sepatu: sol gelap panjang searah motor, ujung membulat di depan (+z), tumit + tab sage di belakang
    add(bx(0.11, 0.035, 0.32, 2, 0.015), gelap, sd * 0.29, 0.585, -0.42, g); // sol, ujung z=-0,26 tumit z=-0,58
    add(new THREE.CapsuleGeometry(0.055, 0.15, 20, 48), sepatu, sd * 0.29, 0.63, -0.44, g, [Math.PI / 2, 0, 0]); // badan sepatu
    const ujung = add(new THREE.SphereGeometry(0.057, 48, 32), sepatu, sd * 0.29, 0.615, -0.29, g); ujung.scale.set(0.95, 0.85, 1.35); // ujung sepatu di depan
    add(bx(0.10, 0.10, 0.07, 2, 0.02), sepatu, sd * 0.29, 0.635, -0.545, g); // tumit di belakang
    add(bx(0.105, 0.045, 0.03, 2, 0.01), aksen, sd * 0.29, 0.66, -0.565, g); // tab tumit sage penanda belakang
    // pijakan penumpang di bawah sepatu, searah sepatu
    add(cy(0.020, 0.020, 0.22, 12), krom, sd * 0.24, 0.545, -0.42, g, [0, 0, Math.PI / 2]);
    add(bx(0.17, 0.03, 0.34, 2, 0.012), gelap, sd * 0.29, 0.555, -0.42, g);
  }
  // standar terlipat: batang krom horizontal menempel sisi kanan cover, ujungnya mengarah ke belakang
  add(cy(0.018, 0.018, 0.34, 12), krom, 0.31, 0.20, -0.16, g, [Math.PI / 2, 0, 0]);
  add(bx(0.05, 0.025, 0.10, 2, 0.008), gelap, 0.31, 0.20, -0.36, g);
  add(cy(0.028, 0.028, 0.05, 12), gelap, 0.29, 0.20, 0.02, g, [0, 0, Math.PI / 2]);
  gab(g);
}
/** Persimpangan di depan motor: jalan melintang beraspal (z -0,8..2,8) memotong jalan utama,
    zebra di sisi jauh (z -2,7) dan garis henti lajur motor (z -1,75), supaya mobil yang
    melintas kiri-ke-kanan di depan motor terbaca di aspal persimpangan, bukan parkir di trotoar. */
function persimpangan(A) {
  const { S, add, bx, gab, pr, aspM } = A;
  const g = pr('persimpangan');
  const putih = S('beton', '#f4f1e6', 0.85), kuning = S('beton', '#e8c84a', 0.85);
  // aspal jalan melintang menutup trotoar barat dan timur (jalan utama di tengah sudah aspal)
  add(bx(3.8, 0.13, 3.6, 2, 0.01), aspM, -12.1, 0.065, 1.0, g).castShadow = false;
  add(bx(5.6, 0.13, 3.6, 2, 0.01), aspM, -0.4, 0.065, 1.0, g).castShadow = false;
  // garis tepi jalan melintang
  for (const z of [-0.72, 2.72]) {
    add(bx(3.8, 0.014, 0.1, 2, 0.004), putih, -12.1, 0.137, z, g).castShadow = false;
    add(bx(7.0, 0.014, 0.1, 2, 0.004), putih, -6.7, 0.012, z, g).castShadow = false;
    add(bx(5.6, 0.014, 0.1, 2, 0.004), putih, -0.4, 0.137, z, g).castShadow = false;
  }
  // marka putus-putus tengah jalan melintang, searah gerak mobil
  for (let i = 0; i < 7; i++) add(bx(0.9, 0.014, 0.12, 2, 0.004), kuning, -11.4 + i * 1.9, i < 1 || i > 4 ? 0.137 : 0.012, 0.25, g).castShadow = false;
  // zebra cross sisi jauh persimpangan + garis henti lajur motor
  for (let i = 0; i < 6; i++) add(bx(0.55, 0.014, 1.5, 2, 0.004), putih, -9.55 + i * 1.05, 0.012, -2.7, g).castShadow = false;
  add(bx(3.1, 0.014, 0.3, 2, 0.004), putih, -4.95, 0.012, -1.75, g).castShadow = false;
  gab(g);
}
