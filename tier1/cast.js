// cast.js Tier 1 Nostalgia: Tommy (rambut mangkok cokelat, kaus garis 70-an, jeans cutbray, piyama), Lisa, Mom.
const COK = '#6b4426', COK_G = '#402812';
/** rambut mangkok tampak depan: poni lurus di atas alis, sisi menutup telinga */
HOOK.rambutMangkok = (p, x, hc, o) => {
  const hair = [...ellPts(x, hc - 26, 128, 126, 165, 375), [x + 124, hc + 52], [x + 96, hc + 40], [x + 88, hc - 34],
    ...curve([x + 88, hc - 34], [x + 40, hc - 52], [x, hc - 50], 8), ...curve([x, hc - 50], [x - 40, hc - 52], [x - 88, hc - 34], 8),
    [x - 96, hc + 40], [x - 124, hc + 52]];
  p.gradFill(hair, COK, COK_G, DEF_LIGHT); p.poly(hair, null, 11);
  for (const a of [-70, -34, 0, 34, 70]) p.stroke(curve([x + a * 0.55, hc - 132], [x + a, hc - 92], [x + a * 1.08, hc - 48], 8), 5, 'rgba(46,28,14,.55)');
};
HOOK.rambutMangkokB = (p, x, hc, o) => {
  const hair = [...ellPts(x, hc - 18, 130, 132, 158, 382), [x + 118, hc + 96], ...curve([x + 118, hc + 96], [x, hc + 122], [x - 118, hc + 96], 10)];
  p.gradFill(hair, COK, COK_G, DEF_LIGHT); p.poly(hair, null, 11);
  for (const a of [-72, -36, 0, 36, 72]) p.stroke(curve([x + a * 0.5, hc - 136], [x + a, hc - 40], [x + a * 1.05, hc + 84], 10), 5, 'rgba(46,28,14,.5)');
};
/** kaus garis-garis horizontal oranye/krem/cokelat era 70-an */
HOOK.kaosGaris = (p, x, o) => {
  const cols = ['#e8742a', '#f6e3c2', '#8a5a34', '#f2b33d', '#e8742a', '#f6e3c2'];
  cols.forEach((c, i) => p.poly(rrect(x - 118, 548 + i * 34, x + 118, 578 + i * 34, 6), c, 0));
  krah(p, x, o, '#8a5a34');
};
/** jeans cutbray: kaki melebar di bawah, sepatu kets putih */
HOOK.cutbray = (p, x, o) => {
  for (const s of [-1, 1]) {
    const u = x + s * 52, up = o.step === undefined ? 0 : Math.max(0, Math.sin(o.step + (s > 0 ? Math.PI : 0))) * 40, v = 972 - up;
    p.poly([[u - 34, v - 190], [u + 34, v - 190], [u + 58, v - 16], [u - 58, v - 16]], '#3a5a8c', 9);
    p.stroke([[u - 52, v - 34], [u + 52, v - 34]], 6, '#d8e2f0');
    p.poly(rrect(u - 46, v - 18, u + 50, v + 2, 9), '#fff6e6', 9);
    p.stroke([[u - 40, v - 4], [u + 44, v - 4]], 7, '#d8403a');
  }
};
/** piyama biru muda bintang kecil + kancing */
HOOK.piyama = (p, x, o) => {
  for (const [a, b] of [[-72, 584], [-18, 566], [44, 590], [88, 624], [-52, 648], [8, 636], [64, 680], [-84, 700], [-8, 706]])
    p.ell(x + a, b, 9, 9, '#f6d95e', 0);
  p.stroke([[x, 548], [x, 742]], 7, '#7fa8c8');
  for (const b of [590, 640, 690]) p.ell(x, b, 7, 7, '#fff6e6', 5);
  krah(p, x, o, '#7fa8c8');
};
HOOK.piyamaCelana = (p, x, o) => {
  for (const s of [-1, 1]) {
    const u = x + s * 52, up = o.step === undefined ? 0 : Math.max(0, Math.sin(o.step + (s > 0 ? Math.PI : 0))) * 40, v = 972 - up;
    p.poly(rrect(u - 40, v - 190, u + 40, v - 14, 10), '#bcd8ee', 9);
    for (const d of [-18, 0, 18]) p.stroke([[u + d, v - 186], [u + d, v - 20]], 5, '#7fa8c8');
    p.poly([...curve([u - 36, v - 14], [u - 36, v - 48], [u - 12, v - 60], 8), ...curve([u + 12, v - 60], [u + 36, v - 48], [u + 36, v - 14], 8)], o.skin || '#e8b488', 9);
  }
};
/** gaun Mom era 70-an di badan (di bawah celemek bawaan) */
HOOK.gaunMom = (p, x, o) => {
  for (const [a, b] of [[-80, 600], [-24, 580], [36, 604], [84, 640], [-56, 672], [10, 660], [70, 700]])
    p.ell(x + a, b, 11, 11, 'rgba(246,227,194,.75)', 0);
  krah(p, x, o, '#f6e3c2');
};
FACE.rindu = { eye: ['happy', 'happy'], brow: [-6, -6], mouth: 'smile' };
FACE.takjub = { eye: ['shock', 'shock'], brow: [-9, -9], mouth: 'o' };

