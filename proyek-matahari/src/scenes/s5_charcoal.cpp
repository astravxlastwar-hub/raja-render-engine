// Adegan 5 — gaya #109 Rubbed charcoal.
// Pose lama tertinggal sebagai gosokan arang; kertas bertekstur diagonal.
#include "scenes.hpp"
#include "../common/fx.hpp"

static Pose runner(float f) {
  float t = f / float(SCENE_LEN - 1);
  Pose p; p.at = V(3.4f - 6.6f * t, 0, 8.4f); p.yaw = -PI / 2 + .12f; p.walk = f * .42f; p.stride = 1;
  p.at.y = .07f * std::fabs(cos(f * .42f));
  return p;
}
static Pose prayer(float f) {
  float t = f / float(SCENE_LEN - 1);
  Pose p; p.at = V(1.05f, 0, 5.6f); p.yaw = -.55f; p.kneel = 1;
  p.dua = ss(.46f, .78f, t);
  return p;
}

Out scene5(const Opt& o, int f) {
  float t = f / float(SCENE_LEN - 1);
  Stage S(o.w, o.h, o.ss);
  V eye(0, 2.9f, .5f * soft(t));
  portrait(S, eye, 46, .43f);
  Sun sun = placeSun(S, .50f, .235f, .056f);
  Keep keep = keepFor(S.w, S.h, V(0, 2.9f, .25f), 46, .43f, {.39f, .10f, .61f, .37f});
  S.light(sun.dir + V(.3f, .22f, 0), V(0, 0, 12), 30, 1536);
  RNG R{505};
  for (int side : {-1, 1})
    for (int i = 0; i < 14; ++i) {
      float z = 9 + i * 5.2f;
      house(S, V(side * (6.6f + R.span(0, 1.5f)), 0, z), 1.8f, 2.4f, R.span(3.2f, 6.5f),
            col(0x9b8670) * R.span(.7f, 1.1f), col(0x6a4030), keep);
    }
  for (int i = 0; i < 40; ++i) {
    float z = R.span(80, 220), x = R.span(-.5f, .5f) * z;
    building(S, V(x, 0, z), R.span(3, 7), 4, R.span(8, 34), col(0x7a695a), keep, R);
  }
  // Menangis: bersimpuh, menutup wajah, bahu bergetar.
  Pose cry; cry.at = V(-.92f, 0, 4.75f); cry.yaw = 2.55f; cry.kneel = 1; cry.cover = 1; cry.hijab = true;
  cry.bow = .75f + .07f * sin(f * .9f) * ss(.05f, .2f, t);
  person(S, cry, col(0x4a3327), col(0xa77a58), 24);
  person(S, runner(f), col(0x2a1e17), col(0x916345), 16);
  person(S, prayer(f), col(0x5d4a3a), col(0x916345), 20);
  for (int i = 0; i < 9; ++i) {
    Pose p; float sp = R.span(.4f, 1.2f), z = R.span(13, 32);
    p.at = V(R.span(-4, 4) + (i % 2 ? 1 : -1) * sp * 2.4f * t, 0, z); p.yaw = (i % 2 ? 1 : -1) * PI / 2;
    p.walk = f * .36f + i; p.stride = .85f; p.hijab = i % 3 == 0;
    person(S, p, col(0x2d221b), col(0x916345), 8);
  }
  // Detail kecil: sandal tertinggal, tas terbuka.
  S.oval(V(.08f, .04f, 4.6f), V(.07f, .035f, .16f), col(0x2b1a12), PROP, Axes{}.turn(Y, .7f), 20);
  box(S, V(-.05f, .09f, 5.9f), V(.22f, .09f, .15f), col(0x3a261b), PROP, -.4f);

  S.resolve(
      [&](int i, V p, V N, V E, Film a) {
        V c = a.tag == BUILD ? facade(a.c, p, N) : a.c;
        V l = lit(S, c, p, N, E, sun);
        l *= 1 - .4f * S.occlusion(i, N, .35f);
        return aerial(l, -E, S.z[i], sun, .011f);
      },
      [&](V d) {
        if (d.y < -.002f) {
          float dist = -eye.y / d.y; V p = eye + d * dist;
          V c = col(0x8a735d) * (1 + .18f * fbm(p.x * 1.3f, p.z * 1.3f, 4));
          c *= .42f + .58f * S.shade(p + V(0, .03f, 0), .05f, 1.6f);
          return aerial(c, d, dist, sun, .011f);
        }
        return skyColor(d, sun, f / 30.f);
      });
  Fx FX; FX.focus=5.6f; FX.aperture=3.5f; FX.wet=.55f; FX.atmo=.0022f; FX.ao=.22f;
  if (o.fx) { S.filmic = true; fx::apply(S, sun, FX); }
  Out out; out.sunBlocked = sunCoverage(S, sun);
  Frame img = S.print(o.fx ? FX.focus : 0, o.fx ? FX.aperture : 0, 10, .10f, 0, .30f);

  // Gema arang: pose lama, paling pekat di umur ~20 frame, memudar.
  const int ages[] = {30, 23, 17, 11, 6};
  const float amp[] = {.16f, .30f, .36f, .28f, .20f};
  for (int k = 0; k < 5; ++k) {
    if (f - ages[k] < 0) continue;
    Stage G(o.w, o.h, 1);
    portrait(G, eye, 46, .43f);
    person(G, runner(float(f - ages[k])), V(0), V(0), 10);
    for (int y = 0; y < img.h; ++y)
      for (int x = 0; x < img.w; ++x) {
        int i = y * img.w + x;
        if (!G.hit[i].tag) continue;
        if (S.z[(y * S.ss) * S.w + x * S.ss] < G.z[i] - .05f) continue;
        float smear = .55f + .75f * noise((x + y * .35f) * .12f, (y - x * .35f) * .012f);
        img.px[i] = mix(img.px[i], rgb(0x1d120b), sat(amp[k] * smear));
      }
  }
  // Kertas arang.
  for (int y = 0; y < img.h; ++y)
    for (int x = 0; x < img.w; ++x) {
      V& c = img(x, y);
      float X_ = x * 1080.f / img.w, Y_ = y * 1080.f / img.w;
      float l = .3f * c.x + .58f * c.y + .12f * c.z;
      float drag = noise((X_ + Y_) * .33f, (X_ - Y_) * .035f);
      float fibre = noise(X_ * .55f + 37, Y_ * .55f);
      float k = sat(l * 1.12f + (.62f * drag + .38f * fibre) * (.34f + .46f * sq(1 - sat(std::fabs(l - .45f) * 1.8f))));
      V ch = mix(rgb(0x140d09), rgb(0xe9d3ad), soft(k));
      c = mix(c, ch, .92f);
    }
  out.img = std::move(img);
  grade(out.img, .55f, .016f);
  return out;
}
