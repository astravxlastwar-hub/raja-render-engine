
// Detail prosedural v2 (revisi efek): geometri dihasilkan kode, bukan tempelan gambar.
// Paving bervariasi, kerikil, retak aspal, relief ukir, genteng warung, janur penjor,
// bunga kamboja jatuh, dan canang hero yang lebih berbentuk. Koordinat = dunia jalan_bali.
const detailBali = ({ aset, gelap, terang, campur }) => {
  aset('detail_bali', { n: 'Detail prosedural Bali', k: 'pura/detail', tag: 'detail bali paving kerikil relief ukir genteng janur kamboja canang procedural', tab: [],
    uap: [[.47, .34, .5, .02, .8, '#e8e2d4'], [-.5, .3, -1.05, .016, .55, '#e8e2d4'], [4.45, .3, -1.4, .016, .5, '#e8e2d4']] }, (k) => {
    const R = (a, b) => k.rr(a, b);
    // 1) lempeng paving trotoar: tinggi/warna/putaran bervariasi per keping
    for (let ix = 0; ix < 17; ix++) for (let iz = 0; iz < 5; iz++) {
      if (k.r() < .24) continue;
      const x = -6.4 + ix * .8 + R(-.02, .02), z = -1.08 + iz * .62;
      k.siku(x, .004 + k.r() * .004, z, .78, .008, .60, 'paving',
        campur('#c9bda6', k.r() < .5 ? '#a89a82' : '#e2d4ba', k.r() * .55), { ry: R(-.012, .012) });
    }
    // 2) batu tepi trotoar (curb andesit) tidak seragam
    for (let ix = 0; ix < 24; ix++) k.kotak(-6.35 + ix * .55, .045, 2.02, .5, .09 + k.r() * .03, .2, 'andesit',
      campur('#8f8a80', '#6f6a62', k.r() * .6), { r: .02, ry: R(-.02, .02) });
    // 3) kerikil aspal + trotoar
    for (let i = 0; i < 130; i++) { const asp = i < 85;
      k.bola(R(-7.5, 7.5), .012, asp ? R(2.3, 5.4) : R(-1.3, 1.8), [R(.018, .05), R(.01, .022), R(.018, .045)],
        'batu', campur('#8a8c90', '#55565e', k.r()), { n: 7, m: 5, ry: R(0, 3) }); }
    // 4) retak aspal: garis gelap berbelok dari segmen tipis
    for (let i = 0; i < 13; i++) { let x = R(-6.5, 6), z = R(2.5, 4.8), a = R(0, 6.3);
      for (let j = 0; j < 4; j++) { const L = R(.22, .42);
        k.siku(x + Math.cos(a) * L / 2, .004, z + Math.sin(a) * L / 2, L, .007, .024, 'aspal', '#33343a', { ry: -a });
        x += Math.cos(a) * L; z += Math.sin(a) * L; a += R(-.7, .7); } }
    // 5) relief ukir di muka tembok pura + cincin ornamen + ratna kecil
    for (const x of [-4.6, -3.35, 3.35, 4.6]) {
      k.kotak(x, 1.08, -5.9, .55, .74, .06, 'ukir', campur('#8a5a34', '#d9a94a', .25), { r: .015 });
      k.cincin(x, 1.14, -5.8, .17, .034, 'ukir', '#c9963e', { n: 20, nr: 7 });
      k.bola(x, 1.14, -5.79, .055, 'ukir', '#e8c98a', { n: 10, m: 8 });
      k.kerucut(x, 1.68, -5.86, .11, .3, 9, 'andesit', '#837f78');
    }
    // 6) atap genteng miring di depan warung: deret tabung genteng + tiang kayu
    for (const x of [-6.25, -3.15]) k.tabung(x, 1.24, -2.02, .05, .045, 2.48, 'kayu', '#7a5230', { n: 10 });
    for (let ix = 0; ix < 11; ix++) { const x = -6.32 + ix * .315;
      k.tabung(x, 2.62, -2.48, .105, .105, 1.15, 'genteng', campur('#c96a40', '#9a4a2e', k.r() * .7), { rx: 1.22, n: 12 }); }
    k.siku(-4.7, 2.78, -2.95, 3.5, .07, .12, 'kayu', '#6b4526');
    // 7) janur gantung mengikuti lengkung kedua penjor
    for (const [px, pz, a] of [[-2.5, -3.4, 1], [2.7, -3.6, -1]])
      for (let i = 0; i < 9; i++) { const t = .3 + i / 9 * .68;
        const x = px + a * 1.85 * t * t, y = 5.6 * (1 - .32 * Math.max(0, t - .62) ** 2 * 4) - .12;
        k.siku(x, y - .22, pz + R(-.05, .05), .035, R(.34, .52), .012, 'daun',
          campur('#c8c86a', '#8fae3a', k.r()), { rz: a * R(.1, .4), ry: R(-.4, .4) }); }
    // 8) bunga kamboja jatuh di trotoar dekat kedua pohon
    for (let i = 0; i < 52; i++) { const s = i % 2 ? 1 : -1;
      k.bola(s * R(1.9, 4.4), .014, R(-1.5, 1.7), [R(.04, .065), .013, R(.03, .05)], 'kertas',
        ['#ffffff', '#ffe0ea', '#fff3b0'][i % 3], { n: 8, m: 5, ry: R(0, 3) }); }
    // 9) canang hero (.42,.5) lebih berbentuk: kelopak 4 warna, janur silang, porosan, koin emas
    const bunga = [[-.09, -.09, '#ffffff'], [.09, -.09, '#e8452e'], [-.09, .09, '#f2c93a'], [.09, .09, '#5a7fd0']];
    for (const [dx, dz, c] of bunga) for (let i = 0; i < 6; i++)
      k.bola(.42 + dx + R(-.045, .045), .085 + k.r() * .02, .5 + dz + R(-.045, .045),
        [R(.028, .042), .02, R(.028, .042)], 'kertas', c, { n: 8, m: 6 });
    for (const ry of [0, Math.PI / 2, .6, -.6])
      k.siku(.42, .095, .5, .3, .008, .02, 'daun', '#a8b84a', { ry });
    k.kerucut(.42, .115, .5, .024, .06, 8, 'daun', '#7a9a3f');
    k.tabung(.53, .1, .6, .034, .034, .009, 'emas', '#e8b23a', { n: 14 });
    // 10) taburan kelopak di sekitar deret canang
    for (let i = 0; i < 40; i++)
      k.bola(R(-5, 5), .012, R(-1.5, 1.1), [R(.02, .04), .01, R(.02, .035)], 'kertas',
        ['#ffffff', '#f2c93a', '#e88aa0'][i % 3], { n: 7, m: 5 });
  });
};

