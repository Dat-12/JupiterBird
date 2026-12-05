#!/usr/bin/env python3
"""Generate launcher icons for Jupiter Bird 2011 without third-party packages."""
import math
import os
import struct
import zlib

BASE = os.path.dirname(os.path.abspath(__file__))
RES = os.path.join(BASE, "android", "res")
SS = 3


def blend(buf, idx, color):
    a = color[3]
    if a <= 0:
        return
    if a >= 255:
        buf[idx:idx + 4] = bytes(color)
        return
    da = buf[idx + 3] / 255.0
    sa = a / 255.0
    oa = sa + da * (1.0 - sa)
    if oa <= 0:
        return
    keep = da * (1.0 - sa)
    for ch in range(3):
        buf[idx + ch] = int((color[ch] * sa + buf[idx + ch] * keep) / oa + 0.5)
    buf[idx + 3] = int(oa * 255 + 0.5)


class Canvas:
    def __init__(self, size):
        self.size = size
        self.buf = bytearray(size * size * 4)

    def px(self, x, y, color):
        if 0 <= x < self.size and 0 <= y < self.size:
            blend(self.buf, (y * self.size + x) * 4, color)

    def rect(self, x0, y0, x1, y1, color):
        xa, xb = max(0, int(x0)), min(self.size, int(x1))
        ya, yb = max(0, int(y0)), min(self.size, int(y1))
        for y in range(ya, yb):
            for x in range(xa, xb):
                self.px(x, y, color)

    def ellipse(self, cx, cy, rx, ry, color):
        if rx <= 0 or ry <= 0:
            return
        ya = max(0, int(math.floor(cy - ry)))
        yb = min(self.size - 1, int(math.ceil(cy + ry)))
        xa = max(0, int(math.floor(cx - rx)))
        xb = min(self.size - 1, int(math.ceil(cx + rx)))
        for y in range(ya, yb + 1):
            dy = (y + 0.5 - cy) / ry
            if abs(dy) > 1.0:
                continue
            span = rx * math.sqrt(1.0 - dy * dy)
            left = max(xa, int(math.ceil(cx - span)))
            right = min(xb, int(math.floor(cx + span)))
            for x in range(left, right + 1):
                self.px(x, y, color)

    def poly(self, points, color):
        if len(points) < 3:
            return
        ys = [p[1] for p in points]
        ya = max(0, int(math.floor(min(ys))))
        yb = min(self.size - 1, int(math.ceil(max(ys))))
        for y in range(ya, yb + 1):
            yc = y + 0.5
            xs = []
            for i in range(len(points)):
                x1, y1 = points[i]
                x2, y2 = points[(i + 1) % len(points)]
                if (y1 <= yc < y2) or (y2 <= yc < y1):
                    xs.append(x1 + (yc - y1) * (x2 - x1) / (y2 - y1))
            xs.sort()
            for i in range(0, len(xs) - 1, 2):
                left = max(0, int(math.ceil(xs[i])))
                right = min(self.size - 1, int(math.floor(xs[i + 1])))
                for x in range(left, right + 1):
                    self.px(x, y, color)

    def line(self, x1, y1, x2, y2, width, color):
        dx, dy = x2 - x1, y2 - y1
        length = math.hypot(dx, dy)
        if length < 0.001:
            self.ellipse(x1, y1, width * 0.5, width * 0.5, color)
            return
        nx = -dy / length * width * 0.5
        ny = dx / length * width * 0.5
        self.poly([(x1 + nx, y1 + ny), (x2 + nx, y2 + ny),
                   (x2 - nx, y2 - ny), (x1 - nx, y1 - ny)], color)

    def stroke(self, points, width, color):
        for i in range(len(points) - 1):
            self.line(points[i][0], points[i][1],
                      points[i + 1][0], points[i + 1][1], width, color)
        for p in points:
            self.ellipse(p[0], p[1], width * 0.5, width * 0.5, color)


def gradient(stops, t):
    t = max(0.0, min(1.0, t))
    for i in range(len(stops) - 1):
        t0, c0 = stops[i]
        t1, c1 = stops[i + 1]
        if t0 <= t <= t1:
            f = (t - t0) / (t1 - t0) if t1 > t0 else 0.0
            return tuple(int(c0[k] + (c1[k] - c0[k]) * f) for k in range(3))
    return stops[-1][1]


