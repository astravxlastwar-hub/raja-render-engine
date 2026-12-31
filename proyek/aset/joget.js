// Aset episode In this town: Yang Berbohong Joget.
export default ({ aset, klip, PEGANG, SKALA, PEMERAN, UK, gelap, terang }) => {
  PEMERAN.kepala_dinas = { n: 'Kepala dinas', baju: 'jas', warna: '#23232b', wc: '#17171e', dasi: '#d8322a', rambut: 'rapi', wr: '#2f2a35', sepatu: '#1c1a22' };
  PEMERAN.pejabat_sebelah = { n: 'Pejabat sebelah', baju: 'jas', warna: '#6d7278', wc: '#4c5157', dasi: '#2f5fa8', rambut: 'cepak', wr: '#2f2a35', kaca: 'bulat', sepatu: '#1c1a22' };
  PEMERAN.juru_bicara = { n: 'Juru bicara', baju: 'kemeja', warna: '#f2f0ea', wc: '#3a3f4a', dasi: '#2e6b4f', rambut: 'rapi', wr: '#2f2a35' };
  PEMERAN.wakil = { n: 'Wakil', baju: 'jas', warna: '#7a5230', wc: '#5c3d22', dasi: '#f2c832', rambut: 'klimis', wr: '#2f2a35', sepatu: '#3a2a1c' };
  PEMERAN.wartawan = { n: 'Wartawan', baju: 'rompi', warna: '#c9541e', wc: '#2f3a4a', rambut: 'cepak', wr: '#2f2a35' };
  PEMERAN.warga1 = { n: 'Warga 1', baju: 'kaos', warna: '#e8b13a', wc: '#3a4a6b', rambut: 'cepak', wr: '#2f2a35' };
  PEMERAN.warga2 = { n: 'Warga 2', baju: 'batik', warna: '#7a4a8a', wc: '#4a2c14', rambut: 'bob', wr: '#2f2a35' };
  PEMERAN.warga3 = { n: 'Warga 3', baju: 'kemeja', warna: '#3f9f6f', wc: '#5c452a', rambut: 'klimis', wr: '#2f2a35' };

  // Joget rapenak: hadap kamera, tangan ditekuk rendah depan perut menggenggam,
  // kaki langkah kecil di tempat, pinggul+bahu goyang kiri-kanan sinkron, kepala hadap depan.
  const joget = (buka) => (p, t, u, o) => {
    const v = (o && o.v) || 1, w = t * Math.PI * 2 * 1.15 * v, a = Math.sin(w);
    p.badan.dy = 8 + Math.abs(a) * 10;
    p.badan.miring = a * 7;
    p.badan.condong = 2;
    p.kl = { p: [-48 - a * 6, 704 - Math.max(0, a) * 22, 8 + a * 10], t: 0 };
    p.kr = { p: [48 - a * 6, 704 - Math.max(0, -a) * 22, 8 - a * 10], t: 0 };
    if (buka) {
      p.l = { p: [-132, 430 - a * 26, 44], rot: -34, g: 'kepal' };
      p.r = { p: [132, 430 + a * 26, 44], rot: 34, g: 'kepal' };
    } else {
      p.l = { p: [-20 + a * 14, 474 - Math.abs(a) * 8, 76], rot: -12, g: 'kepal' };
      p.r = { p: [20 + a * 14, 474 - Math.abs(a) * 8, 76], rot: 12, g: 'kepal' };
    }
    p.kepala.rot = -a * 3;
  };
  klip('joget_rapenak', 'Joget rapenak', 'dasar', { tag: 'joget rapenak dangdut goyang pinggul' }, joget(false));
  klip('joget_rapenak_buka', 'Joget rapenak tangan dibuka', 'dasar', { tag: 'joget rapenak klimaks tangan dibuka semangat' }, joget(true));

  // Lubang jalan: aspal retak, kawah gelap, gundukan tanah, kerucut. (dari episode rapat)
  aset('lubang_jalan', { n: 'Lubang jalan', k: 'jalan/lubang', tag: 'lubang jalan berlubang aspal pothole hole', o: { besar: 1 },
    tab: [], titik: { depan: [0, 0, 1.1, 180], tengah: [0, 0, 0, 0] } }, (k, o) => {
    const b = o.besar;
    k.tabung(0, .012, 0, .85 * b, .8 * b, .025, 'aspal', '#3c4046', { n: 28 });
    k.tabung(0, .03, 0, .58 * b, .5 * b, .03, 'tanah', '#241a12', { n: 24 });
    k.tabung(0, .045, 0, .4 * b, .34 * b, .02, 'polos', '#0d0a08', { n: 20 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2;
      k.bola(Math.sin(a) * .72 * b, .05, Math.cos(a) * .62 * b, [.14 * b, .06, .11 * b], 'tanah', i % 2 ? '#6b4a2e' : '#7d5836', { n: 12, m: 8, ry: a });
      k.siku(Math.sin(a) * 1.0 * b, .015, Math.cos(a) * .88 * b, .3 * b, .012, .035, 'aspal', '#2c2f34', { ry: a + .4 });
    }
    for (const q of [-1, 1]) {
      k.kerucut(q * 1.05 * b, .22, .55 * b, .13, .44, 16, 'plastik', '#e86a2a');
      k.tabung(q * 1.05 * b, .24, .55 * b, .085, .07, .09, 'plastik', '#f4f2ec', { n: 16 });
      k.kotak(q * 1.05 * b, .02, .55 * b, .34, .035, .34, 'plastik', '#c9541e', { r: .01 });
    }
  });

  // Lele: kepala lebar nongol, kumis panjang, mata menatap, badan licin gelap.
  aset('lele', { n: 'Lele', k: 'hewan/ikan', tag: 'lele ikan kumis catfish', o: {},
    tab: [], titik: { depan: [0, 0, .6, 180] } }, (k) => {
    const c = '#3d4450';
    k.bola(0, .16, -.05, [.17, .11, .24], 'kulit', c, { n: 24, m: 16 });
    k.bola(0, .2, .16, [.19, .1, .13], 'kulit', terang(c, .12), { n: 24, m: 16 });
    k.bola(0, .13, .26, [.13, .045, .07], 'kulit', terang(c, .3), { n: 18, m: 12 });
    for (const q of [-1, 1]) {
      k.bola(q * .09, .27, .22, .028, 'polos', '#101216', { n: 12, m: 10 });
      k.bola(q * .085, .285, .245, .009, 'polos', '#ffffff', { n: 8, m: 6 });
      k.pipa([[q * .12, .17, .26], [q * .3, .2, .34], [q * .44, .26, .3]], .008, 'kulit', gelap(c, .2), { n: 16, nr: 6 });
      k.pipa([[q * .1, .12, .27], [q * .26, .08, .38], [q * .38, .05, .42]], .007, 'kulit', gelap(c, .2), { n: 16, nr: 6 });
      k.bola(q * .19, .1, -.02, [.05, .02, .14], 'kulit', gelap(c, .25), { n: 12, m: 8, rz: q * .5 });
    }
    k.bagian('ayunEkorLele', { poros: [0, .14, -.26], sumbu: 'y', dari: -16, ke: 16, laju: 2.2 }, () =>
      k.bola(0, 0, -.16, [.05, .09, .17], 'kulit', gelap(c, .15), { n: 16, m: 12 }));
  });

  // Pita peresmian: dua tiang, pita merah melengkung, bunga tengah.
  aset('pita_peresmian', { n: 'Pita peresmian', k: 'jalan/peresmian', tag: 'pita peresmian gunting pita ribbon inauguration', o: { L: 2.4 },
    tab: [], titik: { depan: [0, 0, .8, 180], tengah: [0, 0, 0, 0] } }, (k, o) => {
    for (const q of [-1, 1]) {
      k.tabung(q * o.L / 2, .55, 0, .035, .035, 1.1, 'logam', '#c9d2d8', { n: 12 });
      k.bola(q * o.L / 2, 1.13, 0, .055, 'emas', '#d8b832', { n: 14, m: 10 });
      k.tabung(q * o.L / 2, .03, 0, .16, .18, .06, 'logam', '#8d979e', { n: 16 });
    }
    k.pipa([[-o.L / 2, 1.02, 0], [-o.L / 4, .88, .02], [0, .84, .03], [o.L / 4, .88, .02], [o.L / 2, 1.02, 0]], .045, 'kain', '#d8322a', { n: 32, nr: 8 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2;
      k.bola(Math.sin(a) * .09, .84 + Math.cos(a) * .09, .06, .045, 'kain', i % 2 ? '#f2c832' : '#e86a9a', { n: 12, m: 10 }); }
    k.bola(0, .84, .07, .05, 'kain', '#ffffff', { n: 12, m: 10 });
  });

  // Papan tulisan bohong dipegang depan dada.
  aset('papan_bohong', { n: 'Papan tulisan', k: 'kantor/papan', tag: 'papan tulisan bohong sign board', o: { teks: 'JALAN SUDAH|MULUS' },
    tab: [], titik: { depan: [0, 0, .5, 180] } }, (k, o) => {
    k.kotak(0, .3, 0, .86, .58, .035, 'kayu', '#8a5a34', { r: .02 });
    k.kotak(0, .3, .012, .78, .5, .02, 'kertas', '#f6f1de', { r: .012 });
    k.papanNama(0, .3, .03, .72, .44, { teks: o.teks, bg: '#f6f1de', warna: '#b02020' });
  });

  // Dasi merah lepas terbang.
  aset('dasi_merah', { n: 'Dasi merah', k: 'benda/pakaian', tag: 'dasi merah lepas tie', o: {},
    tab: [], titik: {} }, (k) => {
    k.kotak(0, 0, 0, .07, .09, .03, 'kain', '#b02020', { r: .015 });
    k.bentuk(0, -.2, 0, [[-.035, .16], [.035, .16], [.055, -.12], [0, -.2], [-.055, -.12]], .025, 'kain', '#d8322a');
  });

  // Meja konferensi pers: taplak hijau, mic berjejer, berkas. (dari meja rapat episode rapat)
  aset('meja_pers', { n: 'Meja konferensi pers', k: 'furnitur/meja', tag: 'meja konferensi pers mic kantor press conference', o: { L: 2.4 },
    tab: (o) => [[0, 0, o.L, .7, .62]], titik: { atas: [0, UK.meja + .04, 0, 0], depan: [0, 0, .85, 180] } }, (k, o) => {
    k.kotak(0, UK.meja, 0, o.L, .05, .72, 'kayu', '#7a5230', { r: .015 });
    k.siku(0, UK.meja + .03, 0, o.L * .97, .012, .68, 'kain', '#2e6b4f');
    k.siku(0, UK.meja - .1, .355, o.L * .97, .22, .008, 'kain', '#2e6b4f');
    for (const x of [-1, 1]) for (const z of [-.28, .28]) k.siku(x * (o.L / 2 - .1), .27, z, .07, .54, .07, 'kayu', '#5f3f24');
    for (let i = 0; i < 4; i++) { const x = -o.L / 2 + .35 + i * (o.L - .7) / 3;
      k.kotak(x, UK.meja + .055, -.1, .3, .035, .22, 'kertas', '#f4f1e6', { r: .008, ry: (i % 2 ? .12 : -.09) });
      k.batang([x + .16, UK.meja + .04, .02], [x + .1, UK.meja + .26, .14], .008, 'logam', '#3a3f46', { n: 8 });
      k.bola(x + .09, UK.meja + .28, .15, .032, 'plastik', '#22262c', { n: 12, m: 10 });
      k.kotak(x, UK.meja + .09, .3, .26, .07, .02, 'kayu', '#8a5a34', { r: .006, rx: -.25 });
    }
  });
};
