"""Generate simple, circular flag icons for the language picker (standard library only)."""

from math import cos, pi, sin, sqrt
from pathlib import Path
import struct
import zlib


SIZE = 320
OUT = Path(__file__).resolve().parents[1] / "assets" / "images" / "flags"


def star(x, y, cx, cy, radius):
    points = [
        (cx + (radius if i % 2 == 0 else radius * 0.42) * sin(i * pi / 5),
         cy - (radius if i % 2 == 0 else radius * 0.42) * cos(i * pi / 5))
        for i in range(10)
    ]
    inside = False
    previous = points[-1]
    for current in points:
        if (current[1] > y) != (previous[1] > y):
            edge_x = (previous[0] - current[0]) * (y - current[1]) / (previous[1] - current[1]) + current[0]
            if x < edge_x:
                inside = not inside
        previous = current
    return inside


def color(code, x, y):
    if code == "fr":
        return (0, 49, 136) if x < -1 / 3 else (237, 41, 57) if x > 1 / 3 else (255, 255, 255)

    if code == "de":
        return (20, 20, 20) if y < -1 / 3 else (220, 0, 0) if y < 1 / 3 else (255, 206, 0)

    if code == "ja":
        return (188, 0, 45) if x * x + y * y < 0.45 ** 2 else (255, 255, 255)

    if code == "es":
        if y < -0.5 or y > 0.5:
            return (198, 11, 30)
        if -0.34 < x < -0.12 and -0.25 < y < 0.20:
            if -0.31 < x < -0.15 and -0.13 < y < 0.16:
                return (236, 236, 216)
            return (184, 30, 47)
        return (255, 194, 0)

    if code == "zh":
        stars = [(-0.46, -0.40, 0.16), (-0.11, -0.64, 0.05), (0.04, -0.47, 0.05),
                 (0.04, -0.24, 0.05), (-0.11, -0.09, 0.05)]
        return (255, 222, 0) if any(star(x, y, *item) for item in stars) else (222, 0, 28)

    # Korean taegeuk and its four trigrams.
    r2 = x * x + y * y
    if r2 < 0.35 ** 2:
        if (x + 0.17) ** 2 + y * y < 0.17 ** 2:
            return (205, 38, 54)
        if (x - 0.17) ** 2 + y * y < 0.17 ** 2:
            return (0, 71, 160)
        return (205, 38, 54) if y < 0 else (0, 71, 160)
    for sx, sy in [(-0.58, -0.55), (0.58, -0.55), (-0.58, 0.55), (0.58, 0.55)]:
        if abs(x - sx) < 0.22 and any(abs(y - (sy + offset)) < 0.025 for offset in (-0.11, 0, 0.11)):
            return (18, 22, 30)
    return (255, 255, 255)


def write_png(path, pixels):
    def chunk(tag, payload):
        return struct.pack(">I", len(payload)) + tag + payload + struct.pack(">I", zlib.crc32(tag + payload))

    scanlines = b"".join(b"\x00" + pixels[y * SIZE * 4:(y + 1) * SIZE * 4] for y in range(SIZE))
    header = struct.pack(">IIBBBBB", SIZE, SIZE, 8, 6, 0, 0, 0)
    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(scanlines, 9)) + chunk(b"IEND", b""))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for code in ("es", "fr", "ja", "ko", "de", "zh"):
        pixels = bytearray()
        for py in range(SIZE):
            y = (py + 0.5) * 2 / SIZE - 1
            for px in range(SIZE):
                x = (px + 0.5) * 2 / SIZE - 1
                radius = sqrt(x * x + y * y)
                alpha = max(0, min(255, round((1 - radius) * SIZE / 2 * 255)))
                pixels.extend((*color(code, x, y), alpha))
        write_png(OUT / f"flag-{code}.png", pixels)


if __name__ == "__main__":
    main()
