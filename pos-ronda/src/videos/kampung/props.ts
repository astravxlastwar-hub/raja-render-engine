// Kampung props for "SALAH SEDIKIT, DIHAKIMI SATU KAMPUNG", built in the paper-diorama engine's own
// language (props.ts of the Bitcoin v2 template): bevelled PBR boxes, canvas-texture faces, standard
// materials lit by the same HDRI/sun as world.ts. No laptop, no coins, no KOS sign — every prop here
// proves a narration beat: motor + pot, shopping bags, apology money, school books, plastic chairs,
// the giant paper fingers, and the whisper trail.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { woodTex, rng } from "./tex";

export const std = (color: string, roughness = 0.75, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
export const shadowed = <T extends THREE.Object3D>(g: T): T => {
  g.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
};
export const canvasTex = (w: number, h: number) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, g: cv.getContext("2d")!, tex };
};
export const rbox = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, r = 0.02) => {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, Math.min(w, h, d) / 2.01)), mat);
  m.position.set(x, y, z); return m;
};
export const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); return m;
};
export const cyl = (r0: number, r1: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 14) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat);
  m.position.set(x, y, z); return m;
};

/** painted wooden sign board (WARUNG / POS RONDA), text big enough to read clean at 1080 wide */
export const makeSignBoard = (text: string, bg = "#7a4b2a", fg = "#ffe9b8", w = 1.7, h = 0.5) => {
  const { g, tex } = canvasTex(768, 224);
  g.fillStyle = bg; g.fillRect(0, 0, 768, 224);
  g.strokeStyle = "rgba(0,0,0,.45)"; g.lineWidth = 12; g.strokeRect(10, 10, 748, 204);
  for (let i = 1; i < 3; i++) { g.strokeStyle = "rgba(60,36,18,.5)"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, i * 75); g.lineTo(768, i * 75); g.stroke(); }
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `900 ${text.length > 7 ? 104 : 128}px system-ui, sans-serif`;
  g.fillText(text, 384, 118);
  tex.needsUpdate = true;
  const grp = new THREE.Group();
  const board = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.06, 2, 0.02),
    [std(bg, 0.85), std(bg, 0.85), std(bg, 0.85), std(bg, 0.85),
     new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), std(bg, 0.85)]);
  grp.add(board);
  return shadowed(grp);
};

/** terracotta flower pot with a leafy plant (lathe profile, soil, paper leaves) */
export const makePot = (s = 1, plant = "#3e7d2c") => {
  const grp = new THREE.Group();
  const terra = std("#b45a34", 0.9), terraD = std("#96482a", 0.95);
  const pts: THREE.Vector2[] = [];
  pts.push(new THREE.Vector2(0.001, 0), new THREE.Vector2(0.13, 0), new THREE.Vector2(0.15, 0.03),
    new THREE.Vector2(0.19, 0.26), new THREE.Vector2(0.225, 0.3), new THREE.Vector2(0.235, 0.36),
    new THREE.Vector2(0.2, 0.37), new THREE.Vector2(0.185, 0.3));
  const pot = new THREE.Mesh(new THREE.LatheGeometry(pts, 22), terra);
  grp.add(pot);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.222, 0.022, 8, 26), terraD);
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.345; grp.add(rim);
  const soil = cyl(0.185, 0.185, 0.03, std("#3a2a1c", 1), 0, 0.325, 0, 20);
  grp.add(soil);
  const r = rng(Math.floor(s * 997) + plant.length * 131);
  const leafMats = [std(plant, 0.65), std("#57a020", 0.65), std("#2f6622", 0.7)];
  for (let i = 0; i < 15; i++) {
    const a = r() * Math.PI * 2, tilt = 0.35 + r() * 0.75, len = 0.24 + r() * 0.24;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), leafMats[i % 3]);
    leaf.scale.set(0.55, len / 0.09 * 0.5, 0.16);
    leaf.position.set(Math.cos(a) * 0.07, 0.36 + len * 0.32, Math.sin(a) * 0.07);
    leaf.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
    grp.add(leaf);
  }
  for (let i = 0; i < 4; i++) { // little flowers
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), std(i % 2 ? "#e86a8a" : "#f2c14e", 0.6));
    const a = r() * Math.PI * 2;
    fl.position.set(Math.cos(a) * 0.13, 0.55 + r() * 0.14, Math.sin(a) * 0.13);
    grp.add(fl);
  }
  grp.scale.setScalar(s);
  return shadowed(grp);
};

