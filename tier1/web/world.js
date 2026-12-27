// world.js Tier 1 Nostalgia proof hook: kompleks suburban Amerika 1975 senja (x~0) + ruang TV panel kayu pagi (x=60).
import * as THREE from './lib/three.module.js';
import { alat, muatTekstur } from './world-tools.js';
import { ruangan, kendaraan } from './world-sets.js';
export { muatTekstur };
const jendelaHangat = [];
const bolaLampu = [];
let rodaDepan, rodaBelakang, pedal, pintuScreen, layarTV, bentukKartun = [], antena;
const sepedaRoda = []; const garisKapur = []; let kursiGoyang, semprotan, tetesan = [], teleponDinding, layarTVKecil, jarumRadio;
export function bangun(scene) {
  const A = alat(scene);
  kendaraan(A);
  kompleks(A);
  sepeda(A, 'sepeda', '#b51f24');   // Tommy: opaque red 1974-75
  sepeda(A, 'sepeda2', '#e3c832');  // kool lemon
  sepeda(A, 'sepeda3', '#2e7d46');  // hijau era
  sepeda(A, 'sepeda4', '#2f5f9e');  // biru era
  tokoLuar(A);
  terasNenek(A);
  selangHalaman(A);
  kapurJalan(A);
  dapur(A);
  tokoDalam(A);
  propsKecil(A);
  ruangan(A, { x: 60, cat: '#e8d9b8' });
  ruangTV(A);
  const { tiap } = A;
  tiap((s) => {
    const lj = s.lj || [0, 0, 0, 0, 0];
    bolaLampu.forEach((m, i) => { m.emissiveIntensity = (lj[i] || 0) * 3.2; });
    jendelaHangat.forEach((m) => { m.emissiveIntensity = 0.55 + (s.malam || 0) * 1.5; });
    sepedaRoda.forEach((r, i) => { const v = s[i ? 'roda' + (i + 1) : 'roda'] || 0; r[0].rotation.x = v; r[1].rotation.x = v; r[2].rotation.x = v * 0.55; });
    garisKapur.forEach((m, i) => { m.visible = (s.kapur || 0) * garisKapur.length > i; });
    if (kursiGoyang) kursiGoyang.rotation.x = s.goyang || 0;
    if (semprotan) { const k = s.semprot || 0; semprotan.visible = k > 0.02; semprotan.scale.set(1, 1, Math.max(0.05, k)); tetesan.forEach((d, i) => { const u = ((s.t * 1.7 + i / tetesan.length) % 1); d.position.set((i % 5 - 2) * 0.09 * u, 0.95 * u - 1.5 * u * u + 0.02, -2.3 * u * k); d.visible = k > 0.02; }); }
    if (teleponDinding) teleponDinding.rotation.z = (s.dering || 0) * 0.03 * Math.sin(s.t * 55);
    if (layarTVKecil) layarTVKecil.emissiveIntensity = 0.15 + (s.tvKecil || 0) * 1.1;
    if (jarumRadio) jarumRadio.rotation.z = -0.7 + (s.radio || 0) * 1.4;
    if (pintuScreen) pintuScreen.rotation.y = s.screen || 0;
    if (layarTV) {
      const k = s.kartun || 0, st = s.statik || 0;
      layarTV.emissive.setRGB(0.45 + 0.35 * k, 0.55 + 0.25 * k, 0.85 - 0.35 * k);
      layarTV.emissiveIntensity = 0.22 + st * 0.85 + k * 0.55;
      bentukKartun.forEach((m) => { m.emissiveIntensity = k * 2.2; });
    }
    if (antena) antena.rotation.z = s.antena || 0;
  });
  return A.selesai();
}
function rumah(A, x, z, warna, atap, cermin, utama) {
  const { PI, S, add, bx, cy, gab, G, jendela } = A, g = G(x, 0, z), d = cermin ? -1 : 1;
  const dinding = S('plester', warna, 0.9, { ns: 0.8 }), kayu = S('kayu', '#a87850', 0.75);
  add(bx(5.6, 2.9, 7.5, 2.2, 0.03), dinding, 0, 1.45, 0, g);
  add(bx(5.68, 0.85, 7.58, 2.0, 0.02), S('plester', '#9a5a48', 0.95, { ns: 1.6 }), 0, 0.43, 0, g); // bata veneer bawah ranch house
  for (const s of [-1, 1]) add(bx(3.35, 0.1, 8.15, 1.6, 0.02), S('genteng', atap, 0.95, { ns: 1.8 }), s * 1.5, 3.32, 0, g, [0, 0, s * -0.34]); // atap shingle landai
  add(cy(0.07, 0.07, 8.15, 10), S('genteng', atap, 0.95), 0, 3.86, 0, g, [PI / 2, 0, 0]);
  add(bx(0.14, 0.16, 8.15, 1.4), S('kayu', '#f0e6d2', 0.7), d * -2.92, 2.86, 0, g); // fascia putih
  add(bx(0.5, 1.0, 0.5, 1.4), S('plester', '#9a5a48', 0.95, { ns: 1.6 }), 1.4, 3.75, -2.2, g); // cerobong bata
  // jendela hangat menghadap jalan
  const jm = new THREE.MeshStandardMaterial({ color: '#ffe2b0', emissive: '#ffb45e', emissiveIntensity: 0.8, roughness: 0.3 });
  jendelaHangat.push(jm);
  for (const zz of [-2.4, 0.6, 2.6]) {
    add(bx(0.08, 1.15, 1.05, 1.2), kayu, d * -2.82, 1.65, zz, g);
    const w = add(bx(0.05, 1.0, 0.9, 1), jm, d * -2.87, 1.65, zz, g); w.castShadow = false;
    add(bx(0.06, 1.0, 0.05, 1), kayu, d * -2.89, 1.65, zz, g);
    add(bx(0.06, 0.05, 0.9, 1), kayu, d * -2.89, 1.65, zz, g);
    for (const sz of [-1, 1]) add(bx(0.05, 1.12, 0.3, 1.1), S('kayu', '#4a6a52', 0.75), d * -2.86, 1.65, zz + sz * 0.68, g); // shutter hijau
  }
  if (utama) {
    // teras + pintu depan + screen door berengsel (grup terpisah, diputar tiap frame)
    add(bx(1.7, 0.16, 3.4, 1.6, 0.02), S('beton', '#d8cbb2', 0.9), d * -3.55, 0.08, -0.9, g);
    for (const zz of [-2.45, 0.65]) add(cy(0.06, 0.07, 2.35, 10), kayu, d * -4.3, 1.3, zz, g);
    add(bx(1.9, 0.1, 3.7, 1.6, 0.02), S('genteng', atap, 0.9), d * -3.6, 2.55, -0.9, g, [0, 0, d * 0.16]);
    add(bx(0.1, 2.1, 1.0, 1.4), S('kayu', '#7a4a2c', 0.7), d * -2.83, 1.13, -0.9, g);
    const engsel = new THREE.Group(); engsel.position.set(x + d * -2.95, 0.16, z - 1.38); A.W.add(engsel);
    const daunP = new THREE.Group(); engsel.add(daunP);
    const rangka = S('kayu', '#e8e0cc', 0.7);
    const mk = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = true; daunP.add(m); return m; };
    mk(new THREE.BoxGeometry(0.05, 2.0, 0.07), rangka, 0, 1.0, 0.05);
    mk(new THREE.BoxGeometry(0.05, 2.0, 0.07), rangka, 0, 1.0, 0.9);
    mk(new THREE.BoxGeometry(0.05, 0.08, 0.92), rangka, 0, 1.96, 0.48);
    mk(new THREE.BoxGeometry(0.05, 0.08, 0.92), rangka, 0, 0.85, 0.48);
    mk(new THREE.BoxGeometry(0.05, 0.55, 0.92), S('kayu', '#c8b490', 0.8), 0, 0.3, 0.48);
    const kasa = mk(new THREE.BoxGeometry(0.02, 1.05, 0.82), new THREE.MeshStandardMaterial({ color: '#9db4b8', transparent: true, opacity: 0.4, roughness: 0.4 }), 0, 1.42, 0.48);
    kasa.userData.ndSkip = true;
    pintuScreen = engsel;
    // lampu teras
    const lm = new THREE.MeshStandardMaterial({ color: '#fff0d0', emissive: '#ffc06a', emissiveIntensity: 2.4 });
    const bola = add(new A.THREE.SphereGeometry(0.09, 14, 10), lm, d * -3.1, 2.3, -0.1, g); bola.castShadow = false;
  }
  gab(g);
}
function kompleks(A) {
  const { PI, S, add, bx, cy, sp, gab, G, lantai, pohon, semak, tiang, kabel } = A;
  const g = G(0, 0, 0);
  lantai(-2.7, 2.7, -34, 16, S('aspal', '#8a8f98', 0.95, { ns: 1.4 }), 1.6, 0);           // jalan aspal
  for (const s of [-1, 1]) {
    lantai(s < 0 ? -4.1 : 2.7, s < 0 ? -2.7 : 4.1, -34, 16, S('paving', '#cfc4ae', 0.9), 1.2, 0.02); // trotoar
    lantai(s < 0 ? -14 : 4.1, s < 0 ? -4.1 : 14, -34, 16, S('rumput', '#7fae56', 0.95, { ns: 1.6 }), 1.8, 0.01); // halaman rumput
  }
  for (let z = -32; z < 15; z += 3.2) add(bx(0.14, 0.012, 1.5, 1), S('', '#f2d060', 0.7), 0, 0.012, z, g); // garis tengah kuning
  // deretan rumah suburban dua sisi; rumah Tommy kanan z=-13
  rumah(A, 7.6, -13, '#f2e2c4', '#a85a44', false, true);
  rumah(A, 7.8, -23.5, '#d8e4ee', '#6a7a8c', false, false);
  rumah(A, 7.8, -3, '#f6d9c8', '#8c6a4a', false, false);
  rumah(A, 7.8, 7, '#e4eed8', '#7a8c5a', false, false);
  rumah(A, -7.8, -18, '#f2e8d8', '#96604a', true, false);
  rumah(A, -7.8, -8, '#dce8f2', '#5f7086', true, false);
  rumah(A, -7.8, 2, '#f6e3c2', '#a86a4a', true, false);
  rumah(A, -7.8, 12, '#e8f0dc', '#6f7f56', true, false);
  // pohon halaman + semak
  for (const [x, z, s, b] of [[4.9, -8.5, 1.15, 3], [5.1, -18.5, 1.3, 5], [-5.0, -13, 1.2, 7], [-5.2, -3.5, 1.05, 9], [5.0, 2.5, 1.1, 11], [-5.1, 6.5, 1.25, 13], [5.2, -27, 1.35, 15], [-5.3, -23, 1.2, 17]])
    pohon(x, z, s, b);
  for (const [x, z, b] of [[4.5, -15.6, 21], [4.5, -10.4, 23], [-4.6, -6, 25], [4.6, -1, 27], [-4.6, 4, 29]]) semak(x, z, 0.75, b, g, { bunga: 1 });
  // tiang listrik + kabel membentang
  for (const z of [-26, -16, -6, 4, 14]) tiang(-4.35, z);
  kabel([-4.35, 6.4, -26], [-4.35, 6.4, 14], 0.8);
  kabel([-4.35, 6.0, -26], [-4.35, 6.0, 14], 0.9);
  // lampu jalan cobra-head mercury vapor era 70-an: lengan melengkung + rumah lampu memanjang, lensa rata di bawah
  const posisi = [[-3.15, 5], [3.15, 0.5], [-3.15, -4], [3.15, -8.5], [-3.15, -13]];
  for (const [x, z] of posisi) {
    const d = x < 0 ? 1 : -1, bajaL = S('', '#4a545e', 0.45, { m: 0.65 });
    add(cy(0.045, 0.075, 3.9, 10), bajaL, x, 1.95, z, g);
    const kurva = new THREE.CatmullRomCurve3([new THREE.Vector3(x, 3.82, z), new THREE.Vector3(x + d * 0.45, 4.02, z), new THREE.Vector3(x + d * 0.95, 4.06, z), new THREE.Vector3(x + d * 1.3, 4.02, z)]);
    const lengan = new THREE.Mesh(new THREE.TubeGeometry(kurva, 16, 0.038, 8), bajaL);
    lengan.castShadow = true; g.add(lengan);
    add(bx(0.78, 0.13, 0.3, 1.2, 0.05), S('', '#39424c', 0.4, { m: 0.65 }), x + d * 1.42, 4.0, z, g); // rumah cobra-head
    const bm = new THREE.MeshStandardMaterial({ color: '#e8f4e2', emissive: '#cfe8b8', emissiveIntensity: 0 });
    const lensa = add(bx(0.62, 0.045, 0.22, 1.1, 0.02), bm, x + d * 1.46, 3.92, z, g);
    lensa.castShadow = false;
    bolaLampu.push(bm);
  }
  // kotak surat foreground + hidran
  add(cy(0.045, 0.045, 1.0, 8), S('kayu', '#8a6a4a', 0.8), -3.55, 0.5, 3.2, g);
  add(bx(0.52, 0.06, 0.3, 1.1), S('kayu', '#8a6a4a', 0.8), -3.55, 1.0, 3.2, g);
  add(bx(0.3, 0.16, 0.58, 1.1, 0.02), S('', '#6a7278', 0.4, { m: 0.7 }), -3.55, 1.11, 3.2, g);
  const atapSurat = add(cy(0.15, 0.15, 0.58, 16), S('', '#7c858c', 0.38, { m: 0.7 }), -3.55, 1.19, 3.2, g, [PI / 2, 0, 0]);
  atapSurat.scale.y = 1;
  add(bx(0.28, 0.26, 0.03, 1.1, 0.02), S('', '#59626a', 0.4, { m: 0.7 }), -3.55, 1.16, 2.9, g);
  add(bx(0.04, 0.3, 0.07, 1), S('', '#d8403a', 0.6), -3.36, 1.3, 3.02, g, [0, 0, -0.35]);
  add(cy(0.13, 0.16, 0.55, 12), S('', '#d8403a', 0.55), 3.6, 0.28, -5.2, g);
  add(sp(0.14, 12), S('', '#d8403a', 0.55), 3.6, 0.6, -5.2, g);
  // station wagon woodgrain parkir di driveway depan garasi (tidak menutup jalan/adegan)
  wagon(A, 3.35, -16.9);
  gab(g);
}
/** station wagon Amerika 1974: kap mesin panjang, lampu bulat empat, grille krom, panel woodgrain
 *  berbingkai, roof rack, ban whitewall, bemper krom besar, warna avocado/gold era. Depan +z. */
