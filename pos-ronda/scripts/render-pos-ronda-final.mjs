// Full render of the PosRonda episode (2400 frames, 1080x1920 h264, silent) via Remotion renderer.
// DO NOT run without Arief/coordinator decision: check GPU queue/quota first, never silently fall back to local.
// Env: CHROME_PATH, OUT, CONCURRENCY, GL_FLAGS=egl|swiftshader, FRAME_RANGE=0-2399
// GPU route (Kaggle/Colab): GL_FLAGS=egl with the EGL Chromium flags; verify the ANGLE renderer string first.
import path from "node:path";
import { bundle } from "./lib/bundle.mjs";
import { renderMedia, selectComposition } from "@remotion/renderer";
const out = process.env.OUT || "../out/pos-ronda-silent.mp4";
const browserExecutable = process.env.CHROME_PATH || null;
const chromiumOptions = process.env.GL_FLAGS === "egl"
  ? { gl: "angle", flags: { "use-angle": "gl-egl", "ignore-gpu-blocklist": true, "enable-gpu-rasterization": true } }
  : { gl: "angle", flags: { "use-angle": "swiftshader", "ignore-gpu-blocklist": true, "enable-unsafe-swiftshader": true, "disable-gpu-sandbox": true } };
console.log("chromiumOptions", JSON.stringify(chromiumOptions), "exe", browserExecutable);
const serveUrl = await bundle({ entryPoint: path.resolve("src/sandboxes/pos-ronda/index.tsx"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "PosRonda", browserExecutable, chromiumOptions, timeoutInMilliseconds: 240000 });
console.log("composition", composition.id, composition.width, composition.height, composition.durationInFrames, composition.fps);
const frameRange = process.env.FRAME_RANGE ? process.env.FRAME_RANGE.split("-").map(Number) : undefined;
const t0 = Date.now();
// Retry renderMedia utuh dengan browser baru + timeout per frame longgar (pola warung run #1:
// shard timeout transien di runner lambat sembuh sendiri di job yang sama, visual tidak berubah).
const MAX_ATTEMPTS = Math.max(1, Number(process.env.RENDER_ATTEMPTS || 3));
for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
  let last = -1;
  try {
    console.log(`RENDER_ATTEMPT ${attempt}/${MAX_ATTEMPTS} range=${process.env.FRAME_RANGE || "full"}`);
    await renderMedia({
      composition, serveUrl, codec: "h264", outputLocation: out, browserExecutable, chromiumOptions,
      concurrency: Number(process.env.CONCURRENCY || 4),
      crf: 17, pixelFormat: "yuv420p", imageFormat: "jpeg", jpegQuality: 92,
      ...(frameRange ? { frameRange } : {}),
      timeoutInMilliseconds: 360000,
      onProgress: ({ progress }) => {
        const pct = Math.floor(progress * 100);
        if (pct >= last + 5) { last = pct; console.log(`progress ${pct}% ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
      },
      onBrowserLog: (l) => { if (l.type === "error") console.log("[browser]", l.text.slice(0, 300)); },
    });
    break;
  } catch (err) {
    console.log(`RENDER_ATTEMPT_FAILED ${attempt}/${MAX_ATTEMPTS}:`, String(err && err.message || err).slice(0, 500));
    if (attempt >= MAX_ATTEMPTS) throw err;
    await new Promise((r) => setTimeout(r, 5000));
  }
}
console.log("RENDER_DONE", out, ((Date.now() - t0) / 1000).toFixed(1) + "s");
