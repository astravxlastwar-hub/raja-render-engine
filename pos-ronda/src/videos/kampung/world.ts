// The kampung set for "SALAH SEDIKIT, DIHAKIMI SATU KAMPUNG", built inside the paper-diorama engine
// (Bitcoin v2 template): PBR toy-model world, procedural canvas textures, instanced grass, HDR sky,
// sun with soft shadows + image-based light. One connected gang: warung (left) -> coloured paper
// houses with closable shutters -> pagar + flower pots -> pos ronda (right), foreground fence/plants
// for the macro DOF. NO stone gate, NO laptop/coins/KOS defaults from the template set.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { staticFile } from "remotion";
import { rng, fbm, vnoise, stoneTex, woodTex, groundTex } from "./tex";
import { std, shadowed, canvasTex, rbox, box, cyl, makeSignBoard, makePot, makeShards, makeChair, makeCrate } from "./props";

export type Kit = { sky: THREE.Texture; env: THREE.DataTexture };
export const loadKit = async (): Promise<Kit> => {
  const [sky, env] = await Promise.all([
    new THREE.TextureLoader().loadAsync(staticFile("court/sky8k.jpg")),
    new RGBELoader().loadAsync(staticFile("court/src/kloofendal_48d_partly_cloudy_puresky_2k.hdr")),
  ]);
  sky.colorSpace = THREE.SRGBColorSpace; sky.anisotropy = 8;
  env.mapping = THREE.EquirectangularReflectionMapping;
  return { sky, env };
};

export type Mood = {
  sun: [number, number, number]; sunCol: string; sunI: number;
  fillI: number; fillCol: string; envI: number; skyExp: number; skySat: number;
  fog: string; fogNear: number; fogFar: number; lamp: number;
};

// gang layout (metres; camera side = +z, gang runs along x at z=0)
export const WARUNG_X = -6.2, POS_X = 6.6, BUDI_HOUSE_X = 1.3, POT_X = 3.9, POT_Z = -1.28;

const plasterTex = () => {
  const { g, tex } = canvasTex(512, 512);
  g.fillStyle = "#f2ede2"; g.fillRect(0, 0, 512, 512);
  const r = rng(55);
  for (let i = 0; i < 2600; i++) {
    const v = 225 + Math.floor(r() * 30);
    g.fillStyle = `rgba(${v},${v - 6},${v - 18},${0.25 + r() * 0.4})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + r() * 16, 1.5 + r() * 9, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 26; i++) { // faint stains running down
    g.fillStyle = `rgba(150,130,105,${0.05 + r() * 0.07})`;
    const x = r() * 512; g.fillRect(x, r() * 200, 3 + r() * 7, 120 + r() * 300);
  }
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true;
  return tex;
};
const roofTex = () => {
  const { g, tex } = canvasTex(512, 512);
  g.fillStyle = "#9a6a52"; g.fillRect(0, 0, 512, 512);
  const r = rng(71);
  const rows = 9, rh = 512 / rows;
  for (let row = 0; row < rows; row++) {
    for (let x = -1; x < 9; x++) {
      const v = 0.82 + r() * 0.36;
      g.fillStyle = `rgb(${Math.floor(150 * v)},${Math.floor(108 * v)},${Math.floor(86 * v)})`;
      const tx = x * 64 + (row % 2) * 32;
      g.beginPath(); g.roundRect(tx + 2, row * rh + 2, 60, rh - 3, 14); g.fill();
      g.fillStyle = "rgba(255,220,190,.18)";
      g.beginPath(); g.roundRect(tx + 8, row * rh + 5, 20, rh - 14, 9); g.fill();
    }
    g.fillStyle = "rgba(60,28,16,.55)"; g.fillRect(0, (row + 1) * rh - 5, 512, 5);
  }
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true;
  return tex;
};
const awningTex = (a: string, b: string) => {
  const { g, tex } = canvasTex(512, 256);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 64, 0, 64, 256); }
  const r = rng(88);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(90,70,50,${r() * 0.12})`;
    g.fillRect(r() * 512, r() * 256, 2 + r() * 8, 1 + r() * 3);
  }
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true;
  return tex;
};
const curtainTex = (col: string) => {
  const { g, tex } = canvasTex(256, 320);
  g.fillStyle = col; g.fillRect(0, 0, 256, 320);
  for (let x = 0; x < 256; x += 4) {
    const k = 0.78 + 0.22 * Math.sin(x * 0.24);
    g.fillStyle = `rgba(0,0,0,${(1 - k) * 0.55})`; g.fillRect(x, 0, 4, 320);
  }
  g.fillStyle = "rgba(255,255,255,.16)"; g.fillRect(0, 0, 256, 26);
  tex.needsUpdate = true;
  return tex;
};

type WindowUnit = { pivotL: THREE.Group; pivotR: THREE.Group; silhouette: THREE.Mesh; x: number };

export class World {
  root = new THREE.Group();
  sun: THREE.DirectionalLight;
  fill: THREE.DirectionalLight;
  grassUni = { uTime: { value: 0 }, uWind: { value: 0.1 } };
  skyMesh: THREE.Mesh;
  private skyUni: { uExp: { value: number }; uSat: { value: number } };
  private scene: THREE.Scene;
  windows: WindowUnit[] = [];
  chairs: THREE.Group[] = [];
  potIntact: THREE.Group;
  potFallen: THREE.Group;
  potShards: THREE.Group;
  private lampMats: THREE.MeshStandardMaterial[] = [];
  private bulbLights: THREE.PointLight[] = [];

