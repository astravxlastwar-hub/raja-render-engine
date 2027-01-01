// Episode 2 Bali in the Details "The Monkey Price" — aset proyek saja.
// Monyet, pura, penjor, meru, canang, hp, buku, pena, uang pakai ulang database.
// Yang dibuat di sini hanya yang belum ada: dunia tebing Uluwatu + props negosiasi.
export default ({ aset, dunia, PEGANG, SKALA, campur, gelap, terang }) => {
  const K = (id, m, f) => aset(id, { lantai: 0, aoJauh: .2, pegangY: .04, ...m }, f);

  // ---- props kecil (titik pegang = asal, depan = +z, dibuat agak besar biar terbaca) ----
  K('kacamata_hitam', { n: 'Kacamata hitam', k: 'benda/kacamata', tag: 'kacamata hitam sunglasses glasses mata' }, (k) => {
    for (const s of [-1, 1]) {
      k.kotak(s * .052, 0, 0, .088, .068, .012, 'plastik', '#17181e', { r: .02, g: .06 });
      k.siku(s * .052, .004, .007, .07, .05, .002, 'kaca', '#2e4a5e', { em: .55 });
      k.siku(s * .04, .018, .009, .045, .009, .001, 'polos', '#bfe8ff', { rz: -.5, em: 1.1 });
      // tangkai lipat ke belakang
      k.batang([s * .098, .022, -.004], [s * .1, .02, -.11], .006, 'plastik', '#17181e', { n: 8 });
      k.batang([s * .1, .02, -.11], [s * .085, -.012, -.13], .005, 'plastik', '#17181e', { n: 8 });
    }
    k.batang([-.014, .018, .002], [.014, .018, .002], .006, 'plastik', '#17181e', { n: 8 });
    k.siku(0, .034, 0, .2, .009, .01, 'plastik', '#26262e');
  });
  K('pisang', { n: 'Pisang', k: 'benda/makanan', tag: 'pisang banana buah monyet snack' }, (k) => {
    k.pipa([[-.09, -.05, 0], [-.05, .015, 0], [.01, .045, 0], [.07, .03, 0], [.1, -.015, 0]], .026, 'makanan', '#f7c948', { n: 24 });
    k.pipa([[-.09, -.045, .018], [-.04, .02, .02], [.02, .048, .018], [.075, .032, .014]], .008, 'makanan', '#e8a91c', { n: 18 });
    for (const [x, y] of [[-.055, .008], [0, .04], [.055, .036]]) k.bola(x, y, .024, [.012, .008, .004], 'makanan', '#8a5a2a', { n: 8 });
    k.batang([-.09, -.05, 0], [-.115, -.085, 0], .011, 'kayu', '#6f7a2e', { n: 8 });
    k.bola(.102, -.018, 0, .012, 'makanan', '#5a3a22', { n: 8 });
  });
  K('mangga', { n: 'Mangga', k: 'benda/makanan', tag: 'mangga mango buah snack' }, (k) => {
    k.bola(0, 0, 0, [.055, .068, .05], 'makanan', '#f2a03c', { n: 20, m: 14 });
    k.bola(-.018, .02, .032, [.04, .05, .028], 'makanan', '#f7c948', { n: 16 });
    k.bola(.026, -.028, .03, [.032, .04, .024], 'makanan', '#e86a3a', { n: 14 });
    k.batang([0, .062, 0], [.012, .09, 0], .006, 'kayu', '#6f7a2e', { n: 8 });
    k.bola(.045, .082, 0, [.04, .008, .016], 'daun', '#4f9a3f', { n: 10, rz: -.35 });
  });
  K('telur_rebus', { n: 'Telur', k: 'benda/makanan', tag: 'telur egg rebus snack' }, (k) => {
    k.bubut(0, -.045, 0, [[0, 0], [.03, .004], [.042, .03], [.04, .062], [.028, .092], [.012, .108], [0, .112]], 'makanan', '#f3e2c8', { n: 22 });
    k.bola(-.014, .028, .03, [.016, .026, .014], 'makanan', '#fff6e6', { n: 12 });
  });
  K('topi_jerami', { n: 'Topi jerami turis', k: 'benda/topi', tag: 'topi jerami hat straw turis driver' }, (k) => {
    k.tabung(0, 0, 0, .145, .145, .014, 'rumbia', '#e8c87a', { n: 28 });
    k.tabung(0, .06, 0, .09, .068, .115, 'rumbia', '#dcb45e', { n: 24 });
    k.tabung(0, .014, 0, .098, .098, .028, 'kain', '#c8322e', { n: 24 });
    k.bola(0, .12, 0, [.068, .02, .068], 'rumbia', '#e8c87a', { n: 18 });
  });
  K('dompet', { n: 'Dompet', k: 'benda/uang', tag: 'dompet wallet uang kartu' }, (k) => {
    k.kotak(0, 0, 0, .13, .095, .028, 'kulit', '#6b3a22', { r: .012, g: .12 });
    k.siku(0, 0, .015, .118, .082, .002, 'kulit', '#8a5a34');
    k.siku(-.03, .058, -.002, .07, .045, .004, 'kertas', '#8fc48a', { rz: .18 });
    k.siku(.028, .06, .004, .062, .04, .004, 'kertas', '#7aa8d8', { rz: -.14 });
    k.siku(0, -.026, .017, .09, .008, .002, 'polos', '#e8c98a');
  });
  K('tas_zip', { n: 'Tas selempang zip', k: 'benda/tas', tag: 'tas zip resleting bag selempang' }, (k) => {
    k.kotak(0, 0, 0, .27, .3, .13, 'kain', '#2f6f5a', { r: .045, g: .16 });
    k.kotak(0, -.07, .072, .2, .14, .045, 'kain', '#26594a', { r: .03, g: .16 });
    // resleting melintang + kepala zip besar terbaca
    k.siku(0, .105, .068, .24, .018, .008, 'plastik', '#1e2a26');
    for (let i = 0; i < 11; i++) k.siku(-.105 + i * .021, .105, .074, .01, .012, .004, 'logam', '#c9d2d8');
    k.kotak(.085, .082, .078, .03, .045, .012, 'logam', '#e8b23a', { r: .006, rz: .25 });
    k.pipa([[-.1, .14, -.02], [-.13, .34, -.03], [.05, .46, -.03], [.16, .3, -.02]], .013, 'kain', '#1e2a26', { n: 20 });
    k.siku(0, -.07, .097, .16, .012, .004, 'polos', '#f2c93a');
  });
  PEGANG.kacamata_hitam = { klip: 'pegang', pos: [0, -.01, .03] };
  PEGANG.pisang = { klip: 'pegang', pos: [0, -.02, .03] };
  PEGANG.mangga = { klip: 'pegang', pos: [0, -.03, .03] };
  PEGANG.telur_rebus = { klip: 'pegang', pos: [0, -.02, .03] };
  PEGANG.topi_jerami = { klip: 'pegang', pos: [0, -.05, .04] };
  PEGANG.dompet = { klip: 'pegang', pos: [0, 0, .03] };
  PEGANG.tas_zip = { klip: 'tenteng', pos: [0, -.3, 0], tegak: 1 };
  SKALA.kacamata_hitam = 1.55; SKALA.pisang = 1.5; SKALA.mangga = 1.45;
  SKALA.telur_rebus = 1.5; SKALA.topi_jerami = 1.15; SKALA.dompet = 1.35; SKALA.tas_zip = 1.05;

  // ---- tembok batu tempat monyet duduk (atasnya rata, setinggi pinggang) ----
  aset('tembok_batu_uluwatu', { n: 'Tembok batu Uluwatu', k: 'pura/bangunan', tag: 'tembok batu wall uluwatu tebing monyet duduk stone',
    o: { L: 13, H: 1.0 }, tab: (o) => [[0, 0, o.L, .52, o.H]],
    titik: { atas: [0, 1.0, 0, 0], depan: [0, 0, .85, 180] } }, (k, o) => {
    const { L, H } = o;
    for (let row = 0; row < 4; row++) {
      const y = .13 + row * .22, off = row % 2 ? .34 : 0;
      for (let x = -L / 2 + .34 + off; x < L / 2 - .2; x += .68)
        k.siku(x + k.rr(-.015, .015), y, k.rr(-.012, .012), .64, .2, .46, 'andesit',
          campur('#9a958a', row % 2 ? '#7d786e' : '#b3aa9a', k.r() * .7), { r: .025, ry: k.rr(-.012, .012) });
    }
    for (let x = -L / 2 + .42; x < L / 2 - .2; x += .84)
      k.siku(x, H - .045, 0, .8, .09, .58, 'andesit', campur('#a8a298', '#8a8578', k.r() * .6), { r: .03 });
    for (const s of [-1, 1]) {
      k.kotak(s * (L / 2 - .18), H / 2, 0, .36, H + .08, .56, 'bata', '#a84f36', { r: .02 });
      k.bubut(s * (L / 2 - .18), H + .04, 0, [[.16, 0], [.19, .08], [.1, .2], [.13, .27], [0, .46]], 'andesit', '#9a958a', { n: 16 });
    }
    for (let i = 0; i < 26; i++) k.bola(k.rr(-L / 2 + .4, L / 2 - .4), k.rr(.08, .75), .245, [k.rr(.05, .13), k.rr(.03, .07), .018], 'lumut', campur('#5f7a3a', '#7a9a4a', k.r()), { n: 8, m: 6 });
  });

  // ---- tebing kapur + buih laut di bawah (lautnya sendiri lantai air dunia) ----
  aset('tebing_uluwatu', { n: 'Tebing kapur Uluwatu', k: 'alam/tebing', tag: 'tebing kapur cliff uluwatu laut sea limestone',
    tab: [] }, (k) => {
    for (let i = 0; i < 9; i++) {
      const z = -i * .42, y = -.35 - i * .46;
      for (let x = -11; x < 11; x += 1.55) {
        if (k.r() < .12) continue;
        k.siku(x + k.rr(-.2, .2), y + k.rr(-.12, .12), z + k.rr(-.1, .1), k.rr(1.3, 1.9), k.rr(.75, 1.15), .62,
          'pasirbatu', campur('#e2d4ba', i % 2 ? '#b8a888' : '#cbbd9e', k.r() * .75), { r: .09, ry: k.rr(-.07, .07), rz: k.rr(-.04, .04) });
      }
      if (i < 5) for (let j = 0; j < 7; j++) k.rimbun(k.rr(-9, 9), y + .42, z + .18, k.rr(.22, .42), campur('#4f7a34', '#7ab04a', k.r()), { det: 3 });
    }
    for (const sx of [-1, 1]) for (let i = 0; i < 7; i++)
      k.siku(sx * (6.2 + i * .85) + k.rr(-.15, .15), .25 + (i % 3) * .38, -1.15 - i * .3, k.rr(1.0, 1.5), k.rr(.8, 1.5), .8,
        'pasirbatu', campur('#e2d4ba', '#b8a888', k.r() * .7), { ry: k.rr(-.12, .12), rz: k.rr(-.06, .06) });
    // buih ombak di kaki tebing, bergerak pelan
    k.bagian('ayunBuih', { poros: [0, -4.02, -4.15], sumbu: 'z', dari: -1.2, ke: 1.2, laju: .55 }, () => {
      for (let i = 0; i < 16; i++) k.bola(-10.5 + i * 1.4 + k.rr(-.3, .3), k.rr(-.02, .05), k.rr(-.5, .35),
        [k.rr(.5, .95), .05, k.rr(.16, .3)], 'busa', '#ffffff', { n: 10, m: 6 });
    });
    for (let i = 0; i < 22; i++) k.bola(k.rr(-13, 13), -4.05, k.rr(-9.5, -5), [k.rr(.4, 1.1), .035, k.rr(.1, .2)], 'busa', '#eafcff', { n: 9, m: 5 });
  });

  // detail prosedural sekelas ep1: paving bervariasi, kerikil, kamboja jatuh, relief
  aset('detail_uluwatu', { n: 'Detail prosedural Uluwatu', k: 'pura/detail', tag: 'detail uluwatu paving kerikil kamboja procedural', tab: [],
    uap: [[-2.1, .34, -.9, .02, .8, '#e8e2d4'], [2.3, .3, -1.0, .016, .55, '#e8e2d4']] }, (k) => {
    for (let ix = 0; ix < 19; ix++) for (let iz = 0; iz < 7; iz++) {
      if (k.r() < .22) continue;
      k.siku(-7.2 + ix * .8 + k.rr(-.02, .02), .004 + k.r() * .004, -1.25 + iz * .62, .78, .008, .6, 'paving',
        campur('#c9bda6', k.r() < .5 ? '#a89a82' : '#e2d4ba', k.r() * .55), { ry: k.rr(-.012, .012) });
    }
    for (let i = 0; i < 110; i++) k.bola(k.rr(-7.5, 7.5), .012, k.rr(-1.3, 2.8), [k.rr(.018, .05), k.rr(.01, .022), k.rr(.018, .045)],
      'batu', campur('#8a8c90', '#55565e', k.r()), { n: 7, m: 5, ry: k.rr(0, 3) });
    for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1;
      k.bola(s * k.rr(2.2, 5.2), .014, k.rr(-1.3, 1.9), [k.rr(.04, .065), .013, k.rr(.03, .05)], 'kertas',
        ['#ffffff', '#ffe0ea', '#fff3b0'][i % 3], { n: 8, m: 5, ry: k.rr(0, 3) }); }
    for (const x of [-4.4, 4.4]) {
      k.cincin(x, 1.25, -3.02, .17, .034, 'ukir', '#c9963e', { n: 20, nr: 7 });
      k.bola(x, 1.25, -3.0, .055, 'ukir', '#e8c98a', { n: 10, m: 8 });
    }
  });

  dunia('uluwatu', { n: 'Pura Uluwatu di tebing', tag: 'uluwatu pura bali tebing laut monyet kera temple cliff monkey sea',
    cahaya: 'pagi', batas: [-7, -1.9, 7, 5.2], sfx: [], langkah: 'langkah_keras', bayang: 15,
    dasar: { mat: 'tanah', warna: '#8a7a5c', area: [-34, -16, 34, 18] },
    relief: (x, z) => { const t = Math.max(0, Math.min(1, (-z - 2.45) / 2.7)); const side = Math.max(0, Math.min(1, (10.5 - Math.abs(x)) / 3.5)); return -4.45 * t * t * (3 - 2 * t) * side; },
    lantai: [
      { mat: 'paving', area: [-11, -2.4, 11, 4.6], warna: '#c9bda6' },
      { mat: 'andesit', area: [-11, -1.95, 11, -1.35], warna: '#8f8a80' },
      { air: { warna: '#35a8c0', dalam: '#166b8a', arus: [.03, .04] }, area: [-70, -95, 70, -4.7], y: -4.12, surut: .04, dalam: 0 },
    ],
    isi: [
      ['tebing_uluwatu', 0, -2.35, 0, {}, 'tebing1'],
      ['tembok_batu_uluwatu', 0, -1.68, 0, { L: 13.5, H: 1.0 }, 'tembok1'],
      // pura di tanjung kiri-kanan, laut terbuka di tengah belakang tembok
      ['gapura_bentar', -4.95, -3.0, 30, { tinggi: 4.6 }, 'gapura1'],
      ['meru', 5.05, -3.2, -16, { susun: 5, s: .95 }, 'meru1'],
      ['meru', -7.6, -4.6, 20, { susun: 3, s: .85, warna: '#a8543a' }, 'meru2'],
      ['padmasana', 7.4, -4.4, -22, { s: .72 }, 'padmasana1'],
      ['tembok_pura', -4.4, -3.25, 14, { L: 3.6 }, 'tembokpura1'],
      ['tembok_pura', 4.4, -3.25, -14, { L: 3.6 }, 'tembokpura2'],
      ['arca_dwarapala', -3.55, -2.35, 18, { s: .6 }, 'arca1'],
      ['arca_dwarapala', 3.55, -2.35, -18, { s: .6 }, 'arca2'],
      ['penjor', -2.9, -2.15, 0, { arah2: 1 }, 'penjor1'],
      ['penjor', 3.1, -2.2, 0, { arah2: -1 }, 'penjor2'],
      ['umbul_umbul', -4.15, -2.5, 0, { warna: '#f2c93a', warna2: '#ffffff' }],
      ['umbul_umbul', 4.25, -2.55, 180, { warna: '#ffffff', warna2: '#f2c93a' }],
      ['pohon_kamboja', -3.6, -1.05, 0, { s: 1.05 }, 'kamboja1'],
      ['pohon_kamboja', 3.85, -1.1, 40, { s: .95, warna: '#ffe0ea' }, 'kamboja2'],
      ['pohon', -6.8, -.4, 0, { s: 1.25 }, 'pohon1'],
      ['pohon', 6.9, -.2, 70, { s: 1.15 }, 'pohon2'],
      ['pohon_kelapa', -10.5, -3.5, 20, { s: 1.2 }],
      ['pohon_kelapa', 10.8, -3.8, 70, { s: 1.3 }],
      ['canang', -2.1, -.9, 15, { s: 1.35 }, 'canang1'],
      ['canang', 2.3, -1.0, 30, { s: 1.25 }, 'canang2'],
      ['canang', -.7, -1.15, 0, { s: 1.15 }],
      ['gebogan', -3.15, -1.95, 0, { s: .85 }],
      ['gebogan', 3.3, -2.0, 30, { s: .85 }],
      // monyet penghuni: hero di tembok tengah-kanan, kawanan menyebar
      ['monyet', .95, -1.68, -12, { y: 1.0, s: 1.18 }, 'monyet1'],
      ['monyet', -2.75, -1.68, 18, { y: 1.0, s: 1.05, warna: '#7a4e2e' }, 'monyet2'],
      ['monyet', 3.15, -1.68, -28, { y: 1.0, s: .95, warna: '#96683e' }, 'monyet3'],
      ['monyet', -3.35, .55, 55, { s: 1.0, warna: '#7a4e2e' }, 'monyet4'],
      ['monyet', 2.95, 1.15, -65, { s: .9, warna: '#96683e' }, 'monyet5'],
      ['monyet', -5.15, -1.68, 30, { y: 1.0, s: .88 }, 'monyet6'],
      ['detail_uluwatu', 0, 0, 0, {}, 'detail1'],
      ['tong_sampah', -2.35, 2.2, 0],
    ],
    titik: { tengah: [0, .7, 0], kiri: [-3.4, .7, 90], kanan: [3.4, .7, -90], depan_tembok: [0, -.55, 180], gapura: [-4.6, -1.6, 145], tebing: [0, -.4, 180] },
    areaWarga: [-6.5, -1.15, 6.5, 1.75],
    warga: [
      { di: [-4.6, 1.5, 80], pemeran: 'wisatawan', aksi: [[0, 'jalan', { ke: [4.4, 1.4], cepat: .8 }], ['+.5', 'jalan', { ke: [-4.6, 1.5], cepat: .8 }]] },
      { di: [4.8, .35, -80], pemeran: 'gadis_bali', aksi: [[0, 'jalan', { ke: [-4.8, .3], cepat: .85 }], ['+.5', 'jalan', { ke: [4.8, .35], cepat: .85 }]] },
      { di: [-3.15, -0.55, 150], pemeran: 'pemangku', aksi: [[.2, 'sembah', { dada: 1, lama: 2.2 }], ['+.4', 'jelaskan', { lama: 1.6 }], ['+.4', 'sembah', { dada: 1, lama: 30 }]] },
    ],
  });
};