/** the broken pot: terracotta shards, spilled soil, crushed leaves — scattered deterministically */
export const makeShards = () => {
  const grp = new THREE.Group();
  const terra = std("#9a4e2e", 0.92), terraIn = std("#c98a64", 0.95);
  const r = rng(4242);
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2, d = 0.08 + r() * 0.62;
    const shard = new THREE.Mesh(new THREE.ConeGeometry(0.05 + r() * 0.09, 0.03 + r() * 0.05, 5), i % 3 ? terra : terraIn);
    shard.position.set(Math.cos(a) * d, 0.025, Math.sin(a) * d * 0.8);
    shard.rotation.set(r() * 0.9 - 0.45, r() * Math.PI * 2, r() * 0.9 - 0.45);
    shard.scale.y = 0.55;
    grp.add(shard);
  }
  // two big curved wall pieces that still read as "pot"
  for (const [x, z, ry] of [[-0.16, 0.1, 0.6], [0.24, -0.14, 2.4]] as const) {
    const piece = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.16, 0.24, 12, 1, true, 0, 1.9),
      new THREE.MeshStandardMaterial({ color: "#9a4e2e", roughness: 0.92, side: THREE.DoubleSide }));
    piece.position.set(x, 0.07, z); piece.rotation.set(Math.PI / 2.25, ry, 0.3);
    grp.add(piece);
  }
  const soil = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), std("#3a2a1c", 1));
  soil.scale.set(1.25, 0.22, 0.95); soil.position.y = 0.01; grp.add(soil);
  for (let i = 0; i < 9; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), std(i % 2 ? "#3e7d2c" : "#57a020", 0.7));
    leaf.scale.set(1.4, 0.22, 0.5);
    const a = r() * Math.PI * 2;
    leaf.position.set(Math.cos(a) * (0.15 + r() * 0.45), 0.03, Math.sin(a) * (0.12 + r() * 0.35));
    leaf.rotation.y = r() * Math.PI;
    grp.add(leaf);
  }
  return shadowed(grp);
};

/** plastic warung chair (seat, slatted back, splayed legs) */
export const makeChair = (color = "#2f7fc4") => {
  const grp = new THREE.Group();
  const mat = std(color, 0.45), matD = std(color, 0.55);
  grp.add(rbox(0.46, 0.045, 0.44, mat, 0, 0.46, 0, 0.02));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = cyl(0.021, 0.026, 0.48, matD, sx * 0.19, 0.23, sz * 0.18, 8);
    leg.rotation.z = -sx * 0.07; leg.rotation.x = sz * 0.07;
    grp.add(leg);
  }
  for (const sx of [-1, 1]) {
    const post = cyl(0.02, 0.02, 0.52, mat, sx * 0.19, 0.72, -0.21, 8);
    post.rotation.x = 0.1; grp.add(post);
  }
  for (let i = 0; i < 3; i++) grp.add(rbox(0.42, 0.085, 0.03, mat, 0, 0.62 + i * 0.15, -0.225 - i * 0.014, 0.012));
  return shadowed(grp);
};

