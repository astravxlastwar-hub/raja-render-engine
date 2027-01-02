// Adegan 7 — gaya #36 Moonlit mezzotint.
// Pelat berlubang dua arah; tinta "diampelas" menurut terang. Matahari besar
// dan bulan yang kehilangan cahaya bergerak lalu berkumpul bertumpuk.
#include "scenes.hpp"
#include "../common/fx.hpp"

Out scene7(const Opt& o, int f) {
  float t = f / float(SCENE_LEN - 1);
  Stage S(o.w, o.h, o.ss);
  V eye(0, 12, 0);
  portrait(S, eye, 46, .795f + .01f * soft(t));
  float meet = soft(sat((t - .30f) / .55f));
  float su = mix(.38f, .50f, meet), sv = mix(.245f, .345f, meet);
  float mu = mix(.70f, .545f, meet), mv = mix(.525f, .405f, meet);
  float sr = .215f, mr = .158f, moonLight = 1 - ss(.08f, .46f, t);
  Sun sun = placeSun(S, su, sv, sr);
  Keep keep = keepFor(S.w, S.h, eye, 46, .80f, {-.1f, 0.f, 1.1f, .73f});
  RNG R{707};
  for (int i = 0; i < 230; ++i) {
    float z = 34 + 220 * sq(R.r()), x = R.span(-.5f, .5f) * z + R.span(-5, 5);
    house(S, V(x, 0, z), R.span(2, 3.6f), R.span(2, 3.6f), R.span(4, 10),
          col(0x4a3a2e) * R.span(.6f, 1.2f), col(0x2d1e16) * R.span(.6f, 1.3f), keep);
  }
  for (int i = 0; i < 36; ++i) {
    float z = R.span(90, 260), x = R.span(-.5f, .5f) * z;
    building(S, V(x, 0, z), R.span(3, 6), 4, R.span(10, 30), col(0x3d3027), keep, R);
  }
  box(S, V(0, 4.4f, 20), V(11, 4.4f, 3), col(0x241a13), PROP);
  for (int i = 0; i < 7; ++i) {
    Pose p; p.at = V(-6 + i * 1.9f + R.span(-.4f, .4f), 8.8f, 18.4f + R.span(-.5f, 1.4f)); p.yaw = R.span(-.2f, .2f);
    p.hijab = i % 2 == 0; p.armL = p.armR = (i == 3) ? ss(.5f, .75f, t) : 0; p.cover = (i == 5) ? ss(.6f, .8f, t) : 0;
    person(S, p, col(0x100b08), col(0x2c1d14), 12);
  }
  S.resolve(
      [&](int i, V p, V N, V E, Film a) {
        V c = a.tag == BUILD ? facade(a.c, p, N) : a.c;
        float rim = sq(1 - sat(dot(N, E))) * sat(N.y + .5f);
        V l = c * (.55f + 1.7f * sat(dot(N, unit(sun.dir + V(0, .5f, .25f))))) + col(0xffdfae) * (.30f * rim);
        return mix(l, col(0x6e5947), 1 - expf(-max(0.f, S.z[i] - 30) * .006f));
      },
      [&](V d) {
        if (d.y < -.002f) return col(0x241b14);
        // koordinat layar dari arah pandang
        float z = dot(S.eye.n, d);
        float x = (S.eye.shiftX + dot(d, S.eye.u) * S.eye.f / z) / S.w;
        float y = (S.eye.shiftY - dot(d, S.eye.v) * S.eye.f / z) / S.h;
        float asp = float(S.h) / S.w;
        V c = mix(col(0x251c16), col(0x9a7c60), ss(.20f, .80f, y));
        c *= 1 + .22f * fbm(x * 3.2f + t * .35f, y * 9.f, 5, .55f);
        float ds = len(x - su, (y - sv) * asp) / sr;
        float dm = len(x - mu, (y - mv) * asp) / mr;
        float ang = std::atan2((y - sv) * asp, x - su);
        float ray = .75f + .25f * noise(ang * 22.f, t * 2.f);
        c += col(0xffe3b0) * (.62f * expf(-max(0.f, ds - 1) * 2.1f) * ray);
        if (ds < 1.02f) {
          V body = V(1.18f, 1.02f, .74f) * (1 - .24f * ds * ds) * (1 - .10f * sat(fbm(x * 38, y * 66, 4)));
          c = mix(c, body, 1 - ss(.985f, 1.015f, ds));
        }
        if (dm < 1.02f) {
          float crater = fbm(x * 30 + 7, y * 52, 5, .6f);
          float nx = (x - mu) / mr, ny = (y - mv) * asp / mr;
          float side = sat(.35f + .8f * (-nx * .6f - ny * .8f));
          V dark = col(0x2a211b) * (1 + .35f * crater);
          V pale = V(.74f, .68f, .56f) * (1 + .25f * crater) * side;
          V body = mix(dark, pale, moonLight);
          c = mix(c, body, 1 - ss(.985f, 1.015f, dm));
        }
        c += col(0xffd9a0) * (.55f * gauss((dm - 1.02f) / .035f) * (1 - moonLight) * meet);
        return c;
      });
  Fx FX; FX.focus=20; FX.aperture=1.4f; FX.wet=0; FX.atmo=.0008f;
  if (o.fx) { S.filmic = true; fx::apply(S, sun, FX); }
  Out out; out.sunBlocked = 0;  // gedung diturunkan jauh di bawah kedua benda langit
  for (int y = int((sv - .02f) * S.h); y < int((sv + .02f) * S.h); ++y)
    if (S.hit[y * S.w + int(su * S.w)].tag) out.sunBlocked = 1;
  Frame img = S.print(o.fx ? FX.focus : 0, o.fx ? FX.aperture : 0, 10, .12f, 0, .36f);
  // Pelat mezzotint: pola tetap (koordinat 1080 lebar), tidak berkedip.
  V paper = rgb(0xf6e4bc), iron = rgb(0x120b07);
  for (int y = 0; y < img.h; ++y)
    for (int x = 0; x < img.w; ++x) {
      float X_ = x * 1080.f / img.w, Y_ = y * 1080.f / img.w;
      float a = noise(.47f * X_ + .23f * Y_, .92f * Y_ - .274f * X_);
      float b = noise(.84f * X_ - .52f * Y_, .32f * Y_ + .18f * X_);
      float d = randf(unsigned(int(X_)) * 73856093u ^ unsigned(int(Y_)) * 19349663u);
      float rank = sat(.49f + .84f * (.34f * (d - .5f) + .54f * a + .42f * b));
      V& c = img(x, y);
      float v = sat(.3f * c.x + .58f * c.y + .12f * c.z);
      float p = ss(rank - .108f, rank + .108f, v);
      float q = sat(v + (.25f + .14f * 4 * v * (1 - v)) * (p - v));
      c = mix(c, mix(iron, paper, q), .88f);
    }
  out.img = std::move(img);
  grade(out.img, .35f, .010f);
  return out;
}
