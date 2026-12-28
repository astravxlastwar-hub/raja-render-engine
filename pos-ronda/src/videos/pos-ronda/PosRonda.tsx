// "MALAM TAHUN BARU, RAJA JAGA POS RONDA" — 80 s, 9 scenes, 2400 frames @30fps, 1080x1920.
// Paper-diorama engine asli (toon.ts cards + paperEdge, world.ts kampung set + pos ronda x=6,6,
// N8AO -> lens DOF -> bloom/grade), adaptasi komposisi Sampah.tsx yang lolos.
// Narasi POV Raja, kamera THIRD-PERSON selalu (Raja + warga terlihat). Ending reflektif tanpa CTA.
// Metafora: jadwal ronda kertas di tiang pos, tiga nama dicoret merah, nama RAJA membesar
// (S2 pop, S4 lebih besar, S6 raksasa menutupi papan POS RONDA), label JAGA SENDIRIAN/NITIP YA/SEPI
// pop mengikuti komentar warga, S7 jatuh satu-satu saat warga balik, S9 label JAGA tertiup angin.
// Set malam tahun baru di dalam mesin asli: panggangan jagung di gang kiri pos, lampu gantung,
// kembang api kertas jauh di langit belakang, tikar + nampan jagung + termos S7-S9. Engine kampung tidak diubah.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, HueSaturationEffect, BrightnessContrastEffect, VignetteEffect } from "postprocessing";
import { World, Kit, loadKit, Mood } from "../kampung/world";
import { Card } from "../kampung/chars";
import { LensBlur } from "../kampung/lensblur";
import { CHAR } from "../kampung/shade";
import { Particles, std, shadowed, rbox, box, cyl, canvasTex } from "../kampung/props";
import { woodTex } from "../kampung/tex";
import { rigPose, Beat } from "../kampung/rig";
import type { Expr, FrontOpts, Outfit } from "../kampung/toon";

export const POSRONDA_FRAMES = 2400; // 80 s @ 30 fps
const INK = "#241726";

// cast terkunci pola sampah. Navy hanya Raja.
const RAJA: Outfit = { jacket: "#27436b", pants: "#d8c9a8", boots: "#5a3b26", hat: "hair", hair: "#17131c", hairTop: 0.3,
  belt: "#7a5230", buttons: "#d8c9a8", build: "adult", skin: "#ffffff" };
const SARI: Outfit = { jacket: "#c46a3a", dress: "#c46a3a", pants: "#8a4a34", boots: INK, hat: "hijab",
  cap: "#d9a441", belt: null, build: "adult", skin: "#ffffff" };
const DARMAN: Outfit = { jacket: "#5d4128", shirtBatik: "#a8843c", pants: "#26222a", boots: INK, hat: "bowler", cap: "#17151a", moustache: "#b8b4ac", belt: null, build: "stout", skin: "#ffffff" };
const RIAN: Outfit = { jacket: "#4a7a3a", pants: "#2e4055", boots: "#3a2c20", hat: "straw",
  belt: null, build: "adult", skin: "#ffffff" };
const LASTRI: Outfit = { jacket: "#9c4468", dress: "#9c4468", pants: "#6e3550", boots: INK, hat: "hijab",
  cap: "#e6d7bd", glasses: true, belt: null, build: "stout", skin: "#ffffff" };