/** Budi's little paper motorbike: wheels, tank, seat, handlebar, headlamp, exhaust. Faces +x. */
export class Motor {
  group = new THREE.Group();
  private wheels: THREE.Group[] = [];
  constructor() {
    const body = std("#8a3324", 0.38, 0.25), bodyD = std("#6e281c", 0.45, 0.2);
    const chrome = std("#c9ccd2", 0.28, 0.85), black = std("#22202a", 0.6), tyre = std("#2b2b30", 0.9);
    const wheel = (x: number) => {
      const g = new THREE.Group(); g.position.set(x, 0.31, 0);
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.055, 12, 30), tyre); g.add(t);
      const hub = cyl(0.05, 0.05, 0.07, chrome, 0, 0, 0, 12); hub.rotation.x = Math.PI / 2; g.add(hub);
      for (let i = 0; i < 6; i++) {
        const spoke = box(0.5, 0.022, 0.022, chrome, 0, 0, 0);
        spoke.rotation.z = (i / 6) * Math.PI; g.add(spoke);
      }
      this.group.add(g); this.wheels.push(g);
      return g;
    };
    wheel(0.62); wheel(-0.58);
    // frame + engine
    const frame = rbox(0.95, 0.13, 0.16, bodyD, 0, 0.52, 0, 0.05); frame.rotation.z = 0.06; this.group.add(frame);
    this.group.add(rbox(0.42, 0.3, 0.3, std("#4a4d55", 0.4, 0.6), -0.02, 0.36, 0, 0.06));
    // tank + seat
    const tank = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 14), body);
    tank.scale.set(1.45, 0.78, 0.72); tank.position.set(0.22, 0.72, 0); this.group.add(tank);
    const seat = rbox(0.62, 0.11, 0.27, black, -0.34, 0.76, 0, 0.05); seat.rotation.z = 0.05; this.group.add(seat);
    this.group.add(rbox(0.3, 0.2, 0.24, body, -0.62, 0.64, 0, 0.06)); // rear body
    // front fork + handlebar + headlamp
    const fork = cyl(0.028, 0.028, 0.78, chrome, 0.55, 0.62, 0, 10); fork.rotation.z = 0.42; this.group.add(fork);
    const fork2 = cyl(0.028, 0.028, 0.78, chrome, 0.55, 0.62, 0.09, 10); fork2.rotation.z = 0.42; this.group.add(fork2);
    const bar = cyl(0.024, 0.024, 0.56, chrome, 0.4, 1.02, 0, 10); bar.rotation.x = Math.PI / 2; this.group.add(bar);
    for (const sz of [-1, 1]) {
      const grip = cyl(0.034, 0.034, 0.14, black, 0.4, 1.02, sz * 0.3, 10); grip.rotation.x = Math.PI / 2; this.group.add(grip);
      const mirrorStem = cyl(0.012, 0.012, 0.2, chrome, 0.4, 1.13, sz * 0.24, 6); mirrorStem.rotation.x = sz * 0.25; this.group.add(mirrorStem);
      const mirror = rbox(0.03, 0.11, 0.15, black, 0.4, 1.25, sz * 0.27, 0.015); this.group.add(mirror);
    }
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12),
      new THREE.MeshStandardMaterial({ color: "#ffe9b0", emissive: "#ffca55", emissiveIntensity: 0.85, roughness: 0.3 }));
    lamp.position.set(0.56, 0.92, 0); lamp.scale.set(0.75, 1, 1); this.group.add(lamp);
    // fenders + exhaust + rear rack
    const fender = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 20, 1.7), body);
    fender.position.set(0.62, 0.33, 0); fender.rotation.z = 0.5; fender.scale.z = 1.6; this.group.add(fender);
    const fenderR = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 20, 1.9), body);
    fenderR.position.set(-0.58, 0.33, 0); fenderR.rotation.z = 1.1; fenderR.scale.z = 1.6; this.group.add(fenderR);
    const exhaust = cyl(0.045, 0.055, 0.72, chrome, -0.38, 0.3, 0.17, 12); exhaust.rotation.z = Math.PI / 2 - 0.1; this.group.add(exhaust);
    this.group.add(rbox(0.34, 0.035, 0.3, chrome, -0.72, 0.82, 0, 0.01));
    shadowed(this.group);
  }
  /** place at (x, z) facing dir (+1 = +x), wheels rolled by travelled distance */
  place(x: number, z: number, dir: 1 | -1, dist: number, lean = 0) {
    this.group.position.set(x, 0, z);
    this.group.rotation.set(0, dir === 1 ? 0 : Math.PI, lean);
    for (const w of this.wheels) w.rotation.z = -dist / 0.31;
  }
}

/** plastic shopping bag with groceries peeking out */
export const makeBag = (color = "#e8e2d2") => {
  const grp = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.55, transparent: true, opacity: 0.96 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.42, 4, 3), mat);
  body.rotation.y = Math.PI / 4; body.scale.z = 0.72; body.position.y = 0.21;
  const pos = body.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); const b = 1 + 0.16 * (1 - Math.abs(y / 0.21)); pos.setX(i, pos.getX(i) * b); }
  body.geometry.computeVertexNormals();
  grp.add(body);
  for (const sx of [-1, 1]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 6, 16, Math.PI), mat);
    handle.position.set(sx * 0.07, 0.42, 0); grp.add(handle);
  }
  const bottle = cyl(0.035, 0.04, 0.24, std("#7a4a1e", 0.3), -0.06, 0.5, 0.02, 10); grp.add(bottle);
  const greens = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), std("#57a020", 0.7));
  greens.scale.set(1, 0.75, 0.8); greens.position.set(0.07, 0.47, -0.02); grp.add(greens);
  const pack = rbox(0.14, 0.18, 0.05, std("#e2453c", 0.6), 0.02, 0.48, 0.07, 0.01); pack.rotation.z = 0.18; grp.add(pack);
  return shadowed(grp);
};

