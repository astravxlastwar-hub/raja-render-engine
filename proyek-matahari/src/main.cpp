// render --start A --end B [--width 1080 --height 1920 --ss 2 --assets DIR]
// Keluaran: frame RGB24 mentah ke stdout. --ppm DIR menulis satu PPM per frame.
// --check : tidak menulis gambar, hanya memeriksa matahari tidak tertutup gedung/atap.
#include "scenes/scenes.hpp"

int main(int argc, char** argv) {
  Opt o; int a = 0, b = 0; std::string assets = "assets", ppm;
  for (int i = 1; i < argc; ++i) {
    std::string k = argv[i];
    auto next = [&] { if (i + 1 >= argc) std::exit(1); return std::string(argv[++i]); };
    if (k == "--start") a = std::stoi(next());
    else if (k == "--end") b = std::stoi(next());
    else if (k == "--width") o.w = std::stoi(next());
    else if (k == "--height") o.h = std::stoi(next());
    else if (k == "--ss") o.ss = std::stoi(next());
    else if (k == "--assets") assets = next();
    else if (k == "--ppm") ppm = next();
    else if (k == "--check") o.check = true;
    else if (k == "--no-fx") o.fx = false;
    else { std::fprintf(stderr, "opsi tak dikenal: %s\n", k.c_str()); return 1; }
  }
  if (a < 0 || b < a || b >= 8 * SCENE_LEN) { std::fprintf(stderr, "rentang frame harus 0..1799\n"); return 1; }
  initNoise();
  if (o.check) o.fx = false;  // efek tidak mengubah geometri
  fxGrade = o.fx;
  int bad = 0;
  for (int g = a; g <= b; ++g) {
    int s = g / SCENE_LEN, f = g % SCENE_LEN;
    Out r = s == 0 ? scene1(o, f) : s == 1 ? scene2(o, f) : s == 2 ? scene3(o, f) : s == 3 ? scene4(o, f)
          : s == 4 ? scene5(o, f) : s == 5 ? scene6(o, f) : s == 6 ? scene7(o, f) : scene8(o, f, assets.c_str());
    if (o.check) {
      if (r.sunBlocked > 0) { ++bad; std::printf("frame %d: %.1f%% matahari tertutup gedung/atap\n", g, 100 * r.sunBlocked); }
      continue;
    }
    if (!ppm.empty()) {
      char name[512]; std::snprintf(name, sizeof name, "%s/frame_%04d.ppm", ppm.c_str(), g);
      FILE* fp = std::fopen(name, "wb"); if (!fp) return 2;
      std::fprintf(fp, "P6\n%d %d\n255\n", r.img.w, r.img.h);
      for (V c : r.img.px) { unsigned char px[3] = {(unsigned char)(sat(c.x) * 255 + .5f), (unsigned char)(sat(c.y) * 255 + .5f), (unsigned char)(sat(c.z) * 255 + .5f)}; std::fwrite(px, 1, 3, fp); }
      std::fclose(fp);
    } else {
      r.img.write(0, 0);
    }
  }
  if (o.check) std::printf("selesai: %d frame bermasalah dari %d\n", bad, b - a + 1);
  return bad ? 4 : 0;
}