// batas scene dari timing voice asli (audio/timing.json, scene start - 0,25s)
const CUTS = [0, 251, 553, 909, 1153, 1500, 1690, 1879, 2105, 2400];
const XF = 10;
const shotAt = (f: number) => { let s = 0; for (let i = 0; i < 9; i++) if (f >= CUTS[i]) s = i; return s; };
const layersAt = (f: number): { shot: number; alpha: number }[] => {
  for (let i = 1; i < 9; i++) {
    const c = CUTS[i];
    if (f >= c - XF / 2 && f < c + XF / 2) return [{ shot: i - 1, alpha: 1 }, { shot: i, alpha: (f - (c - XF / 2) + 1) / (XF + 1) }];
  }
  return [{ shot: shotAt(f), alpha: 1 }];
};
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const seg = (f: number, a: number, b: number) => ease((f - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerpV = (a: THREE.Vector3, b: THREE.Vector3, t: number) => a.clone().lerp(b, t);
const hash = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const popK = (f: number, atSec: number) => {
  const t = clamp01((f - atSec * 30) / 16);
  return t <= 0 ? 0 : ease(t) + Math.sin(t * Math.PI) * 0.22 * (1 - t);
};

// titik tetap narasi: pos ronda engine x=6,6, Raja di depan pos, panggangan jagung kiri pos.
const POS = { x: 6.6, z: -2.9 };
const GRILL = { x: 4.35, z: -0.95 };

// MOODS malam biru sepanjang episode: key bulan dingin, lampu pos hangat (lamp), rim di kode.
// S1 meriah, S5 sepi lebih gelap, S6 paling gelap (hitung mundur), S7-S9 hangat pesta di pos.
const MOODS: Mood[] = [
  { sun: [-10, 12, 6], sunCol: "#8fb0dc", sunI: 0.85, fillI: 0.3, fillCol: "#93aed4", envI: 0.5, skyExp: 0.19, skySat: 0.62, fog: "#33415e", fogNear: 15, fogFar: 52, lamp: 1.25 }, // S1 pesta gang
  { sun: [-10, 12, 6], sunCol: "#8fb0dc", sunI: 0.8, fillI: 0.28, fillCol: "#93aed4", envI: 0.48, skyExp: 0.18, skySat: 0.6, fog: "#303d5a", fogNear: 15, fogFar: 52, lamp: 1.3 },  // S2 jadwal
  { sun: [-11, 11, 6], sunCol: "#84a6d4", sunI: 0.72, fillI: 0.26, fillCol: "#8aa6cc", envI: 0.45, skyExp: 0.17, skySat: 0.58, fog: "#2c3852", fogNear: 14, fogFar: 50, lamp: 1.3 }, // S3 kopi dingin
  { sun: [-11, 11, 6], sunCol: "#84a6d4", sunI: 0.68, fillI: 0.25, fillCol: "#8aa6cc", envI: 0.44, skyExp: 0.16, skySat: 0.56, fog: "#2a3550", fogNear: 14, fogFar: 50, lamp: 1.35 }, // S4 nitip pesan
  { sun: [-12, 10, 6], sunCol: "#7496c4", sunI: 0.55, fillI: 0.21, fillCol: "#7c98c0", envI: 0.38, skyExp: 0.14, skySat: 0.52, fog: "#242f48", fogNear: 13, fogFar: 46, lamp: 1.45 }, // S5 gang sepi
  { sun: [-12, 10, 6], sunCol: "#6a8cbc", sunI: 0.45, fillI: 0.18, fillCol: "#7290ba", envI: 0.34, skyExp: 0.12, skySat: 0.5, fog: "#202a42", fogNear: 13, fogFar: 44, lamp: 1.55 },  // S6 hitung mundur
  { sun: [-10, 12, 6], sunCol: "#8fb0dc", sunI: 0.8, fillI: 0.29, fillCol: "#93aed4", envI: 0.5, skyExp: 0.18, skySat: 0.64, fog: "#33415e", fogNear: 15, fogFar: 52, lamp: 1.4 },  // S7 warga balik
  { sun: [-10, 12, 6], sunCol: "#96b6e0", sunI: 0.85, fillI: 0.31, fillCol: "#9ab4d8", envI: 0.53, skyExp: 0.19, skySat: 0.68, fog: "#36466a", fogNear: 16, fogFar: 54, lamp: 1.45 }, // S8 pesta di pos
  { sun: [-10, 12, 6], sunCol: "#96b6e0", sunI: 0.85, fillI: 0.31, fillCol: "#9ab4d8", envI: 0.53, skyExp: 0.20, skySat: 0.7, fog: "#36466a", fogNear: 16, fogFar: 56, lamp: 1.5 },  // S9 ending wide
];
const SAT = [0.02, 0.0, -0.02, -0.02, -0.06, -0.08, 0.04, 0.08, 0.1];
const TINT: [number, number, number][] = [
  [0.82, 0.9, 1.12], [0.82, 0.9, 1.12], [0.8, 0.88, 1.12], [0.8, 0.88, 1.12], [0.76, 0.85, 1.14],
  [0.74, 0.84, 1.15], [0.85, 0.92, 1.1], [0.88, 0.94, 1.08], [0.88, 0.94, 1.08],
];

type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; focus: THREE.Vector3; cInf: number };
/** posisi Raja per scene (kamera tracking). Pos x=6,6, gang z=-0,5..-1,0. */
const rajaAt = (shot: number, f: number): [number, number] => {
  const lf = f - CUTS[shot];
  switch (shot) {
    case 0: return [6.35, -1.45];                                                                 // duduk/berdiri di pos, warga pesta kiri
    case 1: return [6.05, -1.35];                                                                 // menatap jadwal di tiang pos
    case 2: return [6.4, -1.4];                                                                   // duduk pos, kopi dingin
    case 3: return [6.3, -1.4];                                                                   // dititipi pesan
    case 4: return [lerp(6.3, 5.9, seg(lf, 60, 220)), -1.15];                                     // jalan pelan ke gang sepi
    case 5: return [6.15, -1.3];                                                                  // hitung mundur, kentongan
    case 6: return [lf < 90 ? 6.15 : lerp(6.15, 6.75, seg(lf, 90, 150)), -1.3];                   // kaget, minggir warga masuk
    case 7: return [6.55, -0.75];                                                                 // di tikar depan pos
    default: return [6.55, -0.75];                                                                // ending wide
  }
};
const camAt = (shot: number, f: number): Cam => {
  const t = ease(clamp01((f - CUTS[shot]) / (CUTS[shot + 1] - CUTS[shot])));
  const [rx, rz] = rajaAt(shot, f);
  switch (shot) {
    // S1 hook: pan pelan dari panggangan warga ke Raja di pos
    case 0: return { pos: lerpV(V(4.15, 2.3, 6.1), V(5.15, 2.2, 5.85), t), look: lerpV(V(4.9, 1.15, -1.15), V(5.65, 1.18, -1.3), t), fov: 52, focus: V(rx, 1.2, rz), cInf: 13 };
    // S2 jadwal: push-in ke tiang pos, jadwal + Raja + Darman
    case 1: return { pos: lerpV(V(4.95, 2.0, 5.2), V(5.15, 1.94, 4.8), t), look: V(5.85, 1.35, -1.55), fov: 50, focus: V(5.7, 1.25, -1.5), cInf: 13 };
    // S3 offset kanan rendah: Raja pos + Rian lewat kiri
    case 2: return { pos: lerpV(V(7.65, 2.05, 5.35), V(7.45, 2.0, 5.0), t), look: V(6.05, 1.12, -1.3), fov: 50, focus: V(rx, 1.2, rz), cInf: 13 };
    // S4 frontal gang: Lastri lewat depan pos
    case 3: return { pos: lerpV(V(4.55, 1.9, 5.75), V(4.75, 1.86, 5.4), t), look: V(5.8, 1.12, -1.2), fov: 52, focus: V(rx, 1.2, rz), cInf: 12 };
    // S5 wide sepi: gang kosong, Raja kecil di pos
    case 4: return { pos: lerpV(V(5.35, 2.35, 7.3), V(5.55, 2.15, 6.5), t), look: V(5.6, 1.0, -1.2), fov: 50, focus: V(rx, 1.2, rz), cInf: 10 };
    // S6 low push-in hitung mundur, jadwal raksasa + kembang api
    case 5: return { pos: lerpV(V(5.0, 1.95, 5.7), V(5.2, 1.9, 5.35), t), look: V(6.0, 1.45, -1.5), fov: 50, focus: V(rx, 1.25, rz), cInf: 14 };
    // S7 warga masuk dari kiri gang ke pos
    case 6: return { pos: lerpV(V(4.35, 2.15, 6.4), V(4.6, 2.1, 6.05), t), look: V(5.75, 1.12, -1.1), fov: 52, focus: V(5.8, 1.15, -1.1), cInf: 12 };
    // S8 tikar depan pos dari kanan-atas
    case 7: return { pos: lerpV(V(7.0, 2.25, 5.7), V(6.85, 2.15, 5.35), t), look: V(5.9, 0.85, -0.9), fov: 50, focus: V(rx, 1.05, rz), cInf: 12 };
    // S9 ending pull-out, pos hangat + kembang api langit
    default: return { pos: lerpV(V(5.8, 1.95, 6.3), V(5.95, 2.65, 9.6), t), look: lerpV(V(5.9, 1.05, -1.2), V(5.95, 1.25, -1.5), t), fov: 48, focus: V(rx, 1.1, rz), cInf: 9 };
  }
};

// ---------- props baru dari primitif engine (pola Sampah) ----------
/** jadwal ronda kertas: daftar nama, tiga dicoret merah, RAJA paling besar. Origin tengah. */
const jadwalTexture = () => {
  const { g, tex } = canvasTex(512, 640);
  g.fillStyle = "#f6e8c8"; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = "#2f5f4a"; g.lineWidth = 14; g.strokeRect(14, 14, 484, 612);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#2f5f4a"; g.font = "900 64px system-ui, sans-serif";
  g.fillText("JADWAL", 256, 72); g.fillText("RONDA", 256, 142);
  g.strokeStyle = "#2f5f4a"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(48, 192); g.lineTo(464, 192); g.stroke();
  const names = ["DARMAN", "RIAN", "LASTRI"];
  names.forEach((n, i) => {
    const y = 258 + i * 82;
    g.fillStyle = "#4a4038"; g.font = "700 56px system-ui, sans-serif";
    g.fillText(n, 256, y);
    g.strokeStyle = "#c0392b"; g.lineWidth = 11; g.lineCap = "round";
    g.beginPath(); g.moveTo(88, y + 14); g.lineTo(424, y - 18); g.stroke();
  });
  g.fillStyle = "#b03a2a"; g.font = "900 104px system-ui, sans-serif";
  g.fillText("RAJA", 256, 548);
  g.fillStyle = "#fff3c4"; g.beginPath(); g.moveTo(512, 640); g.lineTo(428, 640); g.lineTo(512, 556); g.fill();
  tex.needsUpdate = true;
  return tex;
};
const makeJadwal = () => {
  const edge = std("#e8d9ae", 0.92);
  const front = new THREE.MeshStandardMaterial({ map: jadwalTexture(), roughness: 0.88 });
  const back = new THREE.MeshStandardMaterial({ color: "#f6e8b8", roughness: 0.95 });
  const m = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.65, 0.016, 1, 0.006),
    [edge, edge, edge, edge, front, back]);
  const g = new THREE.Group(); g.add(m);
  return shadowed(g);
};
/** label kertas kuning, teks besar terbaca (pola Sampah). Origin tengah. */
const labelTexture = (text: string) => {
  const { g, tex } = canvasTex(640, 288);
  g.fillStyle = "#ffd94d"; g.fillRect(0, 0, 640, 288);
  g.fillStyle = "rgba(214,164,32,.55)"; g.fillRect(0, 238, 640, 50);
  g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(12, 12, 616, 264);
  g.fillStyle = "#241726"; g.textAlign = "center"; g.textBaseline = "middle";
  const words = text.split(" ");
  if (text.length > 9 && words.length > 1) {
    const mid = Math.ceil(words.length / 2);
    g.font = "900 92px system-ui, sans-serif";
    g.fillText(words.slice(0, mid).join(" "), 320, 88);
    g.fillText(words.slice(mid).join(" "), 320, 196);
  } else {
    g.font = `900 ${text.length > 7 ? 96 : text.length > 6 ? 112 : 128}px system-ui, sans-serif`;
    g.fillText(text, 320, 146);
  }
  g.fillStyle = "#fff3c4"; g.beginPath(); g.moveTo(640, 288); g.lineTo(548, 288); g.lineTo(640, 196); g.fill();
  g.strokeStyle = "rgba(36,23,38,.65)"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(548, 288); g.lineTo(640, 196); g.stroke();
  tex.needsUpdate = true;
  return tex;
};
const LABEL_TEXTS = ["JAGA SENDIRIAN", "NITIP YA", "SEPI", "JAGA"];
const makeLabel = (text: string, fadeable = false) => {
  const edge = std("#e8c93a", 0.92);
  const front = new THREE.MeshStandardMaterial({ map: labelTexture(text), roughness: 0.88, transparent: fadeable });
  const back = new THREE.MeshStandardMaterial({ color: "#f6e8b8", roughness: 0.95, transparent: fadeable });
  const m = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.198, 0.014, 1, 0.006),
    [edge, edge, edge, edge, front, back]);
  const g = new THREE.Group(); g.add(m);
  return shadowed(g);
};
/** jagung bakar: tongkol kuning kecokelatan + kulit hijau terkulai. Origin tengah, sumbu Y. */
const makeJagung = (bakar = 0.5) => {
  const g = new THREE.Group();
  const cols = ["#e8c33c", "#d9a83c", "#b87a34"];
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 6, 12),
    std(cols[Math.min(2, Math.floor(bakar * 3))], 0.62));
  g.add(body);
  for (let i = 0; i < 5; i++) { // biji jagung: titik-titik kecil melingkari tongkol
    for (let j = 0; j < 6; j++) {
      const a = (j / 6) * Math.PI * 2 + i * 0.5;
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), std("#f2d86a", 0.55));
      k.position.set(Math.cos(a) * 0.052, -0.1 + i * 0.05, Math.sin(a) * 0.052);
      g.add(k);
    }
  }
  for (const s of [-1, 1]) { // kulit terkulai
    const husk = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.24, 8), std("#5a8a3a", 0.85));
    husk.position.set(s * 0.07, -0.2, 0); husk.rotation.z = s * 0.85; husk.scale.z = 0.45;
    g.add(husk);
  }
  return shadowed(g);
};
/** panggangan jagung gang: kotak besi + arang menyala + jagung di atas + asap tipis (partikel engine). */
const makeGrill = () => {
  const g = new THREE.Group();
  const iron = std("#33302e", 0.6, 0.45);
  g.add(rbox(0.95, 0.42, 0.55, iron, 0, 0.42, 0, 0.03));
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    g.add(cyl(0.03, 0.035, 0.24, iron, sx * 0.4, 0.12, sz * 0.2, 8));
  const coalMat = new THREE.MeshStandardMaterial({ color: "#3a2018", emissive: "#ff5a1e", emissiveIntensity: 1.6, roughness: 0.9 });
  for (let i = 0; i < 9; i++) {
    const coal = new THREE.Mesh(new THREE.IcosahedronGeometry(0.055 + hash(i, 3) * 0.03, 0), coalMat);
    coal.position.set(-0.36 + (i % 3) * 0.36 + (hash(i, 4) - 0.5) * 0.08, 0.65, -0.15 + Math.floor(i / 3) * 0.15);
    g.add(coal);
  }
  for (let i = 0; i < 4; i++) { // jeruji
    const bar = cyl(0.012, 0.012, 0.95, iron, 0, 0.7, -0.18 + i * 0.12, 6);
    bar.rotation.z = Math.PI / 2; g.add(bar);
  }
  for (let i = 0; i < 3; i++) {
    const corn = makeJagung(0.4 + i * 0.25);
    corn.position.set(-0.28 + i * 0.28, 0.78, (hash(i, 7) - 0.5) * 0.16);
    corn.rotation.z = Math.PI / 2.15; corn.rotation.y = hash(i, 8) * 0.8;
    g.add(corn);
  }
  const glow = new THREE.PointLight(new THREE.Color(1, 0.5, 0.22), 5, 4.5, 2);
  glow.position.set(0, 0.95, 0.25); g.add(glow);
  return { group: shadowed(g), coalMat, glow };
};
/** nampan jagung bakar matang (dibawa Sari S7, di tikar S8). */
const makeNampan = () => {
  const g = new THREE.Group();
  g.add(cyl(0.34, 0.28, 0.045, std("#8a5a34", 0.7), 0, 0.02, 0, 20));
  for (let i = 0; i < 4; i++) {
    const corn = makeJagung(0.75);
    corn.position.set(-0.16 + (i % 2) * 0.3, 0.1 + Math.floor(i / 2) * 0.07, -0.08 + Math.floor(i / 2) * 0.17);
    corn.rotation.z = Math.PI / 2.1; corn.rotation.y = (hash(i, 5) - 0.5) * 0.7;
    g.add(corn);
  }
  return shadowed(g);
};
/** termos kopi + gelas. */
const makeTermos = () => {
  const g = new THREE.Group();
  g.add(cyl(0.09, 0.1, 0.42, std("#c0392b", 0.45), 0, 0.21, 0, 16));
  g.add(cyl(0.075, 0.085, 0.09, std("#e8e2d2", 0.5), 0, 0.465, 0, 16));
  g.add(cyl(0.055, 0.045, 0.09, std("#f2ead8", 0.5), 0.2, 0.045, 0.06, 14));
  const kopi = cyl(0.048, 0.048, 0.012, std("#3a2415", 0.35), 0.2, 0.088, 0.06, 14);
  g.add(kopi);
  return shadowed(g);
};
/** tikar anyaman bergaris depan pos. */
const makeTikar = () => {
  const { g: c, tex } = canvasTex(512, 288);
  const cols = ["#c2553a", "#e8d9ae", "#2f7f6a", "#e8d9ae", "#d9a441", "#e8d9ae"];
  cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * 48, 512, 48); });
  c.strokeStyle = "rgba(60,40,25,.35)"; c.lineWidth = 3;
  for (let x = 0; x <= 512; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 288); c.stroke(); }
  tex.needsUpdate = true;
  const top = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 });
  const edge = std("#b8a888", 0.95);
  const m = new THREE.Mesh(new RoundedBoxGeometry(2.7, 0.035, 1.5, 1, 0.012),
    [edge, edge, top, edge, edge, edge]);
  const g = new THREE.Group(); g.add(m);
  return shadowed(g);
};
/** lampu gantung gang: kabel melengkung + bohlam warna-warni menyala. */
const makeStringLights = () => {
  const g = new THREE.Group();
  const a = V(3.35, 3.55, -1.85), b = V(7.85, 3.55, -1.85);
  const mid = a.clone().add(b).multiplyScalar(0.5); mid.y -= 0.55;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.014, 5), std("#26222a", 0.7)));
  const cols = ["#ffd94d", "#ff7a5e", "#7ad9a8", "#7ab8ff", "#ff9ad9"];
  const mats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 11; i++) {
    const p = curve.getPoint(0.04 + i * 0.092);
    const mat = new THREE.MeshStandardMaterial({ color: cols[i % 5], emissive: cols[i % 5], emissiveIntensity: 1.8, roughness: 0.4 });
    mats.push(mat);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), mat);
    bulb.position.set(p.x, p.y - 0.1, p.z);
    g.add(bulb, cyl(0.01, 0.01, 0.09, std("#26222a", 0.7), p.x, p.y - 0.03, p.z, 6));
  }
  return { group: g, mats };
};
/** kembang api kertas: ledakan garis warna-warni di langit belakang, membesar lalu memudar. */
const BURSTS: { at: number; x: number; y: number; col: string; big: number }[] = [
  { at: 65, x: 3.4, y: 6.1, col: "#ffd94d", big: 0.8 },
  { at: 610, x: 8.3, y: 6.4, col: "#ff9ad9", big: 0.85 },
  { at: 1245, x: 2.8, y: 6.6, col: "#7ab8ff", big: 1.0 },
  { at: 1405, x: 8.6, y: 6.2, col: "#7ad9a8", big: 1.05 },
  { at: 1568, x: 5.9, y: 6.2, col: "#ffd94d", big: 1.55 },   // tengah malam, sesudah hitung mundur
  { at: 1635, x: 3.2, y: 6.3, col: "#ff7a5e", big: 1.1 },
  { at: 1925, x: 8.4, y: 6.6, col: "#ff9ad9", big: 1.15 },
  { at: 2185, x: 4.2, y: 7.0, col: "#7ad9a8", big: 1.35 },
  { at: 2315, x: 7.6, y: 6.7, col: "#ffd94d", big: 1.25 },
];
const makeBurst = (col: string) => {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 2.2, roughness: 0.4, transparent: true });
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + hash(i, 2) * 0.2;
    const r = 0.55 + hash(i, 3) * 0.5;
    const spark = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.16, 4, 8), mat);
    spark.position.set(Math.cos(a) * r, Math.sin(a) * r, (hash(i, 4) - 0.5) * 0.3);
    spark.rotation.z = a - Math.PI / 2;
    g.add(spark);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat);
    dot.position.set(Math.cos(a) * (r + 0.22), Math.sin(a) * (r + 0.22), (hash(i, 5) - 0.5) * 0.3);
    g.add(dot);
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), mat);
  g.add(core);
  return { group: g, mat };
};
/** kentongan genggam Raja (slit drum kayu + pemukul). */
const makeKentongan = () => {
  const g = new THREE.Group();
  const body = cyl(0.075, 0.09, 0.52, new THREE.MeshStandardMaterial({ map: woodTex([150, 105, 62], 3, 29), roughness: 0.85 }), 0, 0, 0, 14);
  g.add(body);
  g.add(box(0.03, 0.3, 0.02, std("#2c1e12", 0.9), 0, 0.02, 0.082)); // celah kentongan
  const stick = cyl(0.016, 0.02, 0.34, std("#8a5a34", 0.8), 0.16, 0.12, 0.06, 8);
  stick.rotation.z = -0.7; g.add(stick);
  return shadowed(g);
};

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.55, luminanceThreshold: 0.95, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.7 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("pos-ronda kit", { timeoutInMilliseconds: 120000 }));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  return kit;
};
type Post = { ao: boolean; lens: boolean; bloom: boolean; grade: boolean };
const toggles = (): Post => ({ ao: true, lens: true, bloom: true, grade: true, ...((getInputProps() as { post?: Partial<Post> }).post ?? {}) });
const q = (v: number | undefined, step: number) => (v === undefined ? undefined : Math.round(v / step) * step);
const drawQ = (card: Card, o: FrontOpts) => card.draw({
  ...o, phase: q(o.phase, 0.125), talk: q(o.talk, 0.25), lean: q(o.lean, 1), headTilt: q(o.headTilt, 1),
  reach: q(o.reach, 0.1), crouch: q(o.crouch, 0.1), armK: q(o.armK, 0.1), wave: q(o.wave, 0.1), drag: q(o.drag, 1),
  look: q(o.look, 0.2), tilt: q(o.tilt, 1), flush: q(o.flush, 0.1), sink: q(o.sink, 2), hipX: q(o.hipX, 2), shoulder: q(o.shoulder, 2),
  handR: o.handR ? [q(o.handR[0], 3)!, q(o.handR[1], 3)!] : undefined,
  handL: o.handL ? [q(o.handL[0], 3)!, q(o.handL[1], 3)!] : undefined,
});
const fwd = new THREE.Vector3();

