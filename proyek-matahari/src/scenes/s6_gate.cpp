// Adegan 6 — gaya #94 Load-bearing sunbeams.
// Dua daun gerbang raksasa menutup cahaya sampai tinggal celah; berkas
// tembus pandang dengan tujuh garis radiansi turun ke pelataran.
#include "scenes.hpp"
#include "../common/fx.hpp"

Out scene6(const Opt& o, int f) {
  float t = f / float(SCENE_LEN - 1);
  Stage S(o.w, o.h, o.ss);
  V eye(0, 2.7f, .9f * soft(t));
  portrait(S, eye, 52, .665f);
  const float GZ = 48;
  float close = soft(sat((t - .06f) / .78f));
  float gap = mix(8.4f, .36f, close);                 // setengah lebar celah (m)
  auto arch = [](float x) { return 44.f - .10f * x * x; };
  // Bingkai monolit dan dua daun gerbang.
  for (int side : {-1, 1}) {
    box(S, V(side * 17.f, 27, GZ), V(7.6f, 27, 1.4f), col(0x2b201a), BUILD);
    float half = (9.4f - gap) * .5f;
    if (half > .01f) box(S, V(side * (gap + half), 23, GZ + .2f), V(half, 23, .5f), col(0x3a2a1f), PROP);
  }
  for (int i = -9; i <= 9; ++i) {
    float x = i * 1.05f, y = arch(x);
    box(S, V(x, y + 6, GZ - .2f), V(.54f, 6, 1.1f), col(0x2b201a), BUILD);
  }
  RNG R{606};
  // Satu orang di depan mengulurkan tangan; yang lain berlari terlambat.
  Pose me; me.at = V(-.55f, 0, 7.2f + 1.9f * soft(sat(t / .6f))); me.hijab = true; me.walk = f * .34f;
  me.stride = .9f * (1 - ss(.48f, .62f, t)); me.point = ss(.52f, .70f, t); me.yaw = .06f;
  person(S, me, col(0x140e0a), col(0x3a261a), 24);
  for (int i = 0; i < 14; ++i) {
    float z0 = R.span(13, 38), x = R.span(-9, 9), ph = R.r() * 6;
    Pose p; p.at = V(x * (1 - .25f * t), 0, z0 + 2.6f * soft(t)); p.yaw = -x * .03f; p.walk = f * .36f + ph;
    p.stride = (i % 4 == 0) ? 0 : .9f; p.armR = (i % 3 == 0) ? ss(.5f, .8f, t) : 0; p.hijab = i % 2;
    person(S, p, col(0x120c09), col(0x35231a), 8);
  }
  V warm = col(0xffe2ae);
  S.resolve(
      [&](int i, V p, V N, V E, Film a) {
        V c = a.c * .42f;
        float edge = gauss((std::fabs(p.x) - gap) / .34f) * (p.z > GZ - 2) * (p.y < arch(p.x));
        if (a.tag == PROP && p.z > GZ - 2) {
          float groove = ss(.0f, .06f, frac(p.y / 3.4f)) * ss(.0f, .08f, frac((std::fabs(p.x) - gap) / 1.3f));
          c *= .55f + .45f * groove;
          c += warm * (.14f * expf(-(std::fabs(p.x) - gap) * .55f));
        }
        c += warm * (1.5f * edge);
        float spill = gauss(p.x / (gap + 2.f)) * sat((p.z - 6) / 40);
        c += warm * (.35f * spill * sat(-N.z) * (p.z < GZ - 2));
        float rim = sq(1 - sat(dot(N, E)));
        if (a.tag == HUMAN || a.tag == SKIN) c += warm * (.55f * rim * (.25f + gap / 11.f));
        return c;
      },
      [&](V d) {
        if (d.y < -.002f) {
          float dist = -eye.y / d.y; V p = eye + d * dist;
          if (p.z < GZ) {
            float reach = gap * (.35f + .65f * sat(p.z / GZ)) + (GZ - p.z) * .030f;
            float wedge = 1 - ss(reach * .75f, reach * 1.25f + .25f, std::fabs(p.x));
            float stone = .75f + .25f * ss(0, .05f, frac(p.z / 2.4f)) * ss(0, .04f, frac(p.x / 2.4f));
            V c = col(0x35271d) * stone * (1 + .15f * fbm(p.x, p.z, 4));
            return c + warm * (.62f * wedge * stone * (.20f + .80f * sat(p.z / GZ)));
          }
        }
        float s = (GZ - eye.z) / max(d.z, .05f);
        V p = eye + d * s;
        if (std::fabs(p.x) < gap + .05f && p.y < arch(p.x)) {
          float n = .90f + .10f * fbm(p.x * .35f, p.y * .08f - f * .012f, 5);
          return V(1.35f, 1.08f, .72f) * n * (1 - .25f * ss(10.f, 44.f, p.y));
        }
        return col(0x4a3426) * (1 - .6f * ss(0.f, .6f, d.y)) + warm * (.10f * gauss(d.x / .35f));
      });
  Fx FX; Sun sun{}; FX.focus=9.1f; FX.aperture=2.6f; FX.wet=.7f; FX.atmo=.0006f; FX.wallZ=GZ; sun.dir=unit(V(0,.12f,1)); sun.ang=.02f;
  if (o.fx) { S.filmic = true; fx::apply(S, sun, FX); }
  Out out;
  Frame img = S.print(o.fx ? FX.focus : 0, o.fx ? FX.aperture : 0, 10, .24f, 0, .46f);
  // Berkas cahaya volumetrik (diuji kedalaman terhadap geometri).
  Lens L = S.eye;
  V shaft = rgb(0xffe6b4);
  for (int y = 0; y < img.h; ++y)
    for (int x = 0; x < img.w; ++x) {
      V d = L.ray(x * S.ss + .5f, y * S.ss + .5f);
      float surf = S.z[(y * S.ss) * S.w + x * S.ss];
      float sum = 0;
      for (int k = 0; k < 18; ++k) {
        float z = 6 + (GZ - 7) * (k + .5f) / 18.f;
        float s = (z - eye.z) / d.z;
        if (s > surf) break;
        V p = eye + d * s;
        if (p.y < 0) continue;
        float w = gap * (.45f + .55f * z / GZ) + (GZ - z) * .012f;
        float h = arch(0) * (.30f + .70f * z / GZ);
        float q = p.x / w;
        if (std::fabs(q) > 1.15f || p.y > h) continue;
        float line = .78f + .22f * ss(.35f, .5f, std::fabs(frac(q * 3.5f) - .5f));
        float mote = .8f + .3f * noise3(p.x * .6f, p.y * .25f - f * .02f, z * .4f);
        sum += (1 - ss(.85f, 1.15f, std::fabs(q))) * (1 - .6f * p.y / h) * line * mote;
      }
      img(x, y) += shaft * (sum * .016f * (.65f + .35f * close));
    }
  out.img = std::move(img);
  grade(out.img, .84f, .024f);
  return out;
}
