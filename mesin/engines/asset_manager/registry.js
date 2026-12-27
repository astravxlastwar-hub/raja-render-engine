// Pusat pendaftaran aset. Satu aset = metadata + fungsi pembuat bentuk (dipakai ulang, dibuat sekali, di-cache).
// aset('kursi_kayu', { n:'Kursi kayu', k:'furnitur/kursi', tag:'kursi kayu duduk', o:{warna:'#b98250'}, tab:[[0,0,.42,.42,.9]], titik:{duduk:[0,.45,.2,0]} }, (k,o)=>{ ... })
//   n nama · k kategori/sub · tag kata cari (Indonesia + Inggris) · o opsi bawaan
//   tab  tabrakan: [x,z,lebar,dalam,tinggi] dalam ruang aset (boleh fungsi (o)=>[...]); kosong = bisa dilewati
//   titik jangkar interaksi: [x,y,z,arahDerajat]; arah 0 = menghadap +z, 90 = +x
//   gerak bagian yang bisa bergerak didaftarkan lewat k.bagian(...)
export const ASET = new Map(), DUNIA = new Map(), DUPLIKAT = [];
export function aset(id, m, buat) { if (ASET.has(id)) DUPLIKAT.push(id); ASET.set(id, { id, v: 1, o: {}, tag: '', ...m, buat }); }
export function dunia(id, m) { if (DUNIA.has(id)) DUPLIKAT.push('dunia:' + id); DUNIA.set(id, { id, v: 1, tag: '', ...m }); }
export const opsi = (a, o) => ({ ...a.o, ...(o || {}) });
export const tabrakan = (a, o) => typeof a.tab === 'function' ? a.tab(opsi(a, o)) : a.tab || [];
export const jangkar = (a, o) => typeof a.titik === 'function' ? a.titik(opsi(a, o)) : a.titik || {};