  constructor(kit: Kit, gl: THREE.WebGLRenderer, scene: THREE.Scene) {
    this.scene = scene;
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromEquirectangular(kit.env).texture;
    scene.environmentIntensity = 1.4;
    scene.environmentRotation.set(0, 1.2, 0);
    pm.dispose();
    scene.fog = new THREE.Fog(new THREE.Color("#cfe0ee"), 26, 70);

    this.sun = new THREE.DirectionalLight(new THREE.Color(1.0, 0.88, 0.7), 3.4);
    this.sun.position.set(-13, 17, 7);
    this.sun.target.position.set(0, 0, -1);
    this.sun.castShadow = true;
    const sc = this.sun.shadow.camera as THREE.OrthographicCamera;
    sc.left = -17; sc.right = 17; sc.top = 17; sc.bottom = -17; sc.near = 1; sc.far = 70;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.03; this.sun.shadow.radius = 3;
    this.root.add(this.sun, this.sun.target);
    this.fill = new THREE.DirectionalLight(new THREE.Color(1.0, 0.82, 0.6), 0.7);
    this.fill.position.set(3, 4, 14); this.fill.target.position.set(0, 1, -2);
    this.root.add(this.fill, this.fill.target);

    const plaster = plasterTex(), roofT = roofTex();
    const wallMat = (col: string) => new THREE.MeshStandardMaterial({ map: plaster, color: col, roughness: 0.92 });
    const roofMat = (tint = "#ffffff") => {
      const t = roofT.clone(); t.needsUpdate = true; t.repeat.set(3.2, 1.6);
      return new THREE.MeshStandardMaterial({ map: t, color: tint, roughness: 0.88 });
    };
    const trimMat = std("#f4ead6", 0.8);
    const woodDark = new THREE.MeshStandardMaterial({ map: woodTex([108, 78, 54], 5, 9), roughness: 0.88 });
    const woodLight = new THREE.MeshStandardMaterial({ map: woodTex([164, 124, 84], 6, 4), roughness: 0.85 });

    // ---------- ground + gang paving ----------
    const grassMask = (x: number, z: number) => {
      const n = fbm(x * 0.8, z * 0.8, 3, 12) - 0.5;
      const edge = 1.55 + 0.35 * n;
      if (Math.abs(z) < edge) return 0;                       // the gang itself
      if (z < -2.15 && z > -4.8) return 0.25;                 // house fronts: worn earth
      return Math.min(1, (Math.abs(z) - edge) * 1.6 + 0.35);
    };
    const SIZE = 48;
    const gTex = groundTex(SIZE, 896, 0, 0, grassMask);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE),
      new THREE.MeshStandardMaterial({ map: gTex, roughness: 0.96 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    this.root.add(ground);
    const outer = new THREE.Mesh(new THREE.RingGeometry(SIZE / 2 * 0.999, 220, 48),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(0.1, 0.16, 0.05), roughness: 1 }));
    outer.rotation.x = -Math.PI / 2; outer.position.y = -0.002; outer.receiveShadow = true;
    this.root.add(outer);

