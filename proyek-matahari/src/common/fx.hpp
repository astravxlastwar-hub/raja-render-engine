// Lapisan efek bersama, dijalankan pada buffer HDR linear (supersample) sebelum print():
// PBR prosedural (+GGX), subsurface scattering, ambient occlusion, screen space
// reflection, atmospheric scattering. DoF dan tone mapping ada di Stage::print,
// color grading di grade(). Semua deterministik (hanya bergantung pada frame).
#pragma once
#include "studio.hpp"

struct Fx {
  float focus = 10, aperture = 0;   // depth of field
  float ao = .35f, aoSize = .45f;   // ambient occlusion
  float wet = .6f;                  // genangan untuk SSR (0 = kering)
  float atmo = .0022f;              // kerapatan atmosfer
  float pbr = 1;                    // kekuatan tekstur & specular
  float wallZ = 0;                  // >0: "tanah" di luar dinding ini bukan tanah
  bool ground = true;
  bool pointLight = false; V lamp = 0; V lampCol = 0;  // adegan 8
};

namespace fx {

struct Mat { float rough, f0, freq, albedo, bump; };
inline Mat material(int tag) {
  switch (tag) {
    case BUILD: return {.82f, .04f, 2.2f, .34f, .55f};   // beton/plester
    case PROP:  return {.55f, .04f, 5.0f, .22f, .35f};   // genteng, logam cat
    case HUMAN: return {.88f, .03f, 60.f, .14f, .25f};   // anyaman kain
    case SKIN:  return {.48f, .028f, 140.f, .08f, .15f}; // pori
    case GLASS: return {.16f, .05f, 1.5f, .06f, .04f};
    default:    return {.70f, .04f, 7.0f, .30f, .50f};   // aspal (tanah)
  }
}

inline float ggx(V N, V E, V L, float rough, float f0) {
  float nl = dot(N, L), nv = max(.05f, dot(N, E));
  if (nl <= 0) return 0;
  V H = unit(L + E);
  float nh = sat(dot(N, H)), a2 = sq(sq(rough));
  float D = a2 / (PI * sq(nh * nh * (a2 - 1) + 1) + 1e-7f);
  float k = sq(rough + 1) / 8;
  float G = (nl / (nl * (1 - k) + k)) * (nv / (nv * (1 - k) + k));
  float F = f0 + (1 - f0) * pow(1 - sat(dot(H, E)), 5.f);
  return D * G * F / (4 * nl * nv) * nl;
}

inline void apply(Stage& S, const Sun& sun, const Fx& P) {
  const int W = S.w, H = S.h, N_ = W * H;
  const Lens& L = S.eye;
  vector<V> nrm(N_, V(0));
  vector<unsigned char> kind(N_, 0);  // 0 langit, 1 geometri, 2 tanah

  // 1. Lengkapi depth: bidang tanah analitik ikut masuk buffer (untuk AO, SSR, DoF).
  for (int k = 0; k < N_; ++k) {
    V ray = L.ray(k % W + .5f, k / W + .5f);
    if (S.hit[k].tag) {
      V n = unit(S.hit[k].n);
      if (dot(n, ray) > 0) n = -n;
      nrm[k] = n; kind[k] = 1;
    } else if (P.ground && ray.y < -.002f * length(ray)) {
      float d = -L.p.y / ray.y;
      if (d > 0 && d < 2000 && (P.wallZ <= 0 || L.p.z + ray.z * d < P.wallZ)) {
        S.z[k] = d; nrm[k] = Y; kind[k] = 2;
      }
    }
  }

  // 2. PBR: albedo + normal prosedural di ruang dunia, lalu specular GGX.
  for (int k = 0; k < N_; ++k) {
    int tag = S.hit[k].tag;
    if (!kind[k] || tag == LAMP || tag == SCREEN) continue;
    V ray = L.ray(k % W + .5f, k / W + .5f), p = L.p + ray * S.z[k], E = -unit(ray), n = nrm[k];
    Mat m = material(kind[k] == 2 ? 0 : tag);
    // pudar saat detail lebih kecil dari piksel, supaya tidak berkedip
    float fade = sat(1.3f - S.z[k] / L.f * m.freq * 1.6f) * P.pbr;
    V sunL = P.pointLight ? unit(P.lamp - p) : sun.dir;
    if (fade > 0) {
      V q = p * m.freq;
      float h = noise3(q) + .5f * noise3(q * 2.13f + V(7.1f, 3.3f, 1.7f));
      V g(noise3(q + V(.4f, 0, 0)) - noise3(q - V(.4f, 0, 0)),
          noise3(q + V(0, .4f, 0)) - noise3(q - V(0, .4f, 0)),
          noise3(q + V(0, 0, .4f)) - noise3(q - V(0, 0, .4f)));
      V bn = unit(n - (g - n * dot(g, n)) * (m.bump * fade));
      float light = (.45f + max(0.f, dot(bn, sunL))) / (.45f + max(0.f, dot(n, sunL)));
      S.image.px[k] *= max(0.f, 1 + m.albedo * .6f * h * fade) * clip(light, .65f, 1.4f);
      n = bn; nrm[k] = bn;
    }
    float vis = 1;
    if (!P.pointLight && S.ls) vis = S.shade(p + nrm[k] * .05f, .08f, 1.4f);
    float spec = min(1.2f, ggx(n, E, sunL, m.rough, m.f0)) * vis * P.pbr;
    V lc = P.pointLight ? P.lampCol * (1 / (.16f + norm2(P.lamp - p))) : col(0xffc27a) * 2.f;
    S.image.px[k] += lc * spec;
    // translusensi: cahaya dari belakang menembus kulit (bagian dari SSS)
    if (tag == SKIN) {
      float rim = sq(1 - sat(dot(n, E))), back = P.pointLight ? .5f : sq(sat(dot(-E, sunL)));
      S.image.px[k] += V(.30f, .075f, .030f) * (rim * back * (P.pointLight ? .5f : 1.f));
    }
  }

  // 3. SSS: difusi separabel di kulit, merah menyebar paling jauh.
  for (int axis = 0; axis < 2; ++axis) {
    vector<V> src = S.image.px;
    for (int k = 0; k < N_; ++k) {
      if (S.hit[k].tag != SKIN) continue;
      float rad = min(36.f, L.f * .016f / S.z[k]);
      if (rad < .8f) continue;
      V sum = 0, wsum = 0;
      for (int a = -6; a <= 6; ++a) {
        int o = int(std::lround(a / 6.f * rad));
        int x = k % W + (axis ? 0 : o), y = k / W + (axis ? o : 0);
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        int j = y * W + x;
        if (S.hit[j].tag != SKIN || std::fabs(S.z[j] - S.z[k]) > .05f) continue;
        float t = a / 6.f;
        V wt(gauss(t * 1.4f), gauss(t * 2.6f), gauss(t * 4.2f));
        sum += src[j] * wt; wsum += wt;
      }
      S.image.px[k] = sum / wsum;
    }
  }

  // 4. Ambient occlusion (screen space), termasuk kontak kaki-tanah.
  if (P.ao > 0) {
    vector<float> occ(N_, 0.f);
    for (int k = 0; k < N_; ++k)
      if (kind[k] && S.hit[k].tag != LAMP && S.hit[k].tag != SCREEN) occ[k] = S.occlusion(k, nrm[k], P.aoSize);
    for (int k = 0; k < N_; ++k) S.image.px[k] *= 1 - P.ao * occ[k];
  }

  // 5. SSR: genangan di permukaan datar menghadap atas.
  if (P.wet > 0) {
    vector<V> src = S.image.px;
    for (int k = 0; k < N_; ++k) {
      if (!kind[k] || nrm[k].y < .75f) continue;
      int tag = S.hit[k].tag;
      if (kind[k] == 1 && tag != PROP) continue;
      V ray = L.ray(k % W + .5f, k / W + .5f), p = L.p + ray * S.z[k], E = -unit(ray);
      float pud = ss(-.15f, .30f, fbm(p.x * .55f + 3.7f, p.z * .22f + 9.1f, 4)) * P.wet;
      if (pud <= 0) continue;
      V n = unit(Y + V(noise(p.x * 3, p.z * 3), 0, noise(p.x * 3 + 17, p.z * 3 + 5)) * .012f);
      V R = reflect(-E, n);
      V refl = 0; bool found = false; float step = .12f, s = .08f;
      for (int it = 0; it < 48; ++it, s += step, step *= 1.11f) {
        V q = L.scan(p + R * s);
        if (q.z < .05f || q.x < 0 || q.y < 0 || q.x >= W || q.y >= H) break;
        int j = int(q.y) * W + int(q.x);
        if (kind[j] && q.z > S.z[j] + .02f && q.z - S.z[j] < step * 1.5f + .25f) { refl = src[j]; found = true; break; }
      }
      if (!found) {  // pantulan langit: warna layar pada arah pantul
        V q = L.scan(L.p + R * 5000.f);
        if (q.z > 0) {
          int x = int(clip(q.x, 0, W - 1)), y = int(clip(q.y, 0, H - 1));
          refl = src[y * W + x];
        } else refl = src[k];
      }
      float fres = .18f + .82f * pow(1 - sat(dot(n, E)), 4.f);
      S.image.px[k] = mix(src[k] * (1 - .30f * pud), refl, sat(pud * fres * 1.25f));
    }
  }

  // 6. Atmosfer: Rayleigh/Mie sederhana, kabut mengendap dekat tanah.
  if (P.atmo > 0) {
    const float g = .72f;
    V warm = col(0xffc27a), air = col(0xa98468);
    for (int k = 0; k < N_; ++k) {
      V ray = L.ray(k % W + .5f, k / W + .5f), d = unit(ray);
      float mu = dot(d, sun.dir);
      float hg = (1 - g * g) / pow(1 + g * g - 2 * g * mu, 1.5f);
      if (!kind[k]) { S.image.px[k] += warm * min(.07f, .006f * hg); continue; }
      float dist = S.z[k] * length(ray), ym = .5f * (L.p.y + L.p.y + ray.y * S.z[k]);
      float od = max(0.f, dist - 4.f) * P.atmo * expf(-max(0.f, ym) / 18.f);
      V T(expf(-od * .75f), expf(-od), expf(-od * 1.4f));
      V in = air * .8f + warm * min(.9f, .07f * hg);
      S.image.px[k] = S.image.px[k] * T + in * (V(1) - T);
    }
  }
}

}  // namespace fx