def inside_round(x, y, size, radius):
    if x < radius:
        dx = radius - x
    elif x > size - radius:
        dx = x - (size - radius)
    else:
        dx = 0
    if y < radius:
        dy = radius - y
    elif y > size - radius:
        dy = y - (size - radius)
    else:
        dy = 0
    return dx * dx + dy * dy <= radius * radius


def draw_background(c):
    size = c.size
    radius = size * 0.22
    stops = [
        (0.00, (18, 10, 43)),
        (0.28, (44, 20, 56)),
        (0.55, (94, 38, 56)),
        (0.78, (168, 84, 60)),
        (1.00, (223, 154, 88)),
    ]
    for y in range(size):
        color = gradient(stops, y / (size - 1))
        for x in range(size):
            if inside_round(x + 0.5, y + 0.5, size, radius):
                idx = (y * size + x) * 4
                c.buf[idx:idx + 4] = bytes((color[0], color[1], color[2], 255))

    bands = [
        (0.31, 0.38, (255, 222, 168, 24)),
        (0.42, 0.49, (146, 66, 58, 20)),
        (0.52, 0.57, (255, 236, 190, 20)),
        (0.60, 0.67, (162, 74, 58, 20)),
        (0.72, 0.79, (255, 218, 160, 16)),
    ]
    for y0, y1, color in bands:
        c.rect(0, y0 * size, size, y1 * size, color)

    for i in range(11):
        sx = (i * 73 + 19) % 97 / 97.0 * size
        sy = (i * 47 + 11) % 31 / 31.0 * size * 0.27
        c.ellipse(sx, sy, size * 0.006, size * 0.006,
                  (255, 238, 205, 150))

    gx, gy = size * 0.74, size * 0.35
    rx, ry = size * 0.145, size * 0.085
    c.ellipse(gx, gy, rx * 1.2, ry * 1.2, (250, 206, 150, 70))
    c.ellipse(gx, gy, rx, ry, (192, 74, 60, 235))
    c.ellipse(gx, gy, rx * 0.55, ry * 0.55, (150, 48, 50, 210))
    c.ellipse(gx - rx * 0.18, gy - ry * 0.15, rx * 0.22, ry * 0.2,
              (226, 120, 90, 190))

    # Cloud deck at the bottom
    c.rect(0, size * 0.86, size, size, (99, 40, 42, 255))
    c.rect(0, size * 0.86, size, size * 0.885, (243, 203, 139, 255))
    c.rect(0, size * 0.885, size, size * 0.895, (168, 88, 58, 255))


def circle_pts(cx, cy, rad, n=40):
    return [(cx + math.cos(i * 2 * math.pi / n) * rad,
             cy + math.sin(i * 2 * math.pi / n) * rad) for i in range(n + 1)]


def rot_ellipse_pts(cx, cy, rx, ry, rot, n=36):
    pts = []
    cr, sr = math.cos(rot), math.sin(rot)
    for i in range(n + 1):
        a = i * 2 * math.pi / n
        x = math.cos(a) * rx
        y = math.sin(a) * ry
        pts.append((cx + x * cr - y * sr, cy + x * sr + y * cr))
    return pts