function wagon(A, x, z) {
  const { PI, S, add, bx, cy, gab, G } = A, g = G(x, 0, z);
  const cat = S('', '#8a9a4e', 0.3, { m: 0.35, env: 1.1 });        // avocado green era
  const kayuPanel = S('kayu', '#a8763e', 0.55);
  add(bx(1.84, 0.5, 5.1, 1.4, 0.07), cat, 0, 0.55, 0, g);          // badan panjang rendah
  add(bx(1.7, 0.16, 1.5, 1.3, 0.05), cat, 0, 0.86, 1.72, g);       // kap mesin panjang landai
  add(bx(1.68, 0.52, 3.1, 1.4, 0.07), cat, 0, 1.06, -0.78, g);     // kabin wagon sampai belakang
  add(bx(1.72, 0.36, 2.95, 1.2, 0.04), S('', '#a8c8d4', 0.15, { m: 0.5, env: 1.3 }), 0, 1.12, -0.78, g); // kaca keliling
  for (const zz of [0.62, -0.55, -1.72]) for (const s of [-1, 1])
    add(bx(0.05, 0.42, 0.1, 1.1), cat, s * 0.85, 1.1, zz, g);       // pilar jendela
  add(bx(1.74, 0.07, 3.2, 1.3, 0.03), S('', '#e8dfc2', 0.45), 0, 1.36, -0.78, g); // atap krem dua warna
  // roof rack krom
  for (const s of [-1, 1]) add(cy(0.022, 0.022, 2.2, 8), A.krom, s * 0.62, 1.46, -0.85, g, [PI / 2, 0, 0]);
  for (let i = 0; i < 5; i++) add(cy(0.018, 0.018, 1.28, 8), A.krom, 0, 1.46, -1.85 + i * 0.5, g, [0, 0, PI / 2]);
  // panel woodgrain berbingkai krom di sisi + trim bawah
  for (const s of [-1, 1]) {
    add(bx(0.035, 0.44, 3.5, 1.2, 0.02), kayuPanel, s * 0.93, 0.58, -0.55, g);
    add(bx(0.04, 0.05, 3.56, 1.1), A.krom, s * 0.93, 0.82, -0.55, g);
    add(bx(0.04, 0.05, 3.56, 1.1), A.krom, s * 0.93, 0.35, -0.55, g);
    add(bx(0.04, 0.06, 1.35, 1.1), A.krom, s * 0.93, 0.72, 1.78, g);
    add(bx(0.05, 0.05, 0.34, 1), A.krom, s * 0.94, 0.86, 0.28, g);  // gagang pintu
    add(bx(0.05, 0.05, 0.34, 1), A.krom, s * 0.94, 0.86, -0.95, g);
  }
  // muka: grille eggcrate krom + lampu bulat empat + bemper krom besar
  add(bx(1.15, 0.34, 0.08, 1.2, 0.02), S('', '#2c343c', 0.4, { m: 0.6 }), 0, 0.66, 2.56, g);
  for (let i = 0; i < 7; i++) add(bx(0.035, 0.32, 0.03, 1), A.krom, -0.48 + i * 0.16, 0.66, 2.61, g);
  for (const sx of [-1, 1]) for (const dx of [0.58, 0.8]) {
    const l = add(cy(0.095, 0.095, 0.06, 18), S('', '#fff2c8', 0.2, { em: '#ffe9a8', ei: 0.55 }), sx * dx, 0.68, 2.56, g, [PI / 2, 0, 0]);
    l.castShadow = false;
    add(cy(0.115, 0.115, 0.04, 18), A.krom, sx * dx, 0.68, 2.53, g, [PI / 2, 0, 0]);
  }
  add(bx(1.92, 0.17, 0.2, 1.2, 0.05), A.krom, 0, 0.36, 2.6, g);
  add(bx(1.92, 0.17, 0.2, 1.2, 0.05), A.krom, 0, 0.36, -2.6, g);
  // pintu bagasi belakang + lampu belakang vertikal
  add(bx(1.5, 0.62, 0.06, 1.2, 0.02), kayuPanel, 0, 0.72, -2.56, g);
  for (const sx of [-1, 1]) add(bx(0.13, 0.42, 0.05, 1.1), S('', '#c02a24', 0.3, { em: '#a01812', ei: 0.5 }), sx * 0.8, 0.72, -2.57, g);
  // ban whitewall + hubcap krom
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(cy(0.35, 0.35, 0.22, 22), A.karet, sx * 0.84, 0.35, sz * 1.68, g, [0, 0, PI / 2]);
    add(cy(0.24, 0.24, 0.235, 22), S('', '#f2ecdc', 0.6), sx * 0.84, 0.35, sz * 1.68, g, [0, 0, PI / 2]);
    add(cy(0.15, 0.15, 0.25, 18), A.krom, sx * 0.84, 0.35, sz * 1.68, g, [0, 0, PI / 2]);
  }
  gab(g);
}
/** Schwinn Sting-Ray 1975: frame cantilever rendah 20", banana seat panjang, stang ape-hanger tinggi,
 *  sissy bar krom, ban belakang slick lebar, fender krom. Menghadap -z. Roda+pedal lewat world.roda. */
