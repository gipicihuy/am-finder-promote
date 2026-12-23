"""Lyric edit where the viewer's point of view travels.

Photos, stickers, lights and lyrics are pinned in one large world. A single
camera glides from spot to spot, so everything on screen moves together.

    python render.py                                   # 1080x1920, 60 fps
    python render.py --width 540 --fps 30 --out draft.mp4
    python render.py --stills 1,3,6 --width 540 --out check.jpg

Lyric glyphs are cut from the source video word by word, never retyped.
"""
import argparse, json, math, multiprocessing, os, random, subprocess
from pathlib import Path

import cv2
import numpy as np

from elements import dot, put, sticker

ROOT = Path(__file__).resolve().parent
ap = argparse.ArgumentParser()
ap.add_argument("--width", type=int, default=1080)
ap.add_argument("--fps", type=int, default=60)
ap.add_argument("--out", default="output.mp4")
ap.add_argument("--stills")
ap.add_argument("--jobs", type=int, default=os.cpu_count())
args = ap.parse_args()

C = json.loads((ROOT / "config.json").read_text())
S = args.width / 1080
W, H = round(1080 * S / 2) * 2, round(1920 * S / 2) * 2
FPS = args.fps

# ---------------------------------------------------------------- source
src = str(ROOT / C["source"])
cap = cv2.VideoCapture(src)
SRC_FPS = cap.get(cv2.CAP_PROP_FPS)
x0, y0, x1, y1 = C["lyric_band"]
bands = []
while True:
    ok, f = cap.read()
    if not ok:
        break
    bands.append(cv2.cvtColor(f[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY))
DUR = len(bands) / SRC_FPS
CUES = C["cues"] + [DUR]
NL = len(C["cues"])
GROUPS = C["stations"]
NS = len(GROUPS)
START = [CUES[g[0]] for g in GROUPS] + [DUR]
STATION_OF = {line: k for k, g in enumerate(GROUPS) for line in g}

# ---------------------------------------------------------------- world layout
STEPS = [(1250, 260), (-120, 1900), (1250, 300), (140, 1900), (-1250, 260),
         (-140, 1900), (-1250, 300), (100, 1900), (1250, 220)]
POS = [np.array((0.0, 0.0))]
for d in STEPS[:NS - 1]:
    POS.append(POS[-1] + d)
ANGLE = [0.0, 3.0, -3.0, 2.5, -2.0, 3.0, -3.0, 2.0, -2.5, 0.0]     # degrees per spot

# offsets from the spot centre, in world pixels at zoom 1
CARD_AT = np.array((0.0, -125.0))
BARS_AT = np.array((0.0, 425.0))
LYRIC_AT = np.array((0.0, 590.0))
SLOTS = {"tl": (-385, -560, 250), "br": (385, 290, 230), "tr": (330, -690, 195),
         "top": (-255, -710, 165), "bl": (-380, 760, 195), "brr": (385, 765, 190),
         "mid": (0, 815, 160)}

PAL = [(0.36, 0.81, 1.0), (0.71, 0.59, 1.0), (0.97, 0.86, 0.66), (0.95, 0.55, 0.62),
       (0.36, 0.30, 0.91), (0.66, 0.85, 0.45)]


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def sine(p):
    return 0.5 - 0.5 * math.cos(math.pi * clamp(p))


def soft_back(p):
    c = 1.2
    return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2


# ---------------------------------------------------------------- camera
def hold(k, t):
    """Slow drift while the camera rests on spot k: x, y, zoom, angle."""
    u = (t - START[k]) / (START[k + 1] - START[k])
    sx = 1 if k % 2 else -1
    # a steady push plus a slow sway, like a person holding the camera
    return np.array((POS[k][0] + sx * 60 * (u - 0.5) + 20 * math.sin(t * 1.15 + k),
                     POS[k][1] - 48 * (u - 0.5) + 16 * math.sin(t * 0.9 + 2 * k),
                     0.945 + 0.11 * u,
                     ANGLE[k] + sx * 3.0 * (u - 0.5) + 0.6 * math.sin(t * 0.8 + k)))


def travel_window(k):
    """Glide from spot k-1 to spot k, centred on the lyric change."""
    length = C["travel_seconds"]
    a = START[k] - length / 2
    return a, a + length


def camera(t):
    k = 0
    while k + 1 < NS and t >= travel_window(k + 1)[0]:
        k += 1
    cam = hold(k, t)
    lift = 0.0
    if k:
        a, b = travel_window(k)
        if t < b:
            p = sine((t - a) / (b - a))
            cam = hold(k - 1, t) * (1 - p) + cam * p
            lift = math.sin(math.pi * p)
    cam[2] *= 1 - 0.17 * lift                                  # rise a little mid-flight
    cam[2] *= 0.80 + 0.20 * sine(t / 1.8)                      # opening push-in
    cam[2] *= 1 + 0.05 * sine((t - (DUR - 1.6)) / 1.6)         # closing lean
    return cam


def project(cam, wx, wy, depth=1.0):
    """World point -> screen pixel. depth < 1 lags behind (parallax)."""
    z = cam[2] ** depth
    a = math.radians(-cam[3])
    dx, dy = (wx - cam[0] * depth) * z, (wy - cam[1] * depth) * z
    return ((540 + dx * math.cos(a) - dy * math.sin(a)) * S,
            (960 + dx * math.sin(a) + dy * math.cos(a)) * S, z)


def near_screen(sx, sy, radius):
    return -radius < sx < W + radius and -radius < sy < H + radius


# ---------------------------------------------------------------- art
def rounded(w, h, r, x, y, shape):
    m = np.zeros(shape, np.uint8)
    cv2.rectangle(m, (x + r, y), (x + w - r - 1, y + h - 1), 255, -1)
    cv2.rectangle(m, (x, y + r), (x + w - 1, y + h - r - 1), 255, -1)
    for cx, cy in ((x + r, y + r), (x + w - r - 1, y + r), (x + r, y + h - r - 1), (x + w - r - 1, y + h - r - 1)):
        cv2.circle(m, (cx, cy), r, 255, -1, cv2.LINE_AA)
    return m.astype(np.float32) / 255


def tape(k):
    tw, th = round(250 * S), round(70 * S)
    t = np.zeros((th, tw, 3), np.uint8)
    t[:] = (222, 243, 255)
    col = [(140, 160, 240), (150, 190, 120), (110, 205, 255)][k % 3]
    for x in range(-th, tw, max(4, round(44 * S))):
        cv2.fillConvexPoly(t, np.array([[x, th], [x + round(20 * S), th],
                                        [x + th + round(20 * S), 0], [x + th, 0]]), col, cv2.LINE_AA)
    a = np.full((th, tw), 0.92, np.float32)
    return np.dstack([t.astype(np.float32) / 255 * a[..., None], a])


def make_card(k):
    """Card for spot k plus the colour plate behind it and its blurred backdrop."""
    img = cv2.imread(str(ROOT / C["photos"][k % len(C["photos"])]))
    cw = round(830 * S)
    ch = round(cw * img.shape[0] / img.shape[1])
    photo = cv2.resize(img, (cw, ch), interpolation=cv2.INTER_LANCZOS4).astype(np.float32) / 255
    photo = np.clip(photo + (photo - cv2.GaussianBlur(photo, (0, 0), 1.2 * S)) * 0.35, 0, 1)
    pad, border, radius = round(80 * S), max(2, round(12 * S)), round(46 * S)
    TW, TH = cw + 2 * (pad + border), ch + 2 * (pad + border)
    outer = rounded(cw + 2 * border, ch + 2 * border, radius + border, pad, pad, (TH, TW))
    inner = rounded(cw, ch, radius, pad + border, pad + border, (TH, TW))[..., None]
    shadow = cv2.GaussianBlur(np.roll(outer, round(26 * S), axis=0), (0, 0), 28 * S) * 0.6
    full = np.zeros((TH, TW, 3), np.float32)
    full[pad + border:pad + border + ch, pad + border:pad + border + cw] = photo
    card = np.dstack([(0.95 * (1 - inner) + full * inner) * outer[..., None],
                      outer + shadow * (1 - outer)]).astype(np.float32)
    tp = tape(k)
    M = cv2.getRotationMatrix2D((tp.shape[1] / 2, tp.shape[0] / 2), (-4, 3, -2)[k % 3], 1)
    M[0, 2] += TW / 2 - tp.shape[1] / 2
    M[1, 2] += pad + round(8 * S) - tp.shape[0] / 2
    t = cv2.warpAffine(tp, M, (TW, TH))
    card = (t + card * (1 - t[..., 3:])).astype(np.float32)
    col = PAL[(k + 1) % len(PAL)]
    plate = np.dstack([outer * col[0], outer * col[1], outer * col[2], outer]).astype(np.float32)
    # backdrop (half size, with margin for parallax)
    bw, bh = int(W / 2 * 1.3), int(H / 2 * 1.3)
    f = max(bw / img.shape[1], bh / img.shape[0])
    big = cv2.resize(img, None, fx=f * 1.01, fy=f * 1.01)
    oy, ox = (big.shape[0] - bh) // 2, (big.shape[1] - bw) // 2
    bg = big[oy:oy + bh, ox:ox + bw].astype(np.float32) / 255
    bg = cv2.GaussianBlur(bg, (0, 0), 16 * S) * 0.34 + np.array(PAL[k % len(PAL)], np.float32) * 0.05
    return card, plate, bg.astype(np.float32)


CARDS = [make_card(k) for k in range(NS)]

ICON_ART = {(n, s): sticker(ROOT / "assets/icons" / f"{n}.svg", round(SLOTS[s][2] * S))
            for line in C["icons"] for n, s in line}


def cut_words(i):
    """Cut the words of line i out of the source frame (no OCR, no retyping)."""
    a, b = CUES[i], CUES[i + 1]
    g = bands[min(len(bands) - 1, int((a + min(0.5, (b - a) * 0.5)) * SRC_FPS))]
    ink = g > 150

    def runs(v, gap):
        idx = np.flatnonzero(v)
        if not len(idx):
            return []
        return [(s[0], s[-1] + 1) for s in np.split(idx, np.flatnonzero(np.diff(idx) > gap) + 1)]

    K, words = 2.75, []
    for top, bot in runs(ink.any(1), 1):
        if bot - top < 6:
            continue
        for left, right in runs(ink[top:bot].any(0), 3):
            piece = np.zeros((bot - top + 8, right - left + 4), np.uint8)
            t0, t1 = max(0, top - 4), min(g.shape[0], bot + 4)
            l0, l1 = max(0, left - 2), min(g.shape[1], right + 2)
            piece[t0 - (top - 4):t1 - (top - 4), l0 - (left - 2):l1 - (left - 2)] = g[t0:t1, l0:l1]
            big = cv2.resize(piece, None, fx=K * S, fy=K * S, interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
            a_ = np.clip((big - 0.30) / 0.42, 0, 1)
            pad = round(26 * S)
            a_ = cv2.copyMakeBorder(a_, pad, pad, pad, pad, cv2.BORDER_CONSTANT)
            glow = np.clip(cv2.GaussianBlur(a_, (0, 0), 7 * S) * 1.8, 0, 0.75)
            off = np.roll(np.roll(a_, round(5 * S), 0), round(5 * S), 1)
            col = np.array(PAL[STATION_OF[i] % len(PAL)], np.float32)
            al = glow * (1 - off) + off
            rgb = col * off[..., None] * (1 - a_[..., None]) + a_[..., None] * 0.99
            al = al * (1 - a_) + a_
            words.append((((left + right) / 2 - g.shape[1] / 2) * K,
                          ((top + bot) / 2 - g.shape[0] / 2) * K,
                          np.dstack([rgb, al]).astype(np.float32)))
    return words


WORDS = [cut_words(i) for i in range(NL)]

# things floating around the world, at different depths
rng = random.Random(5)
lo = np.min(POS, 0) - (900, 1300)
hi = np.max(POS, 0) + (900, 1300)
FAR = [(rng.uniform(lo[0], hi[0]) * 0.45, rng.uniform(lo[1], hi[1]) * 0.45,
        dot(rng.uniform(2, 4) * S, (0.95, 0.97, 1.0), 1.2 * S), rng.random() * 6.3) for _ in range(520)]
warm = [(0.45, 0.75, 1.0), (0.55, 0.45, 1.0), (1.0, 0.75, 0.55)]
BOKEH = [(rng.uniform(lo[0], hi[0]) * 0.7, rng.uniform(lo[1], hi[1]) * 0.7,
          dot(rng.uniform(26, 64) * S, rng.choice(warm), 9 * S), rng.random() * 6.3) for _ in range(150)]
TINY = [sticker(ROOT / "assets/icons" / f"{n}.svg", round(70 * S)) for n in ("snowflake", "star", "sparkle", "bauble")]
PROPS = []
while len(PROPS) < 90:
    p = np.array((rng.uniform(lo[0], hi[0]), rng.uniform(lo[1], hi[1])))
    if all(abs(p[0] - q[0]) > 620 or abs(p[1] - q[1]) > 1030 for q in POS):   # keep spots clear
        PROPS.append((p, rng.randrange(len(TINY)), rng.random() * 6.3, rng.uniform(0.7, 1.25)))
NEAR = [(rng.random(), rng.random(), rng.uniform(45, 80), rng.random() * 6.3,
         dot(rng.uniform(5, 9) * S, (1.0, 0.97, 0.95), 3.5 * S)) for _ in range(18)]
BULB_COL = [(92, 93, 232), (94, 207, 255), (134, 200, 90), (247, 219, 169), (181, 151, 255)]
BULBS = []
for col in BULB_COL:
    c = np.array(col, np.float32) / 255
    body = np.zeros((round(48 * S) | 1, round(30 * S) | 1), np.float32)
    cv2.ellipse(body, (body.shape[1] // 2, body.shape[0] // 2), (round(10 * S), round(17 * S)),
                0, 0, 360, 1.0, -1, cv2.LINE_AA)
    BULBS.append((dot(20 * S, c, 13 * S) * 0.75,
                  np.dstack([body * min(1, v * 0.8 + 0.3) for v in c] + [body]).astype(np.float32)))


# ---------------------------------------------------------------- audio
def spectrum():
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", "8000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)
    n, win = 512, np.hanning(512)
    edges = np.unique(np.geomspace(3, 230, 30).astype(int))
    rows = []
    for i in range(int(DUR * 60) + 2):
        seg = x[int(i / 60 * 8000):][:n]
        mag = np.abs(np.fft.rfft(np.pad(seg, (0, n - len(seg))) * win))
        rows.append([np.log1p(mag[a:b].mean()) for a, b in zip(edges, edges[1:])])
    e = np.array(rows)
    e /= np.percentile(e, 97, axis=0) + 1e-6
    for i in range(1, len(e)):
        e[i] = np.maximum(e[i], e[i - 1] * 0.90)
    return np.clip(e, 0, 1)


SPEC = spectrum()


# ---------------------------------------------------------------- drawing
def paint(canvas, mask, colour, alpha):
    x, y, w, h = cv2.boundingRect(mask)
    if not w:
        return
    a = (mask[y:y + h, x:x + w].astype(np.float32) * (alpha / 255))[..., None]
    roi = canvas[y:y + h, x:x + w]
    roi += (np.array(colour, np.float32) - roi) * a


def backdrop(t, cam):
    hw, hh = W // 2, H // 2
    k = 0
    while k + 1 < NS and t >= travel_window(k + 1)[0]:
        k += 1
    mix = [(k, 1.0)]
    if k:
        a, b = travel_window(k)
        if t < b:
            p = sine((t - a) / (b - a))
            mix = [(k - 1, 1 - p), (k, p)]
    out = np.zeros((hh, hw, 3), np.float32)
    for j, weight in mix:
        img = CARDS[j][2]
        dx = clamp((cam[0] - POS[j][0]) * 0.07, -0.12 * 1080, 0.12 * 1080) * S / 2
        dy = clamp((cam[1] - POS[j][1]) * 0.07, -0.12 * 1920, 0.12 * 1920) * S / 2
        M = cv2.getRotationMatrix2D((img.shape[1] / 2, img.shape[0] / 2), cam[3] * 0.6,
                                    1 + (cam[2] - 1) * 0.3)
        M[0, 2] += hw / 2 - img.shape[1] / 2 - dx
        M[1, 2] += hh / 2 - img.shape[0] / 2 - dy
        out += cv2.warpAffine(img, M, (hw, hh), borderMode=cv2.BORDER_REFLECT) * weight
    return np.ascontiguousarray(cv2.resize(out, (W, H), interpolation=cv2.INTER_LINEAR))


def parallax(canvas, t, cam):
    for x, y, spr, ph in FAR:
        sx, sy, z = project(cam, x, y, 0.45)
        if near_screen(sx, sy, 20):
            put(canvas, spr, sx, sy, z, 0, 0.38 + 0.2 * math.sin(t * 1.3 + ph))
    for x, y, spr, ph in BOKEH:
        sx, sy, z = project(cam, x, y + 12 * math.sin(t * 0.5 + ph) / 0.7, 0.7)
        if near_screen(sx, sy, 120 * S):
            put(canvas, spr, sx, sy, z, 0, 0.17)


def rays(canvas, t, cam):
    mask = np.zeros((H, W), np.uint8)
    colour = None
    for k in range(NS):
        sx, sy, z = project(cam, *(POS[k] + CARD_AT))
        if not near_screen(sx, sy, 900 * S):
            continue
        layer = np.zeros((H, W), np.uint8)
        spin = t * (6 if k % 2 else -6) - cam[3]
        for j in range(14):
            a0 = math.radians(spin + j * 360 / 14)
            a1 = a0 + math.radians(9)
            R = 940 * z * S
            cv2.fillConvexPoly(layer, np.array([[sx, sy], [sx + R * math.cos(a0), sy + R * math.sin(a0)],
                                                [sx + R * math.cos(a1), sy + R * math.sin(a1)]], np.int32),
                               255, cv2.LINE_AA)
        paint(canvas, layer, PAL[k % len(PAL)], 0.075)


def trail(canvas, cam):
    """Dotted path that leads the eye from one spot to the next."""
    mask = np.zeros((H, W), np.uint8)
    for k in range(NS - 1):
        a, b = POS[k], POS[k + 1]
        d = b - a
        if abs(d[0]) > abs(d[1]):                                 # sideways hop
            s = np.sign(d[0])
            pts = [a + (s * 500, 250), a + (s * 700, 420), b + (-s * 700, -150), b + (-s * 500, -200)]
        else:
            pts = [a + (0, 930), a + (60, 1080), b + (-60, -1080), b + (0, -900)]
        for j in range(33):
            u = j / 32
            q = ((1 - u) ** 3 * pts[0] + 3 * (1 - u) ** 2 * u * pts[1]
                 + 3 * (1 - u) * u ** 2 * pts[2] + u ** 3 * pts[3])
            sx, sy, z = project(cam, *q)
            if near_screen(sx, sy, 20):
                cv2.circle(mask, (int(sx), int(sy)), max(1, int(8 * z * S)), 255, -1, cv2.LINE_AA)
    paint(canvas, mask, (0.78, 0.90, 1.0), 0.38)


def garland(canvas, t, cam, k):
    wire, hang = [], []
    for j in range(61):
        x = -600 + j * 20
        y = -905 + 58 * math.sin(math.pi * ((j / 20) % 1.0))
        sx, sy, z = project(cam, POS[k][0] + x, POS[k][1] + y)
        wire.append((sx, sy))
        if j % 4 == 2:
            hx, hy, _ = project(cam, POS[k][0] + x, POS[k][1] + y + 22)
            hang.append((hx, hy, z, len(hang)))
    if not any(near_screen(x, y, 60) for x, y in wire):
        return
    mask = np.zeros((H, W), np.uint8)
    cv2.polylines(mask, [np.array(wire, np.int32)], False, 255, max(1, int(5 * S)), cv2.LINE_AA)
    paint(canvas, mask, (0.10, 0.17, 0.12), 1.0)
    for x, y, z, n in hang:
        if near_screen(x, y, 60 * S):
            glow, bulb = BULBS[(n + k) % len(BULBS)]
            v = 0.78 + 0.22 * math.sin(t * 1.8 + n * 1.7 + k)
            put(canvas, glow, x, y, z, cam[3], 0.55 * v)
            put(canvas, bulb, x, y, z, cam[3], 0.75 + 0.25 * v)


def draw_card(canvas, t, cam, vel, k):
    centre = POS[k] + CARD_AT
    sx, sy, z = project(cam, *centre)
    if not near_screen(sx, sy, 900 * S):
        return
    card, plate, _ = CARDS[k]
    yaw = clamp(vel[0] * 0.006, -11, 11) + 4.0 * math.sin(t * 0.55 + k)
    pitch = clamp(-vel[1] * 0.004, -9, 9) + 2.5 * math.sin(t * 0.42 + k * 2)
    for sprite, turn, ox, oy in ((plate, 4.6, 20, -10), (card, 0.0, 0, 0)):
        h, w = sprite.shape[:2]
        pts = np.array([[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0]], float)
        ry, rx = math.radians(yaw), math.radians(pitch)
        rz = math.radians(-cam[3] + turn)
        Ry = np.array([[math.cos(ry), 0, math.sin(ry)], [0, 1, 0], [-math.sin(ry), 0, math.cos(ry)]])
        Rx = np.array([[1, 0, 0], [0, math.cos(rx), -math.sin(rx)], [0, math.sin(rx), math.cos(rx)]])
        Rz = np.array([[math.cos(rz), -math.sin(rz), 0], [math.sin(rz), math.cos(rz), 0], [0, 0, 1]])
        q = pts @ (Rz @ Rx @ Ry).T
        f = 2200 * S
        persp = f / (f + q[:, 2])
        px, py, _ = project(cam, centre[0] + ox, centre[1] + oy)
        dst = np.stack([px + q[:, 0] * persp * z, py + q[:, 1] * persp * z], 1).astype(np.float32)
        a0, b0 = max(0, int(dst[:, 0].min())), max(0, int(dst[:, 1].min()))
        a1, b1 = min(W, int(dst[:, 0].max()) + 2), min(H, int(dst[:, 1].max()) + 2)
        if a1 - a0 < 2 or b1 - b0 < 2:
            continue
        M = cv2.getPerspectiveTransform(np.array([[0, 0], [w, 0], [w, h], [0, h]], np.float32),
                                        dst - np.array((a0, b0), np.float32))
        warped = cv2.warpPerspective(sprite, M, (a1 - a0, b1 - b0), flags=cv2.INTER_LINEAR)
        roi = canvas[b0:b1, a0:a1]
        roi *= 1 - warped[..., 3:]
        roi += warped[..., :3]


def bars(canvas, t, cam, k):
    sx, sy, z = project(cam, *(POS[k] + BARS_AT))
    if not near_screen(sx, sy, 400 * S):
        return
    row = SPEC[min(len(SPEC) - 1, int(t * 60))]
    vals = list(row[::-1]) + list(row)
    gap = 600 / len(vals)
    mask = np.zeros((H, W), np.uint8)
    for i, v in enumerate(vals):
        x = -300 + gap * (i + 0.5)
        h = 5 + 30 * float(v) ** 1.5
        ax, ay, _ = project(cam, POS[k][0] + x, POS[k][1] + BARS_AT[1] - h)
        bx, by, _ = project(cam, POS[k][0] + x, POS[k][1] + BARS_AT[1] + h)
        cv2.line(mask, (int(ax), int(ay)), (int(bx), int(by)), 255, max(1, int(gap * 0.5 * z * S)), cv2.LINE_AA)
    paint(canvas, mask, PAL[k % len(PAL)], 0.95)


def stickers(canvas, t, cam, k):
    group = GROUPS[k]
    for n, line in enumerate(group):
        born = CUES[line] - (0.25 if n == 0 else 0.0)
        for j, (name, slot) in enumerate(C["icons"][line]):
            start = born + (0.45 if line == NL - 1 else 0.14) * j
            if k == 0:
                start += 0.15
            if t < start:
                continue
            # a newer line may take over this slot
            gone = 0.0
            for later in group[n + 1:]:
                if any(s == slot for _, s in C["icons"][later]):
                    gone = max(gone, clamp((t - CUES[later] + 0.15) / 0.35))
            if gone >= 1:
                continue
            x, y, size = SLOTS[slot]
            y += 12 * math.sin(t * 1.25 + j * 1.6 + line)
            x += 8 * math.sin(t * 0.9 + j * 2.1)
            sx, sy, z = project(cam, POS[k][0] + x, POS[k][1] + y)
            # nearer than the photo: it leads slightly when the view moves
            bx, by, _ = project(cam, POS[k][0], POS[k][1])
            sx += (bx - W / 2) * 0.07
            sy += (by - H / 2) * 0.07
            if not near_screen(sx, sy, size * S):
                continue
            p = clamp((t - start) / 0.6)
            side = -1 if x > 0 else 1
            ang = side * 8 + 6 * math.sin(t * 1.1 + j) + side * 40 * (1 - sine(p)) - cam[3]
            put(canvas, ICON_ART[(name, slot)], sx, sy, z * max(0.0, soft_back(p)) * (1 - 0.6 * gone), ang,
                clamp(p * 2.2) * (1 - gone))


def lyrics(canvas, t, cam, k):
    group = GROUPS[k]
    bx, by, z = project(cam, *(POS[k] + LYRIC_AT))
    if not near_screen(bx, by, 450 * S):
        return
    for n, i in enumerate(group):
        since = t - CUES[i]
        if since < 0:
            continue
        leaving = 0.0
        if n + 1 < len(group):
            leaving = clamp((t - (CUES[group[n + 1]] - 0.2)) / 0.2)
        if leaving >= 1:
            continue
        words = WORDS[i]
        if not words:
            continue
        stagger = min(0.12, (CUES[i + 1] - CUES[i]) * 0.4 / len(words))
        for w, (cx, cy, art) in enumerate(words):
            p = clamp((since - w * stagger) / 0.42)
            if p <= 0:
                continue
            e = sine(p)
            sx, sy, _ = project(cam, POS[k][0] + cx, POS[k][1] + LYRIC_AT[1] + cy + (1 - e) * 42 - leaving * 40)
            put(canvas, art, sx, sy, z * (0.9 + 0.1 * e), -cam[3], e * (1 - leaving))
        p = sine((since - 0.25) / 0.7)
        if p > 0:
            low = max(cy for _, cy, _ in words) + 48
            pts = []
            for j in range(max(2, int(48 * p))):
                x = -180 + 360 * j / 47
                y = LYRIC_AT[1] + low + 8 * math.sin(j * 0.55 - t * 4) - leaving * 40
                sx, sy, _ = project(cam, POS[k][0] + x, POS[k][1] + y)
                pts.append((sx, sy))
            mask = np.zeros((H, W), np.uint8)
            cv2.polylines(mask, [np.array(pts, np.int32)], False, 255, max(1, int(7 * z * S)), cv2.LINE_AA)
            paint(canvas, mask, PAL[k % len(PAL)], 0.9 * (1 - leaving))


yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = (1.0 - 0.32 * np.clip(np.hypot((xx - W / 2) / W, (yy - H / 2) / H) * 1.7 - 0.35, 0, 1)).astype(np.float32)[..., None]
del xx, yy


def scene(t):
    cam = camera(t)
    vel = (camera(min(DUR, t + 0.05))[:2] - camera(max(0, t - 0.05))[:2]) / 0.1    # world px/s
    canvas = backdrop(t, cam)
    parallax(canvas, t, cam)
    rays(canvas, t, cam)
    trail(canvas, cam)
    for p, kind, ph, size in PROPS:
        sx, sy, z = project(cam, p[0], p[1] + 14 * math.sin(t * 0.8 + ph), 0.92)
        if near_screen(sx, sy, 100 * S):
            put(canvas, TINY[kind], sx, sy, z * size, 14 * math.sin(t * 0.6 + ph) - cam[3], 0.75)
    visible = []
    for k in range(NS):
        sx, sy, _ = project(cam, *POS[k])
        if near_screen(sx, sy, 1300 * S):
            visible.append(k)
    for k in visible:
        garland(canvas, t, cam, k)
        draw_card(canvas, t, cam, vel, k)
        bars(canvas, t, cam, k)
    for k in visible:
        stickers(canvas, t, cam, k)
        lyrics(canvas, t, cam, k)
    for x, y, speed, ph, spr in NEAR:                              # snow close to the lens
        px = ((x * 1200 + 24 * math.sin(t * 0.7 + ph) - cam[0] * 0.3) % 1200 - 60) * S
        py = ((y * 2040 + speed * t - cam[1] * 0.3) % 2040 - 60) * S
        put(canvas, spr, px, py, 1.0, 0, 0.22)
    return canvas


def moving(t):
    return any(a <= t <= b for a, b in (travel_window(k) for k in range(1, NS)))


def render(t):
    if moving(t):                                                  # light motion blur
        shutter = 0.55 / FPS
        canvas = sum(scene(clamp(t + shutter * o, 0, DUR - 1e-3)) for o in (-0.5, 0.0, 0.5)) / 3
    else:
        canvas = scene(t)
    fade = min(1.0, t / 0.35, max(0.0, (DUR - t) / 0.45))
    return (np.clip(canvas * VIG * fade, 0, 1) * 255 + 0.5).astype(np.uint8)


if __name__ == "__main__":
    out = str(Path(args.out).resolve())
    if args.stills:
        ims = [cv2.resize(render(float(t)), (270, 480), interpolation=cv2.INTER_AREA) for t in args.stills.split(",")]
        cols = 6
        while len(ims) % cols:
            ims.append(np.zeros_like(ims[0]))
        cv2.imwrite(out, np.vstack([np.hstack(ims[i:i + cols]) for i in range(0, len(ims), cols)]))
    else:
        n = int(round(DUR * FPS))
        ff = subprocess.Popen(
            ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}",
             "-r", str(FPS), "-i", "-", "-i", src, "-map", "0:v", "-map", "1:a?",
             "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "9M", "-bufsize", "18M",
             "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out],
            stdin=subprocess.PIPE)
        cv2.setNumThreads(1)
        with multiprocessing.get_context("fork").Pool(args.jobs) as pool:
            for first in range(0, n, 24):
                for frame in pool.map(render, [i / FPS for i in range(first, min(n, first + 24))]):
                    ff.stdin.write(frame.tobytes())
                if first % (FPS * 6) == 0:
                    print(f"{first}/{n}", flush=True)
        ff.stdin.close()
        if ff.wait():
            raise SystemExit("ffmpeg failed")
        print("done", out)
