// Render rentang frame preview [f0, f1) memakai mesin stickman-dunia-3d asli.
// Pakai: node render-shard.mjs <frame-awal> <frame-akhir> <keluar.mp4>
import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process'; import { fileURLToPath } from 'url';
const AKAR = path.dirname(fileURLToPath(import.meta.url));
const [f0, f1, keluar] = [ +process.argv[2], +process.argv[3], process.argv[4] ];
if (!(f1 > f0) || !keluar) { console.error('pakai: node render-shard.mjs <f0> <f1> <keluar.mp4>'); process.exit(1); }
const { buka_proyek, FPS } = await import(path.join(AKAR, 'mesin/engines/pipeline_engine/proyek.mjs'));
const { proyekHalaman } = await import(path.join(AKAR, 'mesin/engines/pipeline_engine/render.mjs'));
const { buka } = await import(path.join(AKAR, 'mesin/engines/rendering_engine/peramban.mjs'));
const P = await buka_proyek(path.join(AKAR, 'proyek-ungu'));
if (P.galat.length) { console.error('GALAT proyek:', P.galat); process.exit(1); }
const pr = proyekHalaman(P);
const p = await buka({ diam: 1, tambahan: P.tambahan });
await p.mutu(2);
const ENC = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-g', '30', '-video_track_timescale', '15360'];
fs.mkdirSync(path.dirname(path.resolve(keluar)), { recursive: true });
const tmp = keluar.replace(/\.mp4$/, `.${process.pid}.tmp.mp4`);
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709', ...ENC, '-an', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
const tamat = new Promise((r, j) => ff.on('exit', c => c ? j(new Error('ffmpeg ' + c)) : r()));
let kini = null; const t0 = Date.now();
for (let f = f0; f < f1; f++) {
  const t = f / FPS;
  const ad = P.adegan.find(a => t >= a.dari && t < a.sampai) || P.adegan.at(-1);
  if (kini !== ad.id) { await p.muat(pr, ad.id, '9:16'); kini = ad.id; }
  const b = await p.gambar(t + 1e-4);
  if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r));
  if ((f - f0 + 1) % 10 === 0) console.log(`frame ${f - f0 + 1}/${f1 - f0} · ${Math.round((Date.now() - t0) / 1000)} dtk`);
}
ff.stdin.end(); await tamat;
fs.renameSync(tmp, keluar);
await p.tutup();
console.log(`selesai ${keluar}: ${f1 - f0} frame dalam ${Math.round((Date.now() - t0) / 1000)} dtk`);