function sepeda(A, nama = 'sepeda', warna = '#b51f24') {
  const { PI, S, add, cy, pr } = A, g = pr(nama);
  const cat = S('', warna, 0.32, { m: 0.4, env: 1.1 }), krom = A.krom, karet = A.karet;
  const putih = S('', '#f6efe0', 0.55);
  const tabung = (x1, y1, z1, x2, y2, z2, r, mat) => {
    const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2), d = b.clone().sub(a);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat);
    m.position.copy(a.clone().add(b).multiplyScalar(0.5));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    m.castShadow = true; g.add(m); return m;
  };
  const lengkung = (titik, r, mat) => {
    const kurva = new THREE.CatmullRomCurve3(titik.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const m = new THREE.Mesh(new THREE.TubeGeometry(kurva, 28, r, 8), mat);
    m.castShadow = true; g.add(m); return m;
  };
  const roda = (z, tebalBan) => {
    const w = new THREE.Group(); w.position.set(0, 0.3, z); g.add(w);
    const ban = new THREE.Mesh(new THREE.TorusGeometry(0.3, tebalBan, 12, 32), karet);
    ban.rotation.y = PI / 2; ban.castShadow = true; w.add(ban);
    for (const sx of [-1, 1]) { // whitewall tipis khas era
      const ww = new THREE.Mesh(new THREE.TorusGeometry(0.252, 0.011, 8, 32), putih);
      ww.rotation.y = PI / 2; ww.position.x = sx * (tebalBan - 0.004); w.add(ww);
    }
    const pelek = new THREE.Mesh(new THREE.TorusGeometry(0.232, 0.017, 8, 32), krom);
    pelek.rotation.y = PI / 2; pelek.castShadow = true; w.add(pelek);
    for (let i = 0; i < 6; i++) {
      const j = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.46, 5), krom);
      j.rotation.x = i * PI / 6; w.add(j);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 10), krom);
    hub.rotation.z = PI / 2; w.add(hub);
    return w;
  };
  const rD = roda(-0.56, 0.038), rB = roda(0.54, 0.058); // ban belakang slick jauh lebih lebar
  if (nama === 'sepeda') { rodaDepan = rD; rodaBelakang = rB; }
  // fender krom melengkung di atas ban (standar Sting-Ray 1975-78)
  const fender = (cz, a0, a1) => {
    const titik = [];
    for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; titik.push([0, 0.3 + 0.355 * Math.cos(a), cz + 0.355 * Math.sin(a)]); }
    const f = lengkung(titik, 0.034, krom); f.scale.x = 1.7; return f;
  };
  fender(-0.56, -1.15, 0.7);
  fender(0.54, -0.65, 1.3);
  // frame cantilever: dua pipa atas melengkung rendah dari head tube ke as roda belakang
  for (const sx of [-1, 1]) {
    lengkung([[sx * 0.045, 0.74, -0.42], [sx * 0.05, 0.66, -0.18], [sx * 0.05, 0.55, 0.1], [sx * 0.045, 0.42, 0.38], [sx * 0.04, 0.3, 0.54]], 0.026, cat);
    tabung(sx * 0.04, 0.34, -0.02, sx * 0.04, 0.3, 0.54, 0.02, cat);   // chain stay
    tabung(sx * 0.045, 0.72, 0.4, sx * 0.04, 0.3, 0.54, 0.018, cat);   // seat stay
    tabung(sx * 0.045, 0.8, -0.4, sx * 0.045, 0.3, -0.56, 0.021, krom); // garpu depan krom miring
  }
  lengkung([[0, 0.68, -0.43], [0, 0.52, -0.3], [0, 0.4, -0.14], [0, 0.34, -0.02]], 0.028, cat); // pipa bawah melengkung
  tabung(0, 0.34, -0.02, 0, 0.7, 0.14, 0.026, cat);                    // tiang jok pendek
  tabung(0, 0.64, -0.45, 0, 0.82, -0.39, 0.034, cat);                  // head tube
  // tutup rantai memanjang sisi kanan
  const tutup = add(new THREE.CapsuleGeometry(0.075, 0.42, 4, 12), cat, 0.065, 0.35, 0.26, g, [PI / 2, 0, 0]);
  tutup.scale.x = 0.38;
  // banana seat panjang krem + garis warna di belakang
  const jok = add(new THREE.CapsuleGeometry(0.095, 0.5, 6, 14), putih, 0, 0.76, 0.34, g, [PI / 2, 0, 0]);
  jok.scale.set(1.18, 0.48, 1);
  add(new THREE.BoxGeometry(0.13, 0.025, 0.16), cat, 0, 0.805, 0.55, g);
  tabung(0, 0.7, 0.14, 0, 0.74, 0.2, 0.02, krom);
  // sissy bar krom tinggi di belakang jok, melengkung menyatu di atas
  lengkung([[-0.09, 0.3, 0.54], [-0.095, 0.68, 0.62], [-0.09, 1.02, 0.68], [0, 1.1, 0.7], [0.09, 1.02, 0.68], [0.095, 0.68, 0.62], [0.09, 0.3, 0.54]], 0.019, krom);
  tabung(-0.092, 0.72, 0.63, 0.092, 0.72, 0.63, 0.014, krom);
  // stang ape-hanger: naik tinggi lalu grip menyapu ke belakang ke tangan anak
  tabung(0, 0.8, -0.4, 0, 1.0, -0.34, 0.024, krom);
  for (const sx of [-1, 1]) {
    lengkung([[0, 1.0, -0.34], [sx * 0.15, 1.1, -0.33], [sx * 0.26, 1.2, -0.27], [sx * 0.35, 1.23, -0.16]], 0.02, krom);
    const grip = add(cy(0.034, 0.034, 0.17, 10), karet, sx * 0.4, 1.23, -0.09, g, [0.45, 0, PI / 2]);
    grip.rotation.y = sx * -0.45;
  }
  tabung(-0.2, 1.13, -0.31, 0.2, 1.13, -0.31, 0.013, krom);            // palang tengah ape-hanger
  const bel = add(new A.THREE.SphereGeometry(0.04, 12, 8), S('', '#e8c050', 0.3, { m: 0.8 }), 0.17, 1.17, -0.3, g);
  bel.castShadow = false;
  // pedal + engkol di bottom bracket rendah
  const pedalG = new THREE.Group(); pedalG.position.set(0, 0.34, -0.02); g.add(pedalG);
  if (nama === 'sepeda') pedal = pedalG;
  sepedaRoda.push([rD, rB, pedalG]);
  const gir = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 20), krom);
  gir.rotation.z = PI / 2; gir.position.x = 0.05; pedalG.add(gir);
  for (const s of [-1, 1]) {
    const lengan = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.32, 6), krom);
    lengan.position.set(s * 0.09, 0, 0); lengan.rotation.x = s > 0 ? 0 : PI; pedalG.add(lengan);
    const pijakan = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.1), karet);
    pijakan.position.set(s * 0.13, s > 0 ? 0.16 : -0.16, 0); pedalG.add(pijakan);
  }
}
/** ruang TV 1975 di x=60: panel kayu, karpet shag oranye, TV konsol + antena rabbit ears */
function ruangTV(A) {
  const { PI, S, add, bx, cy, sp, pl, gab, G, pr } = A, g = G(60, 0, 0);
  // panel kayu dinding belakang
  for (let i = 0; i < 12; i++)
    add(bx(0.48, 2.9, 0.06, 1.6, 0.01), S('kayu', i % 2 ? '#9a6c42' : '#a87850', 0.8), -2.75 + i * 0.5, 1.45, -2.44, g);
  // karpet shag oranye/cokelat
  add(bx(4.6, 0.035, 3.6, 2.2, 0.02), S('plester', '#d8742e', 1, { ns: 2.2 }), 0, 0.018, 0.2, g);
  add(bx(3.6, 0.04, 2.6, 2.2, 0.02), S('plester', '#b85a28', 1, { ns: 2.4 }), 0, 0.022, 0.2, g);
  // karpet shag menutup penuh lantai set (tegel kunci bukan Amerika 1975)
  add(bx(6.0, 0.03, 7.4, 2.4, 0.01), S('plester', '#a85a34', 1, { ns: 2.0 }), 0, 0.012, 1.2, g);
  // kalender Amerika 1975 menutup kalender set ruangan di dinding belakang
  add(bx(0.62, 0.82, 0.04, 1.1, 0.01), S('', '#fffaf0', 0.8), -0.75, 1.75, -2.46, g);
  add(bx(0.62, 0.2, 0.045, 1.1), S('', '#2f5f8c', 0.7), -0.75, 2.06, -2.46, g);
  for (let i = 0; i < 4; i++) add(bx(0.5, 0.025, 0.045, 1), S('', '#9aa4ac', 0.8), -0.75, 1.82 - i * 0.13, -2.46, g);
  // throw plaid oranye/cokelat + bantal avocado di sofa (sofa set ruangan polos modern)
  add(bx(0.85, 0.07, 0.75, 1.2, 0.03), S('plester', '#c96a2e', 0.98, { ns: 1.4 }), -2.05, 0.5, 1.3, g, [0, 0.15, 0]);
  add(bx(0.85, 0.075, 0.16, 1.2), S('plester', '#7a4a2c', 0.98), -2.05, 0.5, 1.3, g, [0, 0.15, 0]);
  add(bx(0.42, 0.4, 0.14, 1.1, 0.05), S('plester', '#8a9a4e', 0.98), -1.15, 0.62, 1.62, g, [-0.2, 0.2, 0.08]);
  add(bx(0.42, 0.4, 0.14, 1.1, 0.05), S('plester', '#e8a02a', 0.98), -0.55, 0.62, 1.66, g, [-0.2, -0.15, -0.06]);
  // foto keluarga berbingkai + jam dinding matahari
  add(bx(0.85, 0.65, 0.05, 1.2, 0.02), S('kayu', '#6d4426', 0.7), -1.9, 1.95, -2.38, g);
  add(bx(0.72, 0.52, 0.03, 1), S('', '#f2e2c4', 0.8), -1.9, 1.95, -2.35, g);
  for (const [dx, c] of [[-0.18, '#3a5a8c'], [0, '#d8742e'], [0.18, '#f2b33d']])
    add(sp(0.09, 12), S('', c, 0.8), -1.9 + dx, 1.9, -2.32, g);
  add(cy(0.3, 0.3, 0.05, 24), S('', '#e8c050', 0.4, { m: 0.6 }), 2.1, 2.1, -2.4, g, [PI / 2, 0, 0]);
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; add(cy(0.012, 0.012, 0.34, 5), S('', '#c9a227', 0.4, { m: 0.7 }), 2.1 + Math.cos(a) * 0.42, 2.1 + Math.sin(a) * 0.42, -2.4, g, [0, 0, a + PI / 2]); }
  // lampu meja hangat
  add(cy(0.03, 0.05, 0.5, 8), A.krom, 2.35, 0.55, -1.7, g);
  add(cy(0.16, 0.24, 0.3, 16, 1), S('', '#f2b33d', 0.7, { em: '#ffb45e', ei: 0.9, ds: 1 }), 2.35, 0.95, -1.7, g);
  add(bx(0.55, 0.5, 0.55, 1.2, 0.02), S('kayu', '#8a5a34', 0.75), 2.35, 0.25, -1.7, g);
  gab(g);
  // TV konsol kayu + layar statik/kartun + antena rabbit ears berengsel
  const t = pr('tvKonsol'), kayuTV = S('kayu', '#7a4a2c', 0.6);
  add(bx(1.45, 0.78, 0.52, 1.3, 0.03), kayuTV, 0, 0.47, 0, t);
  add(bx(1.5, 0.07, 0.56, 1.3, 0.02), S('kayu', '#96603a', 0.6), 0, 0.89, 0, t);
  for (const s of [-1, 1]) add(bx(0.07, 0.1, 0.07, 1), kayuTV, s * 0.62, 0.05, 0.18, t);
  add(bx(0.98, 0.62, 0.06, 1.1, 0.03), A.hitam, -0.14, 0.52, 0.26, t);
  layarTV = new THREE.MeshStandardMaterial({ color: '#223044', roughness: 0.15, emissive: '#7fb4ff', emissiveIntensity: 0.8 });
  const layar = add(pl(0.88, 0.53), layarTV, -0.14, 0.52, 0.3, t); layar.castShadow = false;
  // bentuk kartun generik di layar: matahari, bukit, tokoh kecil (menyala saat gambar jernih)
  bentukKartun = [];
  const buat = (geo, warna, px, py) => {
    const m = new THREE.MeshStandardMaterial({ color: '#141a22', emissive: warna, emissiveIntensity: 0, roughness: 0.6 });
    const mesh = new THREE.Mesh(geo, m); mesh.position.set(px, py, 0.315); mesh.castShadow = false; t.add(mesh);
    bentukKartun.push(m); return mesh;
  };
  buat(new THREE.CircleGeometry(0.07, 20), '#ffd23a', -0.42, 0.68);
  buat(new THREE.CircleGeometry(0.19, 24), '#58b368', -0.4, 0.24);
  buat(new THREE.CircleGeometry(0.23, 24), '#3f9e58', 0.06, 0.2);
  buat(new THREE.CapsuleGeometry(0.055, 0.12, 4, 10), '#e2473f', -0.14, 0.42);
  buat(new THREE.CircleGeometry(0.055, 16), '#f6c89a', -0.14, 0.58);
  add(bx(0.3, 0.62, 0.03, 1.1), S('plester', '#c9a86a', 0.95, { ns: 2.2 }), 0.56, 0.47, 0.265, t); // grille speaker kain
  add(cy(0.085, 0.085, 0.06, 18), S('kayu', '#5a3a20', 0.55), 0.56, 0.72, 0.29, t, [PI / 2, 0, 0]); // dial saluran besar
  add(cy(0.03, 0.03, 0.07, 12), A.krom, 0.56, 0.72, 0.3, t, [PI / 2, 0, 0]);
  for (const [y, r] of [[0.52, 0.04], [0.38, 0.04]]) add(cy(r, r, 0.05, 14), A.krom, 0.56, y, 0.28, t, [PI / 2, 0, 0]);
  for (let i = 0; i < 4; i++) add(bx(0.2, 0.018, 0.02, 1), S('', '#5a3a20', 0.8), 0.56, 0.24 + i * 0.05, 0.27, t);
  antena = new THREE.Group(); antena.position.set(-0.14, 0.93, 0); t.add(antena);
  const dasar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.06, 14), A.hitam); antena.add(dasar);
  for (const s of [-1, 1]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.95, 6), A.krom);
    rod.position.set(s * 0.24, 0.44, 0); rod.rotation.z = s * -0.52; rod.castShadow = true; antena.add(rod);
    const ujung = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), A.krom);
    ujung.position.set(s * 0.48, 0.86, 0); antena.add(ujung);
  }
}