/** a banknote for the apology (green, denomination readable in close-up) */
export const makeMoney = () => {
  const { g, tex } = canvasTex(512, 224);
  g.fillStyle = "#3e7d4e"; g.fillRect(0, 0, 512, 224);
  g.strokeStyle = "#cfe8c8"; g.lineWidth = 8; g.strokeRect(16, 16, 480, 192);
  g.fillStyle = "#eaf6e2"; g.textAlign = "center";
  g.font = "900 92px system-ui, sans-serif"; g.fillText("100000", 256, 128);
  g.font = "700 34px system-ui, sans-serif"; g.fillText("SERATUS RIBU RUPIAH", 256, 182);
  tex.needsUpdate = true;
  const m = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.2, 0.012, 1, 0.005),
    [std("#356b42", 0.8), std("#356b42", 0.8), std("#356b42", 0.8), std("#356b42", 0.8),
     new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }), std("#356b42", 0.8)]);
  const grp = new THREE.Group(); grp.add(m);
  return shadowed(grp);
};

/** school books: one held, the rest scattered by the fall */
export const makeBook = (color: string) => {
  const grp = new THREE.Group();
  grp.add(rbox(0.3, 0.045, 0.4, std("#f4ecd8", 0.9), 0, 0.023, 0, 0.008));
  grp.add(rbox(0.32, 0.016, 0.42, std(color, 0.6), 0, 0.052, 0, 0.006));
  grp.add(rbox(0.32, 0.014, 0.42, std(color, 0.65), 0, 0.007, 0, 0.006));
  return shadowed(grp);
};

/** giant paper fingers descending from the top of frame, pointing at Budi. k = 0 hidden .. 1 fully in.
 *  Silhouette-dark with a pale paper nail; casts a real giant shadow. Origin at the fingertip plane. */
export class Fingers {
  group = new THREE.Group();
  private mats: THREE.MeshStandardMaterial[] = [];
  constructor() {
    const skin = new THREE.MeshStandardMaterial({ color: "#33222e", roughness: 0.92, transparent: true, opacity: 0 });
    const nail = new THREE.MeshStandardMaterial({ color: "#a89890", roughness: 0.7, transparent: true, opacity: 0 });
    this.mats = [skin, nail];
    const crease = new THREE.MeshStandardMaterial({ color: "#4a3444", roughness: 0.92, transparent: true, opacity: 0 });
    this.mats.push(crease);
    const finger = (x: number, len: number, r: number, bend: number, lean: number) => {
      const g = new THREE.Group(); g.position.set(x, 0, 0); g.rotation.z = lean;
      const capsule = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 16), skin);
      capsule.position.y = len / 2; capsule.rotation.z = bend * 0.35;
      g.add(capsule);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(r * 0.94, 16, 12), skin);
      tip.position.set(Math.sin(bend * 0.35) * -len * 0.5, len + r * 0.55, 0);
      tip.scale.y = 1.18;
      g.add(tip);
      for (const t of [0.42, 0.7]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.005, 0.02, 6, 20), crease);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(Math.sin(bend * 0.35) * -len * (t - 0.5), len * t + r * 0.4, 0);
        g.add(ring);
      }
      const nailM = new THREE.Mesh(new THREE.SphereGeometry(r * 0.6, 14, 10), nail);
      nailM.scale.set(0.78, 1.05, 0.34);
      nailM.position.set(tip.position.x, len + r * 0.62, r * 0.8);
      g.add(nailM);
      return g;
    };
    // fingers hang DOWN: build pointing up from origin, then flip the whole hand
    const hand = new THREE.Group();
    hand.add(finger(-1.05, 2.5, 0.3, 0.1, 0.16));
    hand.add(finger(-0.36, 3.1, 0.33, 0.07, 0.05));
    hand.add(finger(0.36, 2.9, 0.32, 0.09, -0.04));
    hand.add(finger(1.05, 2.3, 0.28, 0.13, -0.15));
    const palm = rbox(2.7, 1.7, 0.62, skin, 0, -0.75, -0.05, 0.28);
    hand.add(palm);
    hand.rotation.z = Math.PI; // fingertips now point down toward the ground
    hand.position.y = 3.15;
    this.group.add(hand);
    this.group.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = false; } });
    this.group.visible = false;
  }
  /** k 0..1 presence; (x, z) = where the fingertips point; hover = extra height above Budi */
  place(k: number, x: number, z: number, hover = 0, sway = 0) {
    this.group.visible = k > 0.01;
    if (!this.group.visible) return;
    this.group.position.set(x + Math.sin(sway) * 0.08, 2.5 + (1 - k) * 1.9 + hover, z);
    this.group.rotation.z = Math.sin(sway * 0.7) * 0.03;
    for (const m of this.mats) m.opacity = Math.min(1, k * 1.6);
  }
}

