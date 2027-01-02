// Lapisan bersama: kamera potret, langit fajar sepia, kota, manusia, grading.
// Semua fungsi murni terhadap (scene, frame): tidak ada state antar-frame,
// jam sistem, atau rand() global.
#pragma once
#include "../engine/lens.hpp"

enum Tag { BUILD = 2, HUMAN = 3, PROP = 4, GLASS = 5, LAMP = 6, SKIN = 7, SCREEN = 8 };

struct Opt { int w = 1080, h = 1920, ss = 2; bool check = false, fx = true; };
struct Out { Frame img; float sunBlocked = 0; };

// ---------------------------------------------------------------- geometri
inline void box(Stage& S, V c, V h, V colr, int tag, float yaw = 0) {
  Axes a = Axes{}.turn(Y, yaw);
  V p[8];
  for (int i = 0; i < 8; ++i)
    p[i] = c + a(V((i & 1) ? h.x : -h.x, (i & 2) ? h.y : -h.y, (i & 4) ? h.z : -h.z));
  auto q = [&](int i, int j, int k, int l) {
    S.face({p[i], colr, 0, tag}, {p[j], colr, 0, tag}, {p[k], colr, 0, tag}, {p[l], colr, 0, tag});
  };
  q(0, 1, 3, 2); q(4, 6, 7, 5); q(0, 2, 6, 4); q(1, 5, 7, 3); q(2, 3, 7, 6); q(0, 4, 5, 1);
}

inline void limb(Stage& S, V a, V b, float r0, float r1, V c, int tag, int n = 10) {
  S.pipe(3, n, [&](float t) { return Point{mix(a, b, t), c, V(mix(r0, r1, t), 0, 0), tag}; });
  S.oval(a, V(r0), c, tag, {}, n);
  S.oval(b, V(r1), c, tag, {}, n);
}

// ---------------------------------------------------------------- manusia dewasa
struct Pose {
  V at;                 // titik di tanah
  float yaw = 0;        // 0 = menghadap +Z (menjauhi kamera)
  float walk = 0;       // fase langkah (radian)
  float stride = 0;     // 0 diam, 1 lari
  float armL = 0, armR = 0;  // 0 turun, 1 terangkat ke atas
  float dua = 0;        // kedua telapak terbuka di depan dada
  float point = 0;      // lengan kanan menunjuk
  float cover = 0;      // tangan menutup wajah
  float kneel = 0;      // bersimpuh
  float bow = 0;        // menunduk
  bool hijab = false;
  float size = 1;
};

