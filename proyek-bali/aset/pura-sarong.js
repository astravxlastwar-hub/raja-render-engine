// Episode 4 Bali in the Details "The Sarong Rule" — aset proyek saja.
// Gapura/meru/penjor/canang/gebogan/arca/tembok pura pakai ulang database.
// Dibuat di sini: sarung lipat hero, loket sewa sarung, papan aturan, detail, dunia pura.
export default ({ aset, dunia, PEGANG, SKALA, campur }) => {
  const K = (id, m, f) => aset(id, { lantai: 0, aoJauh: .2, pegangY: .04, ...m }, f);

  // ---- sarung lipat (hero ungu motif emas / warna lain) ----
  aset('sarung_lipat', { n: 'Sarung lipat', k: 'benda/kain', tag: 'sarung kain lipat ungu emas temple cloth',
    o: { warna: '#7a3fa0', motif: '#e8b23a' } }, (k, o) => {
    for (let i = 0; i < 3; i++)
      k.kotak(0, -.045 + i * .045, 0, .34 - i * .03, .045, .24 - i * .02, 'kain',
        campur(o.warna, '#ffffff', i * .08), { r: .018, g: .14, ry: (i - 1) * .06 });
    // motif emas: garis + belah ketupat di permukaan atas
    for (const x of [-.11, 0, .11]) {
      k.siku(x, .052, 0, .055, .006, .055, 'kain', o.motif, { ry: .785 });
      k.siku(x, .054, 0, .028, .006, .028, 'kain', o.warna, { ry: .785 });
    }
    for (const z of [-.085, .085]) k.siku(0, .05, z, .3, .005, .016, 'kain', o.motif);
    // ujung kain menjuntai
    k.kotak(.16, -.09, .02, .05, .16, .2, 'kain', campur(o.warna, '#000000', .12), { r: .015, rz: .1 });
    k.siku(.185, -.155, .02, .012, .03, .18, 'kain', o.motif);
  });
  PEGANG.sarung_lipat = { klip: 'pegang', pos: [0, -.06, .05] };
  SKALA.sarung_lipat = 1.15;

  // ---- loket sewa sarung di gerbang: meja, atap, deret sarung warna-warni, papan ----
  aset('loket_sarung', { n: 'Loket sewa sarung', k: 'pura/loket', tag: 'loket sewa sarung rent sarong booth gerbang pura',
    tab: [[0, 0, 2.3, .8, 2.3]], titik: { depan: [0, 1.15, 0] } }, (k) => {
    // meja + badan loket
    k.kotak(0, .5, 0, 2.1, 1.0, .75, 'kayu', '#8a5a34', { r: .03 });
    k.kotak(0, 1.04, .02, 2.3, .09, .92, 'kayu', '#a8743f', { r: .02 });
    for (const x of [-.7, 0, .7]) k.siku(x, .5, .39, .55, .8, .02, 'ukir', '#6f4526');
    // tiang + atap rumbia
    for (const [x, z] of [[-1.05, .38], [1.05, .38], [-1.05, -.38], [1.05, -.38]])
      k.tabung(x, 1.7, z, .045, .045, 1.45, 'kayu', '#6f4526', { n: 10 });
    k.kotak(0, 2.52, 0, 2.7, .09, 1.35, 'rumbia', '#b8894a', { r: .03, rx: .1 });
    k.kotak(0, 2.62, -.05, 2.45, .08, 1.1, 'rumbia', '#a87a3e', { r: .03, rx: .1 });
    k.tabung(0, 2.72, -.12, .07, .07, 2.5, 'rumbia', '#8f6834', { n: 10, rz: Math.PI / 2 });
    // palang gantungan + sarung warna-warni menjuntai
    k.batang([-1.02, 2.18, .42], [1.02, 2.18, .42], .022, 'kayu', '#5f3c20', { n: 8 });
    const warna = ['#7a3fa0', '#c8322e', '#2f7f6a', '#e86aa0', '#2f6fd0', '#e8a91c', '#3f9a4a'];
    warna.forEach((w, i) => {
      const x = -.9 + i * .3;
      k.kotak(x, 1.78, .42, .25, .78, .035, 'kain', w, { r: .012, g: .14, rz: (i % 2 ? -1 : 1) * .02 });
      k.siku(x, 1.46, .445, .21, .07, .008, 'kain', '#e8b23a');
      k.siku(x, 1.95, .445, .06, .06, .008, 'kain', '#e8b23a', { ry: .785 });
    });
    // tumpukan sarung lipat di meja
    [['#c8322e', -.72], ['#2f7f6a', -.38], ['#7a3fa0', .72]].forEach(([w, x]) => {
      for (let i = 0; i < 3; i++)
        k.kotak(x, 1.13 + i * .05, .18, .3, .05, .22, 'kain', campur(w, '#ffffff', i * .1), { r: .015, ry: i * .05 });
      k.siku(x, 1.29, .18, .26, .006, .03, 'kain', '#e8b23a');
    });
    // papan nama
    k.papanNama(0, 2.3, .56, 1.7, .34, (x, W, H) => {
      x.fillStyle = '#4a2c14'; x.fillRect(0, 0, W, H);
      x.strokeStyle = '#e8b23a'; x.lineWidth = 6; x.strokeRect(8, 8, W - 16, H - 16);
      x.fillStyle = '#ffe9b0'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `800 ${H * .52}px BalooDua`; x.fillText('RENT A SARONG', W / 2, H * .54);
    }, { em: .35, key: 'loket-sarong' });
  });

  // ---- papan aturan di gerbang ----
  aset('papan_aturan', { n: 'Papan aturan sarung', k: 'pura/papan', tag: 'papan aturan no sarong no entry sign temple',
    o: { baris1: 'NO SARONG', baris2: 'NO ENTRY' },
    tab: [[0, 0, .8, .25, 1.7]], titik: { depan: [0, 0, .8, 180] } }, (k, o) => {
    k.tabung(0, .55, -.05, .04, .04, 1.1, 'kayu', '#5f3c20', { n: 10 });
    k.kotak(0, 1.32, 0, 1.05, .72, .06, 'kayu', '#4a2c14', { r: .03 });
    k.papanNama(0, 1.32, .038, .97, .64, (x, W, H) => {
      x.fillStyle = '#fff6e0'; x.fillRect(0, 0, W, H);
      x.strokeStyle = '#c8322e'; x.lineWidth = 10; x.strokeRect(10, 10, W - 20, H - 20);
      x.fillStyle = '#c8322e'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `800 ${H * .3}px BalooDua`;
      x.fillText(o.baris1, W / 2, H * .3);
      x.fillText(o.baris2, W / 2, H * .68);
    }, { em: .4, key: 'papan-aturan-' + o.baris1 + o.baris2 });
    k.kotak(0, 1.74, 0, 1.15, .07, .3, 'rumbia', '#b8894a', { r: .02, rx: .12 });
  });

  // ---- detail prosedural halaman pura ----
  aset('detail_pura', { n: 'Detail prosedural pura', k: 'pura/detail', tag: 'detail pura paving kerikil kamboja dupa procedural', tab: [],
    uap: [[-1.6, .35, -1.2, .03, 1.2, '#e8e2d4'], [1.7, .32, -1.3, .026, 1.0, '#e8e2d4'], [0, .3, -2.2, .028, 1.1, '#e8e2d4'],
      [-2.6, .3, -1.9, .024, .95, '#e8e2d4'], [2.6, .3, -1.9, .024, .95, '#e8e2d4'], [-.8, .28, -2.35, .022, .9, '#e8e2d4'],
      [.85, .28, -2.35, .022, .9, '#e8e2d4'], [-3.4, .3, -.8, .02, .8, '#e8e2d4'], [3.5, .3, -.7, .02, .8, '#e8e2d4']] }, (k) => {
    for (let ix = 0; ix < 19; ix++) for (let iz = 0; iz < 8; iz++) {
      if (k.r() < .22) continue;
      k.siku(-7.2 + ix * .8 + k.rr(-.02, .02), .004 + k.r() * .004, -2.6 + iz * .62, .78, .008, .6, 'paving',
        campur('#c9bda6', k.r() < .5 ? '#a89a82' : '#e2d4ba', k.r() * .55), { ry: k.rr(-.012, .012) });
    }
    for (let i = 0; i < 110; i++) k.bola(k.rr(-7.5, 7.5), .012, k.rr(-2.8, 2.8), [k.rr(.018, .05), k.rr(.01, .022), k.rr(.018, .045)],
      'batu', campur('#8a8c90', '#55565e', k.r()), { n: 7, m: 5, ry: k.rr(0, 3) });
    for (let i = 0; i < 52; i++) { const s = i % 2 ? 1 : -1;
      k.bola(s * k.rr(2.0, 5.4), .014, k.rr(-2.6, 2.0), [k.rr(.04, .065), .013, k.rr(.03, .05)], 'kertas',
        ['#ffffff', '#ffe0ea', '#fff3b0'][i % 3], { n: 8, m: 5, ry: k.rr(0, 3) }); }
    // relief ukir emas di tembok belakang
    for (const x of [-4.4, 4.4]) {
      k.cincin(x, 1.3, -3.02, .17, .034, 'ukir', '#c9963e', { n: 20, nr: 7 });
      k.bola(x, 1.3, -3.0, .055, 'ukir', '#e8c98a', { n: 10, m: 8 });
    }
  });

  dunia('pura_sarong', { n: 'Halaman pura Bali', tag: 'pura bali temple sarong gapura meru penjor canang gebogan holy',
    cahaya: 'pagi', batas: [-7, -2.6, 7, 5.2], sfx: [], langkah: 'langkah_keras', bayang: 15,
    dasar: { mat: 'tanah', warna: '#7a8a52', area: [-34, -18, 34, 18] },
    lantai: [
      { mat: 'paving', area: [-11, -3.4, 11, 4.6], warna: '#c9bda6' },
      { mat: 'andesit', area: [-11, -3.4, 11, -2.7], warna: '#8f8a80' },
      { mat: 'rumput', area: [-34, -18, 34, -3.4], warna: '#6f9a4a' },
    ],
    isi: [
      // candi bentar tengah belakang = gerbang masuk, meru + padmasana di dalam
      ['gapura_bentar', 0, -3.1, 0, { tinggi: 5.2 }, 'gapura1'],
      ['meru', -4.6, -4.6, 14, { susun: 7, s: 1.05 }, 'meru1'],
      ['meru', 4.7, -4.8, -14, { susun: 5, s: .95 }, 'meru2'],
      ['meru', -7.8, -5.6, 20, { susun: 3, s: .85, warna: '#a8543a' }, 'meru3'],
      ['padmasana', 7.6, -5.4, -20, { s: .8 }, 'padmasana1'],
      ['tembok_pura', -4.4, -3.3, 8, { L: 4.6 }, 'tembokpura1'],
      ['tembok_pura', 4.4, -3.3, -8, { L: 4.6 }, 'tembokpura2'],
      ['arca_dwarapala', -1.75, -2.55, 14, { s: .68 }, 'arca1'],
      ['arca_dwarapala', 1.75, -2.55, -14, { s: .68 }, 'arca2'],
      ['penjor', -2.7, -2.3, 0, { arah2: 1 }, 'penjor1'],
      ['penjor', 2.9, -2.35, 0, { arah2: -1 }, 'penjor2'],
      ['penjor', -5.3, -2.1, 0, { arah2: 1 }, 'penjor3'],
      ['penjor', 5.5, -2.15, 0, { arah2: -1 }, 'penjor4'],
      ['penjor', -1.35, -2.55, 0, { arah2: 1 }, 'penjor5'],
      ['penjor', 1.5, -2.55, 0, { arah2: -1 }, 'penjor6'],
      ['umbul_umbul', -3.9, -2.6, 0, { warna: '#f2c93a', warna2: '#ffffff' }],
      ['umbul_umbul', 4.0, -2.65, 180, { warna: '#ffffff', warna2: '#f2c93a' }],
      ['umbul_umbul', -6.3, -1.6, 0, { warna: '#c8322e', warna2: '#ffffff' }],
      ['umbul_umbul', 6.4, -1.6, 180, { warna: '#2f7f6a', warna2: '#f2c93a' }],
      ['umbul_umbul', -2.05, -2.7, 0, { warna: '#ffffff', warna2: '#c8322e' }],
      ['umbul_umbul', 2.2, -2.7, 180, { warna: '#f2c93a', warna2: '#2f7f6a' }],
      // loket sewa sarung kanan gerbang, papan aturan kiri gerbang
      ['loket_sarung', 3.35, -1.55, -18, {}, 'loket1'],
      ['papan_aturan', -2.35, -1.7, 16, {}, 'papan1'],
      ['pohon_kamboja', -3.8, -0.9, 0, { s: 1.05 }, 'kamboja1'],
      ['pohon_kamboja', 5.6, -0.6, 40, { s: .95, warna: '#ffe0ea' }, 'kamboja2'],
      ['pohon', -6.9, -.2, 0, { s: 1.3 }, 'pohon1'],
      ['pohon', 7.0, 0.1, 70, { s: 1.2 }, 'pohon2'],
      ['pohon_kelapa', -10.5, -4.5, 20, { s: 1.25 }],
      ['pohon_kelapa', 10.8, -4.8, 70, { s: 1.35 }],
      ['canang', -1.6, -1.2, 15, { s: 1.4 }, 'canang1'],
      ['canang', 1.7, -1.3, 30, { s: 1.3 }, 'canang2'],
      ['canang', 0, -2.2, 0, { s: 1.25 }, 'canang3'],
      ['canang', -3.1, .4, 40, { s: 1.15 }],
      ['canang', 2.6, .6, 10, { s: 1.15 }],
      // deret canang dua baris di depan gerbang + tepi halaman
      ...[-3.2, -2.4, -1.6, -.8, .8, 1.6, 2.4, 3.2].map((x, i) => ['canang', x, -1.95, i * 37, { s: 1.2 }]),
      ...[-2.8, -2.0, -1.2, 1.2, 2.0, 2.8].map((x, i) => ['canang', x, -1.05, i * 53, { s: 1.1 }]),
      ...[-3.9, 3.9].flatMap((x) => [-.2, .55, 1.3].map((z, i) => ['canang', x, z, i * 41, { s: 1.05 }])),
      ['gebogan', -3.3, -2.15, 0, { s: .9 }, 'gebogan1'],
      ['gebogan', 5.9, -2.3, 30, { s: .9 }, 'gebogan2'],
      // deret gebogan menunggu di belakang, kiri-kanan gerbang
      ...[-2.55, -2.05, 2.15, 2.65, -4.5, 4.6].map((x, i) => ['gebogan', x, -2.5, i * 29, { s: .85 }]),
      ['altar_dupa', -5.6, -2.5, 18, { s: .9 }, 'altar1'],
      ['altar_dupa', 5.7, -2.45, -18, { s: .9 }, 'altar2'],
      ['hio', -2.6, -1.85, 0, { s: 1.3 }],
      ['hio', 2.6, -1.85, 0, { s: 1.3 }],
      ['hio', -.85, -2.3, 0, { s: 1.2 }],
      ['hio', .85, -2.3, 0, { s: 1.2 }],
      // warung + lapak di luar gerbang, tepi kiri-kanan halaman
      ['lapak_buah', -4.55, .75, 28, {}, 'lapak1'],
      ['warung_biru', 4.75, .95, -28, {}, 'warung1'],
      ['lapak_bazar', -5.9, -.9, 18, {}, 'lapak2'],
      ['lapak_sayur', 6.1, -.7, -18, {}, 'lapak3'],
      // motor parkir berderet tepi depan kiri-kanan
      ...[[-3.55, 2.05, 72], [-4.35, 1.95, 78], [-5.15, 1.85, 70], [3.65, 2.1, -72], [4.45, 2.0, -78], [5.25, 1.9, -70]]
        .map(([x, z, ry]) => ['motor_matic', x, z, ry, {}]),
      ['detail_pura', 0, 0, 0, {}, 'detail1'],
    ],
    titik: { tengah: [0, .7, 0], kiri: [-3.4, .7, 90], kanan: [3.4, .7, -90], gerbang: [0, -1.4, 180], loket: [3.2, -.2, 160] },
    areaWarga: [-4.5, -2.3, 4.5, 1.7],
    warga: [
      { di: [-3.15, 1.1, 80], pemeran: 'gadis_bali', aksi: [[0, 'jalan', { ke: [3.5, 1.25], cepat: .8 }], ['+.5', 'jalan', { ke: [-3.15, 1.1], cepat: .8 }]] },
      { di: [3.5, .3, -80], pemeran: 'wisatawan', aksi: [[0, 'jalan', { ke: [-3.5, .25], cepat: .85 }], ['+.5', 'jalan', { ke: [3.5, .3], cepat: .85 }]] },
      { di: [-2.85, -0.85, 150], pemeran: 'pemangku', aksi: [[.2, 'sembah', { dada: 1, lama: 2.2 }], ['+.4', 'jelaskan', { lama: 1.6 }], ['+.4', 'sembah', { dada: 1, lama: 30 }]] },
      { di: [-3.5, -.3, 84], pemeran: 'pria_bali', aksi: [[0, 'jalan', { ke: [3.5, -.4], cepat: .9 }], ['+.5', 'jalan', { ke: [-3.5, -.3], cepat: .9 }]] },
      { di: [3.5, .95, -84], pemeran: 'gadis_bali', aksi: [[0, 'jalan', { ke: [-3.5, .9], cepat: .85 }], ['+.5', 'jalan', { ke: [3.5, .95], cepat: .85 }]] },
    ],
  });
};