def draw_bird(c, cx, cy, r):
    ink = (43, 29, 18, 255)
    yellow = (250, 214, 26, 255)
    cream = (255, 246, 202, 255)
    wing_col = (255, 231, 112, 255)
    white = (240, 245, 255, 255)
    white_lo = (206, 217, 238, 255)
    gray = (158, 170, 196, 255)
    darkgray = (104, 114, 140, 255)
    orange = (255, 171, 48, 255)
    orange_lo = (226, 127, 25, 255)
    red = (214, 75, 60, 255)
    lw = max(1.0, r * 0.15)
    ol = lw * 0.55

    # Dome highlight sits behind the bird, glass is drawn last.
    c.stroke([(cx - r * 0.92, cy - r * 0.52),
              (cx - r * 0.56, cy - r * 0.92),
              (cx - r * 0.18, cy - r * 1.08)], lw * 0.5,
             (255, 255, 255, 200))

    # Jetpack behind the body
    c.ellipse(cx - r * 0.98, cy - r * 0.14, r * 0.29, r * 0.48, ink)
    c.ellipse(cx - r * 0.98, cy - r * 0.14, r * 0.23, r * 0.42, gray)
    c.ellipse(cx - r * 1.04, cy - r * 0.2, r * 0.07, r * 0.26,
              (202, 212, 232, 255))
    c.rect(cx - r * 1.11, cy - r * 0.12, cx - r * 1.04, cy + r * 0.04,
           red)
    c.ellipse(cx - r * 0.98, cy + r * 0.3, r * 0.18, r * 0.09, darkgray)
    c.ellipse(cx - r * 1.04, cy + r * 0.34, r * 0.06, r * 0.05, ink)
    c.ellipse(cx - r * 0.92, cy + r * 0.34, r * 0.06, r * 0.05, ink)

    # Tail feathers
    tail = [(cx - r * 0.86, cy - r * 0.2),
            (cx - r * 1.24, cy - r * 0.3),
            (cx - r * 1.14, cy - r * 0.02),
            (cx - r * 1.27, cy + r * 0.1),
            (cx - r * 1.06, cy + r * 0.2),
            (cx - r * 1.16, cy + r * 0.36),
            (cx - r * 0.88, cy + r * 0.38)]
    c.poly(tail, yellow)
    c.stroke(tail, ol, ink)

    # Flappy body
    c.ellipse(cx, cy + r * 0.05, r * 1.05, r * 0.88, ink)
    c.ellipse(cx, cy + r * 0.05, r * 0.96, r * 0.79, yellow)
    c.ellipse(cx - r * 0.28, cy - r * 0.34, r * 0.34, r * 0.16,
              (255, 236, 100, 160))

    # White space-suit belly patch
    c.ellipse(cx + r * 0.08, cy + r * 0.52, r * 0.64, r * 0.33, white)
    c.ellipse(cx + r * 0.02, cy + r * 0.58, r * 0.42, r * 0.17,
              (224, 233, 250, 255))
    # Wing: small rounded flipper
    wing = rot_ellipse_pts(cx - r * 0.48, cy + r * 0.22, r * 0.3, r * 0.17,
                           -0.42)
    c.poly(wing, wing_col)
    c.stroke(wing, ol, ink)
    c.line(cx - r * 0.6, cy + r * 0.1, cx - r * 0.36, cy + r * 0.2,
           lw * 0.3, (188, 146, 34, 160))

    # Big Flappy eye
    c.ellipse(cx + r * 0.34, cy - r * 0.34, r * 0.46, r * 0.46, ink)
    c.ellipse(cx + r * 0.34, cy - r * 0.34, r * 0.41, r * 0.41,
              (255, 253, 244, 255))
    c.ellipse(cx + r * 0.5, cy - r * 0.34, r * 0.15, r * 0.15, ink)
    c.ellipse(cx + r * 0.555, cy - r * 0.395, r * 0.045, r * 0.045,
              (255, 255, 255, 255))

    # Beak
    lower = [(cx + r * 0.55, cy + r * 0.13),
             (cx + r * 0.98, cy + r * 0.18),
             (cx + r * 0.85, cy + r * 0.34),
             (cx + r * 0.55, cy + r * 0.28)]
    c.poly(lower, orange_lo)
    c.stroke(lower, ol, ink)
    upper = [(cx + r * 0.58, cy - r * 0.1),
             (cx + r * 0.86, cy - r * 0.15),
             (cx + r * 1.1, cy - r * 0.08),
             (cx + r * 1.2, cy + r * 0.02),
             (cx + r * 1.08, cy + r * 0.13),
             (cx + r * 0.9, cy + r * 0.17),
             (cx + r * 0.6, cy + r * 0.14)]
    c.poly(upper, orange)
    c.stroke(upper, ol, ink)
    c.line(cx + r * 0.62, cy + r * 0.13, cx + r * 1.0, cy + r * 0.15,
           lw * 0.34, (176, 92, 20, 255))

    # Glass dome over the whole bird
    c.ellipse(cx, cy - r * 0.08, r * 1.2, r * 1.2,
              (168, 224, 255, 10))
    c.stroke(circle_pts(cx, cy - r * 0.08, r * 1.2),
             lw * 0.24, (216, 243, 255, 160))
    arc = []
    for i in range(15):
        a = math.pi * 0.16 + math.pi * 0.68 * i / 14.0
        arc.append((cx + math.cos(a) * r * 1.2,
                    cy - r * 0.08 + math.sin(a) * r * 1.2))
    c.stroke(arc, lw * 0.7, (146, 158, 184, 255))
    c.stroke(arc, lw * 0.28, (206, 216, 236, 255))
    c.ellipse(cx - r * 1.02, cy + r * 0.6, r * 0.055, r * 0.055,
              darkgray)
    c.ellipse(cx + r * 1.02, cy + r * 0.6, r * 0.055, r * 0.055,
              darkgray)

    # Helmet beacon
    c.ellipse(cx, cy - r * 1.28, r * 0.07, r * 0.035, gray)
    c.line(cx, cy - r * 1.27, cx - r * 0.02, cy - r * 1.38,
           lw * 0.5, gray)
    c.ellipse(cx - r * 0.02, cy - r * 1.43, r * 0.07, r * 0.07, red)
    c.stroke(circle_pts(cx - r * 0.02, cy - r * 1.43, r * 0.07),
             lw * 0.32, ink)