/** elongated finger shadows on the ground (the judgement shadow that crosses Budi) */
export class FingerShadow {
  group = new THREE.Group();
  private mat: THREE.MeshBasicMaterial;
  constructor() {
    this.mat = new THREE.MeshBasicMaterial({ color: "#1c1420", transparent: true, opacity: 0, depthWrite: false });
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), this.mat);
      s.rotation.x = -Math.PI / 2;
      s.scale.set(0.42, 2.6 - Math.abs(i - 1.5) * 0.35, 1);
      s.position.set(-1.05 + i * 0.7, 0.02 + i * 0.001, 0.4);
      s.renderOrder = 2;
      this.group.add(s);
    }
    const palm = new THREE.Mesh(new THREE.CircleGeometry(1.15, 28), this.mat);
    palm.rotation.x = -Math.PI / 2; palm.scale.set(1.25, 0.85, 1); palm.position.set(0, 0.018, -1.15);
    palm.renderOrder = 2;
    this.group.add(palm);
    this.group.visible = false;
  }
  place(k: number, x: number, z: number, rotY = 0.5) {
    this.group.visible = k > 0.01;
    this.group.position.set(x, 0, z);
    this.group.rotation.y = rotY;
    this.mat.opacity = 0.34 * k;
  }
}

/** the whisper spreading: dark paper scraps + a ground ribbon along warung -> pos ronda -> houses */
export class WhisperTrail {
  group = new THREE.Group();
  private scraps: THREE.InstancedMesh;
  private ribbon: THREE.Mesh[] = [];
  private pts: THREE.Vector3[] = [];
  constructor() {
    const path: [number, number][] = [
      [-6.0, -0.9], [-5.0, -0.25], [-4.0, 0.25], [-2.4, -0.15], [-0.8, 0.3], [0.9, -0.2],
      [2.6, 0.25], [4.2, -0.15], [5.5, 0.2], [6.5, -0.7], // warung -> gang -> pos ronda
      [5.6, -1.5], [4.1, -1.9], [2.4, -1.6], [1.35, -2.0], // back along the houses to Budi's door
    ];
    const curve = new THREE.CatmullRomCurve3(path.map(([x, z]) => new THREE.Vector3(x, 0, z)));
    this.pts = curve.getSpacedPoints(140);
    const ribbonMat = new THREE.MeshBasicMaterial({ color: "#241a26", transparent: true, opacity: 0.5, depthWrite: false });
    for (let i = 0; i < this.pts.length - 1; i += 2) {
      const a = this.pts[i], b = this.pts[i + 1];
      const len = a.distanceTo(b) * 2.1;
      const seg = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.34), ribbonMat);
      seg.rotation.x = -Math.PI / 2;
      seg.rotation.z = -Math.atan2(b.z - a.z, b.x - a.x);
      seg.position.set((a.x + b.x) / 2, 0.025, (a.z + b.z) / 2);
      seg.renderOrder = 2; seg.visible = false;
      this.group.add(seg); this.ribbon.push(seg);
    }
    const scrapGeo = new THREE.PlaneGeometry(0.13, 0.17);
    const scrapMat = new THREE.MeshStandardMaterial({ color: "#2c2030", roughness: 0.95, side: THREE.DoubleSide });
    this.scraps = new THREE.InstancedMesh(scrapGeo, scrapMat, 110);
    this.scraps.castShadow = true; this.scraps.frustumCulled = false;
    this.group.add(this.scraps);
    this.group.visible = false;
  }
  /** k 0..1 how far the whisper has spread; f for the flutter */
  update(k: number, f: number) {
    this.group.visible = k > 0.005;
    if (!this.group.visible) return;
    this.ribbon.forEach((seg, i) => { seg.visible = i / this.ribbon.length < k; });
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    const r = rng(777);
    const seeds = Array.from({ length: 110 }, () => [r(), r(), r()]);
    for (let i = 0; i < 110; i++) {
      const t = i / 110, [s1, s2, s3] = seeds[i];
      const on = t < k ? Math.min(1, (k - t) * 14) : 0;
      const p = this.pts[Math.min(this.pts.length - 1, Math.floor(t * (this.pts.length - 1)))];
      const flutter = Math.sin(f * 0.14 + s1 * 20) * 0.12;
      e.set(s2 * 2.4 + f * 0.02 * (s3 - 0.5), s1 * 6.28, flutter);
      q.setFromEuler(e);
      v.set(p.x + (s2 - 0.5) * 0.9, 0.35 + s3 * 1.5 + Math.sin(f * 0.1 + s1 * 30) * 0.09, p.z + (s1 - 0.5) * 0.9);
      sc.setScalar(Math.max(0.001, on * (0.75 + s2 * 0.7)));
      m.compose(v, q, sc);
      this.scraps.setMatrixAt(i, m);
    }
    this.scraps.instanceMatrix.needsUpdate = true;
  }
}

