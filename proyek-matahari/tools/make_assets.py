#!/usr/bin/env python3
"""Membuat tekstur layar HP (assets/phone_0..6.ppm). Hasilnya sudah disertakan;
jalankan hanya bila teks ingin diubah."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
A = Path(__file__).resolve().parent.parent / "assets"
FONT = str(A / "Gelasio[wght].ttf")
def f(s): return ImageFont.truetype(FONT, s)
W, H = 720, 1300
typed = ["", "", "B", "Bu", "Bu.", "Bu..", "Bu..."]
for n in range(7):
    im = Image.new("RGB", (W, H), (38, 29, 22)); d = ImageDraw.Draw(im)
    d.text((40, 30), "05.47", font=f(34), fill=(224, 205, 175))
    d.rounded_rectangle((600, 36, 668, 66), 6, outline=(224, 205, 175), width=3); d.rectangle((606, 42, 612, 60), fill=(205, 90, 60))
    d.text((530, 32), "3%", font=f(30), fill=(224, 205, 175))
    d.rectangle((0, 92, W, 232), fill=(70, 52, 39))
    d.ellipse((40, 112, 140, 212), fill=(150, 112, 80)); d.text((72, 132), "I", font=f(54), fill=(250, 236, 206))
    d.text((170, 132), "Ibu", font=f(58), fill=(250, 236, 206))
    d.text((190, 270), "Panggilan tak terjawab (3) · 05.31", font=f(28), fill=(196, 128, 100))
    if n >= 1:
        d.rounded_rectangle((36, 350, 676, 552), 34, fill=(238, 220, 188))
        d.text((70, 385), "Pulang ya, Nak.", font=f(72), fill=(38, 25, 17))
        d.text((560, 494), "05.47", font=f(30), fill=(120, 96, 74))
    d.rounded_rectangle((30, 760, 590, 880), 58, fill=(82, 63, 48))
    if typed[n]:
        d.text((70, 778), typed[n] + "|", font=f(66), fill=(255, 240, 210))
    else:
        d.text((70, 794), "Ketik pesan", font=f(44), fill=(158, 134, 110))
    d.ellipse((600, 765, 710, 875), fill=(190, 140, 88)); d.polygon([(632, 795), (688, 820), (632, 845), (644, 820)], fill=(45, 30, 20))
    for r, row in enumerate(["qwertyuiop", "asdfghjkl", "zxcvbnm"]):
        x0 = (W - len(row) * 70) // 2
        for i, ch in enumerate(row):
            x, y = x0 + i * 70, 930 + r * 108
            hot = (n == 2 and ch == "b") or (n == 3 and ch == "u")
            d.rounded_rectangle((x + 5, y, x + 65, y + 92), 10, fill=(176, 134, 92) if hot else (66, 51, 40))
            d.text((x + 22, y + 22), ch, font=f(38), fill=(232, 214, 184))
    d.rounded_rectangle((200, 1252, 520, 1266), 7, fill=(200, 182, 154))
    im.save(A / f"phone_{n}.ppm")
print("ok")
