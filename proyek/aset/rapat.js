// Aset episode In this town: semua masalah dirapatkan.
export default ({ aset, PEGANG, SKALA, PEMERAN, UK, gelap, terang }) => {
  PEMERAN.pejabat = { n: 'Pejabat rapat', baju: 'kemeja', warna: '#5a4a7a', wc: '#3d3154', dasi: '#d8b832', rambut: 'cepak', wr: '#2f2a35' };
  PEMERAN.pejabat2 = { n: 'Pejabat rapat 2', baju: 'kemeja', warna: '#8a6a44', wc: '#5c452a', dasi: '#2e6b4f', rambut: 'klimis', wr: '#2f2a35' };
  PEMERAN.teman = { n: 'Teman narator', baju: 'kaos', warna: '#3f9f6f', wc: '#2c7350', rambut: 'cepak', wr: '#2f2a35' };

  // Meja rapat panjang: taplak hijau, berkas, mic, gelas, papan nama.
  aset('meja_rapat', { n: 'Meja rapat panjang', k: 'furnitur/meja', tag: 'meja rapat panjang kantor meeting berkas mic', o: { L: 2.6 },
    tab: (o) => [[0, 0, o.L, .7, .62]], titik: { atas: [0, UK.meja + .04, 0, 0], kiri: [-.8, UK.meja + .04, .1, 0], kanan: [.8, UK.meja + .04, .1, 0], depan: [0, 0, .85, 180] } }, (k, o) => {
    k.kotak(0, UK.meja, 0, o.L, .05, .72, 'kayu', '#7a5230', { r: .015 });
    k.siku(0, UK.meja + .03, 0, o.L * .97, .012, .68, 'kain', '#2e6b4f');
    k.siku(0, UK.meja - .1, .355, o.L * .97, .22, .008, 'kain', '#2e6b4f');
    for (const x of [-1, 1]) for (const z of [-.28, .28]) k.siku(x * (o.L / 2 - .1), .27, z, .07, .54, .07, 'kayu', '#5f3f24');
    for (let i = 0; i < 5; i++) { const x = -o.L / 2 + .35 + i * (o.L - .7) / 4;
      k.kotak(x, UK.meja + .055, -.12, .3, .035, .22, 'kertas', '#f4f1e6', { r: .008, ry: (i % 2 ? .12 : -.09) });
      k.siku(x, UK.meja + .075, -.12, .26, .004, .03, 'kertas', '#9db8d8', { ry: (i % 2 ? .12 : -.09) });
      k.batang([x + .18, UK.meja + .04, -.05], [x + .12, UK.meja + .24, .06], .008, 'logam', '#3a3f46', { n: 8 });
      k.bola(x + .11, UK.meja + .26, .07, .028, 'plastik', '#22262c', { n: 12, m: 10 });
      k.tabung(x - .22, UK.meja + .09, .14, .032, .028, .1, 'kaca', '#cfe8f2', { n: 14 });
      k.kotak(x, UK.meja + .09, .3, .26, .07, .02, 'kayu', '#8a5a34', { r: .006, rx: -.25 });
    }
  });

  // Kucing notulen: tidur melingkar di atas tumpukan berkas, ekor ayun, telinga.
  aset('kucing_notulen', { n: 'Kucing notulen tidur', k: 'hewan/peliharaan', tag: 'kucing tidur berkas notulen kantor cat sleeping papers', o: { warna: '#e8a45a' },
    tab: [], titik: { depan: [0, 0, .7, 180] } }, (k, o) => {
    const c = o.warna;
    for (let i = 0; i < 4; i++) k.kotak((i % 2 ? .03 : -.02), .02 + i * .022, (i % 3 - 1) * .02, .52, .02, .38, 'kertas', i ? '#f4f1e6' : '#e8e2d2', { r: .006, ry: (i - 1.5) * .07 });
    k.bola(0, .16, -.02, [.2, .09, .17], 'kain', c, { n: 24, m: 16 });
    k.bola(.15, .15, .1, [.1, .085, .1], 'kain', c, { n: 20, m: 14 });
    for (const q of [-1, 1]) {
      k.kerucut(.15 + q * .06, .245, .06, .035, .07, 10, 'kain', c);
      k.bola(.15 + q * .045, .16, .19, [.028, .006, .01], 'polos', '#4a2c14', { n: 10, m: 6 });
      k.bola(-.1 + q * .09, .11, .14, [.05, .035, .09], 'kain', terang(c, .25), { n: 14, m: 10 });
    }
    k.bola(.15, .13, .195, .014, 'polos', '#d87a8a', { n: 10, m: 8 });
    for (let i = 0; i < 3; i++) k.bola(-.08 + i * .09, .235, -.06, [.035, .012, .13], 'kain', gelap(c, .25), { n: 12, m: 8 });
    k.bagian('ayunEkor', { poros: [-.18, .14, -.1], sumbu: 'y', dari: -18, ke: 18, laju: 1.6 }, () => {
      k.pipa([[0, 0, 0], [-.16, -.02, -.06], [-.26, .03, .06], [-.24, .1, .16]], .026, 'kain', c, { n: 20, nr: 8 });
      k.bola(-.24, .11, .17, .032, 'kain', terang(c, .3), { n: 12, m: 10 });
    });
  });

  // Lubang jalan: aspal retak, kawah gelap, gundukan tanah, kerucut.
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

  // Spanduk lubang dengan teks persis.
  aset('spanduk_lubang', { n: 'Spanduk lubang dalam pembahasan', k: 'jalan/papan', tag: 'spanduk hati-hati lubang dalam pembahasan banner', o: { teks: 'HATI-HATI|LUBANG DALAM PEMBAHASAN' },
    tab: [[0, 0, 2.2, .12, 1.2]], titik: { depan: [0, 0, .8, 180] } }, (k, o) => {
    for (const q of [-1, 1]) k.tabung(q * 1.05, .75, 0, .035, .035, 1.5, 'kayu', '#8a5a34', { n: 10 });
    k.kotak(0, 1.12, 0, 2.25, .78, .035, 'kain', '#f6f1de', { r: .02 });
    k.siku(0, 1.47, .021, 2.25, .09, .006, 'kain', '#d8322a');
    k.siku(0, .77, .021, 2.25, .09, .006, 'kain', '#d8322a');
    k.papanNama(0, 1.12, .03, 1.95, .58, { teks: o.teks, bg: '#f6f1de', warna: '#b02020' });
  });

  // Papan nama lubang (dikasih nama).
  aset('papan_nama_lubang', { n: 'Papan nama lubang', k: 'jalan/papan', tag: 'papan nama lubang sign name', o: { teks: 'LUBANG|RESMI' },
    tab: [], titik: { depan: [0, 0, .6, 180] } }, (k, o) => {
    k.tabung(0, .35, 0, .03, .03, .7, 'kayu', '#8a5a34', { n: 10 });
    k.kotak(0, .82, 0, .78, .42, .04, 'kayu', '#6b4a2e', { r: .015 });
    k.papanNama(0, .82, .03, .7, .34, { teks: o.teks, bg: '#f6f1de', warna: '#4a2c14' });
  });

  // Tumpukan sampah: karung, kardus, botol, kulit pisang.
  aset('tumpukan_sampah', { n: 'Tumpukan sampah', k: 'jalan/sampah', tag: 'sampah menumpuk karung kardus trash pile', o: {},
    tab: [[0, 0, .9, .8, .8]], titik: { depan: [0, 0, .8, 180] } }, (k) => {
    k.bola(-.18, .3, 0, [.34, .3, .3], 'plastik', '#2e2e34', { n: 18, m: 14 });
    k.bola(.24, .24, .08, [.28, .24, .26], 'plastik', '#3d4a3a', { n: 18, m: 14 });
    k.bola(.02, .52, -.06, [.3, .22, .28], 'plastik', '#26262c', { n: 18, m: 14 });
    k.kotak(-.42, .18, .22, .42, .34, .36, 'kardus', '#b98a58', { r: .02, ry: .4, rz: .12 });
    k.kotak(.44, .14, -.18, .36, .26, .3, 'kardus', '#a87c4e', { r: .02, ry: -.3 });
    for (let i = 0; i < 5; i++) k.tabung(-.3 + i * .16, .68 + (i % 2) * .06, .12 - (i % 3) * .1, .035, .03, .16, 'kaca', i % 2 ? '#7cc4a8' : '#a8d8e8', { n: 10, rz: (i - 2) * .35 });
    k.pipa([[.3, .72, .2], [.42, .6, .28], [.5, .48, .24]], .022, 'plastik', '#f2c832', { n: 12, nr: 6 });
    k.pipa([[.3, .72, .2], [.2, .58, .3], [.16, .46, .26]], .022, 'plastik', '#f2c832', { n: 12, nr: 6 });
    for (let i = 0; i < 6; i++) k.bola(-.45 + i * .18, .05, .42 - (i % 2) * .14, .055, 'kertas', '#e8e2d2', { n: 10, m: 8 });
  });

  // Air banjir: permukaan beriak, bisa digeser naik lewat gerak (y).
  aset('air_banjir', { n: 'Air banjir', k: 'alam/air', tag: 'banjir air naik flood water', o: { L: 6, D: 4 },
    tab: [], titik: { tengah: [0, 0, 0, 0] } }, (k, o) => {
    k.siku(0, .02, 0, o.L, .04, o.D, 'kaca', '#5a8ab0');
    for (let i = 0; i < 14; i++) { const x = -o.L / 2 + .4 + (i * 1.37) % (o.L - .8), z = -o.D / 2 + .3 + (i * .83) % (o.D - .6);
      k.bagian('ayunRiak' + i, { poros: [x, .05, z], sumbu: 'z', dari: -4, ke: 4, laju: 1.4 + (i % 3) * .4 }, () =>
        k.siku(0, 0, 0, .42, .012, .05, 'kaca', '#bfe0f2')); }
  });

  // Kotak snack rapat.
  aset('kotak_snack', { n: 'Kotak snack rapat', k: 'makanan/kotak', tag: 'snack kotak rapat kue snack box', o: {},
    tab: [], titik: { atas: [0, .12, 0, 0] } }, (k) => {
    k.kotak(0, .055, 0, .34, .11, .24, 'kardus', '#f4f1e6', { r: .015 });
    k.siku(0, .115, 0, .35, .012, .25, 'kain', '#d8322a');
    k.papanNama(0, .06, .125, .28, .08, { teks: 'SNACK', bg: '#ffffff', warna: '#b02020' });
  });
  PEGANG.kotak_snack = { klip: 'bawa', pos: [0, -.05, .12], tegak: 1 };
  SKALA.kotak_snack = 1;
};