def downsample(c, factor):
    size = c.size // factor
    buf = c.buf
    out = bytearray(size * size * 4)
    n = factor * factor
    for oy in range(size):
        for ox in range(size):
            sa = sr = sg = sb = 0
            for dy in range(factor):
                base = ((oy * factor + dy) * c.size + ox * factor) * 4
                for dx in range(factor):
                    i = base + dx * 4
                    a = buf[i + 3]
                    sa += a
                    sr += buf[i] * a
                    sg += buf[i + 1] * a
                    sb += buf[i + 2] * a
            j = (oy * size + ox) * 4
            if sa:
                out[j] = min(255, int(sr / sa + 0.5))
                out[j + 1] = min(255, int(sg / sa + 0.5))
                out[j + 2] = min(255, int(sb / sa + 0.5))
                out[j + 3] = min(255, int(sa / n + 0.5))
    return bytes(out)


def write_png(path, size, rgba):
    stride = size * 4
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        raw.extend(rgba[y * stride:(y + 1) * stride])
    body = zlib.compress(bytes(raw), 9)

    def chunk(kind, data):
        return (struct.pack(">I", len(data)) + kind + data +
                struct.pack(">I", zlib.crc32(kind + data) & 0xffffffff))

    png = (b"\x89PNG\r\n\x1a\n" +
           chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)) +
           chunk(b"IDAT", body) + chunk(b"IEND", b""))
    with open(path, "wb") as f:
        f.write(png)


def make_icon(size, foreground=False):
    c = Canvas(size * SS)
    if not foreground:
        draw_background(c)
        radius = c.size * 0.22
        for y in range(c.size):
            for x in range(c.size):
                if not inside_round(x + 0.5, y + 0.5, c.size, radius):
                    c.buf[(y * c.size + x) * 4 + 3] = 0
    r = c.size * (0.185 if foreground else 0.205)
    draw_bird(c, c.size * 0.5, c.size * 0.52, r)
    return downsample(c, SS)


# shortcut: PNG decoder handles 8-bit RGB/RGBA/gray/palette only; swap in Pillow if an exotic PNG fails
def read_png(path):
    data = open(path, 'rb').read()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError('not a PNG: ' + path)
    pos = 8
    idat = b''
    palette = []
    trns = b''
    w = h = bd = ct = None
    while pos < len(data):
        ln = struct.unpack('>I', data[pos:pos + 4])[0]
        kind = data[pos + 4:pos + 8]
        chunk = data[pos + 8:pos + 8 + ln]
        pos += 12 + ln
        if kind == b'IHDR':
            w, h, bd, ct, comp, filt, inter = struct.unpack('>IIBBBBB', chunk)
            if bd != 8 or inter != 0:
                raise ValueError('unsupported PNG: bit depth %d interlace %d' % (bd, inter))
        elif kind == b'PLTE':
            palette = [tuple(chunk[i:i + 3]) for i in range(0, len(chunk), 3)]
        elif kind == b'tRNS':
            trns = chunk
        elif kind == b'IDAT':
            idat += chunk
        elif kind == b'IEND':
            break
    nch = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}[ct]
    stride = w * nch
    raw = zlib.decompress(idat)
    out = bytearray(h * stride)
    prev = bytearray(stride)
    p = 0
    for y in range(h):
        f = raw[p]
        p += 1
        line = bytearray(raw[p:p + stride])
        p += stride
        if f == 1:
            for i in range(nch, stride):
                line[i] = (line[i] + line[i - nch]) & 255
        elif f == 2:
            for i in range(stride):
                line[i] = (line[i] + prev[i]) & 255
        elif f == 3:
            for i in range(stride):
                a = line[i - nch] if i >= nch else 0
                line[i] = (line[i] + ((a + prev[i]) >> 1)) & 255
        elif f == 4:
            for i in range(stride):
                a = line[i - nch] if i >= nch else 0
                b = prev[i]
                c = prev[i - nch] if i >= nch else 0
                pp = a + b - c
                pa, pb, pc = abs(pp - a), abs(pp - b), abs(pp - c)
                pr = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                line[i] = (line[i] + pr) & 255
        out[y * stride:(y + 1) * stride] = line
        prev = line
    rgba = bytearray(w * h * 4)
    for i in range(w * h):
        s = i * nch
        if ct == 6:
            rgba[4 * i:4 * i + 4] = out[s:s + 4]
        elif ct == 2:
            rgba[4 * i:4 * i + 3] = out[s:s + 3]
            rgba[4 * i + 3] = 255
        elif ct == 0:
            g = out[s]
            rgba[4 * i:4 * i + 3] = bytes((g, g, g))
            rgba[4 * i + 3] = 255
        elif ct == 4:
            g = out[s]
            rgba[4 * i:4 * i + 3] = bytes((g, g, g))
            rgba[4 * i + 3] = out[s + 1]
        elif ct == 3:
            idx = out[s]
            rgba[4 * i:4 * i + 3] = bytes(palette[idx])
            rgba[4 * i + 3] = trns[idx] if idx < len(trns) else 255
    return w, h, bytes(rgba)


