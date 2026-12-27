#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""הארכיון השביעי — icon generator (standard library only).

Draws the series mark — a golden key over a wax seal with Shaonit the
cat's ears and clock-mark — and writes PNG icons (16..512 + maskable)
plus favicon.ico / archive.ico. Binaries are gitignored; Vercel build
and desktop/build_exe.bat run this script to regenerate them.
"""
import math, os, struct, zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "icons")

BG = (26, 18, 12); PANEL = (43, 30, 18); GOLD = (255, 209, 102)
GOLD_D = (201, 162, 39); SEAL = (122, 46, 46); SEAL_L = (160, 64, 64)
CREAM = (255, 243, 214); CAT = (58, 44, 34); PINK = (232, 160, 160)

def inside(x, y, cx, cy, r): return (x-cx)**2 + (y-cy)**2 <= r*r
def seg_dist(x, y, x1, y1, x2, y2):
    dx, dy = x2-x1, y2-y1; L = dx*dx+dy*dy
    t = 0 if L == 0 else max(0, min(1, ((x-x1)*dx+(y-y1)*dy)/L))
    return math.hypot(x-(x1+t*dx), y-(y1+t*dy))
def tri(x, y, a, b, c):
    def s(p, q, r): return (p[0]-r[0])*(q[1]-r[1])-(q[0]-r[0])*(p[1]-r[1])
    d1, d2, d3 = s((x,y),a,b), s((x,y),b,c), s((x,y),c,a)
    return not ((d1<0 or d2<0 or d3<0) and (d1>0 or d2>0 or d3>0))

def pixel(u, v, maskable=False):
    # u,v in 0..1. Safe-zone shrink for maskable.
    if maskable:
        u = 0.5 + (u-0.5)*1.25; v = 0.5 + (v-0.5)*1.25
    # rounded panel
    col = BG
    if 0.04 < u < 0.96 and 0.04 < v < 0.96: col = PANEL
    # seal: scalloped wax circle center-lower
    ang = math.atan2(v-0.58, u-0.5); d = math.hypot(u-0.5, v-0.58)
    if d <= 0.30 + 0.018*math.sin(ang*12): col = SEAL
    if d <= 0.24: col = SEAL_L
    if d <= 0.205: col = SEAL
    # VII-ish roman ticks on seal
    for tx in (0.44, 0.50, 0.56):
        if abs(u-tx) < 0.016 and 0.50 < v < 0.66: col = CREAM
    # cat ears peeking above seal
    if tri(u, v, (0.30,0.34),(0.36,0.14),(0.46,0.30)): col = CAT
    if tri(u, v, (0.70,0.34),(0.64,0.14),(0.54,0.30)): col = CAT
    if tri(u, v, (0.345,0.30),(0.375,0.20),(0.43,0.29)): col = PINK
    if tri(u, v, (0.655,0.30),(0.625,0.20),(0.57,0.29)): col = PINK
    if inside(u, v, 0.5, 0.36, 0.17): col = CAT
    # cat eyes + clock mark
    if inside(u, v, 0.44, 0.37, 0.022) or inside(u, v, 0.56, 0.37, 0.022): col = GOLD
    if seg_dist(u, v, 0.5, 0.28, 0.5, 0.325) < 0.012: col = GOLD
    if seg_dist(u, v, 0.5, 0.325, 0.535, 0.345) < 0.012: col = GOLD
    # golden key diagonal across seal
    if seg_dist(u, v, 0.34, 0.78, 0.66, 0.46) < 0.035: col = GOLD_D
    if seg_dist(u, v, 0.34, 0.78, 0.66, 0.46) < 0.024: col = GOLD
    ring = abs(math.hypot(u-0.30, v-0.82) - 0.085)
    if ring < 0.030: col = GOLD
    # key teeth
    if seg_dist(u, v, 0.60, 0.52, 0.68, 0.60) < 0.022: col = GOLD
    if seg_dist(u, v, 0.545, 0.575, 0.615, 0.645) < 0.022: col = GOLD
    return col

def render(size, maskable=False):
    rows = []
    SS = 2 if size <= 256 else 1
    for y in range(size):
        row = bytearray()
        for x in range(size):
            r = g = b = 0
            for sy in range(SS):
                for sx in range(SS):
                    c = pixel((x+(sx+0.5)/SS)/size, (y+(sy+0.5)/SS)/size, maskable)
                    r += c[0]; g += c[1]; b += c[2]
            n = SS*SS; row += bytes((r//n, g//n, b//n, 255))
        rows.append(b"\x00" + bytes(row))
    raw = b"".join(rows)
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag+data) & 0xffffffff)
    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(raw, 9))
    png += chunk(b"IEND", b"")
    return png

def write_ico(path, sizes):
    imgs = [(s, render(s)) for s in sizes]
    header = struct.pack("<HHH", 0, 1, len(imgs)); offset = 6 + 16*len(imgs)
    entries = b""; data = b""
    for s, png in imgs:
        entries += struct.pack("<BBBBHHII", s % 256, s % 256, 0, 0, 1, 32, len(png), offset)
        offset += len(png); data += png
    open(path, "wb").write(header + entries + data)

def main():
    os.makedirs(OUT, exist_ok=True)
    made = []
    for s in (16, 32, 48, 64, 128, 180, 192, 256, 512):
        p = os.path.join(OUT, "icon-%d.png" % s); open(p, "wb").write(render(s)); made.append(p)
    p = os.path.join(OUT, "icon-maskable-512.png"); open(p, "wb").write(render(512, True)); made.append(p)
    for name in ("favicon.ico", "archive.ico"):
        p = os.path.join(OUT, name); write_ico(p, (16, 32, 48, 64, 128, 256)); made.append(p)
    print("icons:", len(made), "files in", OUT)
    for p in made: print(" ", os.path.basename(p), os.path.getsize(p))

if __name__ == "__main__":
    main()
