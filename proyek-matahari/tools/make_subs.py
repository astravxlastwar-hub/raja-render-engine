#!/usr/bin/env python3
"""Sumber tunggal narasi & timing -> subtitles/narasi.srt dan narasi.ass (frame 30 fps)."""
from pathlib import Path
# (frame_mulai, frame_akhir_eksklusif, adegan, teks)
CUES = [
 (15, 210, 1, "Gimana jadinya kalau besok pagi\nmatahari benar-benar terbit dari barat?"),
 (234, 300, 2, "Jam 05.47. Kereta belum datang."),
 (306, 378, 2, "Cahaya datang dari arah yang salah."),
 (384, 444, 2, "Tidak ada yang berteriak.\nKota cuma berhenti."),
 (462, 552, 3, "Kemarin matahari masih berjalan\nseperti biasa."),
 (564, 666, 3, "Dan matahari berjalan\ndi tempat peredarannya."),
 (684, 780, 4, "Kiamat tidak terjadi hingga\nmatahari terbit dari barat."),
 (792, 888, 4, "Ketika manusia melihatnya,\nmereka beriman."),
 (909, 954, 5, "Ada yang menangis."),
 (963, 1008, 5, "Ada yang berlari."),
 (1020, 1110, 5, "Ada yang baru mengangkat tangan\nuntuk berdoa."),
 (1134, 1206, 6, "Tapi Allah sudah memperingatkan."),
 (1215, 1338, 6, "Iman tidak bermanfaat lagi\nbagi yang belum beriman sebelum itu."),
 (1359, 1422, 7, "Apabila mata terbelalak,"),
 (1428, 1488, 7, "bulan hilang cahayanya,"),
 (1494, 1566, 7, "matahari dan bulan dikumpulkan."),
 (1596, 1653, 8, "HP-ku akhirnya bunyi."),
 (1668, 1728, 8, "Pulang ya, Nak."),
]
def stamp(fr, ass=False):
    ms = round(fr * 1000 / 30); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h}:{m:02}:{s:02}.{ms//10:02}" if ass else f"{h:02}:{m:02}:{s:02},{ms:03}"
out = Path(__file__).resolve().parent.parent / "subtitles"; out.mkdir(exist_ok=True)
(out / "narasi.srt").write_text("".join(f"{i}\n{stamp(a)} --> {stamp(b)}\n{t}\n\n" for i, (a, b, _, t) in enumerate(CUES, 1)), encoding="utf-8")
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Atas,Gelasio,62,&H00D6EEFF,&H00FFFFFF,&H00080C14,&H80000000,0,0,0,0,100,100,0,0,1,3,2,8,70,70,190,1
Style: Bawah,Gelasio,58,&H00D6EEFF,&H00FFFFFF,&H00080C14,&H80000000,0,0,0,0,100,100,0,0,1,3,2,2,70,70,90,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
body = "".join(f"Dialogue: 0,{stamp(a,True)},{stamp(b,True)},{'Bawah' if s == 8 else 'Atas'},,0,0,0,,{{\\fad(180,180)}}" + t.replace("\n", "\\N") + "\n" for a, b, s, t in CUES)
(out / "narasi.ass").write_text(head + body, encoding="utf-8")
print(len(CUES), "cue")
