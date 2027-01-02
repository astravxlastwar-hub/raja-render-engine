// Adegan 4 — gaya #567 Epic moonlit silhouette (bulan diganti matahari barat).
#include "scenes.hpp"
#include "../common/fx.hpp"

Out scene4(const Opt& o, int f) {
  float t = f / float(SCENE_LEN - 1);
  Stage S(o.w, o.h, o.ss);
  V eye(0, 2.15f + .75f * soft(t), -.5f * soft(t));
  portrait(S, eye, 42, .615f);
  Sun sun = placeSun(S, .50f, .405f - .02f * soft(t), .185f);
  Keep keep = keepFor(S.w, S.h, V(0, 2.5f, -.25f), 42, .615f, {.22f, .15f, .78f, .575f});
  RNG R{404};
  for (int i = 0; i < 120; ++i) {
    float z = R.span(55, 260), x = R.span(-.5f, .5f) * z;
    building(S, V(x, 0, z), R.span(2, 5), R.span(2, 4), R.span(5, 30), col(0x352820) * R.span(.7f, 1.2f), keep, R);
  }
  for (int row = 0; row < 17; ++row) {
    float z = 4.3f + row * 1.45f + row * row * .06f, span = z * .46f + 1;
    for (float x = -span + R.r(); x < span; x += R.span(.62f, 1.05f)) {
      Pose p; p.at = V(x, 0, z + R.span(-.4f, .4f)); p.yaw = R.span(-.15f, .15f) - x * .012f;
      p.hijab = R.r() < .45f; p.size = R.span(.9f, 1.07f);
      float t0 = R.span(.18f, .72f), who = R.r();
      float up = ss(t0, t0 + .2f, t);
      if (who < .62f) { p.armR = up; p.armL = who < .40f ? up : 0; }
      person(S, p, col(0x17100c), col(0x2a1c13), row < 3 ? 16 : 8);
    }
  }
  S.resolve(
      [&](int i, V p, V N, V E, Film a) {
        float rim = sq(1 - sat(dot(N, E)));
        float toward = sat(N.y + .35f);
        V c = a.c * .55f + col(0xffbb66) * (.62f * rim * toward);
        if (a.tag == BUILD) {
          c = a.c * .7f;
          V w = facade(a.c, p, N);
          if (w.x > .5f) c = w * .55f;
        }
        float dist = S.z[i];
        float mist = (1 - expf(-max(0.f, dist - 9) * .011f)) * (1 - .5f * ss(0.f, 14.f, p.y));
        return mix(c, hazeColor(-E, sun) * .78f, mist);
      },
      [&](V d) {
        if (d.y < -.002f) {
          float dist = -eye.y / d.y;
          return mix(col(0x1d1510), hazeColor(d, sun) * .75f, 1 - expf(-max(0.f, dist - 9) * .011f));
        }
        V c = skyColor(d, sun, f / 30.f);
        float a = length(d - sun.dir);
        if (a < sun.ang) c *= 1 - .10f * sat(fbm(d.x * 40, d.y * 40, 5, .6f));  // permukaan berbintik
        return c;
      });
  Fx FX; FX.focus=8; FX.aperture=3.f; FX.wet=.5f; FX.atmo=.0012f; FX.ao=.4f;
  if (o.fx) { S.filmic = true; fx::apply(S, sun, FX); }
  Out out; out.sunBlocked = sunCoverage(S, sun);
  Frame img = S.print(o.fx ? FX.focus : 0, o.fx ? FX.aperture : 0, 10, .17f, 0, .42f);
  // Kawanan burung terbang menjauh.
  RNG B{4041};
  for (int i = 0; i < 26; ++i) {
    float u = B.span(.08f, .9f) + t * B.span(-.16f, -.08f), v = B.span(.16f, .47f) - t * .05f;
    float s = B.span(.006f, .012f) * img.w, flap = sin(f * .55f + i * 1.7f);
    for (int j = -20; j <= 20; ++j) {
      float q = j / 20.f;
      int x = int(u * img.w + q * s), y = int(v * img.h - std::fabs(q) * s * .55f * flap);
      for (int dy = 0; dy < max(1, img.w / 450); ++dy)
        if (x >= 0 && x < img.w && y + dy >= 0 && y + dy < img.h && isSky(S, x, y + dy)) img(x, y + dy) = rgb(0x2a1b12);
    }
  }
  out.img = std::move(img);
  grade(out.img, .86f, .024f);
  return out;
}