/** dust motes in the light + a few falling leaves, deterministic from frame */
export class Particles {
  group = new THREE.Group();
  private dust: THREE.Points;
  private dustBase: Float32Array;
  private leaves: THREE.InstancedMesh;
  constructor() {
    const N = 240, r = rng(31337);
    this.dustBase = new Float32Array(N * 3);
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      this.dustBase[i * 3] = -9 + r() * 18;
      this.dustBase[i * 3 + 1] = 0.2 + r() * 3.4;
      this.dustBase[i * 3 + 2] = -2.6 + r() * 5.4;
    }
    pos.set(this.dustBase);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const { g, tex } = canvasTex(64, 64);
    const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255,240,210,1)"); grad.addColorStop(1, "rgba(255,240,210,0)");
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64); tex.needsUpdate = true;
    this.dust = new THREE.Points(geo, new THREE.PointsMaterial({
      map: tex, size: 0.055, transparent: true, opacity: 0.55, depthWrite: false,
      blending: THREE.AdditiveBlending, sizeAttenuation: true,
    }));
    this.dust.frustumCulled = false;
    this.group.add(this.dust);
    this.leaves = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.05, 0.075),
      new THREE.MeshStandardMaterial({ color: "#7a9a4a", roughness: 0.8, side: THREE.DoubleSide }), 26);
    this.leaves.castShadow = true; this.leaves.frustumCulled = false;
    this.group.add(this.leaves);
  }
  update(f: number, dustOpacity = 0.55) {
    (this.dust.material as THREE.PointsMaterial).opacity = dustOpacity;
    const pos = this.dust.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      pos.setXYZ(i,
        this.dustBase[i * 3] + Math.sin(f * 0.011 + i * 1.7) * 0.35,
        this.dustBase[i * 3 + 1] + Math.sin(f * 0.017 + i * 2.3) * 0.16,
        this.dustBase[i * 3 + 2] + Math.cos(f * 0.009 + i) * 0.2);
    }
    pos.needsUpdate = true;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    const r = rng(999);
    const seeds = Array.from({ length: 26 }, () => [r(), r(), r()]);
    for (let i = 0; i < 26; i++) {
      const [s1, s2, s3] = seeds[i];
      const t = ((f / 30) * (0.05 + s3 * 0.04) + s1) % 1;
      e.set(f * 0.05 * (s2 + 0.4), s1 * 6.28 + f * 0.03, f * 0.04);
      q.setFromEuler(e);
      v.set(-8.5 + s2 * 17 + Math.sin(f * 0.05 + s1 * 20) * 0.4, 3.6 - t * 3.5, -2 + s3 * 4.4);
      m.compose(v, q, sc);
      this.leaves.setMatrixAt(i, m);
    }
    this.leaves.instanceMatrix.needsUpdate = true;
  }
}

/** crate stack + gallon + gas cylinder clutter for the warung */
export const makeCrate = (s = 0.52) => {
  const grp = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ map: woodTex([170, 128, 84], 5, 5), roughness: 0.85 });
  const c = new THREE.Mesh(new RoundedBoxGeometry(s, s, s, 2, 0.02), mat);
  c.position.y = s / 2; grp.add(c);
  for (const sx of [-1, 1]) grp.add(box(0.05, s * 1.02, s * 1.02, std("#8a5f3a", 0.85), sx * s * 0.47, s / 2, 0));
  return shadowed(grp);
};
