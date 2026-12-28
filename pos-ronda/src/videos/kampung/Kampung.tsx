// "SALAH SEDIKIT, DIHAKIMI SATU KAMPUNG" — 80 s, 10 scenes, paper diorama.
// Engine: the Bitcoin v2 template that Arief rated "Bagus" (toon.ts cards with paperEdge, PBR world,
// N8AO -> lens DOF -> bloom/grade), with the set rebuilt as one connected kampung gang so every
// background proves its narration beat: warung, closable windows, pagar + pot, pos ronda, chairs.
// Narration timing is locked (scene boundaries below); subtitles are burned separately, no end text.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, HueSaturationEffect, BrightnessContrastEffect, VignetteEffect } from "postprocessing";
import { World, Kit, loadKit, Mood, WARUNG_X, POS_X, BUDI_HOUSE_X } from "./world";
import { Card } from "./chars";
import { LensBlur } from "./lensblur";
import { CHAR } from "./shade";
import { Motor, Fingers, FingerShadow, WhisperTrail, Particles, makeBag, makeMoney, makeBook, makeShards } from "./props";
import { rigPose, Beat } from "./rig";
import type { Expr, FrontOpts, Outfit } from "./toon";

export const KAMPUNG_FRAMES = 2400; // 80 s @ 30 fps
const INK = "#241726";
// locked cast: Budi ~35, short black hair, dull brown shirt, black trousers, sandals — same every scene
const BUDI: Outfit = { jacket: "#7a5a3a", pants: "#23202a", boots: "#4a3426", hat: "hair", hair: "#17131c", hairTop: 0.38, belt: null, build: "adult", skin: "#ffffff" };
const NENEK: Outfit = { jacket: "#7d5a7a", dress: "#7d5a7a", pants: "#5a4a5a", boots: INK, hat: "hijab", cap: "#e6d7bd", glasses: true, belt: null, build: "stout", skin: "#ffffff" };
const PEMILIK: Outfit = { jacket: "#2f7f7a", dress: "#2f7f7a", pants: "#245a56", boots: INK, hat: "hair", hair: "#241a12", hairTop: 0.9, hairdo: "bun", belt: null, build: "adult", skin: "#ffffff" };
const W1: Outfit = { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#17131c", hairTop: 0.4, belt: null, build: "adult", skin: "#ffffff" };
const W2: Outfit = { jacket: "#c2553a", pants: "#4a3b30", boots: INK, hat: "hair", hair: "#2a1c12", hairTop: 0.42, belt: null, build: "stout", skin: "#ffffff" };
const W3: Outfit = { jacket: "#b5653f", dress: "#b5653f", pants: "#7a4a34", boots: INK, hat: "hijab", cap: "#d98a4a", belt: null, build: "adult", skin: "#ffffff" };
const W4: Outfit = { jacket: "#5d7a3a", pants: "#33302a", boots: "#4a3426", hat: "hair", hair: "#3a2c1e", hairTop: 0.44, belt: null, build: "adult", skin: "#ffffff" };
const ANAK: Outfit = { jacket: "#f2b134", pants: "#3b5b9a", boots: "#8a3324", hat: "hair", hair: "#17131c", hairTop: 0.4, belt: null, build: "kid", skin: "#ffffff" };

// locked scene boundaries (frames @30fps)
const CUTS = [0, 240, 420, 690, 960, 1200, 1500, 1740, 2040, 2250, 2400];
const XF = 10;
const shotAt = (f: number) => { let s = 0; for (let i = 0; i < 10; i++) if (f >= CUTS[i]) s = i; return s; };
const layersAt = (f: number): { shot: number; alpha: number }[] => {
  for (let i = 1; i < 10; i++) {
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

// lighting moods: hook cold/closed -> lead warm morning -> afternoon pot -> harder/darker 5-8 -> soft 9 -> sunset
const MOODS: Record<string, Mood> = {
  cold: { sun: [-10, 14, 8], sunCol: "#dfe8f2", sunI: 2.55, fillI: 0.45, fillCol: "#b9cadd", envI: 1.02, skyExp: 0.8, skySat: 0.92, fog: "#c3d2e2", fogNear: 24, fogFar: 62, lamp: 0.18 },
  warm: { sun: [-13, 16, 7], sunCol: "#ffd9a0", sunI: 3.6, fillI: 0.8, fillCol: "#ffdcb0", envI: 1.5, skyExp: 1.05, skySat: 1.3, fog: "#d8e6ee", fogNear: 28, fogFar: 72, lamp: 0 },
  afternoon: { sun: [11, 15, 6], sunCol: "#ffcf8e", sunI: 3.5, fillI: 0.62, fillCol: "#ffe0b8", envI: 1.38, skyExp: 1.0, skySat: 1.24, fog: "#e2ddc8", fogNear: 27, fogFar: 70, lamp: 0.12 },
  grey: { sun: [8, 11, 4], sunCol: "#cdb9a6", sunI: 2.35, fillI: 0.34, fillCol: "#9aa4b8", envI: 0.92, skyExp: 0.7, skySat: 0.78, fog: "#a8b0bc", fogNear: 20, fogFar: 54, lamp: 0.6 },
  dark: { sun: [6, 10, 3], sunCol: "#bfae9e", sunI: 2.05, fillI: 0.28, fillCol: "#8a94a8", envI: 0.82, skyExp: 0.62, skySat: 0.7, fog: "#98a2ae", fogNear: 18, fogFar: 48, lamp: 0.75 },
  soft: { sun: [-9, 13, 8], sunCol: "#ffe2b8", sunI: 3.1, fillI: 0.75, fillCol: "#ffe8c4", envI: 1.34, skyExp: 0.95, skySat: 1.14, fog: "#dce4da", fogNear: 26, fogFar: 68, lamp: 0.3 },
  sunset: { sun: [-16, 7, 3], sunCol: "#ff9a4e", sunI: 3.45, fillI: 0.55, fillCol: "#ffb37a", envI: 1.12, skyExp: 0.9, skySat: 1.36, fog: "#e8c4a0", fogNear: 24, fogFar: 66, lamp: 0.85 },
};
const moodMix = (a: Mood, b: Mood, t: number): Mood => {
  const col = (x: string, y: string) => "#" + new THREE.Color(x).lerp(new THREE.Color(y), t).getHexString();
  return {
    sun: [lerp(a.sun[0], b.sun[0], t), lerp(a.sun[1], b.sun[1], t), lerp(a.sun[2], b.sun[2], t)],
    sunCol: col(a.sunCol, b.sunCol), sunI: lerp(a.sunI, b.sunI, t),
    fillI: lerp(a.fillI, b.fillI, t), fillCol: col(a.fillCol, b.fillCol),
    envI: lerp(a.envI, b.envI, t), skyExp: lerp(a.skyExp, b.skyExp, t), skySat: lerp(a.skySat, b.skySat, t),
    fog: col(a.fog, b.fog), fogNear: lerp(a.fogNear, b.fogNear, t), fogFar: lerp(a.fogFar, b.fogFar, t),
    lamp: lerp(a.lamp, b.lamp, t),
  };
};
const moodAt = (shot: number, f: number): Mood => {
  switch (shot) {
    case 0: return moodMix(MOODS.cold, MOODS.grey, seg(f, 120, 240) * 0.55);
    case 1: return MOODS.warm;
    case 2: return MOODS.afternoon;
    case 3: return moodMix(MOODS.afternoon, MOODS.grey, seg(f, 780, 960) * 0.6);
    case 4: return moodMix(MOODS.grey, MOODS.dark, seg(f, 960, 1200) * 0.7);
    case 5: return MOODS.grey;
    case 6: return MOODS.dark;
    case 7: return moodMix(MOODS.dark, MOODS.grey, seg(f, 1900, 2040) * 0.5);
    case 8: return MOODS.soft;
    default: return moodMix(MOODS.soft, MOODS.sunset, seg(f, 2250, 2360));
  }
};
const SAT = [0.08, 0.32, 0.3, 0.2, 0.08, 0.1, 0.04, 0.08, 0.24, 0.36];
const TINT: [number, number, number][] = [
  [0.92, 0.96, 1.02], [1, 0.96, 0.9], [1, 0.95, 0.88], [0.98, 0.95, 0.92], [0.92, 0.93, 0.99],
  [0.93, 0.94, 0.98], [0.9, 0.92, 0.99], [0.92, 0.93, 0.98], [1, 0.96, 0.9], [1, 0.88, 0.76],
];

type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; focus: THREE.Vector3; cInf: number };
const budiX = (shot: number, f: number): number => {
  const t = clamp01((f - CUTS[shot]) / (CUTS[shot + 1] - CUTS[shot]));
  switch (shot) {
    case 0: return lerp(-2.15, 2.0, t * 0.85 + 0.15 * ease(t));
    case 1: return lerp(-2.7, -5.1, ease(t));
    case 6: return lerp(-0.7, 1.65, ease(t));
    case 7: return lerp(-3.2, -5.0, ease(Math.min(1, t * 1.12)));
    case 8: return f < 2100 ? lerp(4.3, 5.25, seg(f, 2040, 2105)) : 5.25;
    case 9: return lerp(-1.1, 2.3, ease(t));
    default: return 0;
  }
};
const camAt = (shot: number, f: number): Cam => {
  const t = ease(clamp01((f - CUTS[shot]) / (CUTS[shot + 1] - CUTS[shot])));
  const bx = budiX(shot, f);
  switch (shot) {
    case 0: return { pos: V(bx + 0.45, 2.55, 6.5), look: V(bx - 0.15, 1.15, -2), fov: 46, focus: V(bx, 1.2, -0.2), cInf: 15 };
    case 1: return { pos: V(bx + 0.55, 2.6, 7.4), look: V(bx - 0.75, 1.15, -2), fov: 46, focus: V(bx - 0.2, 1.2, -0.2), cInf: 15 };
    case 2: { const mx = motorX(f); return { pos: V(mx + 0.05, 2.35, 5.7), look: V(mx - 0.35, 1.0, -1.4), fov: 46, focus: V(mx, 0.9, -0.7), cInf: 16 }; }
    case 3: return { pos: V(lerp(4.15, 3.9, t), lerp(2.15, 1.95, t), lerp(4.3, 3.85, t)), look: V(3.95, 1.05, -0.8), fov: 44, focus: V(3.95, 1.05, -0.55), cInf: 17 };
    case 4: return { pos: V(lerp(-5.6, -3.9, t), 2.45, lerp(6.6, 5.8, t)), look: V(lerp(-5.4, -3.7, t), 1.2, -1.7), fov: 46, focus: V(lerp(-5.55, -4.0, t), 1.2, -1.2), cInf: 15 };
    case 5: return { pos: lerpV(V(-7.6, 9.6, 6.7), V(2.6, 10.6, 7.6), t), look: lerpV(V(-3.0, 0, -1.3), V(2.2, 0, -1.3), t), fov: 50, focus: lerpV(V(-3.0, 0, -1.3), V(2.2, 0, -1.3), t), cInf: 7 };
    case 6: return { pos: V(bx + 0.35, lerp(1.15, 0.8, t), 4.7), look: V(bx - 0.1, lerp(1.7, 2.05, t), -0.8), fov: 48, focus: V(bx, 1.3, -0.2), cInf: 15 };
    case 7: return { pos: V(lerp(bx + 0.3, -4.7, t * 0.55), lerp(2.55, 3.25, t), lerp(5.7, 7.5, t)), look: V(lerp(bx - 0.4, -5.5, t * 0.6), 1.1, -1.6), fov: 46, focus: V(bx, 1.2, -0.4), cInf: 14 };
    case 8: return { pos: V(lerp(5.85, 6.05, t), lerp(2.5, 2.05, t), lerp(6.7, 5.45, t)), look: V(6.1, 1.0, -1.1), fov: 46, focus: V(5.7, 1.0, -0.55), cInf: 15 };
    default: return { pos: lerpV(V(-1.6, 5.2, 9.2), V(-8.2, 14.2, 15.2), t), look: lerpV(V(0.4, 0.7, -1.2), V(-0.3, 0, -1.5), t), fov: 54, focus: V(bx, 1, -0.2), cInf: 8 };
  }
};
const motorX = (f: number): number => {
  if (f < 600) return lerp(0.85, 3.52, clamp01((f - 420) / 180) * 0.9 + 0.1 * ease((f - 420) / 180));
  return lerp(3.52, 4.38, seg(f, 600, 658));
};

type Post = { ao: boolean; lens: boolean; bloom: boolean; grade: boolean };
const toggles = (): Post => ({ ao: true, lens: true, bloom: true, grade: true, ...((getInputProps() as { post?: Partial<Post> }).post ?? {}) });
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.75, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.7 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("kampung kit", { timeoutInMilliseconds: 120000 }));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  return kit;
};
const word = (f: number, seq: [number, Expr][]) => { let e = seq[0][1]; for (const [at, x] of seq) if (f >= at) e = x; return e; };
const fwd = new THREE.Vector3();
const q = (v: number | undefined, step: number) => (v === undefined ? undefined : Math.round(v / step) * step);
const drawQ = (card: Card, o: FrontOpts) => card.draw({
  ...o, phase: q(o.phase, 0.125), talk: q(o.talk, 0.25), lean: q(o.lean, 1), headTilt: q(o.headTilt, 1),
  reach: q(o.reach, 0.1), crouch: q(o.crouch, 0.1), armK: q(o.armK, 0.1), wave: q(o.wave, 0.1), drag: q(o.drag, 1),
  look: q(o.look, 0.2), tilt: q(o.tilt, 1), flush: q(o.flush, 0.1), sink: q(o.sink, 2), hipX: q(o.hipX, 2), shoulder: q(o.shoulder, 2),
  handR: o.handR ? [q(o.handR[0], 3)!, q(o.handR[1], 3)!] : undefined,
  handL: o.handL ? [q(o.handL[0], 3)!, q(o.handL[1], 3)!] : undefined,
});
const sway = (f: number, seed: number) => ({ lean: Math.sin(f * 0.07 + seed) * 1.6, headTilt: Math.sin(f * 0.11 + seed * 2) * 2.2, blink: (f + seed * 17) % 79 > 75 ? 1 : 0 });

