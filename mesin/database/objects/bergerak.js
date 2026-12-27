// Benda siap pakai yang seharusnya bergerak: bendera berkibar, api menari, kincir dan kipas berputar, air mancur mengalir, hewan menggerakkan kepala dan sayap.
// Aturan: benda yang di dunia nyata bergerak tidak boleh diam seperti patung. Uji 'benda hidup' menjaga daftar ini.
import { ASET } from '../../engines/asset_manager/registry.js'; import { pilah } from './mesin.js'; const { sin, cos, PI, abs, max, min, floor } = Math; const semua = null;
// ---- api: lidah-lidah lancip berlapis (jingga, kuning, inti pucat), tiap lapis menari sendiri
export const lidahApi = (k, x, y, z, h, r = h * .3, luar = '#ff8a26') => { for (const [a, d, q, w, c] of [[0, 0, 1, 1, luar], [.4, .55, .74, .62, luar], [2.5, .55, .66, .6, luar], [4.4, .5, .8, .58, '#ffa030'], [1.4, .3, .7, .62, '#ffc93d'], [3.5, .25, .6, .5, '#ffd95a'], [0, .1, .42, .42, '#fff3b0']]) { const X = x + cos(a) * r * d, Z = z + sin(a) * r * d + (c === '#fff3b0' ? r * .5 : c[3] === 'c' || c[3] === 'd' ? r * .3 : 0), R = r * w, H = h * q; k.bubut(X, y, Z, [[0, 0], [R * .7, H * .08], [R, H * .24], [R * .82, H * .46], [R * .42, H * .72], [0, H]], 'nyala', c, { n: 14 }); } };
const buang = (warna) => ({ isi: (c, s, w) => warna.includes(w), buang: 1 });
pilah('obor', semua, { ubah: [buang(['#ffb030', '#fff2a0'])], tambah: (k) => { k.tabung(0, .38, 0, .045, .036, .07, 'besi', '#3a3230', { n: 14 }); lidahApi(k, 0, .39, 0, .24, .058); } });
pilah('lilin', semua, { ubah: [buang(['#ffcf5a'])], tambah: (k) => { k.batang([0, .098, .03], [0, .115, .03], .0025, 'polos', '#2a2220', { n: 4 }).bubut(0, .105, .03, [[0, 0], [.011, .012], [.012, .022], [.006, .042], [0, .062]], 'nyala', '#ffb03e', { n: 14 }).bubut(0, .106, .035, [[0, 0], [.006, .008], [.005, .018], [0, .03]], 'nyala', '#fff3b8', { n: 10 }); } });
pilah('obor_dinding', semua, { ubah: [buang(['#ff9a30', '#fff2a0'])], tambah: (k) => { k.tabung(0, .31, .25, .06, .045, .07, 'besi', '#3a3230', { n: 14 }); lidahApi(k, 0, .32, .25, .3, .072); } });
pilah('api_unggun_batu', semua, { ubah: [buang(['#ff6a20', '#ffa030', '#fff0a0'])], tambah: (k) => { lidahApi(k, 0, .1, 0, .78, .2, '#ff6a20'); for (const a of [.6, 2.4, 4.3]) lidahApi(k, cos(a) * .17, .08, sin(a) * .17, .36, .1, '#ff8a26'); }, uap: [[0, .85, 0, .1, .7, '#d9d2cc']] });
pilah('perapian', semua, { ubah: [buang(['#ff8a2a'])], tambah: (k) => { for (const s of [-1, 0, 1]) k.batang([s * .1 - .2, .1, .24], [s * .1 + .2, .12, .3], .035, 'kulitpohon', '#5a3a22', { n: 8 }); for (const [x, h] of [[-.2, .3], [0, .44], [.19, .32]]) lidahApi(k, x, .1, .27, h, h * .26); } });
// ---- kain
const lepas = (c) => ({ isi: (_, s, w) => w === c, mat: 'kainkibar', rapat: .11 });
pilah('tiang_bendera', semua, { ubah: [{ ...lepas('#d9302a'), em: (x) => max(0, x - .04) * 1.15 }] });
pilah('umbul_segitiga', semua, { ubah: [{ isi: (c, s) => s[1] > .3, mat: 'kainkibar', rapat: .12, em: (x, y, z, b) => max(0, b.hi[1] - y) * 2.4 }] });
pilah('tali_jemuran', semua, { ubah: [{ isi: (c, s) => s[1] > .3 && s[1] < 1, mat: 'kainkibar', rapat: .1, em: (x, y) => max(0, 1.36 - y) * 1.5 }] });
pilah('panji', { ayunPanji: { isi: (c) => c[1] < 1.2, poros: [0, 1.3, .01], sumbu: 'x', dari: -2.5, ke: 5, laju: 1.6 } });
// ---- baling-baling
pilah('kincir_angin', { putarBaling: { isi: (c) => c[2] > 1.2 && c[2] < 1.4, poros: [0, 5.95, 1.28], sumbu: 'z', laju: .75 } });
pilah('turbin_angin', { putarBaling: { isi: (c) => c[2] > 1.1, poros: [0, 19.2, 1.16], sumbu: 'z', laju: 1.1 } });
pilah('kipas_berdiri', { ayunKepala: { isi: (c, s, w) => c[1] > .7 && w !== '#5aa0d8' && !(s[1] > .7), poros: [0, .83, -.05], sumbu: 'y', dari: -34, ke: 34, laju: .8 }, putarBaling: { isi: (c, s, w) => w === '#5aa0d8', poros: [0, .83, .04], sumbu: 'z', laju: 21, induk: 'ayunKepala' } });
// ---- air mancur: pancaran di tengah, delapan lengkung jatuh ke kolam, buih, dan riak
pilah('air_mancur', semua, { ubah: [{ isi: (c, s, w) => w === '#bfe8ff', buang: 1 }], tambah: (k) => { k.bubut(0, 1.42, 0, [[.05, 0], [.045, .5], [.07, .8], [.16, .93], [.2, .88], [.12, .97], [0, 1.0]], 'airjatuh', '#bfe8ff', { n: 18, em: -.01 }).tabung(0, 1.44, 0, .7, .7, .03, 'kaca', '#8fd0ea', { n: 40 });
  for (let i = 0; i < 10; i++) { const a = i * PI / 5, L = []; for (let j = 0; j <= 9; j++) { const t = j / 9; L.push([cos(a) * (.74 + .62 * t), 1.5 + .16 * t - 1.24 * t * t, sin(a) * (.74 + .62 * t)]); } k.pipa(L, .042, 'airjatuh', '#a8e0f4', { n: 20, nr: 8 }); for (let j = 0; j < 5; j++) k.bola(cos(a + j * .09 - .18) * 1.37, .42, sin(a + j * .09 - .18) * 1.37, [.07, .03 + .03 * k.r(), .07], 'busa', '#ffffff', { n: 9, m: 6 }); }
  for (let i = 0; i < 10; i++) { const a = i * PI / 5 + .3; k.pipa([[0, 2.36, 0], [cos(a) * .16, 2.4, sin(a) * .16], [cos(a) * .36, 2.1, sin(a) * .36], [cos(a) * .48, 1.46, sin(a) * .48]], .018, 'airjatuh', '#d8f4ff', { n: 16, nr: 6 }); } } });