/** Lisa: kepang dua era 70-an dengan pita merah */
HOOK.kepangDua = (p, x, hc, o) => {
  const H = o.hair || '#6b4426';
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) p.ell(x + s * (112 + i * 7), hc + 34 + i * 44, 30 - i * 3, 34 - i * 3, H, 9);
    p.poly([[x + s * 118, hc + 196], [x + s * 152, hc + 178], [x + s * 150, hc + 214]], '#d8403a', 7);
    p.poly([[x + s * 118, hc + 196], [x + s * 88, hc + 178], [x + s * 90, hc + 214]], '#d8403a', 7);
  }
  p.poly([...ellPts(x, hc - 34, 126, 112, 168, 372), [x + 118, hc + 30], ...curve([x + 60, hc - 58], [x, hc - 66], [x - 60, hc - 58], 8), [x - 118, hc + 30]], H, 11);
};
/** Dad: kemeja lengan pendek garis tipis + kantong, dasi dari o.tie */
HOOK.kemeja70 = (p, x, o) => {
  for (let i = -3; i <= 3; i++) p.stroke([[x + i * 34, 520], [x + i * 36, 770]], 5, 'rgba(90,110,140,.45)');
  // dasi lebar 70-an bermotif garis miring
  p.poly([[x - 17, 528], [x + 17, 528], [x + 34, 690], [x, 742], [x - 34, 690]], o.tie || '#8a3a4a', 7);
  for (const d of [-24, 0, 24]) p.stroke([[x + d - 16, 610], [x + d + 16, 566]], 8, 'rgba(246,227,194,.8)');
  p.poly(rrect(x + 42, 612, x + 92, 664, 6), 'rgba(255,255,255,.55)', 6);
  krah(p, x, o, '#e8eef4');
};
/** Grandma: gaun bunga kecil + kerah renda */
HOOK.gaunNenek = (p, x, o) => {
  for (const [a, b] of [[-78, 596], [-20, 574], [40, 600], [82, 636], [-54, 668], [12, 656], [68, 696], [-84, 716], [0, 722]])
    p.ell(x + a, b, 10, 10, 'rgba(246,200,220,.8)', 0);
  for (let i = -3; i <= 3; i++) p.ell(x + i * 26, 540 + Math.abs(i) * 4, 13, 11, '#fff6e6', 5);
};
/** penjaga toko: celemek putih + dasi kupu-kupu */
HOOK.celemekToko = (p, x, o) => {
  p.poly([[x - 70, 540], [x + 70, 540], [x + 88, 790], [x - 88, 790]], '#f6efe0', 8);
  p.stroke([[x - 70, 640], [x + 70, 640]], 6, '#c9b896');
  p.poly([[x, 528], [x - 34, 508], [x - 34, 548]], '#8a2a3a', 7);
  p.poly([[x, 528], [x + 34, 508], [x + 34, 548]], '#8a2a3a', 7);
};
/** teman: afro 70-an */
HOOK.afro70 = (p, x, hc, o) => {
  const H = o.hair || '#241a16';
  p.gradFill(ellPts(x, hc - 52, 138, 128, 0, 360), H, '#120d0b', DEF_LIGHT);
  p.poly(ellPts(x, hc - 52, 138, 128, 0, 360), null, 11);
  for (const a of [-80, -40, 0, 40, 80]) p.arc(x + a, hc - 96 - Math.abs(a) * 0.3, 30, 26, 160, 380, 6, 'rgba(255,235,210,.35)');
};
/** kaus polos garis dada teman */
HOOK.kaosDada = (p, x, o) => {
  p.poly(rrect(x - 118, 596, x + 118, 636, 6), o.stripe || '#f6e3c2', 0);
  krah(p, x, o, o.stripe || '#f6e3c2');
};
/** celana pendek 70-an */
HOOK.celanaPendek = (p, x, o) => {
  for (const s of [-1, 1]) {
    const u = x + s * 52, up = o.step === undefined ? 0 : Math.max(0, Math.sin(o.step + (s > 0 ? Math.PI : 0))) * 40, v = 972 - up;
    p.poly(rrect(u - 42, v - 190, u + 42, v - 108, 8), o.pant || '#8a5a34', 9);
    p.poly(rrect(u - 44, v - 18, u + 48, v + 2, 9), '#fff6e6', 9);
  }
};

/** Lisa: jumper kotak-kotak era 70-an di atas kaus kuning */
HOOK.gaunLisa = (p, x, o) => {
  p.poly([[x - 96, 548], [x + 96, 548], [x + 118, 772], [x - 118, 772]], '#b84a3a', 8);
  for (let i = -3; i <= 3; i++) p.stroke([[x + i * 34, 552], [x + i * 38, 768]], 7, 'rgba(246,227,194,.65)');
  for (let i = 0; i < 5; i++) p.stroke([[x - 112, 592 + i * 42], [x + 112, 592 + i * 42]], 7, 'rgba(246,227,194,.65)');
  p.poly(rrect(x - 52, 548, x + 52, 618, 10), '#f2b33d', 7);
  for (const sx of [-1, 1]) p.ell(x + sx * 72, 576, 11, 11, '#f6efe0', 6);
};
