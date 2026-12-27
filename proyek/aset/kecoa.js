// Aset proyek promosi rentokil.id: kecoa, kapsul telur, celah gelap, saluran kebanjiran,
// jejak bakteri, kaleng semprot, sandal, papan Rentokil, pemeran RT/Sari/Ibu/teknisi.
export default ({ aset, PEGANG, SKALA, PEMERAN, gelap, terang, campur }) => {
  const { PI, sin, cos } = Math;

  const badanKecoa = (k, c, s = 1) => {
    // badan oval bersegmen, kepala di +z
    k.bola(0, .07 * s, -.03 * s, [.082 * s, .048 * s, .165 * s], 'plastik', c, { n: 24, m: 16 });
    for (let i = 0; i < 4; i++) k.bola(0, .078 * s, (-.12 + i * .055) * s, [(.076 - i * .005) * s, .046 * s, .013 * s], 'plastik', gelap(c, .22), { n: 20, m: 12 });
    k.batang([0, .112 * s, -.17 * s], [0, .115 * s, .08 * s], .006 * s, 'plastik', gelap(c, .35), { n: 5 });
    k.bola(0, .085 * s, .115 * s, [.078 * s, .045 * s, .062 * s], 'plastik', terang(c, .18), { n: 22, m: 14 }); // perisai dada
    k.bola(0, .07 * s, .185 * s, [.04 * s, .036 * s, .04 * s], 'plastik', gelap(c, .35), { n: 18, m: 12 }); // kepala
    for (const q of [-1, 1]) k.bola(q * .026 * s, .088 * s, .212 * s, .011 * s, 'polos', '#1a1008', { n: 10, m: 8 });
  };
  const kakiKecoa = (k, c, s = 1) => {
    for (const [nm, zs] of [['langkahA', [.1, -.02, -.13]], ['langkahB', [.04, -.08, -.16]]])
      k.bagian(nm, { poros: [0, .06 * s, 0], laju: 9 }, () => {
        for (const q of [-1, 1]) for (const z of zs) {
          k.batang([q * .055 * s, .05 * s, z * s], [q * .115 * s, .075 * s, (z + (z > 0 ? .04 : -.03)) * s], .0065 * s, 'plastik', gelap(c, .3), { n: 6 });
          k.batang([q * .115 * s, .075 * s, (z + (z > 0 ? .04 : -.03)) * s], [q * .145 * s, .004 * s, (z + (z > 0 ? .08 : -.07)) * s], .005 * s, 'plastik', gelap(c, .4), { n: 6 });
        }
      });
  };
  const antenaKecoa = (k, c, s = 1) => {
    k.bagian('ayunAntena', { poros: [0, .09 * s, .2 * s], sumbu: 'y', dari: -14, ke: 14, laju: 3.2 }, () => {
      for (const q of [-1, 1]) k.pipa([[q * .018 * s, 0, 0], [q * .07 * s, .05 * s, .14 * s], [q * .13 * s, .03 * s, .3 * s], [q * .17 * s, -.02 * s, .42 * s]], .0045 * s, 'plastik', gelap(c, .35), { n: 22, nr: 5 });
    });
  };

  // Kecoa latar: flat sederhana (siluet pipih + kaki garis), tetap bergerak.
  // Yang 3D detail hanya kecoa yang disorot kamera (terbang Pak RT/Bu RT, dikejar Sari, macro).
  const kecoaSederhana = (k, c, s = 1, terbang = 0) => {
    const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; pts.push([sin(a) * .085 * s, cos(a) * .2 * s]); }
    k.di(0, .035 * s, -.02 * s, () => k.bentuk(0, 0, 0, pts, .012 * s, 'plastik', c, { rx: PI / 2 }), {});
    k.bola(0, .04 * s, .185 * s, [.042 * s, .018 * s, .042 * s], 'plastik', gelap(c, .3), { n: 14, m: 8 });
    for (const [nm, zs] of [['langkahA', [.1, -.02, -.13]], ['langkahB', [.04, -.08, -.16]]])
      k.bagian(nm, { poros: [0, .03 * s, 0], laju: 9 }, () => {
        for (const q of [-1, 1]) for (const z of zs)
          k.batang([q * .05 * s, .03 * s, z * s], [q * .14 * s, .004 * s, (z + (z > 0 ? .07 : -.06)) * s], .005 * s, 'plastik', gelap(c, .35), { n: 5 });
      });
    antenaKecoa(k, c, s);
    if (terbang) for (const q of [-1, 1]) k.bagian('kepak' + (q > 0 ? 'R' : 'L'), { poros: [q * .03, .06, .05], sumbu: 'z', dari: q * 52, ke: q * -14, laju: 17 }, () =>
      k.bentuk(0, 0, 0, [[0, .02], [q * .2, .06], [q * .3, -.08], [q * .16, -.2], [q * .03, -.14]], .003, 'kaca', '#e3c493', { rx: PI / 2 }));
  };

  aset('kecoa', { n: 'Kecoa', k: 'hewan/serangga', tag: 'kecoa cockroach hama dapur saluran terbang ngungsi', o: { warna: '#7a3b1e', terbang: 0, sederhana: 0 }, tab: [], titik: { depan: [0, 0, .55, 180] } }, (k, o) => {
    const c = o.warna;
    if (o.sederhana) { kecoaSederhana(k, c, 1, o.terbang); return; }
    badanKecoa(k, c); kakiKecoa(k, c); antenaKecoa(k, c);
    if (o.terbang) {
      for (const q of [-1, 1]) k.bagian('kepak' + (q > 0 ? 'R' : 'L'), { poros: [q * .03, .115, .06], sumbu: 'z', dari: q * 58, ke: q * -18, laju: 17 }, () => {
        k.bentuk(0, 0, 0, [[0, .02], [q * .16, .1], [q * .3, .02], [q * .32, -.14], [q * .18, -.24], [q * .04, -.18]], .004, 'kaca', '#e3c493', { rx: PI / 2 });
        k.batang([0, .004, 0], [q * .28, .004, -.16], .005, 'plastik', gelap(c, .2), { n: 5 });
      });
    } else {
      for (const q of [-1, 1]) k.bola(q * .038, .112, -.05, [.044, .014, .14], 'plastik', terang(c, .22), { n: 18, m: 10, ry: q * .1 }); // sayap terlipat
    }
  });

  aset('kapsul_telur', { n: 'Kapsul telur kecoa', k: 'hewan/serangga', tag: 'kapsul telur kecoa ootheca anak celah gelap', o: { warna: '#8a4a26', anak: 6 }, tab: [], titik: { depan: [0, 0, .5, 180] } }, (k, o) => {
    const c = o.warna;
    // kapsul jauh lebih kecil dari kecoa dewasa (panjang ~0,12 satuan), anak mungil di sekitarnya
    k.bola(0, .026, 0, [.024, .026, .062], 'plastik', c, { n: 26, m: 18 });
    for (let i = 0; i < 7; i++) k.cincin(0, .026, -.047 + i * .0155, .021, .0016, 'plastik', gelap(c, .3), { n: 24 });
    k.bola(0, .028, .056, [.019, .021, .012], 'plastik', terang(c, .15), { n: 18, m: 12 });
    for (let i = 0; i < o.anak; i++) {
      const a = i / o.anak * PI * 2 + .5, x = cos(a) * .09, z = sin(a) * .115;
      k.di(x, 0, z, () => { badanKecoa(k, '#a86a3a', .17); kakiKecoa(k, '#a86a3a', .17); antenaKecoa(k, '#a86a3a', .17); }, { ry: -a + PI / 2 });
    }
  });

  aset('celah_gelap', { n: 'Celah gelap sarang kecoa', k: 'rumah/celah', tag: 'celah gelap sarang kecoa lemari dinding retak', o: { dinding: '#e8dcc8' }, tab: [[0, -.25, 1.5, .5, 1.6]], titik: { depan: [0, 0, .9, 180], celah: [0, .45, .1, 0] } }, (k, o) => {
    const w = o.dinding;
    k.kotak(0, .8, -.32, 1.5, 1.6, .1, 'tembok', '#241a12', { r: .01 }); // ruang gelap di belakang
    k.kotak(-.52, .8, -.12, .46, 1.6, .3, 'tembok', w, { r: .02 }).kotak(.52, .8, -.12, .46, 1.6, .3, 'tembok', gelap(w, .06), { r: .02 });
    k.kotak(0, 1.42, -.12, .62, .36, .3, 'tembok', w, { r: .02 }).kotak(0, .14, -.12, .62, .28, .3, 'tembok', gelap(w, .1), { r: .02 });
    for (const q of [-1, 1]) k.kotak(q * .28, .78, -.1, .05, 1.0, .34, 'kayu', '#6b4a2e', { r: .008 }); // kusen kayu celah
    k.kotak(0, .3, -.1, .62, .05, .34, 'kayu', '#7a5636', { r: .008 }).kotak(0, 1.26, -.1, .62, .05, .34, 'kayu', '#7a5636', { r: .008 });
    // mata + badan kecoa mengintip dari gelap
    for (const [x, y, s] of [[-.12, .62, .52], [.14, .95, .44], [.02, .45, .36]]) {
      k.di(x, y - .04, -.2, () => kecoaSederhana(k, '#4a2a16', s), {});
      for (const q of [-1, 1]) k.bola(x + q * .026 * s, y - .04 + .088 * s, -.2 + .212 * s, .007, 'polos', '#ffd98a', { n: 8, m: 6, em: 1.15 });
    }
    k.di(-.13, .28, -.14, () => { k.bola(0, .026, 0, [.024, .026, .052], 'plastik', '#8a4a26', { n: 20, m: 14 }); for (let i = 0; i < 6; i++) k.cincin(0, .026, -.04 + i * .016, .022, .0025, 'plastik', '#5f3016', { n: 20 }); }, { ry: .5 });
    k.cahaya(0, .8, .25, '#ffca7a', .35, 1.6);
  });

  aset('saluran_banjir', { n: 'Saluran air kebanjiran', k: 'kampung/saluran', tag: 'saluran air got banjir drainase pipa kotor kecoa ngungsi', o: { air: .3 }, tab: [[0, 0, 2.6, 1.3, .75]], titik: { depan: [0, 0, 1.3, 180], tepi: [1.05, .62, .3, -90] } }, (k, o) => {
    k.kotak(0, .09, 0, 2.6, .18, 1.3, 'beton', '#9a968c', { r: .02 });
    k.kotak(0, .42, -.56, 2.6, .66, .18, 'beton', '#a39e92', { r: .02 }).kotak(0, .26, .56, 2.6, .34, .18, 'beton', '#b5b0a4', { r: .02 });
    for (const q of [-1, 1]) k.kotak(q * 1.24, .42, 0, .14, .66, .95, 'beton', '#a8a397', { r: .02 });
    k.kotak(0, o.air, 0, 2.34, .05, .94, 'kaca', '#3f7f8f', {}); // permukaan air naik
    k.kotak(0, o.air - .09, 0, 2.34, .14, .94, 'polos', '#2c4a44', {});
    for (let i = 0; i < 5; i++) k.bagian('putarRiak' + i, { poros: [-.9 + i * .45, o.air + .03, (i % 2 ? .22 : -.2)], sumbu: 'y', laju: .8 + i * .23 }, () =>
      k.cincin(.07, 0, 0, .09, .008, 'polos', '#cfe8ea', { rx: PI / 2, n: 22 }));
    // pipa masuk + sampah hanyut
    k.tabung(-1.05, .58, -.3, .13, .13, .5, 'besi', '#7d8a90', { rz: PI / 2, n: 20 }).tabung(-.82, .58, -.3, .115, .115, .04, 'polos', '#1e2a2c', { rz: PI / 2, n: 20 });
    k.pipa([[-.82, .52, -.3], [-.7, .4, -.28], [-.62, o.air + .02, -.24]], .035, 'airjatuh', '#a9d4de', { n: 16, nr: 7 });
    for (const [x, z, c] of [[-.3, .18, '#c94a3a'], [.35, -.25, '#e8e2d2'], [.8, .15, '#5a8a4a'], [.05, -.05, '#d8a03a']])
      k.kotak(x, o.air + .035, z, .16, .025, .11, 'plastik', c, { r: .01, ry: x * 2 });
    k.bola(.62, o.air + .05, .3, .055, 'plastik', '#e8eef0', { n: 14, m: 10 }); // botol hanyut
    // kecoa kabur di tepi saluran
    k.di(1.02, .75, .3, () => kecoaSederhana(k, '#7a3b1e', .52), { ry: -1.2 });
    k.di(-.55, .75, .56, () => kecoaSederhana(k, '#8a4a26', .44), { ry: 2.6 });
  });

  aset('jejak_bakteri', { n: 'Jejak kaki kecoa + bakteri', k: 'rumah/jejak', tag: 'jejak kaki kecoa bakteri kuman meja alat makan kotor', o: { n: 7 }, lantai: 0, tab: [], titik: { depan: [0, 0, .5, 180] } }, (k, o) => {
    for (let i = 0; i < o.n; i++) {
      const x = -.45 + i * .15, z = sin(i * 1.1) * .09;
      for (const q of [-1, 1]) k.bola(x + q * .035, .006, z + (i % 2) * .03, [.02, .006, .032], 'polos', '#4a3220', { n: 10, m: 6 });
      // bakteri batang hijau + flagela
      const bx = x + .05, bz = z - .1;
      k.batang([bx - .035, .018, bz], [bx + .035, .018, bz + .02], .017, 'plastik', '#57b84a', { n: 10 });
      k.bola(bx - .035, .018, bz, .017, 'plastik', '#57b84a', { n: 10, m: 8 }).bola(bx + .035, .018, bz + .02, .017, 'plastik', '#57b84a', { n: 10, m: 8 });
      for (let j = 0; j < 4; j++) k.pipa([[bx - .03 + j * .02, .018, bz], [bx - .045 + j * .02, .03, bz - .045], [bx - .02 + j * .02, .012, bz - .075]], .0035, 'plastik', '#3f9440', { n: 10, nr: 4 });
      k.bola(bx + .07, .014, bz + .06, .013, 'plastik', '#8fd45a', { n: 10, m: 8 });
    }
  });

  aset('kaleng_semprot', { n: 'Kaleng semprot serangga', k: 'benda/alat', tag: 'kaleng semprot aerosol serangga kecoa spray', o: { warna: '#2f9ad8', semprot: 1 }, lantai: 0, aoJauh: .2, pegangY: .05, tab: [] }, (k, o) => {
    k.tabung(0, 0, 0, .034, .034, .17, 'logam', o.warna, { n: 22 });
    k.tabung(0, -.01, 0, .0355, .0355, .09, 'kertas', '#ffffff', { n: 22 });
    k.tabung(0, -.01, 0, .036, .036, .028, 'kertas', '#d8322a', { n: 22 });
    k.tabung(0, .095, 0, .03, .018, .03, 'logam', '#c9d2d8', { n: 18 });
    k.kotak(0, .125, .012, .026, .028, .045, 'plastik', '#2a2c34', { r: .006 });
    k.bola(0, .128, .037, .007, 'plastik', '#e8eef0', { n: 8, m: 6 });
    if (o.semprot) {
      for (const [b, r] of [[0, .02], [.8, .009], [-.8, .009], [.4, .012], [-.4, .012]]) {
        const L = []; for (let i = 0; i <= 10; i++) { const u = i / 10; L.push([b * u * .24, .128 + .06 * u - .24 * u * u, .04 + 1.15 * u]); }
        k.pipa(L, r, 'airjatuh', '#eef6f8', { n: 20, nr: 6 });
      }
      for (let i = 0; i < 22; i++) { const u = .3 + .7 * k.r(); k.bola((k.r() - .5) * .3 * u, .128 + .05 * u - .22 * u * u + (k.r() - .5) * .1, .04 + 1.05 * u, .007 + k.r() * .012, 'airjatuh', '#ffffff', { n: 7, m: 5 }); }
    }
  });
  PEGANG.kaleng_semprot = { klip: 'semprot', pos: [0, 0, 0], tegak: 1 };

  aset('sandal', { n: 'Sandal jepit', k: 'benda/alas kaki', tag: 'sandal jepit alas kaki tetangga flip flop', o: { warna: '#3f8fd0', basah: 0 }, tab: [], titik: { depan: [0, 0, .4, 180] } }, (k, o) => {
    for (const q of [-1, 1]) k.di(q * .09, 0, 0, () => {
      k.bola(0, .018, 0, [.055, .018, .13], 'karet', o.warna, { n: 20, m: 12 });
      k.bola(0, .032, 0, [.048, .01, .12], 'karet', terang(o.warna, .2), { n: 18, m: 10 });
      k.pipa([[0, .04, .1], [-.035, .075, .03], [-.045, .04, -.02]], .008, 'karet', gelap(o.warna, .25), { n: 14, nr: 6 });
      k.pipa([[0, .04, .1], [.035, .075, .03], [.045, .04, -.02]], .008, 'karet', gelap(o.warna, .25), { n: 14, nr: 6 });
      if (o.basah) for (let i = 0; i < 7; i++) k.bola((k.r() - .5) * .07, .045, (k.r() - .5) * .18, .009 + k.r() * .008, 'kaca', '#bfe4f2', { n: 8, m: 6 });
    }, { ry: q * .14 });
  });

  aset('papan_rentokil', { n: 'Papan logo Rentokil.id', k: 'properti/papan', tag: 'rentokil logo papan cta promosi', o: { teks: 'Rentokil.id' }, tab: [[0, 0, 1.7, .25, 1.5]], titik: { depan: [0, 0, 1.1, 180] } }, (k, o) => {
    for (const q of [-1, 1]) k.kotak(q * .68, .42, -.06, .07, .84, .07, 'kayu', '#6b4a2e', { r: .012 });
    k.kotak(0, 1.08, 0, 1.7, .92, .07, 'kayu', '#ffffff', { r: .03 });
    k.kotak(0, 1.08, -.045, 1.78, 1.0, .03, 'kayu', '#c8102e', { r: .03 });
    k.papanNama(0, 1.08, .038, 1.62, .84, (x, W, H) => {
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
      x.fillStyle = '#c8102e'; x.beginPath(); x.arc(W * .5, H * .34, H * .27, 0, 7); x.fill();
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(W * .5, H * .34, H * .19, 0, 7); x.fill();
      x.fillStyle = '#c8102e'; x.beginPath(); x.arc(W * .5, H * .34, H * .11, 0, 7); x.fill();
      x.fillStyle = '#1c1c22'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `800 ${H * .3}px BalooDua`; x.fillText(o.teks, W * .5, H * .8);
    }, { px: 1400, key: 'rentokil' + o.teks });
  });

  aset('tangki_semprot', { n: 'Tangki semprot punggung teknisi', k: 'benda/alat', tag: 'tangki semprot punggung teknisi pest control sprayer', o: { warna: '#c8102e' }, tab: [[0, 0, .42, .3, .62]], titik: { depan: [0, 0, .6, 180] } }, (k, o) => {
    k.kotak(0, .34, 0, .4, .56, .24, 'plastik', '#e8eaec', { r: .05 });
    k.kotak(0, .34, .125, .34, .44, .02, 'plastik', o.warna, { r: .03 });
    k.tabung(0, .68, 0, .07, .07, .08, 'plastik', '#2a2c34', { n: 16 });
    k.pipa([[.16, .55, .05], [.34, .45, .16], [.36, .2, .3]], .016, 'karet', '#2a2c34', { n: 20, nr: 7 });
    k.batang([.36, .2, .3], [.38, .12, .52], .011, 'logam', '#c9d2d8', { n: 8 });
    for (const q of [-1, 1]) k.pipa([[q * .13, .58, -.13], [q * .2, .34, -.2], [q * .13, .12, -.13]], .018, 'kain', '#3a3d44', { n: 16, nr: 6 });
  });

  aset('papan_tutup', { n: 'Papan penutup celah', k: 'rumah/papan', tag: 'papan tutup celah kayu board', o: { warna: '#a8763e' }, tab: [[0, 0, .72, .12, 1.15]], titik: { depan: [0, 0, .6, 180] } }, (k, o) => {
    for (let i = 0; i < 4; i++) k.kotak(-.27 + i * .18, .56, 0, .17, 1.12, .035, 'papan', i % 2 ? o.warna : gelap(o.warna, .12), { r: .008 });
    for (const y of [.18, .94]) k.kotak(0, y, .028, .7, .09, .025, 'kayu', gelap(o.warna, .3), { r: .008 });
    for (const x of [-.28, .28]) for (const y of [.18, .94]) k.bola(x, y, .045, .014, 'logam', '#c9d2d8', { n: 10, m: 8 });
  });

  PEMERAN.pak_rt = { n: 'Pak RT', tag: 'pak rt ketua rukun tetangga', baju: 'kemeja', warna: '#3f7f5a', wc: '#2c5c40', rambut: 'klimis', wr: '#2f2a35', kumis: '#2f2a35', topi: 'peci', wt: '#1f1c24' };
  PEMERAN.bu_rt = { n: 'Bu RT', tag: 'bu rt istri ketua rt', baju: 'blus', warna: '#8f5fb8', wc: '#6a4290', topi: 'kerudung', wt: '#e8d8f2', rok: '#4a3560' };
  PEMERAN.sari = { n: 'Sari adik kecil', tag: 'sari adik anak perempuan', baju: 'kaos', warna: '#ff8fa3', wc: '#d85a78', rambut: 'kuncir', wr: '#2f2a35', skala: .76 };
  PEMERAN.ibu_rumah = { n: 'Ibu tenang', tag: 'ibu mama emak tenang', baju: 'blus', warna: '#2f8f86', wc: '#1f6a64', topi: 'kerudung', wt: '#f2e3c8', rok: '#5a4632' };
  PEMERAN.teknisi_rentokil = { n: 'Teknisi Rentokil', tag: 'teknisi rentokil pest control seragam merah', baju: 'kemeja', warna: '#c8102e', wc: '#6a6f76', rambut: 'cepak', wr: '#2f2a35', topi: 'topi', wt: '#c8102e' };
};