// ---- hewan
const kaki = (n, x, z, y, isi) => ({ ['langkah' + n]: { isi, poros: [x, y, z], sumbu: 'x', dari: 0, ke: 26 } });
pilah('burung', { kepakA: { isi: (c) => c[0] < -.1, poros: [-.05, .15, 0], sumbu: 'z', dari: -42, ke: 34, laju: 15 }, kepakB: { isi: (c) => c[0] > .1, poros: [.05, .15, 0], sumbu: 'z', dari: 42, ke: -34, laju: 15 } });
pilah('paus', { ayunEkor: { isi: (c) => c[2] < -3.2, poros: [0, 0, -2.95], sumbu: 'x', dari: -15, ke: 15, laju: 1.3 } }, { apung: { naik: .3, miring: 2, laju: .5 } });
const sapi = (id) => pilah(id, { ayunEkor: { isi: (c) => c[2] < -.7, poros: [.03, .98, -.7], sumbu: 'z', dari: -13, ke: 13, laju: 1.9 }, ayunKepala: { isi: (c) => c[2] > .8 && c[1] > .9, poros: [0, 1.06, .8], sumbu: 'x', dari: -5, ke: 13, laju: .9 }, ...kaki('A1', -.12, .4, .8, (c, s) => c[2] > .2 && c[2] < .6 && c[0] < 0 && c[1] < .72 && s[0] < .2), ...kaki('B1', .12, .33, .8, (c, s) => c[2] > .2 && c[2] < .6 && c[0] > 0 && c[1] < .72 && s[0] < .2), ...kaki('B2', -.13, -.52, .8, (c, s) => c[2] < -.3 && c[2] > -.68 && c[0] < 0 && c[1] < .72 && s[0] < .2), ...kaki('A2', .13, -.46, .8, (c, s) => c[2] < -.3 && c[2] > -.68 && c[0] > 0 && c[1] < .72 && s[0] < .2) });
for (const id of ['sapi', 'sapi_putih', 'kerbau']) sapi(id);
// ayam mematuk: kepala turun cepat dua kali lalu tegak melihat sekeliling
const patuk = (T, f) => { const q = ((T + f) % 3.4) / 3.4; return q < .5 ? max(0, sin(q * 4 * PI)) ** .7 : .06 * sin(q * 20); };
const ayam = (id, f) => pilah(id, { kepala: { isi: (c) => c[1] > .2 && c[2] > .04, poros: [0, .2, .06], sumbu: 'x', dari: 0, ke: 82 }, ayunEkor: { isi: (c) => c[1] > .22 && c[2] < -.1, poros: [0, .22, -.11], sumbu: 'x', dari: -6, ke: 8, laju: 3.1 }, ...kaki('A1', -.03, 0, .12, (c) => c[0] < -.012 && c[1] < .13), ...kaki('B1', .03, 0, .12, (c) => c[0] > .012 && c[1] < .13) }, { hidup: (c) => ({ kepala: c.jln > .05 ? .05 * sin(c.T * 14) : patuk(c.T, f) }) });
ayam('ayam_betina', 0); ayam('ayam_jago', 1.7);
pilah('ayam_putih', { kepala: { isi: (c) => c[1] > .3 && c[2] > .08, poros: [0, .27, .1], sumbu: 'x', dari: 0, ke: 70 } }, { hidup: (c) => ({ kepala: patuk(c.T, .8) }) });
// ---- mesin
pilah('lengan_robot', { ayunLengan: { isi: (c) => c[1] > 1.1, poros: [0, 1.2, 0], sumbu: 'y', dari: -55, ke: 55, laju: .9 } });
pilah('ketel_uap', { ayunJarum: { isi: (c, s, w) => w === '#d2281e' && c[0] < -.3, poros: [-.44, 1.32, .54], arah: [0, .43, .9], dari: -10, ke: 12, laju: 5.3 } }, { uap: [[-.8, 2.6, 0, .13, .9, '#e8e4de'], [.53, 1.75, 0, .05, 1.3, '#ffffff']] });
pilah('jam_pasir', { ayunAlir: { isi: () => false, kosong: 1, poros: [0, .1, 0], sumbu: 'y', dari: 0, ke: 1, laju: 1, tambah: (k) => k.tabung(0, .42, 0, .013, .009, .42, 'airjatuh', '#e8c078', { n: 8 }) } }, { ubah: [{ isi: (c, s) => s[0] < .03 && s[1] > .4, buang: 1 }] });
// ---- jam: jarum detik berdetak
const detak = (T) => ((floor(T) + min(1, (T - floor(T)) / .12)) % 60) / 60, detik = (y, z, r) => ({ detik: { isi: () => false, kosong: 1, poros: [0, y, z], sumbu: 'z', dari: 0, ke: -360, tambah: (k) => k.siku(0, r * .32, 0, r * .035, r * 1.05, .002, 'polos', '#d8322a').tabung(0, 0, 0, r * .07, r * .07, .005, 'polos', '#d8322a', { rx: PI / 2, n: 12 }) } });
pilah('jam_bulat', detik(.13, .026, .11), { hidup: (c) => ({ detik: detak(c.T) }) }); pilah('jam_kantor', detik(0, .042, .2), { hidup: (c) => ({ detik: detak(c.T) }) });
// ---- melayang, berputar, berasap, berkedip
pilah('drone', Object.fromEntries([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => ['putarBaling' + i, { isi: (c, s, w) => w === '#c9ced4' && c[0] * x > 0 && c[2] * z > 0, poros: [x * .28, .88, z * .28], sumbu: 'y', laju: i % 2 ? 43 : -43 }])), { apung: { naik: .07, miring: 3, laju: 1.7 } });
ASET.get('satelit').apung = { naik: .05, miring: 3, putar: 5, laju: .5 }; ASET.get('pulau_melayang').apung = { naik: .12, laju: .42 }; ASET.get('kapal_kontainer').apung = (b) => b.y < 0 ? { naik: .05, miring: .25, laju: .5 } : null;
for (const id of ['atom', 'dna']) ASET.get(id).apung = { putar: 26, naik: .02 }; ASET.get('matahari').apung = { putar: 3 };
pilah('roda_gigi', { putarGigi: { isi: () => true, poros: [0, 0, 0], sumbu: 'z', laju: .8 } });
pilah('gorden', semua, { ubah: [{ isi: () => true, mat: 'kainkibar', em: (x, y) => max(0, 1.7 - y) * .32 }] });
ASET.get('cerobong').uap = [[0, 11.3, 0, .55, 2.1, '#8d8a88'], [.15, 12.2, 0, .8, 1.5, '#a5a2a0']];  ASET.get('pabrik_cerobong').uap = [[5.12, 10.5, -5.52, .55, 2.1, '#8d8a88'], [5.25, 11.4, -5.52, .8, 1.5, '#a5a2a0']];
pilah('rak_server', { ...Object.fromEntries([0, 1, 2].map(j => ['led' + j, { isi: (c, s, w) => ['#2de2ff', '#ffb020'].includes(w) && floor(c[1] * 25 + c[0] * 40) % 3 === j, poros: [0, 0, 0] }])) }, { hidup: (c) => Object.fromEntries([0, 1, 2].map(j => ['led' + j, sin(c.T * (5.3 + j * 2.9) + j * 2) > -.45 ? 0 : null])) });