inline void person(Stage& S, const Pose& P, V cloth, V skin, int n = 10) {
  Axes a = Axes{}.turn(Y, P.yaw);
  float k = P.size;
  auto W = [&](float x, float y, float z) { return P.at + a(V(x, y, z) * k); };
  V dark = cloth * .55f;
  float hipY = mix(.90f, .42f, P.kneel);
  float lean = P.bow * .32f + P.stride * .18f;
  V chest = V(0, hipY + .52f - P.bow * .06f, lean);
  V head = chest + V(0, .33f - P.bow * .08f, .03f + P.bow * .12f);
  for (int s : {-1, 1}) {
    float ph = P.walk + (s > 0 ? PI : 0);
    float sw = sin(ph) * .42f * P.stride, lift = max(0.f, cos(ph)) * .28f * P.stride;
    V hip(s * .10f, hipY, 0);
    V knee = mix(V(s * .11f, hipY * .53f + lift * .5f, sw * .6f), V(s * .13f, .09f, .32f), P.kneel);
    V foot = mix(V(s * .12f, .06f + lift, sw), V(s * .12f, .08f, -.08f), P.kneel);
    limb(S, W(hip.x, hip.y, hip.z), W(knee.x, knee.y, knee.z), .085f * k, .062f * k, dark, HUMAN, n);
    limb(S, W(knee.x, knee.y, knee.z), W(foot.x, foot.y, foot.z), .062f * k, .045f * k, dark, HUMAN, n);

    float raise = s < 0 ? P.armL : P.armR;
    V sh = chest + V(s * .21f, .07f, 0);
    V el = sh + V(s * .05f, -.28f, -sin(ph) * .22f * P.stride);
    V ha = el + V(s * .02f, -.26f, .05f - sin(ph) * .18f * P.stride);
    el = mix(el, sh + V(s * .17f, .10f, .10f), raise);
    ha = mix(ha, sh + V(s * .22f, .42f, .17f), raise);
    el = mix(el, sh + V(s * .07f, -.19f, .17f), P.dua);
    ha = mix(ha, sh + V(-s * .09f, -.03f, .39f), P.dua);
    if (s > 0) {
      el = mix(el, sh + V(.08f, .10f, .27f), P.point);
      ha = mix(ha, sh + V(.14f, .22f, .53f), P.point);
    }
    el = mix(el, sh + V(0, -.20f, .22f), P.cover);
    ha = mix(ha, head + V(s * .06f, -.03f, .15f), P.cover);
    limb(S, W(sh.x, sh.y, sh.z), W(el.x, el.y, el.z), .058f * k, .045f * k, cloth, HUMAN, n);
    limb(S, W(el.x, el.y, el.z), W(ha.x, ha.y, ha.z), .043f * k, .032f * k, cloth, HUMAN, n);
    S.oval(W(ha.x, ha.y, ha.z), V(.036f, .05f, .03f) * k, skin, SKIN, a, n);
  }
  limb(S, W(0, hipY, 0), W(chest.x, chest.y, chest.z), .135f * k, .165f * k, cloth, HUMAN, n + 4);
  limb(S, W(-.19f, chest.y + .05f, chest.z), W(.19f, chest.y + .05f, chest.z), .075f * k, .075f * k, cloth, HUMAN, n);
  S.oval(W(head.x, head.y, head.z), V(.095f, .122f, .105f) * k, skin, SKIN, a, n + 4);
  if (P.hijab) {
    // Tudung: permukaan jatuh dari ubun-ubun ke bahu dengan lipatan.
    float len_ = head.y - chest.y + .10f;
    S.mesh(n * 3, n + 6, [&](float u, float v) {
      float an = u * TAU, fold = 1 + .055f * sin(an * 11 + v * 4) * ss(.35f, 1.f, v);
      float cap = sqrt(sat(v / .22f) * (2 - sat(v / .22f)));
      float rx = (.128f * cap + .185f * ss(.38f, 1.f, v)) * fold;
      float rz = (.138f * cap + .045f * ss(.38f, 1.f, v)) * fold;
      float y = head.y + .150f - v * (len_ + .14f);
      float z = mix(head.z - .022f, chest.z - .01f, ss(.2f, .9f, v));
      float front = std::max(0.f, cos(an)) * (1 - ss(.45f, .7f, v)) * ss(.08f, .2f, v);  // bukaan wajah
      return Point{W(sin(an) * rx, y, z + cos(an) * rz * (1 - .75f * sq(front))), cloth * .82f, 0, HUMAN};
    });
  } else {
    S.oval(W(head.x, head.y + .035f, head.z - .018f), V(.103f, .108f, .113f) * k, V(.012f, .008f, .006f), HUMAN, a, n + 2);
    limb(S, W(0, chest.y + .1f, chest.z), W(head.x, head.y - .07f, head.z), .05f * k, .045f * k, skin, SKIN, n);
  }
}

// ---------------------------------------------------------------- matahari & langit
struct Sun {
  V dir;            // arah di dunia (matahari di tak hingga)
  float u, v, r;    // posisi layar (0..1) dan radius (fraksi lebar)
  float ang;        // radius sudut
};
inline Sun placeSun(const Stage& S, float u, float v, float r) {
  Sun s; s.u = u; s.v = v; s.r = r;
  s.dir = unit(S.eye.ray(u * S.w, v * S.h));
  s.ang = r * S.w / S.eye.f / length(S.eye.ray(u * S.w, v * S.h));
  return s;
}

inline V skyColor(V d, const Sun& s, float t, float disk = 1.f, float dim = 0.f) {
  float e = d.y;
  V c = mix(col(0xe9b777), col(0x8d6a4d), ss(-.02f, .22f, e));
  c = mix(c, col(0x2f241f), ss(.20f, .75f, e));
  float cl = fbm(d.x * 3.1f + t * .05f, d.y * 17.f, 5, .55f);
  c *= 1.f + .16f * cl * ss(.01f, .12f, e) * (1 - ss(.35f, .7f, e));
  float a = length(d - s.dir);
  c += col(0xffd9a0) * (.55f * gauss(a / (s.ang * 2.2f + 1e-4f)) + .30f * gauss(a / (s.ang * 7.f + 1e-4f))) * disk;
  float body = 1 - ss(s.ang * .93f, s.ang * 1.04f, a);
  c = mix(c, V(1.55f, 1.25f, .82f), body * disk);
  return c * (1 - dim);
}