    const paveMat = new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: 0.92 });
    const pave: { m: THREE.Matrix4; c: THREE.Color }[] = [];
    const pr = rng(91);
    for (let row = 0; row < 6; row++) {
      const z = -1.3 + row * 0.52;
      let x = -12.5 + (row % 2) * 0.4;
      while (x < 12.5) {
        const L = 0.46 + pr() * 0.42;
        const t = 0.72 + pr() * 0.3;
        pave.push({
          m: new THREE.Matrix4().compose(
            new THREE.Vector3(x + L / 2, 0.022 + pr() * 0.012, z + (pr() - 0.5) * 0.03),
            new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (pr() - 0.5) * 0.035),
            new THREE.Vector3(L - 0.04, 0.085, 0.48)),
          c: new THREE.Color(0.44 * t, 0.41 * t, 0.36 * t),
        });
        x += L;
      }
    }
    const paveMesh = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.16), paveMat, pave.length);
    pave.forEach((b, i) => { paveMesh.setMatrixAt(i, b.m); paveMesh.setColorAt(i, b.c); });
    paveMesh.receiveShadow = true;
    this.root.add(paveMesh);
    // drainage channel along the house side of the gang
    const drain = box(25, 0.05, 0.3, std("#4c463e", 0.95), 0, 0.012, -1.78);
    drain.receiveShadow = true; this.root.add(drain);

    // ---------- houses ----------
    const house = (cx: number, w: number, col: string, roofTint: string, opts: { doorCol?: string; shutterCol?: string; porch?: boolean } = {}) => {
      const g = new THREE.Group();
      const H = 2.85, D = 2.3, front = -2.35;
      const body = rbox(w, H, D, wallMat(col), cx, H / 2, front - D / 2, 0.03);
      g.add(body);
      g.add(rbox(w + 0.14, 0.34, D + 0.14, std("#8d8578", 0.95), cx, 0.17, front - D / 2, 0.02)); // plinth
      // roof: two tiled slopes + gables + ridge
      const rise = 1.25, slopeLen = Math.hypot(D / 2 + 0.55, rise), ang = Math.atan2(rise, D / 2 + 0.55);
      for (const s of [1, -1]) {
        const slope = rbox(w + 0.7, 0.09, slopeLen, roofMat(roofTint), cx, H + rise / 2 + 0.04, front - D / 2 + s * (D / 4 + 0.26), 0.02);
        slope.rotation.x = s * ang;
        g.add(slope);
      }
      const ridge = cyl(0.09, 0.09, w + 0.72, std("#8a4a30", 0.9), cx, H + rise + 0.06, front - D / 2, 10);
      ridge.rotation.z = Math.PI / 2; g.add(ridge);
      for (const s of [-1, 1]) {
        const shape = new THREE.Shape();
        shape.moveTo(-D / 2, 0); shape.lineTo(D / 2, 0); shape.lineTo(0, rise); shape.closePath();
        const gable = new THREE.Mesh(new THREE.ShapeGeometry(shape), wallMat(col));
        gable.rotation.y = Math.PI / 2;
        gable.position.set(cx + s * (w / 2 - 0.01), H, front - D / 2);
        g.add(gable);
      }
      // door + step
      const door = rbox(0.78, 1.95, 0.09, new THREE.MeshStandardMaterial({ map: woodTex([120, 84, 56], 4, 21), color: opts.doorCol ?? "#ffffff", roughness: 0.85 }), cx, 1.14, front + 0.03, 0.02);
      g.add(door);
      g.add(rbox(0.62, 0.5, 0.04, std("#2e3a42", 0.35, 0.2), cx, 1.62, front + 0.085, 0.01)); // door glass
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), std("#d9a83c", 0.35, 0.7));
      knob.position.set(cx + 0.28, 1.08, front + 0.1); g.add(knob);
      g.add(rbox(1.05, 0.16, 0.55, std("#9a9184", 0.95), cx, 0.08, front + 0.3, 0.02));
      if (opts.porch) {
        const awn = rbox(1.7, 0.07, 0.95, roofMat(roofTint), cx, 2.42, front + 0.42, 0.02);
        awn.rotation.x = 0.32; g.add(awn);
        for (const s of [-1, 1]) g.add(cyl(0.045, 0.05, 2.3, woodDark, cx + s * 0.78, 1.15, front + 0.78, 8));
      }
      // windows with closable shutters
      for (const s of [-1, 1]) {
        const wx = cx + s * (w / 2 - 0.52), wy = 1.78;
        g.add(rbox(0.86, 1.16, 0.1, trimMat, wx, wy, front + 0.02, 0.02));
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.0),
          new THREE.MeshStandardMaterial({ map: curtainTex(s < 0 ? "#d8c9a8" : "#b9cdd6"), roughness: 0.5 }));
        glass.position.set(wx, wy, front + 0.075); g.add(glass);
        g.add(box(0.045, 1.0, 0.03, trimMat, wx, wy, front + 0.085));
        g.add(box(0.7, 0.045, 0.03, trimMat, wx, wy, front + 0.085));
        g.add(rbox(0.98, 0.09, 0.2, trimMat, wx, wy - 0.62, front + 0.08, 0.02)); // sill
        // silhouette of a watcher behind the curtain (revealed when the window "opens")
        const silShape = new THREE.Shape();
        silShape.absarc(0, 0.16, 0.17, 0, Math.PI * 2);
        const sil = new THREE.Mesh(new THREE.ShapeGeometry(silShape),
          new THREE.MeshBasicMaterial({ color: "#241a26", transparent: true, opacity: 0 }));
        const shoulders = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), sil.material);
        shoulders.scale.set(1.25, 0.75, 1); shoulders.position.y = -0.34;
        const silG = new THREE.Group(); silG.add(sil, shoulders);
        silG.position.set(wx, wy - 0.05, front + 0.09);
        g.add(silG);
        const shutterMat = new THREE.MeshStandardMaterial({
          map: woodTex([96, 130, 110], 5, 31), color: opts.shutterCol ?? "#ffffff", roughness: 0.85, side: THREE.DoubleSide,
        });
        const mkShutter = (side: -1 | 1) => {
          const pivot = new THREE.Group();
          pivot.position.set(wx + side * 0.41, wy, front + 0.1);
          const panel = rbox(0.4, 1.08, 0.045, shutterMat, -side * 0.2, 0, 0, 0.012);
          pivot.add(panel);
          for (let i = 0; i < 4; i++) pivot.add(box(0.34, 0.035, 0.02, std("#3d4a42", 0.9), -side * 0.2, -0.36 + i * 0.24, 0.035));
          pivot.rotation.y = side * 2.45; // open flat against the wall
          g.add(pivot);
          return pivot;
        };
        this.windows.push({ pivotL: mkShutter(-1), pivotR: mkShutter(1), silhouette: sil, x: wx });
        // plant pot under each window
        const p = makePot(0.85, s < 0 ? "#3e7d2c" : "#4a8a34");
        p.position.set(wx + (s < 0 ? -0.28 : 0.28), 0, front + 0.42);
        g.add(p);
      }
      shadowed(g);
      this.root.add(g);
      return g;
    };
    house(-3.85, 2.55, "#a8c8a0", "#e8d8c8", { shutterCol: "#cfe0d2" });            // mint
    house(-1.35, 2.65, "#e8cf9a", "#d9c9bb", { porch: true, shutterCol: "#f0e2c4" }); // butter
    house(BUDI_HOUSE_X, 2.65, "#9ab8d4", "#d8e4ee", { porch: true, shutterCol: "#d4e2ee" }); // Budi: sky blue
    house(4.05, 2.65, "#e4b49a", "#d9c9bb", { shutterCol: "#f2ddcc" });               // pot owner: peach
    house(-9.2, 2.6, "#c4b4d4", "#e4dcf0", {});                                      // far left partial
    house(9.3, 2.6, "#a8c8b8", "#e0ece4", {});                                       // far right partial
    this.windows.sort((a, b) => a.x - b.x);

    // distant rooftops behind
    const bgR = rng(123);
    for (let i = 0; i < 13; i++) {
      const x = -13 + i * 3.3 + bgR() * 1.2, w = 2.6 + bgR() * 1.4, h = 2.6 + bgR() * 1.1;
      const cols = ["#b9c4b2", "#cbb9a4", "#aebfd0", "#c4b8a8"];
      const b = rbox(w, h, 2.2, wallMat(cols[i % 4]), x, h / 2, -8.6 - bgR() * 1.6, 0.03);
      const rf = rbox(w + 0.6, 0.1, 2.9, roofMat("#cbb8a8"), x, h + 0.55, -8.6, 0.02);
      rf.rotation.x = 0.5;
      const rf2 = rbox(w + 0.6, 0.1, 2.9, roofMat("#cbb8a8"), x, h + 0.55, -8.6, 0.02);
      rf2.rotation.x = -0.5;
      this.root.add(shadowed(b), shadowed(rf), shadowed(rf2));
    }

    // ---------- warung ----------
    {
      const g = new THREE.Group(); const cx = WARUNG_X;
      const back = rbox(3.1, 2.7, 0.18, wallMat("#d9c49a"), cx, 1.35, -3.9, 0.02); g.add(back);
      for (const s of [-1, 1]) g.add(rbox(0.16, 2.7, 1.7, wallMat("#cdb488"), cx + s * 1.52, 1.35, -3.1, 0.02));
      const roof = rbox(3.7, 0.09, 2.6, roofMat("#e8d8c8"), cx, 3.15, -3.05, 0.02);
      roof.rotation.x = 0.34; g.add(roof);
      const awn = new THREE.Mesh(new RoundedBoxGeometry(3.5, 0.05, 1.25, 1, 0.02),
        new THREE.MeshStandardMaterial({ map: awningTex("#c2553a", "#f2e4c8"), roughness: 0.85, side: THREE.DoubleSide }));
      awn.position.set(cx, 2.62, -1.85); awn.rotation.x = 0.42; g.add(awn);
      for (const s of [-1, 1]) g.add(cyl(0.04, 0.045, 2.35, woodDark, cx + s * 1.62, 1.17, -1.42, 8));
      const sign = makeSignBoard("WARUNG", "#8a3b26", "#ffe9b8", 1.9, 0.55);
      sign.position.set(cx, 2.98, -2.28); sign.rotation.x = -0.06; g.add(sign);
      // counter + shelves + jars
      g.add(rbox(2.9, 0.95, 0.62, woodLight, cx, 0.48, -2.45, 0.02));
      g.add(rbox(3.0, 0.07, 0.74, woodDark, cx, 0.99, -2.45, 0.015));
      const jarCols = ["#e8a13c", "#c2553a", "#57a020", "#e8d44e", "#8a5ac9", "#3f8fc4"];
      const jr = rng(202);
      for (let shelf = 0; shelf < 2; shelf++) {
        const sy = 1.55 + shelf * 0.62;
        g.add(box(2.7, 0.05, 0.34, woodDark, cx, sy, -3.62));
        for (let i = 0; i < 13; i++) {
          const jx = cx - 1.2 + i * 0.3 + (jr() - 0.5) * 0.05;
          const jar = cyl(0.085, 0.09, 0.26 + jr() * 0.1,
            new THREE.MeshStandardMaterial({ color: jarCols[(i + shelf * 3) % 6], roughness: 0.35 }), jx, sy + 0.17, -3.62, 12);
          const lid = cyl(0.09, 0.09, 0.04, std("#8a3324", 0.6), jx, sy + 0.33, -3.62, 12);
          g.add(jar, lid);
        }
      }
      // hanging sachet strips under the awning
      for (let s = 0; s < 5; s++) {
        const sx = cx - 1.25 + s * 0.62;
        for (let i = 0; i < 4; i++) {
          const pack = box(0.17, 0.22, 0.015, std(jarCols[(s + i) % 6], 0.55), sx, 2.32 - i * 0.23, -1.98);
          pack.rotation.z = (jr() - 0.5) * 0.14;
          g.add(pack);
        }
      }
      // bench, crates, gallon, gas cylinder
      g.add(rbox(2.2, 0.09, 0.42, woodLight, cx - 0.2, 0.46, -1.72, 0.02));
      for (const s of [-1, 1]) g.add(box(0.09, 0.46, 0.38, woodDark, cx - 0.2 + s * 0.95, 0.23, -1.72));
      const crate1 = makeCrate(0.54); crate1.position.set(cx + 1.85, 0, -2.2); crate1.rotation.y = 0.3; g.add(crate1);
      const crate2 = makeCrate(0.46); crate2.position.set(cx + 1.8, 0.54, -2.25); crate2.rotation.y = -0.15; g.add(crate2);
      const gallon = cyl(0.17, 0.19, 0.52, new THREE.MeshStandardMaterial({ color: "#7ab8d9", roughness: 0.25, transparent: true, opacity: 0.85 }), cx - 1.85, 0.26, -2.0, 16);
      g.add(gallon);
      const gas = cyl(0.19, 0.19, 0.46, std("#3e9a4e", 0.5, 0.3), cx + 1.55, 0.23, -1.55, 16);
      g.add(gas);
      // hanging bulb
      const bulbMat = new THREE.MeshStandardMaterial({ color: "#fff2cc", emissive: "#ffc95e", emissiveIntensity: 0.4, roughness: 0.4 });
      this.lampMats.push(bulbMat);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), bulbMat);
      bulb.position.set(cx, 2.28, -2.2); g.add(bulb);
      g.add(cyl(0.012, 0.012, 0.4, std("#2b2b30", 0.7), cx, 2.52, -2.2, 6));
      const bl = new THREE.PointLight(new THREE.Color(1, 0.78, 0.45), 0, 6, 1.8);
      bl.position.set(cx, 2.25, -2.1); g.add(bl); this.bulbLights.push(bl);
      shadowed(g);
      this.root.add(g);
    }

    // ---------- pos ronda ----------
    {
      const g = new THREE.Group(); const cx = POS_X;
      g.add(rbox(2.7, 0.42, 2.1, std("#9a9184", 0.95), cx, 0.21, -2.9, 0.03));
      g.add(rbox(2.5, 0.1, 1.9, woodLight, cx, 0.47, -2.9, 0.02));
      for (const sx of [-1, 1]) for (const sz of [-1, 1])
        g.add(cyl(0.065, 0.075, 2.5, woodDark, cx + sx * 1.15, 1.72, -2.9 + sz * 0.82, 10));
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.35, 1.25, 4), roofMat("#e8d8c8"));
      roof.position.set(cx, 3.55, -2.9); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.82;
      g.add(roof);
      g.add(rbox(3.1, 0.12, 2.5, woodDark, cx, 2.98, -2.9, 0.02));
      const sign = makeSignBoard("POS RONDA", "#2f5f4a", "#eaffea", 1.62, 0.46);
      sign.position.set(cx, 2.62, -1.98); g.add(sign);
      // bench + backrest inside, low rail
      g.add(rbox(2.2, 0.09, 0.45, woodLight, cx, 0.85, -3.35, 0.02));
      g.add(rbox(2.2, 0.4, 0.07, woodLight, cx, 1.2, -3.58, 0.02));
      for (const s of [-1, 1]) g.add(box(0.09, 0.4, 0.4, woodDark, cx + s * 0.95, 0.65, -3.35));
      g.add(box(2.4, 0.07, 0.07, woodDark, cx, 1.25, -2.08));
      for (let i = 0; i < 7; i++) g.add(box(0.055, 0.75, 0.055, woodDark, cx - 1.05 + i * 0.35, 0.88, -2.08));
      // kentongan hanging from a post
      const kent = cyl(0.09, 0.11, 0.62, woodDark, cx - 1.32, 1.85, -2.15, 12);
      g.add(kent);
      g.add(cyl(0.012, 0.012, 0.5, std("#2b2b30", 0.7), cx - 1.32, 2.4, -2.15, 6));
      const bulbMat = new THREE.MeshStandardMaterial({ color: "#fff2cc", emissive: "#ffc95e", emissiveIntensity: 0.4, roughness: 0.4 });
      this.lampMats.push(bulbMat);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), bulbMat);
      bulb.position.set(cx, 2.55, -2.9); g.add(bulb);
      const bl = new THREE.PointLight(new THREE.Color(1, 0.78, 0.45), 0, 6.5, 1.8);
      bl.position.set(cx, 2.5, -2.8); g.add(bl); this.bulbLights.push(bl);
      const p = makePot(1.0); p.position.set(cx - 1.7, 0, -1.9); g.add(p);
      const p2 = makePot(0.8, "#57a020"); p2.position.set(cx + 1.65, 0, -2.0); g.add(p2);
      shadowed(g);
      this.root.add(g);
    }

    // ---------- pagar + pot ledge (pot owner's front yard) ----------
    {
      const g = new THREE.Group();
      const fenceMat = new THREE.MeshStandardMaterial({ map: woodTex([210, 200, 180], 3, 41), roughness: 0.85 });
      const fr = rng(17);
      for (let x = 2.85; x <= 5.45; x += 0.43) {
        if (x > 4.75 && x < 5.35) continue; // gate gap
        const post = rbox(0.09, 0.92, 0.05, fenceMat, x, 0.46, -1.72, 0.012);
        post.rotation.z = (fr() - 0.5) * 0.03;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.12, 4), fenceMat);
        tip.position.set(x, 0.97, -1.72); tip.rotation.y = Math.PI / 4;
        g.add(post, tip);
      }
      for (const y of [0.32, 0.72]) g.add(box(2.75, 0.08, 0.04, fenceMat, 4.15, y, -1.68));
      // gate, slightly ajar
      const gate = new THREE.Group(); gate.position.set(4.78, 0, -1.72); gate.rotation.y = -0.5;
      for (let i = 0; i < 3; i++) gate.add(rbox(0.09, 0.88, 0.045, fenceMat, 0.12 + i * 0.2, 0.44, 0, 0.012));
      gate.add(box(0.56, 0.07, 0.04, fenceMat, 0.32, 0.68, 0.03));
      gate.add(box(0.56, 0.07, 0.04, fenceMat, 0.32, 0.28, 0.03));
      g.add(gate);
      // brick ledge the pots sit on, at the gang edge
      const brickMat = new THREE.MeshStandardMaterial({ map: stoneTex(), color: "#c08568", roughness: 0.95 });
      g.add(rbox(1.9, 0.52, 0.46, brickMat, 3.85, 0.26, -1.52, 0.02));
      g.add(rbox(2.0, 0.07, 0.54, std("#a89a88", 0.95), 3.85, 0.555, -1.52, 0.015));
      for (const [px, s] of [[3.15, 0.9], [4.55, 0.95]] as const) {
        const p = makePot(s); p.position.set(px, 0.59, -1.5); g.add(p);
      }
      shadowed(g);
      this.root.add(g);
      // hero pot: intact / falling / shards states
      this.potIntact = makePot(1.12);
      this.potIntact.position.set(POT_X, 0.59, POT_Z);
      this.root.add(this.potIntact);
      this.potFallen = makePot(1.12);
      this.potFallen.visible = false;
      this.root.add(this.potFallen);
      this.potShards = makeShards();
      this.potShards.position.set(POT_X + 0.15, 0.06, -0.82);
      this.potShards.visible = false;
      this.root.add(this.potShards);
    }

    // ---------- trees, pole + wires, clothesline ----------
    const tree = (x: number, z: number, s: number, seed: number) => {
      const g = new THREE.Group();
      const trunk = cyl(0.09 * s, 0.16 * s, 2.1 * s, new THREE.MeshStandardMaterial({ map: woodTex([104, 78, 58], 4, seed), roughness: 0.95 }), 0, 1.05 * s, 0, 10);
      trunk.rotation.z = 0.05; g.add(trunk);
      const r = rng(seed * 7 + 3);
      const greens = ["#557a44", "#5f8549", "#4c6e3e", "#6a8f52"];
      for (let i = 0; i < 13; i++) {
        const blob = new THREE.Mesh(new THREE.IcosahedronGeometry((0.42 + r() * 0.4) * s, 2), std(greens[i % 4], 0.85));
        const a = r() * Math.PI * 2, d = r() * 0.75 * s;
        blob.position.set(Math.cos(a) * d, (2.35 + r() * 0.85) * s, Math.sin(a) * d);
        blob.scale.y = 0.82;
        g.add(blob);
      }
      g.position.set(x, 0, z);
      shadowed(g);
      this.root.add(g);
    };
    tree(2.68, -2.6, 0.8, 23);
    tree(8.25, -2.4, 1.05, 37);
    tree(-8.55, -2.2, 0.92, 41);

    {
      const g = new THREE.Group();
      const poleMat = std("#5a4a3c", 0.9);
      g.add(cyl(0.07, 0.09, 5.6, poleMat, -2.95, 2.8, -2.05, 10));
      g.add(box(1.5, 0.09, 0.09, poleMat, -2.95, 5.15, -2.05));
      g.add(cyl(0.07, 0.09, 5.6, poleMat, 5.85, 2.8, -2.05, 10));
      g.add(box(1.5, 0.09, 0.09, poleMat, 5.85, 5.15, -2.05));
      const wireMat = std("#26222a", 0.7);
      const wire = (a: THREE.Vector3, b: THREE.Vector3, sag: number) => {
        const mid = a.clone().add(b).multiplyScalar(0.5); mid.y -= sag;
        const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.016, 5), wireMat);
        g.add(tube);
      };
      for (const off of [-0.6, 0, 0.6]) {
        wire(new THREE.Vector3(-11, 5.3, -2.05 + off * 0.3), new THREE.Vector3(-2.95 + off, 5.18, -2.05), 0.55);
        wire(new THREE.Vector3(-2.95 + off, 5.18, -2.05), new THREE.Vector3(5.85 + off, 5.18, -2.05), 0.85);
        wire(new THREE.Vector3(5.85 + off, 5.18, -2.05), new THREE.Vector3(12, 5.3, -2.05 + off * 0.3), 0.55);
      }
      // street lamp on the left pole
      const arm = cyl(0.03, 0.03, 1.1, poleMat, -2.95, 4.72, -1.55, 8); arm.rotation.x = Math.PI / 2.3; g.add(arm);
      const lampMat = new THREE.MeshStandardMaterial({ color: "#fff2cc", emissive: "#ffc95e", emissiveIntensity: 0.3, roughness: 0.4 });
      this.lampMats.push(lampMat);
      const lampHead = rbox(0.34, 0.12, 0.22, std("#3d4440", 0.6, 0.4), -2.95, 4.62, -1.05, 0.03); g.add(lampHead);
      const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), lampMat);
      lampBulb.position.set(-2.95, 4.54, -1.05); g.add(lampBulb);
      shadowed(g);
      this.root.add(g);
    }
    // clothesline between Budi's house and the next
    {
      const g = new THREE.Group();
      const a = new THREE.Vector3(-0.15, 2.95, -2.2), b = new THREE.Vector3(2.45, 3.05, -2.2);
      const mid = a.clone().add(b).multiplyScalar(0.5); mid.y -= 0.22;
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.012, 5), std("#e8e2d2", 0.8)));
      const cols = ["#d89aaa", "#7aa8c4", "#f2e4c8", "#8aaa6a", "#e0b47a"];
      for (let i = 0; i < 5; i++) {
        const t = 0.14 + i * 0.18, p = curve.getPoint(t);
        const shirt = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({ color: cols[i], roughness: 0.85, side: THREE.DoubleSide });
        shirt.add(box(0.36, 0.44, 0.02, mat, 0, -0.24, 0));
        shirt.add(box(0.16, 0.13, 0.02, mat, -0.25, -0.08, 0));
        shirt.add(box(0.16, 0.13, 0.02, mat, 0.25, -0.08, 0));
        shirt.position.copy(p);
        shirt.rotation.y = (i - 2) * 0.08;
        g.add(shirt);
      }
      shadowed(g);
      this.root.add(g);
    }

    // ---------- foreground fence + plants (near-camera DOF layer) ----------
    {
      const g = new THREE.Group();
      const fenceMat = new THREE.MeshStandardMaterial({ map: woodTex([150, 118, 86], 3, 61), roughness: 0.9 });
      const fr = rng(67);
      const run = (x0: number, x1: number, z: number) => {
        for (let x = x0; x <= x1; x += 0.46) {
          const post = rbox(0.1, 0.95, 0.055, fenceMat, x, 0.47, z + (fr() - 0.5) * 0.05, 0.012);
          post.rotation.z = (fr() - 0.5) * 0.04;
          g.add(post);
        }
        for (const y of [0.34, 0.74]) g.add(box(x1 - x0 + 0.3, 0.085, 0.045, fenceMat, (x0 + x1) / 2, y, z - 0.05));
      };
      run(-9.5, -3.4, 2.85);
      run(3.6, 9.8, 2.95);
      run(-2.2, 0.4, 3.6);
      const bushR = rng(73);
      for (let i = 0; i < 26; i++) {
        const x = -10 + bushR() * 20, z = 2.1 + bushR() * 1.9;
        if (Math.abs(x) < 1.6 && z < 3) continue;
        const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2 + bushR() * 0.3, 2),
          std(["#4a7d3a", "#55853e", "#406e34"][i % 3], 0.88));
        bush.position.set(x, 0.17 + bushR() * 0.14, z);
        bush.scale.y = 0.75;
        g.add(bush);
      }
      for (const [x, z, s] of [[-3.1, 2.3, 1.15], [3.3, 2.35, 1.05], [-7.6, 2.2, 0.95], [7.9, 2.25, 1.1], [0.9, 3.1, 1.2]] as const) {
        const p = makePot(s); p.position.set(x, 0, z); g.add(p);
      }
      shadowed(g);
      g.name = "fgFence";
      this.root.add(g);
    }

    // plastic chairs (movable: warung in scene 5, dragged away in scene 8)
    const chairCols = ["#2f7fc4", "#c2553a", "#3e9a4e"];
    for (let i = 0; i < 3; i++) {
      const c = makeChair(chairCols[i]);
      c.position.set(WARUNG_X - 0.9 + i * 0.85, 0, -1.15);
      c.rotation.y = Math.PI + (i - 1) * 0.22;
      this.chairs.push(c);
      this.root.add(c);
    }

    // ---------- grass ----------
    this.makeGrass(grassMask);

    // ---------- sky ----------
    this.skyUni = { uExp: { value: 1.0 }, uSat: { value: 1.25 } };
    this.skyMesh = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 28), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: { uSky: { value: kit.sky }, uExp: this.skyUni.uExp, uSat: this.skyUni.uSat, uRot: { value: 2.4 } },
      vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position = p.xyww; }`,
      fragmentShader: `uniform sampler2D uSky; uniform float uExp; uniform float uSat; uniform float uRot; varying vec3 vD;
        void main(){ vec3 d = normalize(vD); float az = atan(d.z, d.x) + uRot; float u = fract(az / 6.2831853 + 0.5);
          float v = asin(clamp(d.y, 0.0, 1.0)) / 1.5707963; vec3 c = texture2D(uSky, vec2(u, max(v, 0.002))).rgb;
          float l = dot(c, vec3(0.2126,0.7152,0.0722)); c = max(mix(vec3(l), c, uSat), 0.0) * uExp; gl_FragColor = vec4(c * 0.72, 1.0); }`,
    }));
    this.skyMesh.renderOrder = -10; this.skyMesh.frustumCulled = false;
    this.root.add(this.skyMesh);
  }

  private makeGrass(grassMask: (x: number, z: number) => number) {
    const SEG = 5, pos: number[] = [], col: number[] = [], nor: number[] = [], idx: number[] = [];
    const cRoot = new THREE.Color("#22400c"), cMid = new THREE.Color("#57a020"), cTip = new THREE.Color("#cde246");
    for (let i = 0; i <= SEG; i++) {
      const t = i / SEG, w = 0.5 * (1 - Math.pow(t, 1.4)) + 0.02, z = 0.35 * t * t;
      const c = t < 0.5 ? cRoot.clone().lerp(cMid, t / 0.5) : cMid.clone().lerp(cTip, (t - 0.5) / 0.5);
      for (const s of [-1, 1]) { pos.push(s * w, t, z); col.push(c.r, c.g, c.b); nor.push(0, 0.95, 0.3); }
      if (i < SEG) { const a = 2 * i; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, side: THREE.DoubleSide });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.grassUni);
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime; uniform float uWind;")
        .replace("#include <begin_vertex>", `#include <begin_vertex>
  vec3 ip = vec3( instanceMatrix[3] );
  float ph = dot( ip.xz, vec2( 0.55, 0.32 ) ) - uTime * 1.7;
  float sway = ( sin( ph ) * 0.6 + sin( ph * 2.37 + 1.3 ) * 0.25 + 0.35 ) * uWind * position.y * position.y;
  vec3 wl = transpose( mat3( instanceMatrix ) ) * vec3( 0.8, 0.0, 0.6 );
  transformed += normalize( wl ) * sway / max( length( instanceMatrix[1].xyz ), 1e-3 );`);
    };
    const r = rng(2024), N = 65000;
    const geoI = new THREE.InstancedMesh(geo, mat, N);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
    let n = 0, tries = 0;
    while (n < N && tries < N * 14) {
      tries++;
      const x = -12.5 + r() * 25, z = -5.2 + r() * 10.6;
      const mk = grassMask(x, z);
      if (mk < 0.45) continue;
      const d = Math.hypot(x, z - 4.2);
      if (r() > Math.min(1, Math.max(0.15, 1.3 - d / 11))) continue;
      const tall = 0.75 + 0.5 * fbm(x * 0.35, z * 0.35, 2, 6);
      const near = Math.max(0, 1 - d / 9);
      const h = (0.24 + r() * 0.34 + near * r() * 0.34) * tall * (0.6 + 0.4 * mk);
      p.set(x, 0, z);
      e.set((r() - 0.5) * (0.6 + near * 0.5), r() * Math.PI * 2, (r() - 0.5) * (0.6 + near * 0.5));
      q.setFromEuler(e);
      const w = 0.02 + r() * 0.02 + near * 0.013;
      s.set(w, h, h);
      m.compose(p, q, s);
      geoI.setMatrixAt(n, m);
      const k = 0.72 + r() * 0.45, y = r() < 0.12 ? 1.12 : 1;
      c.setRGB(k * y, k, k * (0.85 + r() * 0.2));
      geoI.setColorAt(n, c);
      n++;
    }
    geoI.count = n;
    geoI.name = "grass";
    geoI.castShadow = false; geoI.receiveShadow = true;
    geoI.frustumCulled = false;
    this.root.add(geoI);
  }

  /** close[i] 0=open .. 1=shut for each window left->right; watchers 0..1 silhouette opacity */
  setWindows(close: number[], watchers = 0) {
    this.windows.forEach((w, i) => {
      const k = close[Math.min(i, close.length - 1)] ?? 0;
      w.pivotL.rotation.y = -2.45 + k * 2.45;
      w.pivotR.rotation.y = 2.45 - k * 2.45;
      const silMat = w.silhouette.material as THREE.MeshBasicMaterial;
      silMat.opacity = watchers * (1 - k) * 0.82;
      w.silhouette.visible = silMat.opacity > 0.02;
      // shoulders share the material via the group child
      const parent = w.silhouette.parent;
      if (parent) parent.visible = w.silhouette.visible;
    });
  }

  /** pot state: 0 intact on ledge, 0..1 falling, >1 broken (shards on the gang) */
  setPot(k: number) {
    if (k <= 0) {
      this.potIntact.visible = true; this.potFallen.visible = false; this.potShards.visible = false;
      this.potIntact.position.set(POT_X, 0.59, POT_Z); this.potIntact.rotation.set(0, 0, 0);
    } else if (k < 1) {
      this.potIntact.visible = false; this.potFallen.visible = true; this.potShards.visible = k > 0.72;
      const fall = k * k;
      this.potFallen.position.set(POT_X + k * 0.18, 0.59 - fall * 0.52, POT_Z + k * 0.42);
      this.potFallen.rotation.set(k * 2.4, 0, k * 0.9);
    } else {
      this.potIntact.visible = false; this.potFallen.visible = false; this.potShards.visible = true;
    }
  }

  update(frame: number, cam: THREE.Camera, mood: Mood) {
    this.sun.position.set(mood.sun[0], mood.sun[1], mood.sun[2]);
    this.sun.color.set(mood.sunCol);
    this.sun.intensity = mood.sunI;
    this.fill.intensity = mood.fillI;
    this.fill.color.set(mood.fillCol);
    this.scene.environmentIntensity = mood.envI;
    this.skyUni.uExp.value = mood.skyExp;
    this.skyUni.uSat.value = mood.skySat;
    const fog = this.scene.fog as THREE.Fog;
    fog.color.set(mood.fog); fog.near = mood.fogNear; fog.far = mood.fogFar;
    for (const m of this.lampMats) m.emissiveIntensity = 0.25 + mood.lamp * 2.4;
    for (const l of this.bulbLights) l.intensity = mood.lamp * 7;
    this.grassUni.uTime.value = frame / 30;
    this.skyMesh.position.copy(cam.position);
  }
}
