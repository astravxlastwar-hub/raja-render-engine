// Adegan 2 — gaya #190 Brutalism.
// Dinding beton bercetak papan, rel layang kosong, jam 05.47, orang kecil diam.
#include "scenes.hpp"
#include "../common/fx.hpp"

static void digit(Stage& S, V o, int d, V c) {
  // segmen: 0 atas,1 kanan-atas,2 kanan-bawah,3 bawah,4 kiri-bawah,5 kiri-atas,6 tengah
  const int m[10] = {0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f};
  const float seg[7][4] = {{0, .62f, .26f, .055f}, {.31f, .31f, .055f, .26f}, {.31f, -.31f, .055f, .26f},
                           {0, -.62f, .26f, .055f}, {-.31f, -.31f, .055f, .26f}, {-.31f, .31f, .055f, .26f},
                           {0, 0, .26f, .055f}};
  for (int i = 0; i < 7; ++i)
    if (m[d] >> i & 1) box(S, o + V(-seg[i][0], seg[i][1], 0), V(seg[i][2], seg[i][3], .04f), c, LAMP);
}

Out scene2(const Opt& o, int f) {
  float t = f / float(SCENE_LEN - 1);
  Stage S(o.w, o.h, o.ss);
  V eye(0, 11.5f + 2.2f * soft(t), 0);
  portrait(S, eye, 48, .56f);
  Sun sun = placeSun(S, .53f, .345f, .052f);
  Keep keep = keepFor(S.w, S.h, V(0, 12.6f, 0), 48, .56f, {.43f, .20f, .64f, .47f});
  S.light(sun.dir + V(.22f, .06f, 0), V(0, 5, 45), 100, 1792);
  RNG R{202};
  for (int side : {-1, 1})
    for (int i = 0; i < 9; ++i) {
      float z = 30 + i * 22.f, x = side * (17 + R.span(0, 6) + (i > 4 ? -4 : 0));
      float h = R.span(30, 62);
      building(S, V(x, 0, z), R.span(5, 7.5f), R.span(6, 9), h, col(0x85776b) * R.span(.75f, 1.05f), keep, R);
      for (int b = 1; b < 6; ++b) {
        V c(x - side * 6.f, b * 6.5f, z);
        if (b * 6.5f < h * .7f && !covers(keep, c, V(1.6f, .4f, 7)))
          box(S, c, V(1.4f, .32f, 6.5f), col(0x9a8a7b), PROP);
      }
    }
  for (int i = 0; i < 40; ++i) {
    float x = R.span(-60, 60), z = R.span(190, 330);
    building(S, V(x, 0, z), R.span(3, 8), 5, R.span(12, 50), col(0x75665a), keep, R);
  }
  // Rel layang: kereta belum datang — rel dibiarkan kosong.
  box(S, V(0, 5.6f, 36), V(30, .45f, 1.7f), col(0x574a40), PROP);
  for (float z : {34.8f, 37.2f}) box(S, V(0, 6.15f, z), V(30, .09f, .07f), col(0x241c17), PROP);
  for (float x = -24; x <= 24; x += 8) box(S, V(x, 2.6f, 36), V(.5f, 2.6f, .6f), col(0x5d5046), PROP);
  // Peron kiri dan papan jam.
  box(S, V(-8.2f, 5.95f, 31), V(6.6f, .18f, 2.4f), col(0x7a6a5b), PROP);
  box(S, V(-8.2f, 6.18f, 28.75f), V(6.6f, .05f, .1f), col(0xd8b070), PROP);
  box(S, V(-5.2f, 10.35f, 29.5f), V(2.5f, 1.05f, .12f), col(0x15100c), PROP);
  for (float x : {-7.2f, -3.2f}) box(S, V(x, 12.4f, 29.5f), V(.05f, 1.05f, .05f), col(0x15100c), PROP);
  V amber = col(0xffb347) * 1.5f;
  int dg[4] = {0, 5, 4, 7}; float dx[4] = {1.75f, .80f, -.80f, -1.75f};
  for (int i = 0; i < 4; ++i) digit(S, V(-5.2f + dx[i], 10.35f, 29.3f), dg[i], amber);
  if (f / 15 % 2 == 0) for (float y : {-.25f, .25f}) box(S, V(-5.2f, 10.35f + y, 29.3f), V(.07f, .07f, .04f), amber, LAMP);
  for (int i = 0; i < 11; ++i) {
    Pose p; p.at = V(-13.5f + i * 1.08f + R.span(-.2f, .2f), 6.13f, 30.3f + R.span(-.8f, 1.6f));
    p.yaw = R.span(-.1f, .5f); p.hijab = i % 3 == 1; p.size = R.span(.94f, 1.05f);
    p.bow = i == 4 ? .6f : 0;
    person(S, p, col(i % 2 ? 0x2b201a : 0x4a382c), col(0x9a6b4b), 8);
  }
  // Jalan: kendaraan diam, orang berdiri di sampingnya.
  for (int i = 0; i < 34; ++i) {
    float lane = float(int(R.span(0, 4))) * 3.1f - 4.6f, z = 17 + i * 3.3f + R.span(-1, 1);
    if (std::fabs(z - 36) < 3) continue;
    car(S, V(lane, 0, z), R.span(-.05f, .05f), col(0x77604f) * R.span(.35f, 1.4f));
    if (i % 2 == 0) {
      Pose p; p.at = V(lane + 1.4f, 0, z + R.span(-1, 1)); p.yaw = R.span(-.3f, .3f); p.hijab = i % 4 == 0;
      person(S, p, col(0x241a14), col(0x9a6b4b), 8);
    }
  }
  for (int i = 0; i < 9; ++i) motor(S, V(R.span(-6, 6), 0, R.span(15, 34)), R.span(-.3f, .3f));

  S.resolve(
      [&](int i, V p, V N, V E, Film a) {
        V c = a.c;
        if (a.tag == BUILD) {  // cetakan papan 188 mm diperbesar agar terbaca + lubang tie-rod
          float along = std::fabs(N.x) > std::fabs(N.z) ? p.z : p.x;
          float plank = noise(along * .35f, std::floor(p.y / .38f) * 7.3f);
          float seam = ss(.0f, .10f, frac(p.y / .38f));
          float hole = 1 - ss(.07f, .12f, len(frac(along / 2.6f) * 2.6f - 1.3f, frac(p.y / 2.28f) * 2.28f - 1.14f));
          c *= (1 + .16f * plank) * (.80f + .20f * seam) * (1 - .65f * hole);
          c *= 1 - .35f * ss(.1f, .8f, fbm(along * .45f, p.y * .05f, 4)) ;
        }
        if (a.tag == LAMP) return c;
        V l = lit(S, c, p, N, E, sun);
        l *= 1 - .45f * S.occlusion(i, N, 1.2f);
        return aerial(l, -E, S.z[i], sun, .0062f);
      },
      [&](V d) {
        if (d.y < -.002f) {
          float dist = -eye.y / d.y; V p = eye + d * dist;
          V c = col(0x4a3c32) * (1 + .14f * fbm(p.x * .7f, p.z * .3f, 4));
          float mark = (1 - ss(.08f, .12f, std::fabs(frac(p.x / 3.1f + .5f) - .5f) * 3.1f)) * (frac(p.z / 5.f) < .55f) * (std::fabs(p.x) < 6.5f);
          c = mix(c, col(0xc9ab84), mark * .8f);
          c *= .42f + .58f * S.shade(p + V(0, .05f, 0), .08f, 1.4f);
          return aerial(c, d, dist, sun, .0062f);
        }
        return skyColor(d, sun, 0);  // awan pun diam
      });
  Fx FX; FX.focus=31; FX.aperture=2.6f; FX.wet=.65f; FX.atmo=.0016f; FX.ao=.22f; FX.aoSize=1.f;
  if (o.fx) { S.filmic = true; fx::apply(S, sun, FX); }
  Out out; out.sunBlocked = sunCoverage(S, sun);
  out.img = S.print(o.fx ? FX.focus : 0, o.fx ? FX.aperture : 0, 10, .13f, 0, .38f);
  grade(out.img, .84f, .022f);
  return out;
}