const Inner: React.FC<{ kit: Kit; shot: number }> = ({ kit, shot }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const on = useMemo(toggles, []);
  const world = useMemo(() => new World(kit, gl, scene), [kit, gl, scene]);
  const cast = useMemo(() => ({
    raja: new Card(world.root, RAJA, "quilt"), sari: new Card(world.root, SARI, "quilt"),
    darman: new Card(world.root, DARMAN, "quilt"), rian: new Card(world.root, RIAN, "quilt"),
    lastri: new Card(world.root, LASTRI, "quilt"),
  }), [world]);
  const set = useMemo(() => {
    const particles = new Particles();
    const grill = makeGrill();
    grill.group.position.set(GRILL.x, 0, GRILL.z); grill.group.rotation.y = 0.12;
    const jadwal = makeJadwal();
    const labels = LABEL_TEXTS.map((t) => makeLabel(t));
    const labelWind = makeLabel("JAGA", true);
    const nampan = makeNampan();
    const termos = makeTermos();
    const tikar = makeTikar();
    tikar.position.set(5.85, 0.05, -0.48); tikar.rotation.y = 0.06;
    const stringLights = makeStringLights();
    const bursts = BURSTS.map((b) => makeBurst(b.col));
    const kentongan = makeKentongan();
    const jagungRaja = makeJagung(0.8);
    // rim hangat lampu pos dari kanan-belakang tokoh (lampu ketiga)
    const rim = new THREE.PointLight(new THREE.Color(1, 0.74, 0.42), 6, 11, 2);
    rim.position.set(7.6, 3.1, 1.6);
    // key hangat pos ronda di atas Raja
    const posLight = new THREE.PointLight(new THREE.Color(1, 0.78, 0.45), 16, 10, 2);
    posLight.position.set(POS.x, 2.6, -2.2);
    world.root.add(particles.group, grill.group, jadwal, nampan, termos, tikar,
      stringLights.group, kentongan, jagungRaja, labelWind, rim, posLight,
      ...labels, ...bursts.map((b) => b.group));
    return { particles, grill, jadwal, labels, labelWind, nampan, termos, tikar, stringLights, bursts, kentongan, jagungRaja, rim, posLight };
  }, [world]);
  const fx = useMemo(() => ({
    lens: new LensBlur({ maxCoC: 27, nearScale: 1.38 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    sat: new HueSaturationEffect({ saturation: 0.1 }),
    con: new BrightnessContrastEffect({ contrast: 0.03 }),
    vig: new VignetteEffect({ offset: 0.31, darkness: 0.42 }),
  }), []);
  const post = useMemo(() => {
    const list: [boolean, object][] = [[on.bloom, fx.bloom], [true, fx.tone], [on.grade, fx.sat], [on.grade, fx.con], [on.grade, fx.vig]];
    return (
      <EffectComposer multisampling={4} autoClear={false}>
        <>
          {on.ao && <N8AO aoRadius={0.9} distanceFalloff={0.6} intensity={2.2} aoSamples={16} denoiseSamples={8} denoiseRadius={8} halfRes={false} />}
          {on.lens && <primitive object={fx.lens.pre} dispose={null} />}
          {on.lens && <primitive object={fx.lens.main} dispose={null} />}
          {list.filter(([u]) => u).map(([, o], i) => <primitive key={i} object={o} dispose={null} />)}
        </>
      </EffectComposer>
    );
  }, [fx, on]);

  const cam = camera as THREE.PerspectiveCamera;
  const c = camAt(shot, f);
  cam.position.copy(c.pos);
  cam.lookAt(c.look);
  if (cam.fov !== c.fov) { cam.fov = c.fov; cam.updateProjectionMatrix(); }
  world.update(f, cam, MOODS[shot]);
  world.setPot(0);
  world.setWindows(Array.from({ length: 12 }, (_, i) => (i % 3 === 0 ? 0.85 : 0.15)), 0);
  const tint = TINT[shot];
  CHAR.uCharTint.value.set(tint[0], tint[1], tint[2]);
  CHAR.uCharShade.value = 0.78;
  fx.sat.saturation = SAT[shot];
  set.particles.update(f, shot >= 7 ? 0.22 : 0.12);
  set.rim.intensity = shot === 5 ? 7.5 : 6;
  set.posLight.intensity = [15, 16, 16, 16, 18, 20, 17, 17, 18][shot] * (0.97 + 0.03 * Math.sin(f * 1.3));
  // arang panggangan: menyala saat pesta, meredup gang sepi, mati sesudah pindah ke pos
  const coalI = [1.7, 1.5, 1.3, 1.1, 0.55, 0.35, 0.3, 0.25, 0.2][shot];
  set.grill.coalMat.emissiveIntensity = coalI * (0.9 + 0.1 * Math.sin(f * 0.9));
  set.grill.glow.intensity = coalI * 3;
  set.grill.group.visible = shot <= 6;
  // lampu gantung: meriah S1, sebagian redup S5-S6, hangat lagi S7-S9
  set.stringLights.mats.forEach((m, i) => {
    m.emissiveIntensity = (shot === 5 ? 0.9 : shot === 4 ? 1.2 : 1.9) * (0.92 + 0.08 * Math.sin(f * 0.22 + i * 1.4));
  });
  // kembang api kertas mengikuti jadwal ledakan (suara di mix pada detik yang sama)
  set.bursts.forEach((b, i) => {
    const spec = BURSTS[i];
    const k = (f - spec.at) / 58;
    const onBurst = k >= 0 && k <= 1;
    b.group.visible = onBurst;
    if (onBurst) {
      const grow = 0.25 + ease(clamp01(k * 1.6)) * spec.big;
      b.group.position.set(spec.x, spec.y - k * k * 0.55, -9.5);
      b.group.scale.setScalar(grow);
      b.group.rotation.z = k * 0.35;
      b.mat.opacity = k < 0.12 ? k / 0.12 : 1 - seg(k, 0.45, 1);
      b.mat.emissiveIntensity = 2.4 * (1 - k * 0.55);
    }
  });

  const lf = f - CUTS[shot];
  for (const card of Object.values(cast)) card.mesh.visible = false;
  for (const g of [set.jadwal, set.nampan, set.termos, set.tikar, set.kentongan, set.jagungRaja, set.labelWind, ...set.labels]) g.visible = false;
  const grass = world.root.getObjectByName("grass");
  if (grass) grass.scale.y = shot === 8 ? 0.12 : shot === 4 ? 0.18 : 0.28;
  const fgFence = world.root.getObjectByName("fgFence");
  if (fgFence) fgFence.visible = shot === 0 || shot === 7;
  world.chairs.forEach((ch, i) => { ch.position.set(-8.6 + i * 0.8, 0, -1.3); ch.rotation.set(0, Math.PI + (i - 1) * 0.3, 0); });

  const [rx, rz] = rajaAt(shot, f);
  const camYaw = Math.atan2(cam.position.x - rx, cam.position.z - rz);
  const nrm: [number, number] = [Math.sin(camYaw), Math.cos(camYaw)];
  const bob = Math.abs(Math.sin(f * 0.42)) * 0.03;

  const show = (card: Card, x: number, z: number, scale: number, y = 0) => {
    card.mesh.visible = true; card.place(x, z, cam, scale); card.mesh.position.y = y;
  };
  const walk = (card: Card, x: number, z: number, scale: number, dir: 1 | -1, expr: Expr, seed: number, extra: FrontOpts = {}, phaseDiv = 15) => {
    drawQ(card, {
      mode: "stroll", phase: f / phaseDiv, expr, facing: dir, turn: 0.68, seed,
      lean: dir * 2.5 + Math.sin(f * 0.07 + seed) * 1.2, headTilt: Math.sin(f * 0.11 + seed) * 2,
      blink: (f + seed * 17) % 79 > 75 ? 1 : 0, ...extra,
    });
    show(card, x, z, scale, Math.abs(Math.sin(f * 0.42 + seed)) * 0.028);
  };
  const stand = (card: Card, outfit: Outfit, x: number, z: number, scale: number, beats: Beat[],
    exprSeq: [number, Expr][], seed: number, extra: FrontOpts = {}, y = 0) => {
    const fo = rigPose(Math.max(0, lf), outfit, beats, [], exprSeq, seed).fo;
    drawQ(card, { ...fo, seed, ...extra });
    show(card, x, z, scale, y);
  };
  const talkS = (a: number, b: number, rate = 1.3) => (f >= a * 30 && f <= b * 30 ? Math.max(0, Math.sin(f * rate)) * 0.65 : 0);

  // ---------- jadwal ronda + label kertas ----------
  const labelRot = (i: number) => (hash(i, 3) - 0.5) * 0.15 + Math.sin(f * 0.08 + i * 1.7) * 0.014;
  // jadwal di tiang kiri pos (5,45, z=-2,0), membesar tiap scene; S6 raksasa menutupi papan POS RONDA
  if (shot <= 5) {
    const grow: [number, number, number][] = [ // [x, y, skala] per shot 0..5
      [5.48, 1.72, 0.95], [5.48, 1.78, 1.35], [5.48, 1.78, 1.42],
      [5.55, 1.85, 1.75], [5.6, 1.92, 1.95], [5.62, 2.28, 2.35],
    ];
    const [jx, jy, js] = grow[shot];
    const pop = shot === 1 ? popK(f, 11.2) : shot === 5 ? lerp(1.95, 2.35, popK(f, 52.9)) / 2.35 : 1;
    set.jadwal.visible = true;
    set.jadwal.position.set(jx, jy, -2.0);
    set.jadwal.rotation.set(-0.04, 0.06, labelRot(9));
    set.jadwal.scale.setScalar(Math.max(js * pop, 0.001));
  }
  const placeLabel = (i: number, x: number, y: number, z: number, s: number) => {
    const k = set.labels[i];
    k.visible = s > 0.02;
    if (!k.visible) return;
    k.position.set(x, y, z);
    k.rotation.set(-0.05, 0.04, labelRot(i));
    k.scale.setScalar(s);
  };
  // pop label mengikuti baris pemicu: JAGA SENDIRIAN 15,49 (Darman) · NITIP YA 35,41 (Lastri) · SEPI 53,0 (narasi)
  if (shot >= 1 && shot <= 5) placeLabel(0, 7.4, 2.1, -1.95, 1.3 * (shot === 1 ? popK(f, 15.49) : 1));
  if (shot >= 3 && shot <= 5) placeLabel(1, 4.65, 2.3, -1.7, 1.15 * (shot === 3 ? popK(f, 35.41) : 1));
  if (shot === 5) placeLabel(2, 7.35, 1.3, -1.8, 1.4 * popK(f, 53.0));
  if (shot === 6) {
    // jadwal + semua label jatuh satu-satu sesudah Sari bicara (mulai lf 55)
    const from: [THREE.Group, number, number, number, number][] = [
      [set.jadwal, 5.62, 2.28, -2.0, 2.35],
      [set.labels[0], 7.4, 2.1, -1.95, 1.3],
      [set.labels[1], 4.65, 2.3, -1.7, 1.15],
      [set.labels[2], 7.35, 1.3, -1.8, 1.4],
    ];
    from.forEach(([g, x0, y0, z0, s], i) => {
      const start = 55 + i * 14;
      g.visible = true;
      if (lf < start) {
        g.position.set(x0, y0, z0);
        g.rotation.set(-0.04, 0.05, labelRot(i));
      } else {
        const k = clamp01((lf - start) / 26);
        g.position.set(x0 + (hash(i, 7) - 0.5) * 0.8 * ease(k),
          lerp(y0, 0.09, k * k) + Math.sin(k * Math.PI) * 0.1, lerp(z0, -1.05, ease(k)));
        g.rotation.set(lerp(-0.04, -Math.PI / 2 + (hash(i, 9) - 0.5) * 0.4, ease(k)),
          (hash(i, 11) - 0.5) * 1.1 * ease(k), labelRot(i) + Math.sin(k * 9 + i) * 0.3 * (1 - k));
      }
      g.scale.setScalar(s);
    });
  } else if (shot === 8) {
    // label terakhir JAGA tertiup angin naik di antara kembang api, memudar di ujung
    const k = ease(clamp01(lf / 230));
    const w = set.labelWind;
    w.visible = true;
    w.position.set(lerp(5.6, 7.4, k), 0.5 + k * 2.6 + Math.sin(k * Math.PI * 3) * 0.3, lerp(-0.9, -1.8, k));
    w.rotation.set(-0.6 + Math.sin(f * 0.14) * 0.45, 0.25 + Math.sin(f * 0.07) * 0.3, Math.sin(f * 0.1) * 0.6);
    w.scale.setScalar(1.15);
    const fade = 1 - seg(lf, 205, 258);
    w.traverse((m) => {
      const mat = (m as THREE.Mesh).material as THREE.Material | THREE.Material[];
      if (Array.isArray(mat)) mat.forEach((mm) => { if ("opacity" in mm) (mm as THREE.MeshStandardMaterial).opacity = fade; });
    });
  }
  // kentongan di tangan/samping Raja S3 + S6 (ketuk hitung mundur)
  if (shot === 2 || shot === 5) {
    set.kentongan.visible = true;
    const tap = shot === 5 ? Math.max(0, Math.sin(lf * 0.55)) * 0.12 : 0;
    set.kentongan.position.set(rx - 0.38, 0.82 + bob * 0.4 - tap, rz + 0.2);
    set.kentongan.rotation.set(0.12 + tap * 1.6, camYaw, 0.18);
  }
  // termos + gelas kopi di bangku pos S3-S6, di tikar S7-S9
  if (shot >= 2 && shot <= 5) {
    set.termos.visible = true;
    set.termos.position.set(7.05, 0.52, -1.55);
  } else if (shot >= 7) {
    set.termos.visible = true;
    set.termos.position.set(6.15, 0.04, -0.35);
  }

  if (shot === 0) { // S1 HOOK: warga bakar jagung kiri, Raja sendiri di pos, Sari janji antar
    stand(cast.raja, RAJA, rx, rz, 1.02,
      [{ f: 0, R: "hip", L: "hip", lean: -2, head: 4, look: -0.85, sink: 5 },
       { f: 110, R: "chin", lean: 2, head: 6, look: -0.7, sink: 7, shoulder: 5 },
       { f: 190, R: "palm", lean: -1, head: 3, look: 0.55, sink: 6 }],
      [[0, "tired"], [110, "sad"], [190, "sheepish"]], 21,
      { facing: -1, turn: 0.5, talk: talkS(0.4, 5.78, 1.1) });
    // warga di panggangan: Darman kipas, Rian + Lastri nunggu jagung
    stand(cast.darman, DARMAN, 3.72, -0.72, 0.97,
      [{ f: 0, R: "palm", L: "hip", lean: 7, head: 9, look: 0.8 },
       { f: 120, R: "up", lean: 5, head: 4, look: 0.85 }],
      [[0, "content"], [120, "grin"]], 11,
      { facing: 1, turn: 0.55, wave: Math.sin(f * 0.5) * 0.55 });
    stand(cast.rian, RIAN, 4.95, -0.62, 0.97,
      [{ f: 0, R: "hip", L: "hip", lean: -4, head: 6, look: -0.8 },
       { f: 130, R: "up", lean: -2, head: -5, look: -0.4 }],
      [[0, "grin"], [130, "joy"]], 29,
      { facing: -1, turn: 0.55 });
    stand(cast.lastri, LASTRI, 4.55, -1.42, 0.96,
      [{ f: 0, R: "palm", L: "hip", lean: 4, head: 5, look: 0.75 }],
      [[0, "content"], [140, "grin"]], 23,
      { facing: 1, turn: 0.52 });
    if (lf < 150) { // Sari jalan dari panggangan ke arah pos bawa nampan kosong/jagung
      walk(cast.sari, lerp(4.9, 5.55, ease(clamp01(lf / 150))), -0.78, 0.97, 1, "grin", 13,
        { arm: "chest", armK: 1, look: 0.7 }, 16);
      set.nampan.visible = true;
      set.nampan.position.set(lerp(4.9, 5.55, ease(clamp01(lf / 150))) + 0.32, 0.92 + bob, -0.6);
      set.nampan.rotation.y = 0.4;
    } else {
      stand(cast.sari, SARI, 5.55, -0.78, 0.97,
        [{ f: 150, R: "palm", L: "palm", lean: 5, head: 3, look: 0.9 }],
        [[150, "grin"]], 13,
        { facing: 1, turn: 0.55, talk: talkS(6.06, 8.12, 1.28) });
      set.nampan.visible = true;
      set.nampan.position.set(5.87, 0.92, -0.6);
      set.nampan.rotation.y = 0.4;
    }
  } else if (shot === 1) { // S2 LEAD: Raja menatap jadwal dicoret, Darman santai lewat
    stand(cast.raja, RAJA, rx, rz, 1.02,
      [{ f: 0, R: "point", L: "hip", lean: -5, head: -4, look: -0.85, sink: 3 },
       { f: 130, R: "chin", lean: 1, head: 7, look: -0.6, sink: 8, shoulder: 6 },
       { f: 215, R: "hip", L: "hip", lean: -2, head: 5, look: 0.7, sink: 8 }],
      [[0, "suspicious"], [130, "tired"], [215, "annoyed"]], 21,
      { facing: -1, turn: 0.48, talk: talkS(8.62, 14.91, 1.08) });
    if (lf < 190) {
      walk(cast.darman, lerp(4.15, 5.05, ease(clamp01(lf / 190))), -0.62, 0.97, 1, "content", 11,
        { look: 0.65 }, 17);
    } else {
      stand(cast.darman, DARMAN, 5.05, -0.62, 0.97,
        [{ f: 190, R: "shrug", L: "shrug", lean: 5, head: -3, look: 0.9 },
         { f: 255, R: "palm", L: "hip", lean: 4, head: 2, look: 0.85 }],
        [[190, "smug"], [255, "grin"]], 11,
        { facing: 1, turn: 0.55, talk: talkS(15.19, 18.19, 1.2) });
    }
    stand(cast.rian, RIAN, 4.35, -1.45, 0.94,
      [{ f: 0, R: "hip", L: "hip", lean: 3, head: 6, look: 0.6 }],
      [[0, "content"]], 29, { facing: 1, turn: 0.5 });
  } else if (shot === 2) { // S3 BODY: Raja duduk pos kopi dingin, Rian lewat nitip jagung
    stand(cast.raja, RAJA, rx, rz, 1.02,
      [{ f: 0, R: "chin", L: "rest", lean: 4, head: 8, look: -0.5, sink: 12, shoulder: 6 },
       { f: 150, R: "palm", lean: 2, head: 5, look: -0.85, sink: 10 },
       { f: 260, R: "hip", L: "hip", lean: -2, head: 7, look: -0.3, sink: 11, shoulder: 7 }],
      [[0, "tired"], [150, "sheepish"], [260, "sad"]], 21,
      { facing: -1, turn: 0.5, talk: talkS(18.69, 23.16, 1.08) + talkS(26.84, 30.06, 1.08) });
    if (lf < 170) {
      walk(cast.rian, lerp(3.9, 5.35, ease(clamp01(lf / 170))), -0.68, 0.97, 1, "grin", 29,
        { look: 0.7 }, 15);
    } else if (lf < 255) {
      stand(cast.rian, RIAN, 5.35, -0.68, 0.97,
        [{ f: 170, R: "palm", L: "hip", lean: 6, head: 2, look: 0.9 },
         { f: 220, R: "point", lean: 7, head: 3, look: 0.9 }],
        [[170, "grin"]], 29,
        { facing: 1, turn: 0.55, talk: talkS(23.44, 26.56, 1.26) });
    } else {
      walk(cast.rian, lerp(5.35, 4.35, ease(clamp01((lf - 255) / 95))), -0.68, 0.97, -1, "content", 29,
        { look: -0.6 }, 15);
    }
    stand(cast.sari, SARI, 4.15, -1.4, 0.94,
      [{ f: 0, R: "palm", L: "hip", lean: 4, head: 6, look: 0.65 }],
      [[0, "content"]], 13, { facing: 1, turn: 0.5 });
  } else if (shot === 3) { // S4 OPEN LOOP: Lastri lewat nitip pesan, jadwal membesar
    stand(cast.raja, RAJA, rx, rz, 1.02,
      [{ f: 0, R: "hip", L: "hip", lean: -2, head: 4, look: -0.8, sink: 7 },
       { f: 120, R: "palm", L: "palm", lean: 3, head: 5, look: -0.85, sink: 8 },
       { f: 200, R: "chin", lean: 1, head: 8, look: -0.25, sink: 10, shoulder: 7 }],
      [[0, "tired"], [120, "sheepish"], [200, "sad"]], 21,
      { facing: -1, turn: 0.5, talk: talkS(30.56, 34.83, 1.08) });
    if (lf < 140) {
      walk(cast.lastri, lerp(3.95, 5.3, ease(clamp01(lf / 140))), -0.72, 0.97, 1, "content", 23,
        { look: 0.65 }, 16);
    } else if (lf < 225) {
      stand(cast.lastri, LASTRI, 5.3, -0.72, 0.97,
        [{ f: 140, R: "point", L: "hip", lean: -6, head: -3, look: -0.85 },
         { f: 185, R: "palm", lean: 5, head: 3, look: 0.9 }],
        [[140, "grin"]], 23,
        { facing: 1, turn: 0.55, talk: talkS(35.11, 38.2, 1.24) });
    } else {
      walk(cast.lastri, lerp(5.3, 4.1, ease(clamp01((lf - 225) / 110))), -0.72, 0.97, -1, "content", 23,
        { look: -0.6 }, 16);
    }
  } else if (shot === 4) { // S5 OPEN LOOP: gang sepi, Raja jalan pelan menatap gang kosong
    if (lf < 230) {
      walk(cast.raja, rx, rz, 1.0, -1, lf < 130 ? "sad" : "tired", 21,
        { look: -0.55, headTilt: 6, talk: talkS(38.7, 45.12, 1.06) + talkS(45.4, 49.75, 1.06) }, 19);
    } else {
      stand(cast.raja, RAJA, rx, rz, 1.0,
        [{ f: 230, R: "hip", L: "hip", lean: -2, head: 6, look: -0.7, sink: 9, shoulder: 7 },
         { f: 300, R: "chin", lean: 1, head: -6, look: -0.35, sink: 8 }],
        [[230, "sad"], [300, "tired"]], 21,
        { facing: -1, turn: 0.5, talk: talkS(45.4, 49.75, 1.06) });
    }
  } else if (shot === 5) { // S6 BODY: hitung mundur sendirian, kentongan, kembang api besar
    stand(cast.raja, RAJA, rx, rz, 1.03,
      [{ f: 0, R: "palm", L: "hip", lean: -2, head: -5, look: -0.35, sink: 5 },
       { f: 62, R: "up", lean: -4, head: -8, look: -0.2, sink: 3 },
       { f: 105, R: "hip", L: "hip", lean: -1, head: 7, look: -0.45, sink: 10, shoulder: 8 }],
      [[0, "determined"], [62, "awe"], [105, "sad"]], 21,
      { facing: -1, turn: 0.5, talk: talkS(50.25, 52.42, 0.9) + talkS(52.7, 55.82, 1.05) });
  } else if (shot === 6) { // S7 KLIMAKS: warga balik berbondong, pesta pindah ke pos, label jatuh
    if (lf < 95) {
      stand(cast.raja, RAJA, rx, rz, 1.02,
        [{ f: 0, R: "hip", L: "hip", lean: -2, head: 6, look: -0.8, sink: 9 },
         { f: 60, R: "up", L: "up", lean: -5, head: -4, look: -0.9, sink: 4, shoulder: 9 }],
        [[0, "sad"], [60, "shock"]], 21,
        { facing: -1, turn: 0.5 });
    } else {
      stand(cast.raja, RAJA, rx, rz, 1.02,
        [{ f: 95, R: "palm", L: "palm", lean: 4, head: 2, look: -0.9, sink: 4 },
         { f: 150, R: "hip", L: "hip", lean: -2, head: -2, look: -0.7, sink: 2 }],
        [[95, "joy"], [150, "grin"]], 21,
        { facing: -1, turn: 0.5 });
    }
    // Sari depan bawa nampan jagung, Darman termos, Rian + Lastri tikar (tikar muncul S8)
    const enter = (from: number, to: number, a: number, b: number) => lerp(from, to, ease(clamp01((lf - a) / (b - a))));
    if (lf < 120) {
      walk(cast.sari, enter(3.7, 5.35, 0, 120), -0.72, 0.98, 1, "joy", 13,
        { arm: "chest", armK: 1, look: 0.75, talk: talkS(56.6, 59.24, 1.26) }, 14);
      set.nampan.visible = true;
      set.nampan.position.set(enter(3.7, 5.35, 0, 120) + 0.34, 0.94 + bob, -0.54);
      set.nampan.rotation.y = 0.4;
    } else {
      stand(cast.sari, SARI, 5.35, -0.72, 0.98,
        [{ f: 120, R: "palm", L: "palm", lean: 6, head: 2, look: 0.92 }],
        [[120, "joy"]], 13,
        { facing: 1, turn: 0.55, talk: talkS(56.6, 59.24, 1.26) });
      set.nampan.visible = true;
      set.nampan.position.set(5.69, 0.94, -0.54);
      set.nampan.rotation.y = 0.4;
    }
    if (lf < 150) {
      walk(cast.darman, enter(3.35, 4.85, 18, 150), -1.15, 0.97, 1, "grin", 11,
        { arm: "chest", armK: 0.9, look: 0.7, talk: talkS(59.52, 62.39, 1.18) }, 15);
      set.termos.visible = true;
      set.termos.position.set(enter(3.35, 4.85, 18, 150) + 0.3, 0.62 + bob, -0.98);
    } else {
      stand(cast.darman, DARMAN, 4.85, -1.15, 0.97,
        [{ f: 150, R: "palm", L: "hip", lean: 5, head: 2, look: 0.9 }],
        [[150, "grin"]], 11,
        { facing: 1, turn: 0.55, talk: talkS(59.52, 62.39, 1.18) });
      set.termos.visible = true;
      set.termos.position.set(5.15, 0.62, -0.98);
    }
    walk(cast.rian, enter(3.3, 4.6, 24, 150), -0.55, 0.96, 1, "joy", 29, { look: 0.7 }, 14);
    walk(cast.lastri, enter(3.05, 4.35, 36, 165), -1.3, 0.96, 1, "grin", 23, { look: 0.65 }, 15);
  } else { // S8 + S9: pesta kecil di tikar depan pos, kembang api, label JAGA tertiup (S9)
    set.tikar.visible = true;
    set.nampan.visible = true;
    set.nampan.position.set(5.75, 0.06, -0.5);
    set.nampan.rotation.y = 0.4;
    stand(cast.raja, RAJA, rx, rz, 1.02,
      [{ f: 0, R: "palm", L: "hip", lean: 3, head: 6, look: -0.65, sink: 8 },
       { f: 110, R: "chin", lean: 2, head: 4, look: -0.5, sink: 7 },
       { f: 190, R: "hip", L: "hip", lean: -2, head: -3, look: -0.35, sink: 4 }],
      [[0, "joy"], [110, "content"], [190, "relief"]], 21,
      { facing: -1, turn: 0.52, talk: shot === 7 ? talkS(62.89, 66.98, 1.08) : talkS(70.43, 77.46, 1.05) });
    // jagung di tangan Raja
    set.jagungRaja.visible = true;
    set.jagungRaja.position.set(rx - 0.34, 0.92 + bob * 0.4, rz + 0.2);
    set.jagungRaja.rotation.set(0.4, camYaw, 0.9);
    stand(cast.sari, SARI, 5.55, -0.85, 0.98,
      [{ f: 0, R: "palm", L: "hip", lean: 6, head: 3, look: 0.9 },
       { f: 130, R: "up", lean: 4, head: -4, look: 0.6 }],
      [[0, "joy"], [130, "grin"]], 13,
      { facing: 1, turn: 0.55, talk: shot === 7 ? talkS(67.26, 69.93, 1.26) : 0,
        wave: shot === 8 && lf > 120 ? Math.sin(f * 0.3) * 0.5 : 0 });
    stand(cast.darman, DARMAN, 4.72, -0.42, 0.97,
      [{ f: 0, R: "palm", L: "hip", lean: 5, head: 3, look: 0.85 }],
      [[0, "grin"], [150, "content"]], 11,
      { facing: 1, turn: 0.55 });
    stand(cast.rian, RIAN, 5.22, -1.28, 0.96,
      [{ f: 0, R: "up", L: "hip", lean: -3, head: -5, look: 0.55 },
       { f: 120, R: "palm", lean: 3, head: 3, look: 0.8 }],
      [[0, "joy"], [120, "grin"]], 29,
      { facing: 1, turn: 0.52, wave: lf > 60 && lf < 150 ? Math.sin(f * 0.34) * 0.6 : 0 });
    stand(cast.lastri, LASTRI, 7.35, -1.05, 0.96,
      [{ f: 0, R: "palm", L: "hip", lean: -5, head: 3, look: -0.85 }],
      [[0, "grin"], [160, "content"]], 23,
      { facing: -1, turn: 0.55 });
  }

  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.3, c.focus.clone().sub(cam.position).dot(fwd));
  fx.lens.cInf = c.cInf;
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const PosRonda: React.FC = () => {
  const kit = useKit();
  const f = useCurrentFrame();
  if (!kit) return null;
  const fadeIn = 1 - seg(f, 0, 8);
  const fadeOut = seg(f, 2332, 2399);
  return (
    <AbsoluteFill style={{ background: "#1c2740" }}>
      {layersAt(f).map((l) => (
        <AbsoluteFill key={l.shot} style={{ opacity: l.alpha }}>
          <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows="soft"
            gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
            camera={{ fov: 50, near: 0.1, far: 1500 }}>
            <Inner kit={kit} shot={l.shot} />
          </ThreeCanvas>
        </AbsoluteFill>
      ))}
      {fadeIn > 0 && <AbsoluteFill style={{ background: "#0a101e", opacity: fadeIn }} />}
      {fadeOut > 0 && <AbsoluteFill style={{ background: "#141021", opacity: fadeOut * 0.92 }} />}
    </AbsoluteFill>
  );
};