// warna kabut di arah pandang: dipakai perspektif udara.
inline V hazeColor(V ray, const Sun& s) {
  float a = length(ray - s.dir);
  return col(0xb98b63) + col(0xffc880) * (.55f * gauss(a / .28f));
}
inline V aerial(V c, V ray, float dist, const Sun& s, float density) {
  return mix(c, hazeColor(ray, s), 1 - expf(-max(0.f, dist - 6.f) * density));
}

// ---------------------------------------------------------------- kota
struct Rect { float u0, v0, u1, v1; };

// Keep = kamera acuan (tidak bergerak) + jendela langit yang harus bebas gedung.
struct Keep { Lens lens; Rect r; };
inline bool covers(const Keep& k, V c, V h) {
  float u0 = 9, v0 = 9, u1 = -9, v1 = -9; bool front = false;
  for (int i = 0; i < 8; ++i) {
    V q = k.lens.scan(c + V((i & 1) ? h.x : -h.x, (i & 2) ? h.y : -h.y, (i & 4) ? h.z : -h.z));
    if (q.z < .1f) continue;
    front = true;
    u0 = min(u0, q.x / k.lens.w); u1 = max(u1, q.x / k.lens.w);
    v0 = min(v0, q.y / k.lens.h); v1 = max(v1, q.y / k.lens.h);
  }
  return front && u0 < k.r.u1 && u1 > k.r.u0 && v0 < k.r.v1 && v1 > k.r.v0;
}

// Gedung: tinggi diturunkan sampai celah langit matahari bebas.
inline void building(Stage& S, V base, float wx, float wz, float ht, V c, const Keep& keep, RNG& R) {
  while (ht > 2.f && covers(keep, base + V(0, ht * .5f, 0), V(wx, ht * .5f, wz))) ht *= .82f;
  float cap = R.r(), ant = R.r();
  if (covers(keep, base + V(0, ht * .5f, 0), V(wx, ht * .5f, wz))) return;
  box(S, base + V(0, ht * .5f, 0), V(wx, ht * .5f, wz), c, BUILD);
  V top = base + V(0, ht + .6f, 0);
  if (cap < .6f && !covers(keep, top, V(wx * .45f, .6f, wz * .45f)))
    box(S, top, V(wx * .45f, .6f, wz * .45f), c * .8f, BUILD);
  if (ant < .35f && !covers(keep, base + V(0, ht + 2.5f, 0), V(.08f, 2.5f, .08f)))
    box(S, base + V(0, ht + 2.5f, 0), V(.06f, 2.5f, .06f), c * .4f, BUILD);
}

// Rumah beratap genteng (pelana).
inline void house(Stage& S, V base, float wx, float wz, float ht, V wall, V roof, const Keep& keep) {
  if (covers(keep, base + V(0, ht, 0), V(wx, ht, wz))) return;
  box(S, base + V(0, ht * .5f, 0), V(wx, ht * .5f, wz), wall, BUILD);
  V a = base + V(-wx * 1.12f, ht, -wz * 1.1f), b = base + V(wx * 1.12f, ht, -wz * 1.1f);
  V c = base + V(wx * 1.12f, ht, wz * 1.1f), d = base + V(-wx * 1.12f, ht, wz * 1.1f);
  V m = base + V(0, ht * 1.55f, -wz * 1.1f), n = base + V(0, ht * 1.55f, wz * 1.1f);
  auto P = [&](V p, V k) { return Point{p, k, 0, PROP}; };
  S.face(P(a, roof), P(m, roof), P(n, roof), P(d, roof));
  S.face(P(m, roof), P(b, roof), P(c, roof), P(n, roof));
  S.triangle(P(a, wall), P(b, wall), P(m, wall));
}

// Jendela dan sambungan lantai dihitung di permukaan dinding.
inline V facade(V c, V p, V N) {
  if (abs(N.y) > .5f) return c * 1.15f;
  float along = abs(N.x) > abs(N.z) ? p.z : p.x;
  float wx = frac(along / 1.7f), wy = frac(p.y / 2.9f);
  float win = ss(.16f, .22f, wx) * (1 - ss(.72f, .78f, wx)) * ss(.28f, .34f, wy) * (1 - ss(.76f, .82f, wy));
  float stain = .10f * fbm(along * .6f, p.y * .13f, 4);
  V r = c * (1.f + stain) * (1 - .55f * win);
  unsigned id = unsigned(int(floorf(along / 1.7f)) * 7919 + int(floorf(p.y / 2.9f)) * 104729 + 991);
  if (win > .5f && randf(id) > .965f) r = col(0xffbd6a) * .8f;
  return r;
}

