"""Sprite helpers: premultiplied float BGRA images and fast ROI compositing."""
import math

import cairosvg
import cv2
import numpy as np


def put(canvas, sprite, cx, cy, scale=1.0, angle=0.0, alpha=1.0):
    """Composite a sprite centred at (cx, cy), touching only its bounding box."""
    if scale <= 0.02 or alpha <= 0.01:
        return
    h, w = sprite.shape[:2]
    H, W = canvas.shape[:2]
    rad = math.hypot(w, h) * scale / 2 + 2
    x0, y0 = max(0, int(cx - rad)), max(0, int(cy - rad))
    x1, y1 = min(W, int(cx + rad) + 1), min(H, int(cy + rad) + 1)
    if x1 <= x0 or y1 <= y0:
        return
    M = cv2.getRotationMatrix2D((w / 2, h / 2), angle, scale)
    M[0, 2] += cx - x0 - w / 2
    M[1, 2] += cy - y0 - h / 2
    s = cv2.warpAffine(sprite, M, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR)
    roi = canvas[y0:y1, x0:x1]
    roi *= 1 - s[..., 3:] * alpha
    roi += s[..., :3] * alpha


def sticker(path, size):
    """SVG -> die-cut sticker with a white rim and soft shadow."""
    png = cairosvg.svg2png(url=str(path), output_width=size, output_height=size)
    icon = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_UNCHANGED).astype(np.float32) / 255
    pad = size // 4
    icon = cv2.copyMakeBorder(icon, pad, pad, pad, pad, cv2.BORDER_CONSTANT)
    a = icon[..., 3]
    k = max(3, size // 22) | 1
    rim = cv2.dilate(a, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k * 2 + 1, k * 2 + 1)))
    rim = cv2.GaussianBlur(rim, (0, 0), 0.8)
    sh = cv2.GaussianBlur(np.roll(rim, size // 18, axis=0), (0, 0), size / 24) * 0.45
    out = np.zeros(icon.shape, np.float32)
    out[..., 3] = sh * (1 - rim) + rim
    out[..., :3] = rim[..., None]
    out[..., :3] = out[..., :3] * (1 - a[..., None]) + icon[..., :3] * a[..., None]
    return out


def dot(radius, colour, softness):
    d = int(radius * 2 + softness * 6) | 1
    m = np.zeros((d, d), np.float32)
    cv2.circle(m, (d // 2, d // 2), max(1, int(radius)), 1.0, -1, cv2.LINE_AA)
    m = cv2.GaussianBlur(m, (0, 0), max(0.3, softness))
    return np.dstack([m * colour[0], m * colour[1], m * colour[2], m]).astype(np.float32)
