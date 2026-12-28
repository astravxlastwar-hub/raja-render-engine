// Aset episode In this town: semua jadi ungu.
export default ({ aset, PEGANG, SKALA, PEMERAN, gelap, terang }) => {
  const U = '#8b3fd9', UG = '#5e2596', UT = '#c99bf2';
  PEMERAN.aku_hitam = { n: 'Aku baju hitam', baju: 'kaos', warna: '#1c1c22', wc: '#33333c', rambut: 'cepak', wr: '#2f2a35' };
  PEMERAN.wali_ungu = { n: 'Wali kota ungu', baju: 'kemeja', warna: U, wc: UG, dasi: UT, rambut: 'klimis', wr: '#2f2a35' };
  PEMERAN.pakrt_ungu = { n: 'Pak RT ungu', baju: 'kemeja', warna: '#7a34c4', wc: UG, dasi: UT, rambut: 'cepak', wr: '#2f2a35' };
  PEMERAN.warga_ungu = { n: 'Warga ungu', baju: 'kaos', warna: U, wc: UG, rambut: 'cepak', wr: '#2f2a35' };
  PEMERAN.warga_ungu2 = { n: 'Warga ungu 2', baju: 'kaos', warna: '#a55eea', wc: '#7a34c4', rambut: 'klimis', wr: '#2f2a35' };
  PEMERAN.ibu_ungu = { n: 'Ibu warung ungu', baju: 'kaos', warna: '#9b59d0', wc: UG, rambut: 'sanggul', wr: '#2f2a35' };
  ['#8b3fd9','#a55eea','#7a34c4','#9b59d0','#6a2aa8','#b45cff','#845ec2','#5e2596'].forEach((w,i)=>{ PEMERAN['warga_ungu'+(i+3)] = { n: 'Warga ungu '+(i+3), baju: i%2?'kemeja':'kaos', warna: w, wc: UG, rambut: i%3?'cepak':'klimis', wr: '#2f2a35' }; });
  PEMERAN.teman = { n: 'Teman', baju: 'kaos', warna: '#3f9f6f', wc: '#2c7350', rambut: 'cepak', wr: '#2f2a35' };
  PEMERAN.tetangga = { n: 'Tetangga', baju: 'kaos', warna: '#c99bf2', wc: '#8b3fd9', rambut: 'cepak', wr: '#2f2a35' };

  // Lampu lalu lintas semua ungu menyala.
  aset('lampu_ungu', { n: 'Lampu lalu lintas ungu', k: 'jalan/rambu', tag: 'lampu merah ungu lalu lintas traffic light purple', o: {},
    tab: [[0, 0, .24, .24, 3]], titik: { depan: [0, 0, .8, 180] } }, (k) => {
    k.tabung(0, 1.5, 0, .05, .045, 3, 'besi', UG).kotak(0, 2.75, .06, .32, .88, .24, 'besi', '#3a1a5e', { r: .03 });
    [.28, 0, -.28].forEach((y, i) => {
      k.tabung(0, 2.75 + y, .19, .1, .1, .035, 'polos', i === 0 ? '#b45cff' : gelap(U, .35), { rx: Math.PI / 2, n: 20, em: i === 0 ? 2.2 : .35 });
      k.tabung(0, 2.8 + y, .24, .125, .125, .12, 'besi', '#3a1a5e', { rx: Math.PI / 2, n: 16, buka: 1, a0: -Math.PI / 2, a: Math.PI });
    });
    k.bola(0, 2.75, .24, .035, 'polos', '#e6ccff', { em: 1.6, n: 10, m: 8 });
  });

  // Pembatas jalan ungu-putih.
  aset('pembatas_ungu', { n: 'Pembatas jalan ungu', k: 'jalan/pembatas', tag: 'pembatas barrier jalan ungu purple', o: {},
    tab: [[0, 0, 1.4, .4, .8]], titik: { depan: [0, 0, .7, 180] } }, (k) => {
    for (const y of [.42, .72]) for (let i = 0; i < 7; i++) k.siku(-.6 + i * .2, y, 0, .2, .16, .04, 'papan', i % 2 ? '#f2e6ff' : U);
    for (const s of [-.5, .5]) k.batang([s, 0, .2], [s, .85, 0], .022, 'besi', UG).batang([s, 0, -.2], [s, .85, 0], .022, 'besi', UG);
  });

  // Piring nasi ungu mengepul.
  aset('nasi_ungu', { n: 'Piring nasi ungu', k: 'makanan/piring', tag: 'nasi ungu piring warung purple rice', o: {},
    tab: [], titik: { atas: [0, .14, 0, 0] } }, (k) => {
    k.tabung(0, .03, 0, .21, .13, .06, 'keramik', '#e6ccff', { n: 24 });
    k.bola(0, .1, 0, [.16, .075, .16], 'kain', U, { n: 22, m: 14 });
    for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .05 + (i % 4) * .03;
      k.bola(Math.sin(a) * r, .155 - r * .35, Math.cos(a) * r, [.028, .014, .016], 'kain', i % 2 ? UT : '#a55eea', { n: 8, m: 6, ry: a }); }
    k.bola(.13, .09, .08, .045, 'kain', '#5e2596', { n: 12, m: 10 });
    k.bola(-.14, .08, .06, [.05, .03, .04], 'kain', '#c99bf2', { n: 12, m: 8 });
    for (let i = 0; i < 3; i++) k.bagian('ayunUap' + i, { poros: [-.06 + i * .06, .2, 0], sumbu: 'z', dari: -8, ke: 8, laju: 1.6 + i * .3 }, () =>
      k.pipa([[0, 0, 0], [.02, .09, 0], [-.015, .18, 0]], .012, 'kaca', '#e8dcff', { n: 12, nr: 6 }));
  });
  PEGANG.nasi_ungu = { klip: 'bawa', pos: [0, -.04, .14], tegak: 1 }; SKALA.nasi_ungu = 1.15;

  // Ember cat ungu + tetesan.
  aset('ember_cat', { n: 'Ember cat ungu', k: 'alat/cat', tag: 'ember cat ungu kuas paint bucket purple', o: { isi: 1 },
    tab: [[0, 0, .34, .34, .36]], titik: { atas: [0, .38, 0, 0], depan: [0, 0, .7, 180] } }, (k, o) => {
    k.tabung(0, .17, 0, .155, .125, .34, 'plastik', '#e6ccff', { n: 22 });
    k.tabung(0, .3, 0, .16, .16, .07, 'plastik', U, { n: 22 });
    if (o.isi) k.tabung(0, .335, 0, .145, .145, .02, 'catmobil', '#9b4de0', { n: 22 });
    k.pipa([[-.15, .32, 0], [-.1, .52, 0], [.1, .52, 0], [.15, .32, 0]], .012, 'logam', UG, { n: 20, nr: 6 });
    for (let i = 0; i < 5; i++) { const a = i * 1.35;
      k.bola(Math.sin(a) * .152, .26 - (i % 3) * .05, Math.cos(a) * .152, [.02, .05, .012], 'catmobil', U, { n: 8, m: 6, ry: a }); }
    k.tabung(.1, .015, .14, .09, .07, .015, 'catmobil', U, { n: 16 });
  });
  PEGANG.ember_cat = { klip: 'tenteng', pos: [.05, -.3, .05], tegak: 1 }; SKALA.ember_cat = 1;

  // Kuas cat ungu di tangan.
  aset('kuas_cat', { n: 'Kuas cat ungu', k: 'alat/cat', tag: 'kuas cat ungu brush paint purple', o: {},
    tab: [], titik: {} }, (k) => {
    k.tabung(0, .1, 0, .022, .026, .2, 'kayu', UG, { n: 10 });
    k.tabung(0, .225, 0, .032, .03, .05, 'logam', '#c99bf2', { n: 12 });
    k.kotak(0, .3, 0, .075, .1, .035, 'kain', U, { r: .01 });
    k.bola(0, .36, 0, [.03, .025, .02], 'catmobil', '#9b4de0', { n: 10, m: 8 });
  });
  PEGANG.kuas_cat = { klip: 'pegang', pos: [0, -.05, .06], tegak: 1 }; SKALA.kuas_cat = 1.25;

  // Cipratan cat ungu di tanah/badan (bekas dicat).
  aset('cipratan_ungu', { n: 'Cipratan cat ungu', k: 'jalan/cat', tag: 'cipratan cat ungu purple paint splash', o: { s: 1 },
    tab: [], titik: {} }, (k, o) => {
    for (let i = 0; i < 9; i++) { const a = i * 2.2, r = (i % 3) * .16 * o.s;
      k.tabung(Math.sin(a) * r, .012, Math.cos(a) * r * .7, (.07 + (i % 4) * .025) * o.s, (.05 + (i % 3) * .02) * o.s, .014, 'catmobil', i % 2 ? U : '#9b4de0', { n: 14 }); }
  });

  // Panggung konser jauh: layar ungu, sorot, siluet penampil kecil tanpa wajah, lightstick penonton.
  aset('panggung_konser', { n: 'Panggung konser ungu jauh', k: 'panggung/konser', tag: 'konser panggung ungu lightstick BTS fans purple concert stage', o: {},
    tab: [[0, 0, 6, 2, 3]], titik: { depan: [0, 0, 2.2, 180] } }, (k) => {
    k.kotak(0, .35, 0, 6.4, .7, 2.2, 'besi', '#241433', { r: .03 });
    k.kotak(0, 2.5, -.85, 5.6, 3.4, .18, 'polos', '#4a1a7a', { em: .55 });
    k.papanNama(0, 3.1, -.74, 3.6, 1.1, { teks: 'KONSER', bg: '#5e2596', warna: '#f2e6ff' });
    for (let i = 0; i < 7; i++) k.bola(-2.4 + i * .8, 1.55, -.7, .09, 'polos', i % 2 ? '#d9b3ff' : '#ffffff', { em: 1.8, n: 12, m: 8 });
    // siluet penampil jauh (tanpa wajah/member asli)
    for (let i = 0; i < 4; i++) { const x = -1.5 + i * 1.0;
      k.bagian('ayunTari' + i, { poros: [x, .7, -.1], sumbu: 'z', dari: -5, ke: 5, laju: 2.2 + i * .25 }, () => {
        k.tabung(0, .42, 0, .11, .14, .84, 'kain', '#1c1029', { n: 12 });
        k.bola(0, .98, 0, .13, 'kain', '#1c1029', { n: 14, m: 10 });
        k.batang([-.1, .68, 0], [-.38, 1.05, 0], .035, 'kain', '#1c1029');
        k.batang([.1, .68, 0], [.38, 1.05, 0], .035, 'kain', '#1c1029');
      }); }
    for (const s of [-1, 1]) {
      k.tabung(s * 3.1, 2.1, -.4, .07, .07, 4.2, 'besi', '#2a2f33', { n: 10 });
      k.bagian('ayunSorot' + (s > 0 ? 'R' : 'L'), { poros: [s * 3.1, 4.15, -.4], sumbu: 'z', dari: s * -14, ke: s * 14, laju: 1.1 }, () =>
        k.kerucut(0, -.85, .25, .55, 1.9, 18, 'kaca', '#c99bf2'));
      k.bola(s * 3.1, 4.2, -.35, .14, 'polos', '#e6ccff', { em: 2, n: 14, m: 10 });
    }
    // lightstick ungu penonton di depan panggung
    for (let i = 0; i < 16; i++) { const x = -2.9 + (i % 8) * .82, z = 1.35 + Math.floor(i / 8) * .55;
      k.bagian('ayunStick' + i, { poros: [x, .55, z], sumbu: 'z', dari: -16, ke: 16, laju: 2.4 + (i % 4) * .3 }, () => {
        k.tabung(0, .14, 0, .018, .018, .28, 'plastik', '#f2e6ff', { n: 8 });
        k.bola(0, .36, 0, .075, 'polos', '#b45cff', { em: 1.9, n: 12, m: 10 });
      }); }
  });

  // Warung nasi sederhana (etalase + panci) untuk ibu warung.
  aset('warung_nasi', { n: 'Warung nasi', k: 'warung/etalase', tag: 'warung nasi etalase panci food stall', o: { ungu: 1 },
    tab: [[0, 0, 2.2, .8, 1.1]], titik: { depan: [0, 0, .9, 180] } }, (k, o) => {
    const c = o.ungu ? U : '#2e8a5a';
    k.kotak(0, .5, 0, 2.2, 1.0, .8, 'kayu', o.ungu ? '#6a3a8a' : '#8a5a34', { r: .02 });
    k.kotak(0, 1.06, 0, 2.3, .08, .9, 'kayu', o.ungu ? '#8b3fd9' : '#a87248', { r: .015 });
    for (const s of [-1, 1]) k.tabung(s * 1.05, 1.55, .32, .035, .035, 1.0, 'kayu', o.ungu ? '#5e2596' : '#8a5a34', { n: 10 });
    k.kotak(0, 2.12, .05, 2.5, .07, 1.25, 'kain', c, { r: .02, rx: .1 });
    k.papanNama(0, 1.82, .42, 1.7, .34, { teks: o.ungu ? 'NASI UNGU' : 'WARUNG NASI', bg: o.ungu ? UG : '#f6f1de', warna: o.ungu ? '#f2e6ff' : '#b02020' });
    for (let i = 0; i < 3; i++) { const x = -.65 + i * .65;
      k.tabung(x, 1.22, -.05, .24, .2, .26, 'logam', o.ungu ? '#c99bf2' : '#c8ccd2', { n: 18 });
      k.bola(x, 1.37, -.05, [.19, .06, .19], 'kain', o.ungu ? (i === 1 ? U : '#a55eea') : '#f4f1e6', { n: 16, m: 10 }); }
    k.bening(() => k.siku(0, 1.32, .38, 2.1, .45, .02, 'kaca', '#cfe8ee'));
  });
};