const Inner: React.FC<{ kit: Kit; shot: number }> = ({ kit, shot }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const on = useMemo(toggles, []);
  const world = useMemo(() => new World(kit, gl, scene), [kit, gl, scene]);
  const cast = useMemo(() => ({
    budi: new Card(world.root, BUDI, "quilt"), nenek: new Card(world.root, NENEK, "quilt"),
    pemilik: new Card(world.root, PEMILIK, "quilt"), w1: new Card(world.root, W1, "studs"),
    w2: new Card(world.root, W2, "quilt"), w3: new Card(world.root, W3, "quilt"),
    w4: new Card(world.root, W4, "studs"), anak: new Card(world.root, ANAK, "quilt"),
  }), [world]);
  const props = useMemo(() => {
    const motor = new Motor(), fingers = new Fingers(), fshadow = new FingerShadow();
    const trail = new WhisperTrail(), particles = new Particles();
    const bag1 = makeBag("#e8e2d2"), bag2 = makeBag("#bcd6e8"), bag3 = makeBag("#f2d8b8");
    const money = makeMoney();
    const bookHeld = makeBook("#c2553a");
    const books = [makeBook("#3f6fb5"), makeBook("#57a020"), makeBook("#e8a13c"), makeBook("#7b5ac9")];
    const fgShards = makeShards();
    world.root.add(motor.group, fingers.group, fshadow.group, trail.group, particles.group,
      bag1, bag2, bag3, money, bookHeld, fgShards, ...books);
    return { motor, fingers, fshadow, trail, particles, bag1, bag2, bag3, money, bookHeld, books, fgShards };
  }, [world]);
  const fx = useMemo(() => ({
    lens: new LensBlur({ maxCoC: 30, nearScale: 1.4 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    sat: new HueSaturationEffect({ saturation: -0.04 }),
    con: new BrightnessContrastEffect({ contrast: -0.02 }),
    vig: new VignetteEffect({ offset: 0.3, darkness: 0.5 }),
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
  world.update(f, cam, moodAt(shot, f));
  const tint = TINT[shot];
  CHAR.uCharTint.value.set(tint[0], tint[1], tint[2]);
  CHAR.uCharShade.value = shot === 6 || shot === 4 ? 0.8 : 0.88;
  fx.sat.saturation = SAT[shot];

  const P = props;
  const lf = f - CUTS[shot]; // local frame in scene
  const bx = budiX(shot, f);
  for (const card of Object.values(cast)) card.mesh.visible = false;
  P.motor.group.visible = false;
  P.bag1.visible = P.bag2.visible = P.bag3.visible = false;
  P.money.visible = false;
  P.bookHeld.visible = false;
  P.books.forEach((b) => { b.visible = false; });
  P.fgShards.visible = false;
  P.fingers.place(0, 0, 0);
  P.fshadow.place(0, 0, 0);
  P.trail.update(0, f);
  P.particles.update(f, shot === 6 || shot === 4 ? 0.3 : 0.55);
  // chairs home position (warung) unless a scene moves them
  world.chairs.forEach((ch, i) => {
    ch.position.set(WARUNG_X - 0.9 + i * 0.85, 0, -1.15);
    ch.rotation.set(0, Math.PI + (i - 1) * 0.22, 0);
  });

  const show = (card: Card, x: number, z: number, scale: number, y = 0) => {
    card.mesh.visible = true; card.place(x, z, cam, scale); card.mesh.position.y = y;
  };
  const walk = (card: Card, x: number, z: number, scale: number, dir: 1 | -1, expr: Expr, seed: number, extra: FrontOpts = {}) => {
    drawQ(card, {
      mode: "stroll", phase: f / 15, expr, facing: dir, turn: 0.68, seed,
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
  const talk = (a: number, b: number, rate = 1.3) => (lf >= a && lf <= b ? Math.max(0, Math.sin(f * rate)) * 0.65 : 0);

  // window indices left->right: 0,1 far-left house; 2,3 mint; 4,5 butter; 6,7 Budi; 8,9 peach; 10,11 far-right
  const win = (base: number, overrides: Record<number, number> = {}) => {
    const arr = Array.from({ length: 12 }, () => base);
    for (const [i, v] of Object.entries(overrides)) arr[Number(i)] = v;
    return arr;
  };

  if (shot === 0) { // HOOK: Budi walks the gang, faces turn away, windows shut one by one, finger shadow crosses
    world.setPot(2); // present day: the pot is already broken
    const closeSeq = [4, 5, 6, 7].map((idx, i) => [idx, seg(f, 38 + i * 46, 74 + i * 46)] as const);
    world.setWindows(win(0.35, Object.fromEntries(closeSeq)), 0.25);
    walk(cast.budi, bx, -0.25, 0.94, 1, "sad", 7, { look: -0.25, headTilt: 6 });
    const away1 = seg(f, 105, 148), away2 = seg(f, 178, 222);
    stand(cast.w1, W1, 0.5, -1.05, 0.92,
      [{ f: 0, R: "palm", look: -0.7 }, { f: 105, R: "hip", L: "hip", look: 0.95, head: 7, lean: 4 }],
      [[0, "smile"], [108, "unimpressed"]], 11, { facing: 1, turn: 0.35 + away1 * 0.4 });
    stand(cast.w3, W3, 2.2, -1.1, 0.92,
      [{ f: 0, R: "palm", look: -0.7 }, { f: 178, R: "hip", L: "hip", look: 0.95, head: 7, lean: 4 }],
      [[0, "smile"], [181, "unimpressed"]], 13, { facing: 1, turn: 0.35 + away2 * 0.4 });
    const fk = seg(f, 145, 232) * 0.8;
    P.fingers.place(fk, bx + 0.15, -0.7, 0.22, f * 0.03);
    P.fshadow.place(fk, bx + 0.3, -0.15, 0.55);
    P.trail.update(0.1, f);
  } else if (shot === 1) { // LEAD flashback: warm morning, Budi carries nenek's shopping past the warung, neighbours greet him
    world.setPot(0);
    world.setWindows(win(0), 0);
    walk(cast.budi, bx, -0.2, 0.94, -1, "smile", 7, { look: 0.65, arm: "reach", armK: 0.55 });
    walk(cast.nenek, bx + 0.92, -0.45, 0.86, -1, word(f, [[240, "content"], [330, "delighted"]]), 17, { look: -0.5, phase: f / 19 });
    const bob = Math.abs(Math.sin(f * 0.42 + 7)) * 0.05;
    P.bag1.visible = true; P.bag1.position.set(bx - 0.5, 0.3 + bob, 0.16); P.bag1.rotation.z = Math.sin(f * 0.42) * 0.07;
    P.bag2.visible = true; P.bag2.position.set(bx + 0.47, 0.29 + bob * 0.8, 0.1); P.bag2.rotation.z = Math.sin(f * 0.42 + 2) * 0.07;
    P.bag3.visible = true; P.bag3.position.set(bx + 1.42, 0.3 + Math.abs(Math.sin(f * 0.33)) * 0.04, -0.18); P.bag3.scale.setScalar(0.8);
    drawQ(cast.w2, { mode: "stand", expr: "delighted", arm: "up", armK: 1, facing: 1, turn: 0.55, seed: 19,
      look: 0.8, talk: talk(10, 150, 1.4), ...sway(f, 19) });
    show(cast.w2, -5.45, -1.35, 0.92);
    stand(cast.w3, W3, -3.2, -1.75, 0.9,
      [{ f: 0, R: "palm", look: -0.4 }, { f: 70, R: "up", look: -0.7, head: -4 }],
      [[0, "smile"], [70, "delighted"]], 13, { facing: -1, turn: 0.5, talk: talk(60, 160, 1.35) });
  } else if (shot === 2) { // BODY: motor through the narrow gang clips the pot; it falls and breaks at ~600f
    const mx = motorX(f);
    const potK = f < 600 ? 0 : Math.min(1.5, (f - 600) / 26);
    world.setPot(potK);
    world.setWindows(win(0.15), 0.2);
    P.motor.group.visible = true;
    const wobble = f >= 600 ? Math.sin((f - 600) * 0.55) * 0.05 * Math.max(0, 1 - (f - 600) / 45) : Math.sin(f * 0.5) * 0.006;
    P.motor.place(mx, -0.78, 1, mx - 0.85, wobble);
    const shocked = f >= 602;
    drawQ(cast.budi, {
      mode: "stand", expr: shocked ? "shock" : "determined", facing: 1, turn: 0.72, seed: 7,
      crouch: 0.3, lean: shocked ? -4 : 9, headTilt: shocked ? -9 : 2, look: shocked ? -1 : 0.35,
      arm: shocked ? "up" : "reach", armK: shocked ? seg(f, 602, 628) : 1, blink: f % 67 > 63 ? 1 : 0,
    });
    show(cast.budi, mx - 0.28, -0.95, 0.9, 0.34);
    if (f >= 618) {
      stand(cast.pemilik, PEMILIK, 5.02, -1.68, 0.92,
        [{ f: 198, R: "up", L: "up", look: 0.6, sink: 4 }, { f: 240, R: "hip", L: "hip", look: 0.5 }],
        [[198, "alarmed"], [245, "furious"]], 23, { facing: 1, turn: 0.5, talk: talk(205, 268, 1.5) });
    }
    if (f >= 622) { // macro shard in the near foreground
      P.fgShards.visible = true;
      P.fgShards.position.set(mx - 0.95, 0.02, 2.05);
      P.fgShards.scale.setScalar(1.7);
      P.fgShards.rotation.y = 0.7;
    }
    if (f >= 600 && f < 645) P.particles.update(f, 0.95); // dust burst at the break
  } else if (shot === 3) { // BODY: apology at the pagar — bowed, palms together, money offered, owner softens a little
    world.setPot(2);
    world.setWindows(win(0.3), 0.3);
    P.motor.group.visible = true;
    P.motor.place(5.55, -1.0, 1, 3.5, 0.1);
    drawQ(cast.budi, { mode: "stand", expr: word(f, [[690, "sheepish"], [780, "sad"]]), arm: "chest", armK: 1,
      facing: 1, turn: 0.62, seed: 7, crouch: 0.16, lean: 10, headTilt: 8, look: 0.55,
      talk: talk(15, 210, 1.15), blink: f % 71 > 67 ? 1 : 0 });
    show(cast.budi, 3.32, -0.5, 0.95);
    stand(cast.pemilik, PEMILIK, 4.58, -0.72, 0.94,
      [{ f: 0, R: "hip", L: "hip", lean: -5, head: -5, look: -0.7 },
       { f: 150, R: "palm", L: "rest", lean: -2, head: -2, look: -0.55, sink: 5 }],
      [[0, "furious"], [110, "annoyed"], [185, "unimpressed"]], 23,
      { facing: -1, turn: 0.6, talk: talk(30, 130, 1.45), flush: Math.max(0, 0.55 - lf / 320) });
    const mk = seg(f, 735, 800);
    P.money.visible = mk > 0.02;
    P.money.position.set(lerp(3.62, 3.98, mk), lerp(0.92, 1.08, mk) + Math.sin(f * 0.09) * 0.012, -0.42);
    P.money.rotation.set(-0.12, 0.35, 0.06);
    P.money.scale.setScalar(0.6 + 0.4 * mk);
    P.fgShards.visible = true;
    P.fgShards.position.set(2.85, 0.02, 1.55);
    P.fgShards.scale.setScalar(1.55);
    P.fgShards.rotation.y = -0.4;
  } else if (shot === 4) { // OPEN LOOP: whisper at the warung, one man walks off toward the pos ronda, a window opens
    world.setPot(2);
    const openK = seg(f, 1040, 1130);
    world.setWindows(win(0.88, { 2: 0.88 - openK * 0.88, 3: 0.88 - seg(f, 1075, 1160) * 0.88 }), openK);
    drawQ(cast.w1, { mode: "stand", expr: "plotting", arm: "chest", armK: 1, facing: 1, turn: 0.62, seed: 11,
      lean: 8, headTilt: 7, look: 0.85, talk: talk(5, 235, 1.55), blink: 0 });
    show(cast.w1, -5.95, -1.28, 0.93);
    stand(cast.w2, W2, -5.22, -1.34, 0.93,
      [{ f: 0, L: "chin", lean: -7, head: -8, look: -0.85 }, { f: 155, R: "point", lean: -4, look: 0.5, head: 5 }],
      [[0, "suspicious"], [160, "plotting"]], 19, { facing: -1, turn: 0.62, talk: talk(40, 180, 1.4) });
    const wx = lerp(-4.55, -1.7, ease(clamp01(lf / 240)));
    walk(cast.w4, wx, -0.38, 0.92, 1, "suspicious", 29, { look: -0.55, headTilt: -6 });
    P.trail.update(seg(f, 1070, 1200) * 0.24, f);
    P.fshadow.place(seg(f, 1100, 1200) * 0.3, -5.6, -0.7, 0.8);
  } else if (shot === 5) { // BODY: top-down — the whisper travels warung -> pos ronda -> houses, fingers point at Budi's house
    world.setPot(2);
    world.setWindows(win(0.3), 0.85);
    P.trail.update(lerp(0.16, 1, seg(f, 1240, 1475)), f);
    stand(cast.w1, W1, -5.8, -1.25, 0.92,
      [{ f: 0, R: "point", look: 0.9, lean: 5 }], [[0, "plotting"]], 11, { facing: 1, turn: 0.6, talk: talk(0, 290, 1.4) });
    stand(cast.w2, W2, -5.15, -1.3, 0.92,
      [{ f: 0, R: "chin", look: 0.7, lean: 6 }], [[0, "suspicious"]], 19, { facing: 1, turn: 0.55, talk: talk(30, 290, 1.3) });
    stand(cast.w4, W4, POS_X - 0.55, -1.55, 0.92,
      [{ f: 120, R: "point", look: -0.9, lean: -5 }], [[0, "neutral"], [125, "suspicious"]], 29, { facing: -1, turn: 0.6, talk: talk(130, 295, 1.4) });
    stand(cast.w3, W3, -1.35, -1.7, 0.9,
      [{ f: 190, R: "point", look: 0.85, lean: 5 }], [[0, "neutral"], [195, "unimpressed"]], 13, { facing: 1, turn: 0.6 });
    stand(cast.pemilik, PEMILIK, 4.3, -1.7, 0.9,
      [{ f: 165, R: "point", look: -0.85, lean: -5 }], [[0, "annoyed"]], 23, { facing: -1, turn: 0.6, talk: talk(170, 295, 1.35) });
    stand(cast.budi, BUDI, BUDI_HOUSE_X, -1.72, 0.92,
      [{ f: 0, look: -0.7, head: -5 }, { f: 150, look: 0.8, head: 6, sink: 6 }, { f: 250, R: "shrug", L: "shrug", look: 0.2, sink: 9 }],
      [[0, "puzzled"], [160, "worried"]], 7, { facing: 0, turn: 0.15 });
    const fk = seg(f, 1400, 1500) * 0.55;
    P.fingers.place(fk, BUDI_HOUSE_X, -1.5, 0.9, f * 0.03);
    P.fshadow.place(fk, BUDI_HOUSE_X + 0.2, -1.1, 0.55);
  } else if (shot === 6) { // OPEN LOOP: gang closes in, giant paper fingers point down at Budi
    world.setPot(2);
    world.setWindows(win(1), 0.4);
    walk(cast.budi, bx, -0.2, 0.96, 1, word(f, [[1500, "worried"], [1600, "gloom"]]), 7,
      { look: -0.4, headTilt: 7, lean: 4 });
    stand(cast.w1, W1, -0.4, -1.25, 0.92,
      [{ f: 0, R: "point", look: 0.9, lean: 6 }], [[0, "stern"]], 11, { facing: 1, turn: 0.65, talk: talk(10, 230, 1.35) });
    stand(cast.w2, W2, 2.4, -1.3, 0.92,
      [{ f: 0, R: "point", look: -0.9, lean: -6 }], [[0, "unimpressed"]], 19, { facing: -1, turn: 0.65, talk: talk(40, 235, 1.3) });
    const fk = 0.45 + seg(f, 1520, 1630) * 0.55;
    P.fingers.place(fk, bx + 0.1, -0.65, 0.1, f * 0.035);
    P.fshadow.place(fk, bx + 0.25, -0.1, 0.5);
    P.trail.update(0.32, f);
  } else if (shot === 7) { // BODY: warung emptying — chair dragged away, window shut, faces turned, Budi alone
    world.setPot(2);
    const shutK = seg(f, 1830, 1930);
    world.setWindows(win(0.55, { 2: 0.55 + shutK * 0.45, 3: 0.55 + seg(f, 1870, 1970) * 0.45 }), 0.3);
    const stopK = seg(f, 1960, 2040);
    if (stopK < 0.6) walk(cast.budi, bx, -0.35, 0.94, -1, word(f, [[1740, "sad"], [1900, "gloom"]]), 7, { look: -0.55, headTilt: 6 });
    else stand(cast.budi, BUDI, bx, -0.35, 0.94,
      [{ f: 220, R: "shrug", L: "shrug", sink: 12, head: 8, look: -0.4 }],
      [[220, "gloom"]], 7, { facing: -1, turn: 0.55 });
    // chair dragged away from Budi as he approaches
    const dragK = seg(f, 1820, 1945);
    const chairX = lerp(-5.3, -6.8, dragK), chairZ = lerp(-0.85, -1.62, dragK);
    world.chairs[0].position.set(chairX, 0, chairZ);
    world.chairs[0].rotation.set(0, lerp(2.6, 3.6, dragK), dragK * (1 - dragK) * 0.22);
    world.chairs[1].position.set(WARUNG_X + 0.75, 0, -1.5);
    world.chairs[1].rotation.set(0, Math.PI - 0.5, 0);
    world.chairs[2].position.set(WARUNG_X + 1.35, 0, -1.28);
    world.chairs[2].rotation.set(0, Math.PI + 0.9, 0);
    const draggerX = lerp(-5.7, -7.15, dragK);
    if (dragK > 0.02 && dragK < 0.98) {
      drawQ(cast.w1, {
        mode: "stroll", phase: f / 17, expr: "unimpressed", facing: -1, turn: 0.6, seed: 11,
        arm: "reach", armK: 1, lean: -7, look: 0.85, headTilt: -6, blink: 0,
      });
      show(cast.w1, draggerX, -1.05, 0.92);
    } else {
      stand(cast.w1, W1, draggerX, -1.05, 0.92,
        [{ f: 0, R: "hip", L: "hip", look: 0.9, head: -7, lean: -4 }],
        [[0, "unimpressed"]], 11, { facing: -1, turn: 0.6 });
    }
    stand(cast.w3, W3, -5.9, -1.78, 0.9,
      [{ f: 0, R: "hip", L: "hip", look: -0.9, head: 8, lean: 5 }],
      [[0, "unimpressed"]], 13, { facing: -1, turn: 0.65 });
    P.trail.update(0.16, f);
    P.fshadow.place(0.35 + seg(f, 1900, 2040) * 0.3, bx + 0.2, -0.2, 0.6);
  } else if (shot === 8) { // BODY: child falls by the pos ronda; Budi stops and helps, as always
    world.setPot(2);
    world.setWindows(win(0.2), 0.35);
    const riseK = seg(f, 2135, 2205);
    const helpK = seg(f, 2105, 2165);
    if (f < 2105) {
      walk(cast.budi, bx, -0.4, 0.94, 1, word(f, [[2040, "sad"], [2075, "alarmed"]]), 7, { look: 0.7 });
    } else {
      stand(cast.budi, BUDI, 5.25, -0.42, 0.94,
        [{ f: 65, R: "palm", L: "palm", sink: 40, lean: 15, head: 8, look: 0.6 },
         { f: 150, R: "palm", L: "rest", sink: 22, lean: 8, head: 4, look: 0.55 },
         { f: 185, R: "rest", L: "rest", sink: 4, lean: 2, head: 0, look: 0.5 }],
        [[65, "worried"], [155, "smile"]], 7, { facing: 1, turn: 0.62, talk: talk(120, 205, 1.2) });
    }
    stand(cast.anak, ANAK, 6.03, -0.6, 0.8,
      [{ f: 0, sink: 52, lean: 17, head: 10, R: "palm", L: "palm", look: -0.5 },
       { f: 95, sink: 26, lean: 9, head: 5, look: -0.55 },
       { f: 165, sink: 3, lean: 1, head: 0, R: "palm", look: -0.6 }],
      [[0, "cry"], [100, "sad"], [170, "delighted"]], 31, { facing: -1, turn: 0.55, talk: talk(150, 210, 1.3) });
    // scattered books; one is gathered into Budi's hands
    const bookSpots: [number, number, number][] = [[5.6, -0.15, 0.5], [6.3, -0.05, -0.7], [5.8, -1.05, 1.2], [6.45, -0.95, 0.2]];
    P.books.forEach((b, i) => {
      b.visible = !(i === 0 && helpK > 0.55);
      const [px, pz, ry] = bookSpots[i];
      b.position.set(px, 0.07, pz);
      b.rotation.set(0, ry, i === 2 ? 0.12 : 0);
    });
    P.bookHeld.visible = helpK > 0.55 && riseK < 0.98;
    P.bookHeld.position.set(lerp(5.6, 5.73, riseK), lerp(0.42, 0.78, riseK), -0.28);
    P.bookHeld.rotation.set(-0.5, 0.3, 0.1);
    stand(cast.w4, W4, POS_X + 0.45, -3.05, 0.9,
      [{ f: 0, R: "hip", L: "hip", look: -0.6 }, { f: 150, R: "palm", look: -0.6, head: -3 }],
      [[0, "neutral"], [155, "content"]], 29, { facing: -1, turn: 0.45 }, 0.52);
    world.chairs[0].position.set(POS_X - 1.85, 0, -1.35);
    world.chairs[0].rotation.set(0, Math.PI + 0.4, 0);
  } else { // ENDING: Budi walks on, aerial pull-out over the whole kampung at sunset, fingers fade, fade out
    world.setPot(2);
    world.setWindows(win(0.18), 0.2);
    walk(cast.budi, bx, -0.25, 0.94, 1, word(f, [[2250, "content"], [2330, "smile"]]), 7, { look: 0.15, headTilt: 0 });
    stand(cast.w2, W2, -5.45, -1.3, 0.9,
      [{ f: 0, R: "palm", look: 0.6 }], [[0, "content"]], 19, { facing: 1, turn: 0.5 });
    stand(cast.w4, W4, POS_X - 0.5, -1.6, 0.9,
      [{ f: 0, R: "palm", look: -0.6 }], [[0, "content"]], 29, { facing: -1, turn: 0.5 });
    stand(cast.nenek, NENEK, -3.85, -1.7, 0.85,
      [{ f: 0, R: "up", look: 0.7, head: 4 }], [[0, "delighted"]], 17,
      { facing: 1, turn: 0.5 });
    const fk = Math.max(0, 1 - seg(f, 2258, 2345));
    P.fingers.place(fk * 0.85, bx + 0.1, -0.65, 0.35 + (1 - fk) * 1.4, f * 0.03);
    P.fshadow.place(fk * 0.8, bx + 0.25, -0.1, 0.55);
  }

  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.3, c.focus.clone().sub(cam.position).dot(fwd));
  fx.lens.cInf = c.cInf;
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const Kampung: React.FC = () => {
  const kit = useKit();
  const f = useCurrentFrame();
  if (!kit) return null;
  const fadeOut = seg(f, 2342, 2399);
  return (
    <AbsoluteFill style={{ background: "#9cc4ea" }}>
      {layersAt(f).map((l) => (
        <AbsoluteFill key={l.shot} style={{ opacity: l.alpha }}>
          <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows="soft"
            gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.1, far: 1500 }}>
            <Inner kit={kit} shot={l.shot} />
          </ThreeCanvas>
        </AbsoluteFill>
      ))}
      {fadeOut > 0 && <AbsoluteFill style={{ background: "#140f16", opacity: fadeOut }} />}
    </AbsoluteFill>
  );
};