// Dunia proyek Bali "Look Down First": jalan ramai Bali dari aset asli engine.
// Trotoar di tengah (z -1.4..1.8), warung+lapak di belakang, gapura bentar +
// tembok pura + meru sebagai latar, jalan aspal di depan (z > 2.2) buat motor.
export default (api) => {
  detailBali(api);
  const { dunia } = api;
  dunia('jalan_bali', { n: 'Jalan ramai Bali', tag: 'bali jalan trotoar warung pasar pura gapura bentar penjor canang sesajen ramai ubud street sidewalk offering', cahaya: 'pagi', batas: [-7, -2.2, 7, 5.2], sfx: [], langkah: 'langkah_keras', bayang: 15,
    dasar: { mat: 'rumput', warna: '#7fae56' },
    lantai: [
      { mat: 'paving', area: [-11, -4.6, 11, 2.1], warna: '#c9bda6' },
      { mat: 'andesit', area: [-11, -1.5, 11, -1.15], warna: '#8f8a80' },
      { mat: 'aspal', area: [-16, 2.1, 16, 7.5], warna: '#55565e' },
      { mat: 'paving', area: [-11, 7.5, 11, 9.5], warna: '#c9bda6' },
    ],
    isi: [
      // latar pura di belakang tengah
      ['gapura_bentar', 0, -6.4, 0, { tinggi: 4.8 }, 'gapura1'],
      ['tembok_pura', -4.6, -6.6, 0, { L: 5.2 }],
      ['tembok_pura', 4.6, -6.6, 0, { L: 5.2 }],
      ['meru', -3.4, -8.6, 0, { susun: 5, s: .95 }, 'meru1'],
      ['meru', 3.6, -8.8, 0, { susun: 3, s: .9, warna: '#a8543a' }, 'meru2'],
      ['padmasana', 0, -9.6, 0, { s: .8 }, 'padmasana1'],
      ['arca_dwarapala', -1.55, -4.9, 0, { s: .62 }, 'arca1'],
      ['arca_dwarapala', 1.55, -4.9, 0, { s: .62 }, 'arca2'],
      ['penjor', -2.5, -3.4, 0, { arah2: 1 }, 'penjor1'],
      ['penjor', 2.7, -3.6, 0, { arah2: -1 }, 'penjor2'],
      ['umbul_umbul', -1.9, -4.4, 0, { warna: '#f2c93a', warna2: '#ffffff' }],
      ['umbul_umbul', 2.0, -4.5, 180, { warna: '#ffffff', warna2: '#f2c93a' }],
      // warung + lapak pasar kiri-kanan
      ['warung', -4.7, -3.1, 0, { nama: 'WARUNG BALI', warna: '#7cc0a8' }, 'warung1'],
      ['lapak_pasar', 4.4, -3.2, 0, { warna: '#ffb02e', isi: 'buah', nama: 'BUAH' }, 'lapak1'],
      ['lapak_pasar', -7.6, -3.4, 8, { warna: '#2f9a6a', isi: 'buah', nama: 'BUNGA' }, 'lapak2'],
      ['lapak_pasar', 7.5, -3.5, -8, { warna: '#2f7fd0', nama: 'BUMBU' }, 'lapak3'],
      ['gerobak_buah', -6.3, -.6, 55, {}, 'gerobak1'],
      ['payung_pasar', 6.2, -.8, 0, {}, 'payung1'],
      // pohon + tiang
      ['pohon_kamboja', -3.1, -2.2, 0, { s: 1.05 }, 'kamboja1'],
      ['pohon_kamboja', 3.3, -2.4, 40, { s: .95, warna: '#ffe0ea' }, 'kamboja2'],
      ['pohon_kelapa', -10.5, -6, 20, { s: 1.2 }],
      ['pohon_kelapa', 10.8, -6.5, 70, { s: 1.3 }],
      ['tiang_listrik', -8.6, -1.8, 90, { kabel: 12 }],
      ['tiang_listrik', 8.8, -1.9, 90, { kabel: 12 }],
      ['gunung', -6, -58, 0, { jauh: 1, L: 52, H: 20 }],
      // canang berderet di depan warung/lapak/gapura + satu hero di tengah trotoar
      ['canang', .42, .5, 15, { s: 1.5 }, 'canang1'],
      ['canang', -.55, -1.05, 0, { s: 1.25 }, 'canang2'],
      ['canang', .6, -1.15, 30, { s: 1.25 }],
      ['canang', -4.7, -1.35, 10, { s: 1.3 }],
      ['canang', -4.15, -1.2, 0, { s: 1.15 }],
      ['canang', 4.4, -1.4, 20, { s: 1.3 }],
      ['canang', 3.9, -1.25, 0, { s: 1.15 }],
      ['canang', -1.7, .9, 40, { s: 1.2 }],
      ['canang', 1.85, .75, 0, { s: 1.2 }],
      ['canang', -2.9, -.35, 15, { s: 1.1 }],
      ['canang', 3.05, -.5, 0, { s: 1.1 }],
      ['gebogan', -1.15, -4.35, 0, { s: .9 }],
      ['gebogan', 1.2, -4.4, 30, { s: .9 }],
      // kendaraan + anjing
      ['motor', -3.4, 3.1, 90, { warna: '#c4262b' }, 'motor1'],
      ['motor', 5.6, 1.35, -78, {}, 'motor2'],
      ['anjing', 1.35, 1.25, -60, {}, 'anjing1'],
      ['detail_bali', 0, 0, 0, {}, 'detail1'],
      ['tong_sampah', -2.2, -1.7, 0],
      ['kardus', 5.9, -1.7, 20, { y: .13, s: 1.4 }],
    ],
    titik: { tengah: [0, .9, 0], kiri: [-3.4, .7, 90], kanan: [3.4, .7, -90], depan_warung: [-4.7, -.9, 180], depan_lapak: [4.4, -1.0, 180], depan_gapura: [0, -3.9, 180], trotoar: [0, 1.3, 180] },
    areaWarga: [-6.5, -1.6, 6.5, 1.9],
  });
};
