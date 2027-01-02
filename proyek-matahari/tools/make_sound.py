#!/usr/bin/env python3
"""Tata suara tanpa instrumen musik: udara kota, angin, langkah, getar HP, sunyi.
Deterministik (RNG berseed, pustaka standar). Rekaman narasi opsional di
assets/vo/01.wav .. 08.wav (48 kHz mono 16-bit) ditaruh di awal tiap adegan."""
import math, random, struct, wave
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
SR, N = 48000, 48000 * 60
R = random.Random(547)
buf = [0.0] * N
def noise_bed(t0, t1, amp, cutoff, fade=0.4, swell=0.0):
    a = 1 - math.exp(-2 * math.pi * cutoff / SR); y = z = 0.0
    i0, i1 = int(t0 * SR), min(N, int(t1 * SR))
    for i in range(i0, i1):
        y += a * (R.uniform(-1, 1) - y); z += a * (y - z)
        t = i / SR
        env = min(1.0, (t - t0) / fade, (t1 - t) / fade)
        buf[i] += z * amp * max(0.0, env) * (1 + swell * math.sin(t * 1.3))
def thump(t, amp, f=70, dur=0.12):
    for k in range(int(dur * SR)):
        i = int(t * SR) + k
        if i < N:
            e = math.exp(-k / (SR * dur / 5))
            buf[i] += amp * e * (math.sin(2 * math.pi * f * k / SR) + 0.5 * R.uniform(-1, 1))
noise_bed(0, 9.0, 0.55, 420)                    # kota pagi, lalu mati
noise_bed(7.5, 52.5, 0.22, 240, swell=0.35)     # angin
noise_bed(15, 30, 0.07, 1800, 2.0, 0.6)         # udara tinggi
for k in range(18): thump(30 + k * 0.38 + R.uniform(-0.03, 0.03), 0.16 * (1 - k / 30), 95, 0.07)  # lari
noise_bed(30, 37.5, 0.25, 700, 1.0, 0.7)        # riuh jauh
noise_bed(37.5, 44.2, 0.50, 75, 2.0)            # gemuruh gerbang
thump(43.8, 0.65, 42, 0.9)                      # celah terkunci
noise_bed(45, 52.4, 0.35, 60, 2.5)
noise_bed(52.5, 59.1, 0.10, 300, 0.2)           # kamar sunyi
for t0 in (53.23, 53.65):                       # getar HP
    for k in range(int(0.26 * SR)):
        i = int(t0 * SR) + k
        e = min(1, k / 800, (0.26 * SR - k) / 800)
        buf[i] += 0.20 * e * math.copysign(abs(math.sin(2 * math.pi * 155 * k / SR)) ** 0.5, math.sin(2 * math.pi * 155 * k / SR)) * (0.7 + 0.3 * math.sin(2 * math.pi * 31 * k / SR))
for fr in (128, 142, 156, 166): thump(52.5 + fr / 30, 0.05, 900, 0.025)   # ketikan
for k in range(int(59.1 * SR), N): buf[k] = 0.0   # potong hitam = senyap total
for n in range(8):
    p = ROOT / "assets" / "vo" / f"{n+1:02}.wav"
    if p.exists():
        with wave.open(str(p)) as w:
            assert w.getframerate() == SR and w.getnchannels() == 1 and w.getsampwidth() == 2, f"{p}: harus 48k mono 16-bit"
            d = w.readframes(w.getnframes())
        off = int((n * 7.5 + 0.4) * SR)
        for i, (s,) in enumerate(struct.iter_unpack("<h", d)):
            if off + i < N: buf[off + i] += s / 32768
(ROOT / "out").mkdir(exist_ok=True)
with wave.open(str(ROOT / "out" / "suara.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s)) * 32767)) for s in buf))
print("out/suara.wav")
