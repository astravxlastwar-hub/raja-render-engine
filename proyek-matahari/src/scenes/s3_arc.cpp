// Adegan 3 — gaya #450 A lake keeps the stars.
// Pencahayaan panjang: matahari "kemarin" meninggalkan busur besar di langit,
// dipantulkan oleh atap basah di depan.
#include "scenes.hpp"
#include "../common/fx.hpp"

Out scene3(const Opt& o, int f) {
  float t = f / float(SCENE_LEN - 1);
  Stage S(o.w, o.h, o.ss);
  V eye(0, 22, 0);
  portrait(S, eye, 48, .80f - .012f * soft(t));
  // Busur (Bezier kubik, koordinat layar). Ujungnya = matahari pagi ini.
  auto arc = [](float s, float& u, float& v) {
    float a = 1 - s;
    u = a * a * a * .94f + 3 * a * a * s * 1.02f + 3 * a * s * s * .00f + s * s * s * .33f;
    v = a * a * a * .74f + 3 * a * a * s * .02f + 3 * a * s * s * .05f + s * s * s * .615f;
  };
  float head = .10f + .90f * soft(sat(t / .82f));
  float hu, hv; arc(head, hu, hv);
  Sun sun = placeSun(S, hu, hv, mix(.030f, .068f, ss(.55f, 1.f, head)));
  Keep keep = keepFor(S.w, S.h, eye, 48, .80f, {-.1f, 0.f, 1.1f, .765f});
  RNG R{303};
  for (int i = 0; i < 360; ++i) {
    float z = 40 + 290 * sq(R.r()), x = R.span(-.55f, .55f) * z + R.span(-6, 6);
    house(S, V(x, 0, z), R.span(2, 4), R.span(2, 4), R.span(4, 11),
          col(0x7d6756) * R.span(.6f, 1.1f), col(0x6a3f2e) * R.span(.6f, 1.2f), keep);
  }
  for (int i = 0; i < 46; ++i) {
    float z = R.span(110, 320), x = R.span(-.55f, .55f) * z;
    building(S, V(x, 0, z), R.span(3, 6), 4, R.span(14, 34), col(0x6d5b4e), keep, R);
  }
  // Atap datar di depan (basah) dengan orang dewasa memandang ke atas.
  box(S, V(0, 15.6f, 27), V(15, .35f, 5), col(0x3b2d24), GLASS);
  box(S, V(0, 7.6f, 27.5f), V(14.6f, 7.6f, 4.6f), col(0x5b4a3e), BUILD);
  box(S, V(0, 16.15f, 31.8f), V(15, .25f, .18f), col(0x4a392e), PROP);
  const float px[] = {-6.2f, -4.9f, -1.1f, 3.3f, 5.9f};
  for (int i = 0; i < 5; ++i) {
    Pose p; p.at = V(px[i], 15.95f, 27.2f + (i % 2) * 1.7f); p.yaw = -.1f * i + .2f; p.hijab = i % 2 == 0;
    if (i == 2) p.armR = .55f * ss(.6f, .85f, t);
    person(S, p, col(0x1e1611), col(0x80583e), 10);
  }
  box(S, V(8.5f, 16.5f, 29), V(.7f, .55f, .7f), col(0x2e231c), PROP);

  S.resolve(
      [&](int i, V p, V N, V E, Film a) {
        V c = a.tag == BUILD ? facade(a.c, p, N) : a.c;
        V l = lit(S, c, p, N, E, sun, false);
        return aerial(l, -E, S.z[i], sun, .0052f);
      },
      [&](V d) {
        if (d.y < -.002f) {
          float dist = -eye.y / d.y; V p = eye + d * dist;
          return aerial(col(0x2c221b) * (1 + .2f * fbm(p.x * .2f, p.z * .2f, 4)), d, dist, sun, .0052f);
        }
        V c = skyColor(d, sun, f / 30.f, .35f + .65f * ss(.5f, 1.f, head));
        return c * mix(1.f, .72f, ss(.1f, .6f, d.y));
      });
  Fx FX; FX.focus=27.5f; FX.aperture=2.2f; FX.wet=.5f; FX.atmo=.0009f; FX.aoSize=1.f;
  if (o.fx) { S.filmic = true; fx::apply(S, sun, FX); }
  Out out; out.sunBlocked = head > .999f ? sunCoverage(S, sun) : 0;
  Frame img = S.print(o.fx ? FX.focus : 0, o.fx ? FX.aperture : 0, 10, .15f, 0, .34f);

  // Lapisan pencahayaan panjang, hanya di langit.
  int W = img.w, H = img.h;
  vector<float> light(W * H, 0.f);
  auto dab = [&](float u, float v, float rad, float amp, bool ring) {
    float cx = u * W, cy = v * H, r = rad * W;
    for (int y = max(0, int(cy - r - 2)); y <= min(H - 1, int(cy + r + 2)); ++y)
      for (int x = max(0, int(cx - r - 2)); x <= min(W - 1, int(cx + r + 2)); ++x) {
        float d = len(x + .5f - cx, y + .5f - cy);
        float a = ring ? sat(1.4f - std::fabs(d - r)) : sq(sat(1 - d / r));
        light[y * W + x] = max(light[y * W + x], a * amp);
      }
  };
  int steps = int(900 * head);
  for (int i = 0; i <= steps; ++i) {
    float s = i / 900.f, u, v; arc(s, u, v);
    float age = head - s, amp = .30f + .55f * expf(-age * 4);
    dab(u, v, .0042f, amp, false);
    dab(u, v, .018f, amp * .20f, false);
  }
  for (float s = .06f; s < head - .04f; s += .085f) { float u, v; arc(s, u, v); dab(u, v, .022f, .30f, true); dab(u, v, .022f, .10f, false); }
  // Jejak-jejak halus di langit atas (paparan panjang).
  RNG Q{3331};
  for (int k = 0; k < 150; ++k) {
    float a0 = Q.span(0, TAU), rad = Q.span(.1f, 1.5f), amp = Q.span(.08f, .34f);
    for (int i = 0; i < 80; ++i) {
      float a = a0 + .22f * head * i / 80.f;
      float u = .33f + rad * cos(a), v = .20f + rad * sin(a) * W / H;
      if (u < 0 || u > 1 || v < 0 || v > .6f) continue;
      dab(u, v, .0017f, amp, false);
    }
  }
  V glow = rgb(0xfff0c8);
  for (int y = 0; y < H; ++y)
    for (int x = 0; x < W; ++x) {
      int k = y * W + x;
      if (isSky(S, x, y)) img.px[k] += glow * light[k];
      else if (S.hit[(y * S.ss) * S.w + x * S.ss].tag == GLASS) {
        float v = (y + .5f) / H, mv = 2 * (.80f - .012f * soft(t)) - v;
        int sx = clip(x + 7 * noise(y * .11f, x * .013f + f * .02f) * W / 1080.f, 0, W - 1);
        int sy = clip(mv * H, 0, H - 1);
        V refl = img.px[sy * W + sx] + glow * light[sy * W + sx];
        float wet = ss(-.1f, .35f, fbm(x * .006f, y * .02f, 4));
        img.px[k] = mix(img.px[k], refl * .8f, wet * .8f);
      }
    }
  out.img = std::move(img);
  grade(out.img, .80f, .022f);
  return out;
}
