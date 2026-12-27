// Baca paket bentuk dari database/jala (Node: uji, indeks, dan server lokal).
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath } from 'url'; const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../database/jala'), P = new Map(); let I = null;
export const daftarJala = () => I ||= JSON.parse(fs.readFileSync(path.join(DIR, 'indeks.json')));
export function ambilJala(id) { const e = daftarJala()[id]; if (!e) throw new Error('jala tidak ada: ' + id); let b = P.get(e[0]); if (!b) P.set(e[0], b = zlib.brotliDecompressSync(fs.readFileSync(path.join(DIR, e[0] + '.br')))); return b.subarray(e[1], e[1] + e[2]); }