inline void car(Stage& S, V at, float yaw, V c) {
  box(S, at + V(0, .55f, 0), V(.82f, .30f, 1.9f), c, PROP, yaw);
  box(S, at + V(0, 1.05f, -.1f), V(.72f, .25f, 1.0f), c * .45f, GLASS, yaw);
  Axes a = Axes{}.turn(Y, yaw);
  for (int x : {-1, 1}) for (int z : {-1, 1})
    S.oval(at + a(V(x * .82f, .32f, z * 1.25f)), V(.12f, .32f, .32f), V(.008f), PROP, a, 10);
}
inline void motor(Stage& S, V at, float yaw) {
  Axes a = Axes{}.turn(Y, yaw);
  for (int z : {-1, 1}) S.oval(at + a(V(0, .29f, z * .62f)), V(.07f, .29f, .29f), V(.006f), PROP, a, 10);
  limb(S, at + a(V(0, .5f, -.6f)), at + a(V(0, .65f, .35f)), .15f, .11f, V(.03f, .022f, .016f), PROP, 8);
  limb(S, at + a(V(0, .65f, .35f)), at + a(V(0, 1.05f, .55f)), .05f, .035f, V(.02f), PROP, 6);
}

// ---------------------------------------------------------------- kamera potret
// hfov mendatar; horizon = posisi layar (0..1) garis horizon (lens shift,
// sehingga garis tegak tetap tegak di 9:16).
inline void portrait(Stage& S, V eye, float hfov, float horizon) {
  S.aim(eye, eye + V(0, 0, 10), 20.f * std::tan(hfov * PI / 360.f));
  S.eye.shiftY = S.h * horizon;
}
inline Keep keepFor(int w, int h, V eye, float hfov, float horizon, Rect r) {
  Lens l; l.aim(w, h, eye, eye + V(0, 0, 10), 20.f * std::tan(hfov * PI / 360.f));
  l.shiftY = h * horizon;
  return {l, r};
}
inline bool isSky(const Stage& S, int x, int y) { return !S.hit[(y * S.ss) * S.w + x * S.ss].tag; }

// ---------------------------------------------------------------- pencahayaan
inline V lit(const Stage& S, V c, V p, V N, V E, const Sun& s, bool shadows = true) {
  float nl = dot(N, s.dir);
  float sh = (shadows && nl > 0) ? S.shade(p + N * .05f, .08f, 1.4f) : 1.f;
  V amb = mix(col(0x6a4f3e), col(0xa58a73), sat(N.y * .5f + .5f));
  float rim = cube(1 - sat(dot(N, E))) * sat(-dot(s.dir, E) + .3f);
  return c * (amb * 1.25f + col(0xffc27a) * (2.0f * max(0.f, nl) * sh)) + col(0xffb060) * (.5f * rim);
}

inline float sunCoverage(const Stage& S, const Sun& s) {
  int cx = int(s.u * S.w), cy = int(s.v * S.h), r = int(s.r * S.w), all = 0, bad = 0;
  for (int y = cy - r; y <= cy + r; ++y)
    for (int x = cx - r; x <= cx + r; ++x) {
      if (x < 0 || y < 0 || x >= S.w || y >= S.h || (x - cx) * (x - cx) + (y - cy) * (y - cy) > r * r) continue;
      ++all; int tg = S.hit[y * S.w + x].tag; bad += tg == BUILD || tg == PROP;
    }
  return all ? float(bad) / all : 0;
}

// ---------------------------------------------------------------- grading sepia
inline bool fxGrade = true;
inline void grade(Frame& f, float amount = .82f, float grain = .022f, int seed = 0) {
  for (int y = 0; y < f.h; ++y)
    for (int x = 0; x < f.w; ++x) {
      V& c = f(x, y);
      float l = .30f * c.x + .58f * c.y + .12f * c.z;
      V tone = l < .5f ? mix(rgb(0x0e0906), rgb(0x8a6540), l * 2) : mix(rgb(0x8a6540), rgb(0xfff0cf), l * 2 - 1);
      if (fxGrade) {  // grading sinematik: kurva-S, bayangan dingin, sorot hangat
        float k = soft(l);
        tone *= 1 + .35f * (k - l);
        tone += V(-.020f, .004f, .022f) * sq(1 - sat(l * 1.8f)) + V(.022f, .008f, -.018f) * ss(.45f, .9f, l);
        c = mix(c, tone, amount * .88f);
      } else c = mix(c, tone, amount);
      unsigned id = hash32(unsigned(y * f.w + x) * 2654435761u + unsigned(seed) * 97u + 13u);
      c += V((randf(id) - .5f) * grain);
    }
}
