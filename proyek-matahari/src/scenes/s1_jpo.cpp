// Adegan 1 — gaya #570 Long-lens aerial perspective.
// Lapisan kota memudar menurut jarak; matahari naik di celah langit barat.
#include "scenes.hpp"
#include "../common/fx.hpp"

Out scene1(const Opt& o, int f) {
  float t = f / float(SCENE_LEN - 1);
  Stage S(o.w, o.h, o.ss);
  V eye(0, 8.16f, .22f * soft(t));
  portrait(S, eye, 38, .53f);
  float sv = mix(.405f, .335f, soft(t));
  Sun sun = placeSun(S, .57f, sv, .058f);
  Keep keep = keepFor(S.w, S.h, V(0, 8.16f, .11f), 38, .53f, {.47f, .22f, .68f, .475f});
  S.light(sun.dir + V(0, .10f, 0), V(0, 3, 24), 70, 1536);
  S.cast = false;
  RNG R{101};
  for (int row = 0; row < 11; ++row) {
    float z = 34 + row * row * 3.4f + row * 9;
    float span = 16 + z * .34f;
    for (float x = -span; x < span; x += R.span(5, 11)) {
      float w = R.span(1.6f, 4.2f), h = R.span(5, 14 + row * 3.6f);
      if (row < 2 && std::fabs(x) < 9) continue;
      building(S, V(x, 0, z + R.span(-3, 3)), w, R.span(2, 4), h, col(0x8a705e) * R.span(.6f, 1.05f), keep, R);
    }
  }
  S.cast = true;
  // Jembatan penyeberangan (JPO): lantai per segmen, pagar, tiang lampu.
  for (int i = 0; i < 14; ++i) {
    float z = 1.35f + i * 1.25f;
    box(S, V(0, 6.17f, z), V(2.05f, .13f, .615f), col(0x6f5a49) * (i % 2 ? .92f : 1.f), PROP);
    for (float x : {-1.95f, 1.95f}) {
      box(S, V(x, 6.86f, z), V(.035f, .58f, .035f), col(0x3a2c23), PROP);
      box(S, V(x, 7.43f, z), V(.06f, .035f, .64f), col(0x4b392c), PROP);
      box(S, V(x, 6.95f, z), V(.02f, .02f, .64f), col(0x3a2c23), PROP);
    }
  }
  box(S, V(-3.5f, 3.0f, 18), V(.25f, 3.0f, .25f), col(0x4d3c30), PROP);
  // Warga berhenti dan menunjuk, bergiliran.
  struct Who { float x, z, yaw, t0; bool hijab; };
  const Who who[] = {{.95f, 4.6f, -.15f, .22f, false}, {-1.15f, 6.4f, .1f, .38f, true},
                     {.35f, 8.8f, 0, .30f, false}, {1.4f, 11.5f, -.2f, .52f, true},
                     {-.75f, 13.5f, .12f, .45f, false}, {-1.5f, 9.8f, .35f, .62f, false}};
  int k = 0;
  for (auto& w : who) {
    Pose p; p.at = V(w.x, 6.3f, w.z); p.yaw = w.yaw; p.hijab = w.hijab;
    p.point = (k % 3 != 2) ? ss(w.t0, w.t0 + .16f, t) : 0;
    p.size = .98f + .01f * k;
    person(S, p, col(k % 2 ? 0x5a4436 : 0x2f241d), col(0x9a6b4b), 10);
    ++k;
  }
  // Perempuan (bahu kanan di depan kamera).
  Pose her; her.at = V(-.34f, 6.3f, 1.72f + eye.z); her.hijab = true; her.yaw = .10f + .05f * ss(.1f, .5f, t);
  person(S, her, col(0x3f2d25), col(0x8f6244), 28);
  box(S, her.at + V(.24f, 1.22f, -.02f), V(.018f, .24f, .03f), col(0x120c09), PROP, .1f);
  // Rel dan jalan di bawah.
  for (float x : {7.6f, 9.0f}) for (int i = 0; i < 30; ++i) box(S, V(x, .15f, 10 + i * 4), V(.07f, .08f, 2), col(0x2a201a), PROP);
  for (int i = 0; i < 18; ++i) {
    float z = R.span(12, 70), x = -R.span(3.5f, 9);
    car(S, V(x, 0, z), R.span(-.08f, .08f), col(0x6b5548) * R.span(.5f, 1.3f));
  }

  S.resolve(
      [&](int i, V p, V N, V E, Film a) {
        V c = a.c;
        if (a.tag == BUILD) c = facade(c, p, N);
        bool near = p.z < 30;
        V l = lit(S, c, p, N, E, sun, near);
        return aerial(l, -E, S.z[i], sun, .0085f);
      },
      [&](V d) {
        if (d.y < -.002f) {
          float dist = -eye.y / d.y; V p = eye + d * dist;
          float road = ss(6.f, 6.4f, std::fabs(p.x + 6.f));
          V c = mix(col(0x3c2f27), col(0x66513f), road) * (1 + .12f * fbm(p.x, p.z * .5f, 4));
          c *= .45f + .55f * S.shade(p + V(0, .05f, 0), .08f, 1.4f);
          return aerial(c, d, dist, sun, .0085f);
        }
        return skyColor(d, sun, f / 30.f);
      });
  Fx FX; FX.focus=7; FX.aperture=2.4f; FX.wet=.55f; FX.atmo=.0018f;
  if (o.fx) { S.filmic = true; fx::apply(S, sun, FX); }
  Out out; out.sunBlocked = sunCoverage(S, sun);
  out.img = S.print(o.fx ? FX.focus : 1 / (1 / 14.f), o.fx ? FX.aperture : 0, 10, .14f, 0, .34f);
  grade(out.img, .80f, .022f);
  return out;
}
