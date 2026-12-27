// Preset kamera adaptif: jarak dihitung dari bingkai yang harus muat, jadi 9:16 dan 16:9 sama-sama rapi.
// jenis: tinggi bingkai (m), pusat pandang (m dari kaki), fov
export const UKURAN = {
  sangat_jauh: { n: 'Pembuka / establishing', h: 6.4, y: 1.9, f: 42, el: 11 }, lebar: { n: 'Lebar', h: 3.5, y: 1.02, f: 42, el: 6 }, penuh: { n: 'Badan penuh', h: 2.35, y: .84, f: 40, el: 4 }, sedang: { n: 'Sedang (pinggang ke atas)', h: 1.55, y: .98, f: 36, el: 2 }, dekat: { n: 'Dekat (wajah)', h: 1.02, y: 1.14, f: 32, el: 0 }, detail: { n: 'Detail benda', h: .62, y: 0, f: 32, el: 14 },
};
export const GERAK_KAM = { diam: 'Diam (napas halus)', maju: 'Dolly masuk', mundur: 'Dolly keluar', kiri: 'Truk ke kiri', kanan: 'Truk ke kanan', naik: 'Derek naik', turun: 'Derek turun', orbit_kiri: 'Mengitari ke kiri', orbit_kanan: 'Mengitari ke kanan', pan: 'Pan dari titik ke titik', tilt: 'Tilt dari bawah ke atas', ikuti: 'Mengikuti aktor', intip: 'Masuk dari balik benda', melesat: 'Melesat mendekat dari jauh', derek: 'Derek: turun dari atas sambil mendekat', vertigo: 'Latar melar, tokoh tetap (syok)' };
export const IRAMA_KAM = { halus: 'pelan-cepat-pelan', sentak: 'melesat di awal, lalu meluncur tipis', rem: 'cepat lalu berhenti lembut', rata: 'kecepatan tetap' }, SAPU_KAM = ['kanan', 'kiri', 'atas', 'bawah'];
export const KHUSUS = { pov: 'Sudut pandang mata aktor', bahu: 'Dari balik bahu', dua: 'Dua orang (two-shot)' };