/** toko pojok luar di ujung jalan z=19: papan CORNER STORE, awning, etalase permen, bangku, rak sepeda */
function tokoLuar(A) {
  const { PI, S, add, bx, cy, sp, gab, G, papan, pl } = A, g = G(0, 0, 19.2);
  add(bx(12.5, 0.12, 5.8, 2.2), S('paving', '#b8b0a0', 0.95, { ns: 0.6 }), 0, 0.05, -2.95, g); // trotoar depan toko
  add(bx(11.5, 4.3, 0.5, 2.4, 0.03), S('plester', '#e8dcc0', 0.9, { ns: 0.8 }), 0, 2.15, 0.4, g);
  add(bx(11.9, 0.35, 1.4, 1.6), S('genteng', '#8c4a3a', 0.9), 0, 4.45, 0.2, g);
  add(bx(11.5, 0.9, 0.18, 1.4), S('kayu', '#2f6f6a', 0.7), 0, 0.45, 0.12, g);
  const papanToko = add(new THREE.BoxGeometry(6.4, 1.05, 0.14), papan('CORNER STORE', 1024, 180, '#c9342c', '#fff3d6', 128, { tepi: '#fff3d6' }), 0, 3.72, 0.05, g);
  papanToko.material = [A.hitam, A.hitam, A.hitam, A.hitam, A.hitam, papanToko.material]; papanToko.userData.lepas = 1;
  // awning garis merah-putih
  for (let i = 0; i < 12; i++) add(bx(0.72, 0.05, 1.5, 1.2), S('plester', i % 2 ? '#f6efe0' : '#c9342c', 0.85), -4.0 + i * 0.72, 2.95, -0.55, g, [0.32, 0, 0]);
  // etalase kiri-kanan: kaca + toples permen warna-warni + papan PENNY CANDY
  for (const sx of [-1, 1]) {
    add(bx(3.4, 1.9, 0.12, 1.2), S('kayu', '#5a4030', 0.7), sx * 2.9, 1.75, 0.1, g);
    const kacaT = add(bx(3.15, 1.65, 0.05, 1), new THREE.MeshStandardMaterial({ color: '#ffe9b8', emissive: '#ffb45e', emissiveIntensity: 0.35, roughness: 0.2 }), sx * 2.9, 1.75, 0.02, g);
    kacaT.castShadow = false;
    for (let i = 0; i < 8; i++) {
      const warna = ['#e2473f', '#f2b33d', '#58b368', '#4a8fd0', '#e87ab8', '#f6e3c2'][i % 6];
      add(cy(0.14, 0.15, 0.42, 12), S('', warna, 0.35, { em: warna, ei: 0.25 }), sx * 2.9 - 1.25 + (i % 4) * 0.82, 1.25 + Math.floor(i / 4) * 0.85, -0.06, g);
      add(cy(0.15, 0.15, 0.05, 12), A.krom, sx * 2.9 - 1.25 + (i % 4) * 0.82, 1.49 + Math.floor(i / 4) * 0.85, -0.06, g);
    }
  }
  const pc = add(pl(1.9, 0.5), papan('PENNY CANDY 1¢', 768, 200, '#fff3d6', '#c9342c', 92), -2.9, 2.62, -0.04, g, [0, PI, 0]); pc.userData.lepas = 1;
  const soda = add(pl(1.7, 0.5), papan('ICE COLD SODA', 768, 200, '#2f6f6a', '#fff3d6', 92), 2.9, 2.62, -0.04, g, [0, PI, 0]); soda.userData.lepas = 1;
  // pintu tengah + lonceng + kotak es
  add(bx(1.15, 2.5, 0.12, 1.2), S('kayu', '#2f6f6a', 0.65), 0, 1.25, 0.1, g);
  add(bx(0.85, 1.1, 0.05, 1), A.kaca, 0, 1.75, 0.02, g);
  add(sp(0.06, 12), S('', '#e8c050', 0.3, { m: 0.8 }), 0.42, 2.42, -0.06, g);
  add(bx(1.3, 1.05, 0.7, 1.2, 0.04), S('', '#d8403a', 0.45), -4.9, 0.53, -0.5, g);
  add(bx(1.34, 0.1, 0.74, 1.2), S('', '#f6efe0', 0.5), -4.9, 1.1, -0.5, g);
  const es = add(pl(1.1, 0.4), papan('ICE', 384, 150, '#f6efe0', '#2f6fb4', 110), -4.9, 0.62, -0.87, g, [0, PI, 0]); es.userData.lepas = 1;
  // bangku trotoar + rak sepeda
  for (const s of [-1, 1]) add(bx(0.08, 0.45, 0.5, 1), S('kayu', '#6d4a2c', 0.8), 3.4 + s * 0.85, 0.23, -1.5, g);
  for (let i = 0; i < 3; i++) add(bx(2.0, 0.05, 0.14, 1.2), S('kayu', '#a87850', 0.75), 3.4, 0.47, -1.68 + i * 0.18, g);
  for (let i = 0; i < 5; i++) add(cy(0.025, 0.025, 0.75, 8), A.krom, -3.6 + i * 0.45, 0.38, -1.6, g, [0.5, 0, 0]);
  gab(g);
}
/** teras Grandma di rumah kiri z=-8, muka menghadap +x ke jalan */
function terasNenek(A) {
  const { PI, S, add, bx, cy, sp, gab, G, pr, semak } = A, g = G(-4.35, 0, -8);
  add(bx(1.9, 0.18, 4.6, 1.6, 0.02), S('kayu', '#b08858', 0.8), 0, 0.09, 0, g);
  add(bx(0.55, 0.09, 1.6, 1.2), S('beton', '#cfc4ae', 0.9), 1.2, 0.045, 0.4, g);
  for (const zz of [-2.05, 2.05]) add(cy(0.07, 0.08, 2.5, 10), S('kayu', '#f0e6d2', 0.7), 0.82, 1.4, zz, g);
  add(bx(2.2, 0.1, 4.9, 1.6, 0.02), S('genteng', '#7a6a8c', 0.9), 0, 2.72, 0, g, [0, 0, 0.14]);
  for (const zz of [-2.05, -1.0, 1.0, 2.05]) add(bx(0.05, 0.75, 0.05, 1), S('kayu', '#f0e6d2', 0.7), 0.85, 0.55, zz, g);
  add(bx(0.06, 0.06, 4.2, 1.2), S('kayu', '#f0e6d2', 0.7), 0.85, 0.94, 0, g);
  // pot bunga gantung + tanaman rambat
  for (const zz of [-1.6, 1.6]) { add(cy(0.16, 0.11, 0.24, 12), S('plester', '#c96a44', 0.8), 0.75, 2.15, zz, g); semak(0.75, zz, 0.62, zz * 7, g, { y: 2.22, bunga: 1 }); }
  // meja kecil + teko
  add(cy(0.34, 0.34, 0.05, 18), S('kayu', '#8a5a34', 0.7), -0.15, 0.62, 1.15, g);
  add(cy(0.035, 0.05, 0.6, 8), S('kayu', '#6d4426', 0.75), -0.15, 0.31, 1.15, g);
  add(sp(0.13, 16), S('', '#e8e2d6', 0.3, { m: 0.4 }), -0.15, 0.76, 1.15, g);
  gab(g);
  // kursi goyang berengsel (diputar world.goyang), menghadap +x
  const k = pr('kursiGoyang');
  const rangka = S('kayu', '#8a5a34', 0.7);
  add(bx(0.55, 0.06, 0.55, 1.2, 0.02), rangka, 0, 0.46, 0, k);
  for (const s of [-1, 1]) {
    add(bx(0.05, 0.85, 0.05, 1), rangka, -0.26, 0.9, s * 0.24, k, [0, 0, 0.16]);
    add(bx(0.5, 0.05, 0.07, 1), rangka, 0.02, 0.68, s * 0.3, k);
    add(bx(0.05, 0.24, 0.05, 1), rangka, 0.2, 0.56, s * 0.28, k);
    add(bx(0.78, 0.045, 0.06, 1.2, 0.02), rangka, 0, 0.05, s * 0.26, k, [0, 0, 0.05]);
    add(bx(0.05, 0.42, 0.05, 1), rangka, 0.18, 0.26, s * 0.24, k);
    add(bx(0.05, 0.42, 0.05, 1), rangka, -0.18, 0.26, s * 0.24, k);
  }
  for (let i = 0; i < 4; i++) add(bx(0.05, 0.11, 0.5, 1), rangka, -0.3 - i * 0.035, 0.72 + i * 0.2, 0, k, [0, 0, 0.16]);
  add(bx(0.42, 0.09, 0.42, 1.2, 0.03), S('plester', '#c96a8a', 0.95), 0, 0.52, 0, k);
  kursiGoyang = k;
}
/** keran + selang halaman rumah Tommy + semprotan air (world.semprot) */
function selangHalaman(A) {
  const { PI, S, add, bx, cy, sp, tor, gab, G, pr } = A, g = G(0, 0, 0);
  // driveway beton + garasi + ring basket
  add(bx(2.6, 0.04, 4.4, 1.8, 0.01), S('beton', '#cfc8ba', 0.92), 3.6, 0.02, -16.8, g);
  add(bx(4.6, 2.5, 3.6, 2.0, 0.03), S('plester', '#e8d9b8', 0.9), 7.4, 1.25, -17.6, g);
  add(bx(0.1, 2.0, 3.0, 1.4), S('kayu', '#c8b490', 0.8), 5.08, 1.0, -17.6, g);
  for (let i = 0; i < 5; i++) add(bx(0.04, 0.05, 3.0, 1), S('kayu', '#a8906a', 0.8), 5.02, 0.3 + i * 0.4, -17.6, g);
  add(bx(5.0, 0.12, 4.0, 1.6), S('genteng', '#a85a44', 0.9), 7.4, 2.62, -17.6, g, [0, 0, 0.1]);
  for (let i = 0; i < 4; i++) add(bx(0.04, 0.34, 0.55, 1.1), S('', '#a8c8d4', 0.25, { m: 0.4 }), 5.0, 1.72, -18.75 + i * 0.78, g); // jendela pintu garasi
  add(bx(0.06, 0.75, 1.05, 1), S('', '#f6efe0', 0.6), 4.95, 3.05, -17.6, g);
  add(bx(0.03, 0.42, 0.56, 1), S('', '#d8602a', 0.6), 4.9, 2.98, -17.6, g); // kotak oranye backboard
  add(bx(0.035, 0.34, 0.48, 1), S('', '#f6efe0', 0.6), 4.89, 2.98, -17.6, g);
  for (let i = 0; i < 6; i++) { const a = i * PI / 3;
    add(cy(0.008, 0.008, 0.34, 5), S('', '#e8e2d2', 0.85), 4.62 + 0.2 * Math.cos(a), 2.55, -17.6 + 0.2 * Math.sin(a), g, [0.18 * Math.sin(a), 0, -0.18 * Math.cos(a)]); } // jaring ring
  add(tor(0.24, 0.02, 2 * PI, 24), S('', '#d8602a', 0.45, { m: 0.5 }), 4.62, 2.72, -17.6, g, [PI / 2, 0, 0]);
  // keran dinding + gulungan selang hijau
  add(cy(0.035, 0.035, 0.3, 8), A.krom, 4.68, 0.75, -10.2, g, [0, 0, PI / 2]);
  add(tor(0.09, 0.018, 2 * PI, 16), S('', '#c9342c', 0.5), 4.6, 0.88, -10.2, g, [0, PI / 2, 0]);
  const hijau = S('', '#2f7a4a', 0.65);
  for (let i = 0; i < 3; i++) add(tor(0.3 - i * 0.05, 0.032, 2 * PI, 28), hijau, 4.72, 0.42, -10.2, g, [0, PI / 2, 0]);
  const kurva = new THREE.CatmullRomCurve3([new THREE.Vector3(4.65, 0.7, -10.2), new THREE.Vector3(4.3, 0.12, -9.6), new THREE.Vector3(3.7, 0.05, -10.4), new THREE.Vector3(3.35, 0.05, -9.3), new THREE.Vector3(3.15, 0.35, -8.9)]);
  add(new THREE.TubeGeometry(kurva, 40, 0.032, 8), hijau, 0, 0, 0, g);
  gab(g);
  // nozzle + kerucut semprot + tetesan (menghadap -z dari titik pegang)
  const n = pr('selang');
  add(cy(0.028, 0.04, 0.3, 10), A.krom, 0, 0, 0.05, n, [PI / 2, 0, 0]);
  add(cy(0.045, 0.03, 0.12, 10), S('', '#c9342c', 0.5), 0, 0, -0.12, n, [PI / 2, 0, 0]);
  semprotan = new THREE.Group(); semprotan.position.set(0, 0, -0.18); n.add(semprotan);
  const kerucut = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.9, 20, 1, true),
    new THREE.MeshStandardMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.15, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }));
  kerucut.rotation.x = -PI / 2; kerucut.position.z = -0.95; kerucut.castShadow = false; kerucut.userData.ndSkip = true;
  semprotan.add(kerucut);
  tetesan = [];
  for (let i = 0; i < 26; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.022 + (i % 4) * 0.008, 8, 6),
      new THREE.MeshStandardMaterial({ color: '#dff2ff', transparent: true, opacity: 0.85, roughness: 0.05 }));
    d.castShadow = false; d.userData.ndSkip = true; semprotan.add(d); tetesan.push(d);
  }
}
/** garis kapur bisbol jalanan di aspal z~1.5, muncul berurutan lewat world.kapur */
function kapurJalan(A) {
  const { PI, S, add, bx, cy, gab, G } = A, g = G(0, 0, 0);
  const kapur = S('', '#f6f2e6', 0.95);
  const garis = (x, z, w, d, ry = 0) => { const m = add(bx(w, 0.014, d, 1), kapur, x, 0.016, z, g, [0, ry, 0]); m.castShadow = false; garisKapur.push(m); };
  garis(0, 3.4, 0.55, 0.09); garis(-0.34, 3.4, 0.09, 0.75); garis(0.34, 3.4, 0.09, 0.75);      // kotak pemukul
  garis(-1.15, 1.55, 0.09, 3.9, 0.55); garis(1.15, 1.55, 0.09, 3.9, -0.55);                  // garis foul
  garis(0, 0.4, 0.5, 0.09); garis(-1.7, -0.6, 0.42, 0.42); garis(1.7, -0.6, 0.42, 0.42); garis(0, -1.7, 0.42, 0.42); // base
  garis(0, 2.2, 2.6, 0.07);                                                                    // garis tengah
  // garis TIDAK di-gab: harus bisa muncul/hilang per garis lewat world.kapur
}
/** dapur + meja makan keluarga 1975 di x=120 (dipakai adegan 3 dan 10) */
function dapur(A) {
  const { PI, S, add, bx, cy, sp, tor, gab, G, papan, pl, lantai } = A, X = 120, g = G(X, 0, 0);
  // lantai linoleum kotak krem-hijau alpukat
  for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++)
    add(bx(0.92, 0.03, 0.92, 1.4), S('plester', (i + j) % 2 ? '#e8dfc2' : '#9ab87a', 0.55, { ns: 0.5 }), -3.22 + i * 0.92, 0.015, -2.3 + j * 0.92, g);
  // dinding belakang kuning + lis kayu, dinding kiri jendela, dinding kanan
  add(bx(7.4, 3.0, 0.14, 2.6), S('plester', '#f2d98c', 0.92, { ns: 0.6 }), 0, 1.5, -2.72, g);
  add(bx(7.6, 0.12, 7.2, 2.6), S('plester', '#f6ecd2', 0.95), 0, 3.06, 0.4, g); // plafon
  add(bx(7.4, 0.85, 0.16, 2.2), S('kayu', '#a87850', 0.8), 0, 0.43, -2.7, g);
  add(bx(0.14, 3.0, 6.6, 2.6), S('plester', '#f2d98c', 0.92, { ns: 0.6 }), 3.68, 1.5, 0.4, g);
  add(bx(0.14, 0.85, 6.6, 2.2), S('kayu', '#a87850', 0.8), -3.68, 0.43, 0.4, g);
  add(bx(0.14, 0.75, 6.6, 2.6), S('plester', '#f2d98c', 0.92, { ns: 0.6 }), -3.68, 2.63, 0.4, g);
  add(bx(0.14, 1.4, 2.2, 2.6), S('plester', '#f2d98c', 0.92, { ns: 0.6 }), -3.68, 1.55, -1.65, g);
  add(bx(0.14, 1.4, 2.6, 2.6), S('plester', '#f2d98c', 0.92, { ns: 0.6 }), -3.68, 1.55, 2.35, g);
  // jendela kiri + gorden kotak + cahaya luar
  const luar = add(pl(3.4, 2.2), new THREE.MeshBasicMaterial({ color: '#cfe8f8' }), -4.15, 1.6, 0.45, g, [0, PI / 2, 0]); luar.castShadow = false;
  add(bx(0.08, 1.45, 0.08, 1), S('kayu', '#f6efe0', 0.7), -3.66, 1.55, 0.45, g);
  add(bx(0.08, 0.08, 1.9, 1), S('kayu', '#f6efe0', 0.7), -3.66, 1.55, 0.45, g);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++)
    add(cy(0.055, 0.065, 1.5, 10), S('plester', i % 2 ? '#d8604a' : '#e8745a', 0.95), -3.55, 1.55, 0.45 + s * (0.72 + i * 0.09), g);
  // kabinet + meja dapur + kompor + kulkas alpukat
  add(bx(4.6, 0.9, 0.68, 1.8, 0.02), S('kayu', '#8a5f3a', 0.72), -0.7, 0.45, -2.3, g);
  add(bx(4.75, 0.07, 0.78, 1.6), S('plester', '#f0e6cc', 0.4), -0.7, 0.94, -2.3, g);
  for (let i = 0; i < 5; i++) { add(bx(0.78, 0.66, 0.04, 1.2), S('kayu', '#a87850', 0.72), -2.55 + i * 0.92, 0.45, -1.94, g); add(sp(0.028, 10), A.krom, -2.25 + i * 0.92, 0.45, -1.9, g); }
  add(bx(4.6, 0.95, 0.42, 1.8), S('kayu', '#8a5f3a', 0.72), -0.7, 2.35, -2.48, g);
  for (let i = 0; i < 5; i++) add(bx(0.78, 0.8, 0.04, 1.2), S('kayu', '#a87850', 0.72), -2.55 + i * 0.92, 2.35, -2.25, g);
  add(bx(0.95, 0.92, 0.72, 1.4, 0.03), S('', '#e8e2d2', 0.4), 2.15, 0.46, -2.28, g);            // kompor
  for (const [dx, dz] of [[-0.22, -0.16], [0.22, -0.16], [-0.22, 0.18], [0.22, 0.18]])
    add(cy(0.13, 0.13, 0.025, 18), A.hitam, 2.15 + dx, 0.94, -2.28 + dz, g);
  add(bx(0.7, 0.5, 0.04, 1), A.hitam, 2.15, 0.42, -1.9, g);
  add(cy(0.16, 0.19, 0.22, 16), S('', '#b8c4cc', 0.3, { m: 0.7 }), 1.95, 1.06, -2.42, g);        // panci
  add(bx(0.95, 1.95, 0.78, 1.4, 0.05), S('', '#7a9a4e', 0.35, { env: 1.0 }), 3.05, 0.98, -0.9, g); // kulkas alpukat
  add(bx(0.97, 0.03, 0.8, 1), A.hitam, 3.05, 1.35, -0.9, g);
  add(bx(0.05, 0.5, 0.06, 1), A.krom, 2.62, 1.55, -0.55, g);
  for (const [dx, dy, c] of [[-0.2, 1.7, '#ffd23a'], [0.05, 1.58, '#e2473f'], [-0.05, 1.42, '#4a8fd0']])
    add(bx(0.16, 0.2, 0.02, 1), S('', c, 0.7), 3.05 + dx, dy, -0.5, g);
  // radio meja dapur + jarum (world.radio)
  add(bx(0.52, 0.3, 0.2, 1.2, 0.03), S('kayu', '#6d4426', 0.6), -2.35, 1.13, -2.35, g);
  add(bx(0.2, 0.22, 0.03, 1), S('plester', '#c9a86a', 0.95, { ns: 2.4 }), -2.52, 1.13, -2.24, g); // grille speaker radio meja
  add(bx(0.22, 0.1, 0.03, 1), S('', '#f2d98c', 0.5, { em: '#ffb45e', ei: 0.5 }), -2.24, 1.2, -2.24, g);
  for (let i = 0; i < 5; i++) add(bx(0.012, 0.05, 0.012, 1), A.hitam, -2.53 + i * 0.055, 1.2, -2.22, g);
  jarumRadio = add(bx(0.014, 0.15, 0.014, 1), S('', '#c9342c', 0.5), -2.42, 1.13, -2.215, g);
  add(cy(0.045, 0.045, 0.05, 12), S('', '#3a2c20', 0.45), -2.3, 1.04, -2.24, g, [PI / 2, 0, 0]);
  add(cy(0.045, 0.045, 0.05, 12), S('', '#3a2c20', 0.45), -2.16, 1.04, -2.24, g, [PI / 2, 0, 0]);
  // set kaleng dapur avocado/gold di meja
  for (const [dx, h, c] of [[-1.55, 0.34, '#8a9a4e'], [-1.28, 0.28, '#e8a02a'], [-1.04, 0.23, '#c96a2e']]) {
    add(cy(0.1, 0.1, h, 16), S('', c, 0.4), dx, 0.98 + h / 2, -2.42, g);
    add(cy(0.105, 0.105, 0.04, 16), S('kayu', '#8a5f3a', 0.65), dx, 1.0 + h, -2.42, g);
  }
  add(cy(0.006, 0.006, 0.85, 6), A.krom, -2.58, 1.62, -2.42, g, [0, 0, 0.5]);
  // TV kecil di meja dapur (satu-satunya layar, Dad yang pegang kendali)
  add(bx(0.62, 0.48, 0.42, 1.2, 0.04), S('kayu', '#7a4a2c', 0.6), 0.75, 1.22, -2.38, g);
  layarTVKecil = new THREE.MeshStandardMaterial({ color: '#223044', roughness: 0.15, emissive: '#9fd0ff', emissiveIntensity: 0.4 });
  const lk = add(pl(0.44, 0.34), layarTVKecil, 0.68, 1.24, -2.16, g); lk.castShadow = false;
  add(cy(0.035, 0.035, 0.05, 12), A.krom, 0.98, 1.36, -2.16, g, [PI / 2, 0, 0]);
  add(cy(0.028, 0.028, 0.05, 12), A.krom, 0.98, 1.2, -2.16, g, [PI / 2, 0, 0]);
  for (const sx of [-1, 1]) add(cy(0.006, 0.008, 0.62, 6), A.krom, 0.75 + sx * 0.17, 1.78, -2.42, g, [0, 0, sx * -0.5]); // rabbit ears TV dapur
  // meja makan Formica + kursi + lampu gantung + hidangan
  add(bx(2.5, 0.07, 1.35, 1.6, 0.03), S('plester', '#f0e6cc', 0.35), 0, 0.76, 0.55, g);
  add(bx(2.56, 0.05, 1.41, 1.6), A.krom, 0, 0.71, 0.55, g);
  for (const [dx, dz] of [[-1.1, -0.05], [1.1, -0.05], [-1.1, 1.15], [1.1, 1.15]])
    add(cy(0.03, 0.03, 0.72, 8), A.krom, dx, 0.36, dz, g);
  const kursiD = (x, z, ry) => { const k = G(x, 0, z, g); k.rotation.y = ry;
    add(bx(0.5, 0.07, 0.48, 1.2, 0.03), S('plester', '#c94a3a', 0.55), 0, 0.47, 0, k);
    add(bx(0.5, 0.55, 0.07, 1.2, 0.03), S('plester', '#c94a3a', 0.55), 0, 0.85, -0.24, k, [-0.1, 0, 0]);
    for (const [dx, dz] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]])
      add(cy(0.022, 0.022, 0.47, 8), A.krom, dx, 0.24, dz, k); };
  kursiD(-0.75, -0.32, 0); kursiD(0.75, -0.32, 0); kursiD(-0.75, 1.45, PI); kursiD(0.75, 1.45, PI); kursiD(-1.62, 0.55, PI / 2); kursiD(1.62, 0.55, -PI / 2);
  add(cy(0.012, 0.012, 0.65, 6), A.hitam, 0, 2.68, 0.55, g);
  add(cy(0.14, 0.42, 0.34, 20, 1), S('', '#e8a02a', 0.45, { em: '#ffb45e', ei: 0.55, ds: 1 }), 0, 2.2, 0.55, g);
  const bohlam = add(sp(0.07, 14), new THREE.MeshStandardMaterial({ color: '#fff2d8', emissive: '#ffd9a0', emissiveIntensity: 1.6 }), 0, 2.08, 0.55, g);
  bohlam.castShadow = false;
  // piring, mangkuk, gelas susu, kotak sereal di meja
  for (const [dx, dz] of [[-0.75, 0.05], [0.75, 0.05], [-0.75, 1.05], [0.75, 1.05], [-1.05, 0.55], [1.05, 0.55]]) {
    add(cy(0.17, 0.12, 0.03, 20), S('', '#f6efe0', 0.35), dx, 0.81, dz, g);
    add(cy(0.045, 0.035, 0.13, 12), S('', '#f6efe0', 0.3), dx + 0.24, 0.86, dz, g);
  }
  add(cy(0.3, 0.2, 0.14, 20), S('', '#c94a3a', 0.45), 0, 0.87, 0.55, g);
  add(sp(0.24, 16), S('', '#e8b45e', 0.8), 0, 0.94, 0.55, g).scale.y = 0.45;
  // jam dinding + kalender 1975
  add(cy(0.27, 0.27, 0.05, 24), S('', '#2f6f6a', 0.5), -1.9, 2.25, -2.62, g, [PI / 2, 0, 0]);
  add(cy(0.23, 0.23, 0.055, 24), S('', '#fffaf0', 0.6), -1.9, 2.25, -2.615, g, [PI / 2, 0, 0]);
  add(bx(0.02, 0.16, 0.012, 1), A.hitam, -1.9, 2.31, -2.58, g, [0, 0, -0.5]);
  add(bx(0.02, 0.12, 0.012, 1), A.hitam, -1.84, 2.22, -2.58, g, [0, 0, 1.1]);
  const kal = add(pl(0.55, 0.72), papan('1975', 384, 500, '#fffaf0', '#c9342c', 150), 1.55, 2.05, -2.63, g); kal.userData.lepas = 1;
  // telepon dinding putar kuning + kabel melilit (bergetar world.dering)
  teleponDinding = G(2.95, 1.62, -2.6, g);
  add(bx(0.34, 0.52, 0.14, 1.2, 0.04), S('', '#e8c832', 0.45), 0, 0, 0, teleponDinding);
  add(cy(0.11, 0.11, 0.05, 24), S('', '#f6efe0', 0.4), 0, -0.05, 0.09, teleponDinding, [PI / 2, 0, 0]);
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 1.5 - 0.6; add(cy(0.016, 0.016, 0.055, 8), A.hitam, Math.cos(a) * 0.075, -0.05 + Math.sin(a) * 0.075, 0.095, teleponDinding, [PI / 2, 0, 0]); }
  const titikSpiral = [];
  for (let i = 0; i <= 90; i++) { const u = i / 90, a = u * PI * 22;
    titikSpiral.push(new THREE.Vector3(0.16 + 0.1 * Math.sin(u * PI) + 0.045 * Math.cos(a), -0.2 - 0.95 * u, 0.12 + 0.045 * Math.sin(a))); }
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titikSpiral), 140, 0.013, 6), S('', '#c9a81e', 0.6), 0, 0, 0, teleponDinding); // kabel spiral rotary
  gab(g);
}
/** interior toko permen di x=180: etalase kaca toples, rak botol, kasir, papan PENNY CANDY */
function tokoDalam(A) {
  const { PI, S, add, bx, cy, sp, gab, G, papan, pl } = A, X = 180, g = G(X, 0, 0);
  for (let i = 0; i < 9; i++) add(bx(0.94, 0.035, 6.4, 1.6), S('kayu', i % 2 ? '#a87850' : '#96683f', 0.75), -3.76 + i * 0.94, 0.018, 0.4, g);
  add(bx(8.6, 3.2, 0.14, 2.8), S('plester', '#e8dfc8', 0.92, { ns: 0.6 }), 0, 1.6, -2.9, g);
  add(bx(8.8, 0.12, 7.2, 2.8), S('plester', '#efe4c8', 0.95), 0, 3.26, 0.4, g); // plafon
  add(bx(0.14, 3.2, 6.8, 2.8), S('plester', '#e8dfc8', 0.92, { ns: 0.6 }), -4.28, 1.6, 0.4, g);
  add(bx(0.14, 3.2, 6.8, 2.8), S('plester', '#e8dfc8', 0.92, { ns: 0.6 }), 4.28, 1.6, 0.4, g);
  add(bx(8.6, 0.95, 0.16, 2.2), S('kayu', '#2f6f6a', 0.75), 0, 0.48, -2.86, g);
  // rak dinding: botol soda + kaleng + kotak
  for (let r = 0; r < 3; r++) {
    add(bx(7.6, 0.06, 0.42, 1.8), S('kayu', '#8a5f3a', 0.72), 0, 1.25 + r * 0.62, -2.62, g);
    for (let i = 0; i < 16; i++) {
      const warna = ['#3f9e58', '#c9342c', '#e8a02a', '#4a8fd0', '#e87ab8', '#7a4a8c'][(i + r * 3) % 6], x = -3.45 + i * 0.46;
      if ((i + r) % 3 === 2) add(bx(0.3, 0.42, 0.24, 1.1), S('', warna, 0.6), x, 1.49 + r * 0.62, -2.62, g);
      else { add(cy(0.075, 0.085, 0.4, 12), S('', warna, 0.25, { em: warna, ei: 0.18 }), x, 1.48 + r * 0.62, -2.62, g); add(cy(0.03, 0.055, 0.14, 10), S('', warna, 0.25), x, 1.75 + r * 0.62, -2.62, g); }
    }
  }
  const pc = add(pl(2.6, 0.62), papan('PENNY CANDY', 900, 220, '#c9342c', '#fff3d6', 128, { tepi: '#fff3d6' }), -1.9, 2.95, -2.8, g); pc.userData.lepas = 1;
  const sd = add(pl(2.2, 0.62), papan('SODA 10¢', 760, 220, '#2f6f6a', '#fff3d6', 128, { tepi: '#fff3d6' }), 1.9, 2.95, -2.8, g); sd.userData.lepas = 1;
  // etalase kaca permen + toples besar
  add(bx(4.4, 0.85, 0.85, 1.6, 0.03), S('kayu', '#6d4a2c', 0.7), -0.4, 0.43, -0.9, g);
  const kacaE = add(bx(4.3, 0.62, 0.78, 1.2), new THREE.MeshStandardMaterial({ color: '#cfe6ee', transparent: true, opacity: 0.32, roughness: 0.08, envMapIntensity: 1.6 }), -0.4, 1.18, -0.9, g);
  kacaE.castShadow = false; kacaE.userData.ndSkip = true;
  add(bx(4.5, 0.06, 0.95, 1.6), S('kayu', '#8a5f3a', 0.65), -0.4, 1.52, -0.9, g);
  for (let i = 0; i < 7; i++) {
    const warna = ['#e2473f', '#f2b33d', '#58b368', '#4a8fd0', '#e87ab8', '#f6e3c2', '#e8742a'][i];
    add(cy(0.17, 0.19, 0.5, 14), S('', warna, 0.3, { em: warna, ei: 0.3 }), -2.25 + i * 0.62, 1.13, -0.9, g);
    add(cy(0.18, 0.18, 0.06, 14), A.krom, -2.25 + i * 0.62, 1.41, -0.9, g);
    for (let j = 0; j < 4; j++) add(sp(0.05, 10), S('', warna, 0.4), -2.32 + i * 0.62 + (j % 2) * 0.14, 0.95 + Math.floor(j / 2) * 0.16, -0.62, g);
  }
  // kasir tua + timbangan gantung + peti botol kosong
  add(bx(0.62, 0.55, 0.55, 1.2, 0.04), S('', '#3c4652', 0.4, { m: 0.6 }), 2.35, 1.05, -1.15, g);
  add(bx(0.5, 0.22, 0.1, 1), S('', '#f2d98c', 0.5, { em: '#ffb45e', ei: 0.4 }), 2.35, 1.42, -1.3, g);
  add(bx(0.34, 0.16, 0.03, 1), S('', '#fffaf0', 0.6), 2.35, 1.62, -1.3, g); // bendera angka kasir mekanik
  add(cy(0.02, 0.02, 0.34, 8), A.krom, 2.72, 1.12, -1.05, g, [0, 0, PI / 2.4]); // engkol samping
  add(sp(0.045, 12), S('kayu', '#6d4426', 0.6), 2.86, 1.0, -1.05, g);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) add(cy(0.028, 0.028, 0.04, 10), A.krom, 2.16 + i * 0.13, 0.92 + j * 0.1, -0.86, g, [PI / 2, 0, 0]);
  add(bx(1.5, 0.85, 0.85, 1.4, 0.03), S('kayu', '#6d4a2c', 0.7), 2.5, 0.43, -1.05, g);
  add(cy(0.012, 0.012, 0.9, 6), A.hitam, 3.4, 2.75, -1.2, g);
  add(cy(0.3, 0.2, 0.12, 18), A.krom, 3.4, 2.24, -1.2, g);
  add(bx(0.95, 0.4, 0.7, 1.2), S('kayu', '#b08858', 0.85), -3.35, 0.2, -0.7, g);
  for (let i = 0; i < 6; i++) { add(cy(0.07, 0.08, 0.36, 10), S('', '#3f7a4a', 0.3), -3.65 + (i % 3) * 0.3, 0.55, -0.85 + Math.floor(i / 3) * 0.3, g); }
  // pintu + jendela cahaya siang kiri
  add(bx(0.1, 2.5, 1.15, 1.2), S('kayu', '#2f6f6a', 0.65), -4.2, 1.25, 1.6, g);
  add(bx(0.05, 1.1, 0.85, 1), A.kaca, -4.14, 1.75, 1.6, g);
  add(sp(0.055, 12), S('', '#e8c050', 0.3, { m: 0.8 }), -4.08, 2.42, 1.25, g);
  const jend = add(pl(2.6, 1.9), new THREE.MeshBasicMaterial({ color: '#dff0fa' }), 4.18, 1.95, 0.6, g, [0, -PI / 2, 0]); jend.castShadow = false;
  add(bx(0.08, 1.95, 0.08, 1), S('kayu', '#f6efe0', 0.7), 4.16, 1.95, 0.6, g);
  add(bx(0.08, 0.08, 2.65, 1), S('kayu', '#f6efe0', 0.7), 4.16, 1.95, 0.6, g);
  gab(g);
}
/** prop kecil yang digerakkan dari story: botol, kantong permen, tongkat, bola, piring kue, koran, sereal, gagang telepon, tas Dad */
function propsKecil(A) {
  const { PI, S, add, bx, cy, sp, tor, gab, G, pr, papan, pl } = A;
  const botolG = (nama, isi, label) => { const g = pr(nama);
    add(cy(0.055, 0.065, 0.3, 14), S('', isi, 0.2, { em: isi, ei: 0.22, env: 1.2 }), 0, 0.15, 0, g);
    add(cy(0.02, 0.05, 0.14, 12), S('', isi, 0.2), 0, 0.37, 0, g);
    add(cy(0.024, 0.024, 0.035, 12), S('', '#c9342c', 0.4, { m: 0.6 }), 0, 0.45, 0, g);
    add(cy(0.067, 0.067, 0.12, 14), S('', label, 0.6), 0, 0.16, 0, g); gab(g); };
  botolG('botolKosong', '#3f7a4a', '#f6efe0');
  botolG('botolSoda', '#7a2a1c', '#e2473f');
  { const g = pr('kantongPermen');
    add(bx(0.3, 0.42, 0.16, 1.1, 0.03), S('plester', '#e8d9b8', 0.9), 0, 0.21, 0, g);
    add(bx(0.32, 0.09, 0.18, 1.1), S('plester', '#d8c8a0', 0.9), 0, 0.44, 0, g);
    for (const [dx, c] of [[-0.08, '#e2473f'], [0, '#f2b33d'], [0.08, '#58b368']]) add(sp(0.055, 12), S('', c, 0.4), dx, 0.5, 0, g);
    gab(g); }
  { const g = pr('tongkat');
    add(cy(0.028, 0.045, 1.05, 12), S('kayu', '#d8b080', 0.6), 0, 0.52, 0, g);
    add(cy(0.05, 0.05, 0.05, 12), S('kayu', '#a87850', 0.65), 0, 0.02, 0, g); gab(g); }
  { const g = pr('bola');
    add(sp(0.085, 18), S('', '#f6efe0', 0.55), 0, 0, 0, g);
    add(tor(0.082, 0.008, 2 * PI, 28), S('', '#c9342c', 0.6), 0, 0, 0, g, [0.7, 0.4, 0]);
    add(tor(0.082, 0.008, 2 * PI, 28), S('', '#c9342c', 0.6), 0, 0, 0, g, [-0.7, -0.4, 0]); gab(g); }
  { const g = pr('piringKue');
    add(cy(0.3, 0.2, 0.045, 22), S('', '#f6efe0', 0.35), 0, 0.02, 0, g);
    for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? 0.16 : 0;
      add(cy(0.075, 0.075, 0.035, 14), S('', '#c98a4a', 0.8), Math.cos(a) * r, 0.07 + (i > 4 ? 0.035 : 0), Math.sin(a) * r, g);
      for (let j = 0; j < 3; j++) add(sp(0.014, 8), S('', '#4a2c18', 0.7), Math.cos(a) * r + (j - 1) * 0.035, 0.095 + (i > 4 ? 0.035 : 0), Math.sin(a) * r + ((j * 7) % 3 - 1) * 0.03, g); }
    gab(g); }
  { const g = pr('koran');
    const k = add(bx(0.72, 0.52, 0.025, 1), papan('DAILY NEWS', 640, 460, '#f2ecdc', '#2a2a32', 92), 0, 0, 0, g);
    k.material = [A.hitam, A.hitam, A.hitam, A.hitam, k.material, A.hitam]; k.userData.lepas = 1;
    add(bx(0.72, 0.52, 0.02, 1), S('', '#e8e2d2', 0.85), 0.03, -0.02, -0.03, g, [0, 0, 0.06]); }
  { const g = pr('kotakSereal');
    add(bx(0.42, 0.58, 0.1, 1.1, 0.02), S('', '#e8742a', 0.6), 0, 0.29, 0, g);
    const muka = add(pl(0.38, 0.52), papan('OATS!', 380, 520, '#f2b33d', '#c9342c', 120), 0, 0.3, 0.055, g); muka.userData.lepas = 1;
    add(sp(0.09, 14), S('', '#f6c89a', 0.6), 0, 0.2, 0.06, g); }
  { const g = pr('mangkukSereal');
    add(cy(0.19, 0.11, 0.12, 20), S('', '#4a8fd0', 0.4), 0, 0.06, 0, g);
    add(cy(0.165, 0.165, 0.03, 20), S('', '#f6efe0', 0.5), 0, 0.115, 0, g);
    for (let i = 0; i < 6; i++) add(sp(0.028, 10), S('', '#e8b45e', 0.8), (i % 3 - 1) * 0.08, 0.135, (Math.floor(i / 3) - 0.5) * 0.1, g);
    add(bx(0.025, 0.3, 0.012, 1), A.krom, 0.14, 0.2, 0, g, [0, 0, -0.6]); gab(g); }
  { const g = pr('gagangTelepon');
    add(bx(0.09, 0.3, 0.11, 1.1, 0.04), S('', '#e8c832', 0.45), 0, 0, 0, g);
    add(cy(0.065, 0.075, 0.07, 14), S('', '#d8b81e', 0.45), 0, 0.16, 0, g);
    add(cy(0.065, 0.075, 0.07, 14), S('', '#d8b81e', 0.45), 0, -0.16, 0, g); gab(g); }
  { const g = pr('tasDad');
    add(bx(0.46, 0.36, 0.17, 1.1, 0.03), S('kayu', '#7a4a2c', 0.62), 0, 0.18, 0, g); // briefcase kulit cokelat 70-an
    add(tor(0.11, 0.02, PI, 18), S('kayu', '#5a3a20', 0.6), 0, 0.38, 0, g);
    add(bx(0.48, 0.06, 0.19, 1.1), S('kayu', '#5a3a20', 0.62), 0, 0.31, 0, g);
    for (const sx of [-1, 1]) { add(bx(0.055, 0.36, 0.185, 1), S('kayu', '#5a3a20', 0.62), sx * 0.14, 0.18, 0, g);
      add(bx(0.08, 0.06, 0.03, 1), A.krom, sx * 0.14, 0.3, 0.095, g); }
    gab(g); }
  { const g = pr('kapurBatang');
    add(cy(0.028, 0.028, 0.22, 10), S('', '#f6f2e6', 0.95), 0, 0.11, 0, g); gab(g); }
}
