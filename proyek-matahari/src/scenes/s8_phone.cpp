// Adegan 8 — gaya #568 Single practical lighting.
// Satu-satunya sumber cahaya: layar HP. Potong hitam di frame lokal 198.
#include "scenes.hpp"
#include "../common/fx.hpp"

namespace {
struct Tex { int w = 0, h = 0; vector<unsigned char> d; };
Tex load(const std::string& path) {
  Tex t; FILE* fp = std::fopen(path.c_str(), "rb");
  if (!fp || std::fscanf(fp, "P6 %d %d 255", &t.w, &t.h) != 2) { std::fprintf(stderr, "aset hilang: %s\n", path.c_str()); std::exit(3); }
  std::fgetc(fp); t.d.resize(size_t(t.w) * t.h * 3);
  if (std::fread(t.d.data(), 1, t.d.size(), fp) != t.d.size()) std::exit(3);
  std::fclose(fp); return t;
}
V texel(const Tex& t, float u, float v) {
  float x = clip(u * t.w - .5f, 0, t.w - 1.001f), y = clip(v * t.h - .5f, 0, t.h - 1.001f);
  int ix = x, iy = y;
  auto g = [&](int a, int b) { const unsigned char* p = &t.d[(size_t(b) * t.w + a) * 3]; return V(p[0], p[1], p[2]) / 255.f; };
  return mix(mix(g(ix, iy), g(ix + 1, iy), x - ix), mix(g(ix, iy + 1), g(ix + 1, iy + 1), x - ix), y - iy);
}
}  // namespace

constexpr int CUT = 198;