def resize(rgba, w, h, size):
    out = bytearray(size * size * 4)
    for y in range(size):
        sy0 = y * h // size
        sy1 = max(sy0 + 1, (y + 1) * h // size)
        for x in range(size):
            sx0 = x * w // size
            sx1 = max(sx0 + 1, (x + 1) * w // size)
            sa = sr = sg = sb = 0
            for yy in range(sy0, sy1):
                base = yy * w * 4
                for xx in range(sx0, sx1):
                    i = base + xx * 4
                    a = rgba[i + 3]
                    sa += a
                    sr += rgba[i] * a
                    sg += rgba[i + 1] * a
                    sb += rgba[i + 2] * a
            j = (y * size + x) * 4
            if sa:
                n = (sy1 - sy0) * (sx1 - sx0)
                out[j] = min(255, sr // sa)
                out[j + 1] = min(255, sg // sa)
                out[j + 2] = min(255, sb // sa)
                out[j + 3] = min(255, sa // n)
    return bytes(out)


def main():
    legacy = {"mdpi": 48, "hdpi": 72, "xhdpi": 96,
              "xxhdpi": 144, "xxxhdpi": 192}
    adaptive = {"mdpi": 108, "hdpi": 162, "xhdpi": 216,
                "xxhdpi": 324, "xxxhdpi": 432}

    # The xxxhdpi round icon is the source of truth; every other size is
    # downscaled from it. Falls back to drawing when the file is absent.
    src_path = os.path.join(RES, "mipmap-xxxhdpi", "ic_launcher_round.png")
    if os.path.isfile(src_path):
        w, h, art = read_png(src_path)
        for density, size in legacy.items():
            folder = os.path.join(RES, "mipmap-" + density)
            os.makedirs(folder, exist_ok=True)
            small = resize(art, w, h, size)
            write_png(os.path.join(folder, "ic_launcher.png"), size, small)
            write_png(os.path.join(folder, "ic_launcher_round.png"), size, small)
        for density, size in adaptive.items():
            folder = os.path.join(RES, "mipmap-" + density)
            os.makedirs(folder, exist_ok=True)
            # Background = full art; foreground must not reference
            # @mipmap/ic_launcher (anydpi-v26 xml) or the icon loops.
            write_png(os.path.join(folder, "ic_launcher_background.png"), size,
                      resize(art, w, h, size))
            write_png(os.path.join(folder, "ic_launcher_foreground.png"), size,
                      bytes(size * size * 4))
    else:
        for density, size in legacy.items():
            folder = os.path.join(RES, "mipmap-" + density)
            os.makedirs(folder, exist_ok=True)
            icon = make_icon(size)
            write_png(os.path.join(folder, "ic_launcher.png"), size, icon)
            write_png(os.path.join(folder, "ic_launcher_round.png"), size, icon)

        for density, size in adaptive.items():
            folder = os.path.join(RES, "mipmap-" + density)
            os.makedirs(folder, exist_ok=True)
            fg = make_icon(size, foreground=True)
            write_png(os.path.join(folder, "ic_launcher_foreground.png"), size, fg)

    anydpi = os.path.join(RES, "mipmap-anydpi-v26")
    os.makedirs(anydpi, exist_ok=True)
    adaptive_xml = """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
"""
    for name in ("ic_launcher.xml", "ic_launcher_round.xml"):
        with open(os.path.join(anydpi, name), "w", encoding="utf-8") as f:
            f.write(adaptive_xml)

    print("icons written")


if __name__ == "__main__":
    main()