Out scene8(const Opt& o, int f, const char* assets) {
  Out out;
  if (f >= CUT) { out.img = Frame(o.w, o.h, V(0)); return out; }
  float t = f / float(CUT - 1);
  int state = f < 22 ? 0 : f < 112 ? 1 : f < 128 ? 2 : f < 142 ? 3 : f < 156 ? 4 : f < 166 ? 5 : 6;
  Tex screen = load(std::string(assets) + "/phone_" + std::to_string(state) + ".ppm");

  Stage S(o.w, o.h, o.ss);
  V eye(0, 0, .16f * soft(t));
  S.aim(eye, V(0, 0, 2), 1.06f);
  float buzz = (f >= 22 && f < 44) ? .006f * sin(f * 2.9f) : 0;
  float tremble = .0022f * noise(f * .23f, 3.1f) * ss(.45f, .8f, t);
  V pc(.085f + buzz + tremble, -.245f, 2.0f);
  Axes ax = Axes{}.turn(Z, -.055f).turn(X, -.05f);
  auto P = [&](float x, float y, float z) { return pc + ax(V(x, y, z)); };
  const float hw = .285f, hh = .515f;
  // Badan HP dan layar.
  box(S, pc + V(0, 0, .028f), V(hw + .016f, hh + .022f, .022f), col(0x0b0807), PROP, 0);
  auto Q = [&](float x, float y, float u, float v) { return Point{pc + V(x, y, 0), V(1), V(u, v, 0), SCREEN}; };
  S.face(Q(-hw, hh, 0, 0), Q(hw, hh, 1, 0), Q(hw, -hh, 1, 1), Q(-hw, -hh, 0, 1));
  V skin = col(0xa9744f), cloth = col(0x5b4030);
  // Jari memegang dari kedua sisi, ibu jari di atas bagian bawah layar.
  auto bone = [&](V a, V b, float r0, float r1) { limb(S, a, b, r0, r1, skin, SKIN, 24); };
  for (int i = 0; i < 4; ++i) {
    float y = -.16f - i * .085f;
    bone(pc + V(-hw - .075f, y - .03f, .05f), pc + V(-hw - .004f, y, -.015f), .037f, .029f);
  }
  float tap = (f >= 108 && f < 170) ? .012f * std::fabs(sin(f * .55f)) : 0;
  bone(pc + V(hw + .09f, -.66f, -.02f), pc + V(hw + .012f, -.48f, -.05f), .085f, .055f);
  bone(pc + V(hw + .012f, -.48f, -.05f), pc + V(.15f, -.452f, -.045f - tap), .055f, .033f);
  bone(pc + V(-hw - .10f, -.70f, .03f), pc + V(-hw - .045f, -.43f, .04f), .09f, .06f);
  limb(S, pc + V(hw + .11f, -.70f, -.01f), pc + V(hw + .24f, -1.05f, -.05f), .11f, .15f, cloth, HUMAN, 24);
  limb(S, pc + V(-hw - .12f, -.74f, .03f), pc + V(-hw - .22f, -1.08f, -.02f), .11f, .15f, cloth, HUMAN, 24);
  // Wajah dari samping, menunduk ke layar; hijab membingkai.
  float sink = .018f * ss(.55f, .95f, t);
  V hd(-.225f, .635f - sink, 2.10f);
  auto H = [&](float x, float y, float z = 0) { V p(x, y, z); return hd + rot(p, Z, -.24f); };
  Axes fa = Axes{}.turn(Z, -.24f);
  S.oval(H(0, .015f), V(.150f, .185f, .15f), skin, SKIN, fa, 64);
  limb(S, H(.118f, .045f, -.02f), H(.178f, -.040f, -.02f), .016f, .026f, skin, SKIN, 24);       // hidung
  S.oval(H(.128f, -.088f, -.03f), V(.030f, .012f, .03f), skin * V(1.0f, .62f, .6f), SKIN, fa, 32);  // bibir atas
  S.oval(H(.122f, -.113f, -.03f), V(.028f, .014f, .03f), skin * V(.95f, .6f, .58f), SKIN, fa, 32);
  S.oval(H(.085f, -.142f, -.02f), V(.058f, .045f, .07f), skin, SKIN, fa, 32);                       // dagu
  limb(S, H(.098f, .040f, -.140f), H(.140f, .030f, -.105f), .0045f, .0035f, V(.012f, .008f, .006f), PROP, 10); // kelopak
  limb(S, H(.088f, .078f, -.138f), H(.148f, .070f, -.100f), .006f, .003f, V(.035f, .022f, .014f), PROP, 10);  // alis
  // Tudung: kain jatuh dari ubun-ubun ke dada, bukaan wajah di sisi depan (+x).
  S.mesh(120, 90, [&](float u, float v) {
    float an = u * TAU, y = mix(.212f, -.36f, v);
    float cap = y > .02f ? sqrt(sat(1 - sq((y - .02f) / .192f))) : 1.f;
    float drop = ss(-.10f, -.40f, y);
    float fold = 1 + (.018f + .07f * drop) * sin(an * 11 + y * 14);
    float rx = (.178f * cap + .10f * drop) * fold, rz = (.168f * cap + .03f * drop) * fold;
    float x = -.022f + rx * cos(an);
    float front = y > .14f ? .128f : y > .02f ? mix(.062f, .128f, (y - .02f) / .12f)
                : y > -.10f ? mix(.036f, .062f, (y + .10f) / .12f) : mix(.036f, .17f, ss(-.10f, -.22f, y));
    x = std::min(x, front + .004f * sin(y * 60));
    return Point{H(x, y, .012f + rz * sin(an)), cloth, 0, HUMAN};
  });
  // Air mata kecil menjelang akhir.
  if (t > .74f) {
    float fall = soft((t - .74f) / .26f);
    S.oval(H(.112f + .004f * fall, .016f - .10f * fall, -.150f), V(.0055f, .009f, .0055f), V(.9f, .75f, .5f), LAMP, fa, 12);
  }

  float power = (f < 22 ? .10f : .10f + .90f * ss(22, 30, float(f)));
  V lamp = pc + V(0, .06f, -.22f);
  S.resolve(
      [&](int, V p, V N, V E, Film a) {
        if (a.tag == SCREEN) {
          V c = texel(screen, a.s.x, a.s.y);
          return c * c * (f < 4 ? .3f : 1.f);
        }
        if (a.tag == LAMP) return a.c * power;
        V L = lamp - p; float d2 = dot(L, L); L = unit(L);
        float diff = sat((dot(N, L) + .18f) / 1.18f);
        float weave = (a.tag == HUMAN) ? 1 + .10f * noise3(p * 190.f) : 1.f;
        float rim = cube(1 - sat(dot(N, E)));
        V key = col(0xffd9a4) * (power * .74f * diff / (.16f + d2));
        V fill = col(0x5a3d2a) * (.10f + .18f * sat(N.x * .6f + N.y * .4f));
        return a.c * weave * (key + fill) + col(0x8a603c) * (.30f * rim);
      },
      [&](V d) {
        float x = d.x / d.z, y = d.y / d.z;
        V c = col(0x1a120d) * (1 - .35f * ss(0.f, .45f, -y));
        RNG R{808};
        for (int i = 0; i < 34; ++i) {  // lampu kota di luar, tak fokus
          float bx = R.span(-.28f, .28f), by = R.span(-.02f, .46f), r = R.span(.008f, .022f), a = R.span(.1f, .5f);
          c += col(0xe0a060) * (a * (1 - ss(r * .6f, r, len(x - bx, y - by))));
        }
        return c;
      });
  Fx FX; Sun sun{}; sun.dir = V(0, 0, -1); FX.focus=2.f-eye.z; FX.aperture=7.f; FX.wet=0; FX.atmo=0; FX.ground=false; FX.ao=.4f; FX.aoSize=.1f; FX.pbr=.8f; FX.pointLight=true; FX.lamp=lamp; FX.lampCol=col(0xffd9a4)*(power*.5f);
  if (o.fx) { S.filmic = true; fx::apply(S, sun, FX); }
  Frame img = S.print(o.fx ? FX.focus : 0, o.fx ? FX.aperture : 0, 10, .16f, 0, .55f);
  // Lensa menghadap +Z membalik sumbu x; cerminkan agar teks terbaca.
  for (int y = 0; y < img.h; ++y) std::reverse(img.px.begin() + y * img.w, img.px.begin() + (y + 1) * img.w);
  grade(img, .50f, .016f);
  out.img = std::move(img);
  return out;
}
