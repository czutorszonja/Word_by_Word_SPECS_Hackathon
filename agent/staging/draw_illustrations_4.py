# Redraws of ten card illustrations that did not read as their word (2026-12-04), in the same flat-cartoon style
# as draw_illustrations.py / _2.py / _3.py (dark-brown outline, soft fills, transparent, 256 px):
#   szendvics (was a burger), kavegep (read as a toaster), kicsi / nagy (cup next to a grey block),
#   uborka (looked like the fresh cucumber), pult (fence), gyogyszertar (a symbol tile), zebra (a grate),
#   jarda (a brick wall), kavezo (same as bolt).
# Run with Blender's bundled python (has numpy):
#   "C:/Program Files/Blender Foundation/Blender 5.0/5.0/python/bin/python.exe" -I draw_illustrations_4.py <outdir> [sheet.png] [only,names] [extra,pngs,for,the,sheet]
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from draw_illustrations import Canvas, circle, ellipse, rrect, union, inter, OUTLINE  # noqa: E402
from draw_illustrations_2 import poly, ring, erase, WOOD, WOOD_D, WHITE, CREAM, WARM  # noqa: E402
from draw_illustrations_3 import (seg, sheet, GREEN, DGREEN, LGREEN, SKY, LWATER, RED, DRED, YELLOW, GREY, DGREY,  # noqa: E402
                                  LGREY, BROWN, TAN, PINK, TILE, STONE, BRASS)

COFFEE = (132, 82, 50)
CHROME, CHROME_D, CHROME_L = (200, 204, 212), (150, 154, 164), (236, 238, 242)
ASPHALT = (98, 100, 110)


def composite(c, g, alpha, fade=0.0):
    """Lay canvas g over c at the given opacity; fade mixes its colours toward white (a 'ghost')."""
    m = g.a * alpha
    rgb = g.rgb * (1 - fade) + np.array((255, 255, 255), np.float32) * fade
    c.rgb = c.rgb * (1 - m[..., None]) + rgb * m[..., None]
    c.a = c.a * (1 - m) + m


def glow(c, d, col, alpha=0.55, spread=14):
    c.paint(np.clip(-d / (spread * 4) + 1.0, 0, 1) ** 1.6, col, alpha)


# ── perspective ground plane: a camera looking along +Z, horizon at y_h; Z = 1 lands on y = y0 ──
def persp(y_h, y0, k, cx=128):
    def P(X, Z):
        return (cx + X * k / Z, y_h + (y0 - y_h) / Z)
    return P


def quad(P, x0, x1, z0, z1):
    """Ground rectangle X in [x0, x1], Z in [z0, z1] (z0 near) as a clockwise screen polygon."""
    return poly([P(x0, z1), P(x1, z1), P(x1, z0), P(x0, z0)])


# ── 1. szendvics: two halves of a sliced-bread sandwich cut on the diagonal, layers on the cut face ──
CRUST, BREAD = (206, 146, 82), (250, 236, 204)
LETTUCE, LETTUCE_L = (108, 178, 72), (150, 206, 100)
TOMATO, CHEESE, HAM = (224, 72, 60), (250, 204, 72), (240, 150, 160)


def sandwich_half(c, cx, by, w, h_top, h_side):
    """A wedge lying flat, cut face toward us: a foreshortened bread triangle on top, the layers below it."""
    x0, x1 = cx - w / 2, cx + w / 2
    top = by - h_side
    # the cut face: bread, lettuce, tomato, cheese, ham, bread
    face = poly([(x0, top), (x1, top), (x1 - 4, by), (x0 + 4, by)])
    c.shape(face, BREAD)
    layers = [(0.00, 0.20, BREAD), (0.20, 0.38, LETTUCE), (0.38, 0.54, TOMATO), (0.54, 0.68, CHEESE),
              (0.68, 0.84, HAM), (0.84, 1.00, BREAD)]
    for (a, b, col) in layers:
        y0, y1 = top + a * h_side, top + b * h_side
        c.shape(inter(face, rrect(cx, (y0 + y1) / 2, w + 20, y1 - y0, 0)), col, outline=False)
    # thin lines between layers so they stay readable when small
    for a in (0.20, 0.38, 0.54, 0.68, 0.84):
        y = top + a * h_side
        c.shape(inter(face, rrect(cx, y, w + 20, 1.6, 0)), OUTLINE, outline=False)
    # frills sticking out at the sides: lettuce wave, a cheese corner
    for sx in (-1, 1):
        xe = x1 if sx > 0 else x0
        ly = top + 0.29 * h_side
        c.shape(union(circle(xe + sx * 5, ly - 3, 7), circle(xe + sx * 7, ly + 5, 6)), LETTUCE)
    c.shape(poly([(x1 - 2, top + 0.54 * h_side), (x1 + 12, top + 0.61 * h_side), (x1 - 2, top + 0.68 * h_side)]), CHEESE)
    # outline the cut face again on top of the frills' joins
    c.paint(np.clip(7.5 - np.abs(face) + 0.5, 0, 1), OUTLINE)
    # the top slice: a flat triangle (the far corner points away from us), crust round the edge
    tri = poly([(cx, top - h_top), (x1 - 2, top), (x0 + 2, top)])
    c.shape(tri, CRUST)
    inner = poly([(cx, top - h_top + 16), (x1 - 22, top - 5), (x0 + 22, top - 5)])
    c.shape(inner, BREAD, outline=False)
    c.shape(ellipse(cx - w * 0.12, top - h_top * 0.32, w * 0.09, 3, -12), WHITE, outline=False)


def szendvics(path):
    c = Canvas()
    c.shape(ellipse(128, 206, 112, 20), WHITE)
    c.shape(ellipse(128, 204, 92, 12), (238, 238, 234), outline=False)
    sandwich_half(c, 158, 168, 118, 62, 50)
    sandwich_half(c, 98, 200, 128, 66, 54)
    c.save(path)


# ── 2. kavegep: a red espresso machine ──
def kavegep(path):
    c = Canvas()
    red, red_d = (212, 64, 52), (170, 46, 40)
    # steam wand at the right side
    c.shape(seg(214, 104, 226, 104, 8), CHROME)
    c.shape(seg(226, 104, 230, 178, 6), CHROME)
    c.shape(rrect(230, 184, 9, 12, 3), CHROME_D)
    # cup warmer rail on top with two cups
    for x in (100, 128, 156):
        c.shape(poly([(x - 9, 40), (x + 9, 40), (x + 12, 56), (x - 12, 56)]), WHITE)
    c.shape(rrect(128, 58, 160, 10, 4), CHROME)
    # body
    body = rrect(128, 132, 184, 152, 16)
    c.shape(body, red)
    c.shape(inter(body, rrect(128, 132, 184, 10, 0)), red_d, outline=False)
    # the open bay where cups sit
    c.shape(rrect(128, 176, 152, 60, 8), (110, 40, 36))
    # pressure gauge
    c.shape(circle(128, 92, 19), CHROME)
    c.shape(circle(128, 92, 13), WHITE, outline=False)
    c.shape(seg(128, 92, 136, 84, 2.5), RED, outline=False)
    c.shape(ellipse(52, 84, 6, 16), (234, 120, 104), outline=False)
    # two group heads with portafilters
    for (x, hand) in [(88, -1), (168, 1)]:
        c.shape(rrect(x, 140, 40, 16, 5), CHROME)
        c.shape(poly([(x - 18, 148), (x + 18, 148), (x + 13, 162), (x - 13, 162)]), CHROME_D)
        c.shape(seg(x + hand * 18, 156, x + hand * 44, 166, 11), (52, 46, 46))
    # drip tray
    c.shape(rrect(128, 214, 196, 16, 5), CHROME)
    for k in range(9):
        c.shape(rrect(52 + k * 19, 214, 3, 8, 1), CHROME_D, outline=False)
    # a small cup under the left spout, coffee running into it
    c.shape(rrect(88, 178, 5, 26, 2), COFFEE, outline=False)
    c.shape(ellipse(88, 205, 22, 5), WHITE)
    c.shape(ring(108, 192, 6, 2.5), WHITE)
    c.shape(poly([(72, 182), (104, 182), (100, 203), (76, 203)]), WHITE)
    c.shape(ellipse(88, 183, 15, 3.5), COFFEE, outline=False)
    c.save(path)


# ── 3. kicsi / nagy: a small and a big cup, the word's one bright and glowing, the other a pale ghost ──
CUP, CUP_D = (255, 214, 96), (232, 180, 70)


def cup(c, cx, base, s):
    """A coffee cup on a saucer, s = height of the cup body in px; base = y of the saucer."""
    w_top, w_bot = s * 1.15, s * 0.8
    top = base - 6 - s
    c.shape(ellipse(cx, base, s * 0.82, s * 0.15 + 3), WHITE)
    c.shape(ellipse(cx, base - 1, s * 0.56, s * 0.08 + 1.5), (238, 238, 232), outline=False)
    c.shape(ring(cx + w_top / 2 + s * 0.08, top + s * 0.42, s * 0.2, max(2.5, s * 0.06)), CUP)
    body = union(poly([(cx - w_top / 2, top), (cx + w_top / 2, top), (cx + w_bot / 2, base - 6), (cx - w_bot / 2, base - 6)]),
                 ellipse(cx, base - 7, w_bot / 2, s * 0.08 + 1))
    c.shape(body, CUP)
    c.shape(inter(body, rrect(cx + w_top * 0.3, top + s * 0.55, w_top * 0.22, s * 1.4, 0)), CUP_D, outline=False)
    c.shape(rrect(cx - w_top * 0.28, top + s * 0.5, max(3, s * 0.08), s * 0.55, max(1.5, s * 0.04)), (255, 240, 190), outline=False)
    c.shape(ellipse(cx, top, w_top / 2, s * 0.13 + 2), COFFEE)
    c.shape(ellipse(cx - w_top * 0.12, top - s * 0.02, w_top * 0.16, s * 0.035 + 0.8), (170, 116, 76), outline=False)


def size_pair(path, big_lit):
    c = Canvas()
    small = (68, 190, 46)
    big = (164, 190, 80)
    lit, ghost = (big, small) if big_lit else (small, big)
    g = Canvas()
    cup(g, *ghost)
    composite(c, g, 0.55, fade=0.62)
    cx, base, s = lit
    glow(c, ellipse(cx + s * 0.08, base - s * 0.55, s * 0.82 + 8, s * 0.7 + 10), (255, 236, 150), 0.8, spread=12)
    cup(c, *lit)
    # little sparkles beside the lit cup
    for (dx, dy, r) in [(-s * 0.85, -s * 0.95, 7), (s * 0.72, -s * 1.32, 5)]:
        x, y = cx + dx, base + dy
        c.shape(union(rrect(x, y, r * 0.6, r * 3, r * 0.3), rrect(x, y, r * 3, r * 0.6, r * 0.3)), (255, 250, 220), outline=False)
    c.save(path)


def kicsi(path):
    size_pair(path, big_lit=False)


def nagy(path):
    size_pair(path, big_lit=True)


# ── 4. uborka: pickled gherkins in a glass jar ──
PICKLE, PICKLE_D, PICKLE_L = (128, 138, 50), (92, 102, 36), (170, 176, 84)


def gherkin(c, x, y, rx, ry, ang):
    c.shape(ellipse(x, y, rx, ry, ang), PICKLE)
    a = np.radians(ang)
    ca, sa = np.cos(a), np.sin(a)
    # warts and wrinkles along the length
    for t in (-0.62, -0.3, 0.02, 0.34, 0.64):
        for side in (-0.5, 0.45):
            px = x + ca * t * rx - sa * side * ry
            py = y + sa * t * rx + ca * side * ry
            c.shape(circle(px, py, max(1.8, ry * 0.13)), PICKLE_D, outline=False)
    c.shape(ellipse(x - sa * (-0.42) * ry, y + ca * (-0.42) * ry, rx * 0.62, max(2, ry * 0.12), ang), PICKLE_L, outline=False)


def uborka(path):
    c = Canvas()
    jar = rrect(120, 140, 132, 150, 26)
    # brine and glass
    c.shape(jar, (214, 230, 206))
    c.shape(inter(jar, rrect(120, 152, 140, 130, 0)), (200, 214, 150), outline=False)
    # gherkins standing in the jar, a dill sprig
    inside = rrect(120, 140, 120, 138, 20)
    g = Canvas()
    for (x, y, rx, ry, ang) in [(84, 150, 52, 15, -80), (112, 146, 58, 16, -95), (142, 152, 52, 15, -84), (164, 150, 46, 13, -100)]:
        gherkin(g, x, y, rx, ry, ang)
    g.shape(seg(98, 110, 92, 200, 3), (96, 140, 70), outline=False)
    for k in range(5):
        g.shape(seg(96, 120 + k * 14, 86 - (k % 2) * 4, 112 + k * 14, 2.5), (96, 140, 70), outline=False)
    m = np.clip(-inside + 0.5, 0, 1)
    g.a *= m
    composite(c, g, 0.92)
    # glass shine and the brine line
    c.shape(inter(jar, rrect(120, 87, 140, 3, 0)), (170, 186, 120), outline=False)
    c.shape(rrect(70, 140, 9, 90, 4.5), (246, 250, 240), outline=False)
    c.shape(rrect(70, 196, 9, 12, 4.5), (246, 250, 240), outline=False)
    # outline the jar over its contents
    c.paint(np.clip(7.5 - np.abs(jar) + 0.5, 0, 1), OUTLINE)
    # the lid
    c.shape(rrect(120, 70, 112, 16, 5), (226, 170, 72))
    c.shape(rrect(120, 54, 120, 24, 7), (240, 192, 84))
    for k in range(7):
        c.shape(rrect(78 + k * 14, 54, 3, 14, 1.5), (214, 156, 60), outline=False)
    # two gherkins lying in front of the jar
    gherkin(c, 196, 196, 40, 15, -62)
    gherkin(c, 176, 214, 46, 16, -12)
    c.save(path)


# ── 5. pult: a café counter seen a little from above ──
def pult(path):
    c = Canvas()
    front = poly([(22, 128), (234, 128), (234, 210), (22, 210)])
    c.shape(front, TILE)
    # metro tiles in offset rows
    joint = (44, 98, 72)
    rows = 5
    for r in range(rows):
        y = 128 + (r + 1) * (82 / rows)
        if r < rows - 1:
            c.shape(inter(front, rrect(128, y, 240, 2.4, 0)), joint, outline=False)
        y0 = 128 + r * (82 / rows)
        for k in range(8):
            x = 22 + (k + (0.5 if r % 2 else 0)) * 30
            c.shape(inter(front, rrect(x, y0 + 82 / rows / 2, 2.4, 82 / rows, 0)), joint, outline=False)
        # a light glint on each row
        c.shape(inter(front, rrect(128, y0 + 4.5, 240, 2.2, 0)), (96, 160, 124), outline=False)
    c.paint(np.clip(7.5 - np.abs(front) + 0.5, 0, 1), OUTLINE)
    # kick plate
    c.shape(rrect(128, 216, 204, 14, 3), WOOD_D)
    # stone worktop: top surface in perspective plus its front edge
    c.shape(rrect(128, 124, 228, 14, 4), (200, 192, 176))
    c.shape(poly([(44, 76), (212, 76), (240, 118), (16, 118)]), STONE)
    c.shape(poly([(60, 84), (110, 84), (100, 92), (54, 92)]), (240, 236, 226), outline=False)
    # a till on the left
    c.shape(poly([(50, 84), (100, 84), (104, 106), (46, 106)]), (88, 92, 104))
    c.shape(poly([(62, 50), (100, 50), (94, 86), (56, 86)]), (70, 74, 86))
    c.shape(poly([(67, 56), (94, 56), (89, 79), (62, 79)]), (150, 210, 200), outline=False)
    for k in range(3):
        c.shape(rrect(62 + k * 13, 97, 9, 4, 1.5), LGREY, outline=False)
    # a cup on a saucer on the right
    c.shape(ellipse(170, 104, 30, 7), WHITE)
    c.shape(ring(186, 84, 7, 2.6), WHITE)
    c.shape(poly([(152, 70), (184, 70), (180, 100), (156, 100)]), WHITE)
    c.shape(ellipse(168, 70, 16, 4), COFFEE)
    for k, dx in enumerate((-8, 6)):
        c.shape(seg(168 + dx, 52 - k * 4, 170 + dx, 40 - k * 4, 4), (226, 226, 232), outline=False)
    c.save(path)


# ── 6. gyogyszertar: a pharmacy shopfront with a green cross sign ──
def gyogyszertar(path):
    c = Canvas()
    pgreen, pgreen_d = (70, 176, 100), (52, 140, 80)
    c.shape(rrect(128, 156, 188, 132, 4), CREAM)
    c.shape(rrect(128, 96, 204, 22, 5), pgreen_d)
    c.shape(rrect(128, 89, 196, 4, 2), (90, 196, 124), outline=False)
    # door: glass in a green frame
    c.shape(rrect(128, 186, 44, 72, 3), pgreen)
    c.shape(rrect(128, 184, 30, 58, 2), SKY)
    c.shape(seg(118, 196, 130, 176, 4), LWATER, outline=False)
    c.shape(rrect(146, 188, 4, 12, 2), BRASS, outline=False)
    # windows with little bottles on shelves
    for x in (64, 192):
        c.shape(rrect(x, 162, 44, 50, 3), SKY)
        c.shape(rrect(x, 166, 42, 3, 1), WHITE, outline=False)
        for k, col in enumerate([WHITE, (232, 150, 90), WHITE]):
            bx = x - 12 + k * 12
            c.shape(rrect(bx, 158, 8, 13, 2), col)
            c.shape(rrect(bx, 151, 5, 4, 1), pgreen_d, outline=False)
        c.shape(rrect(x, 182, 30, 3, 1), WHITE, outline=False)
    # the green cross sign above the door
    c.shape(rrect(128, 52, 64, 64, 12), WHITE)
    glow(c, union(rrect(128, 52, 16, 44, 3), rrect(128, 52, 44, 16, 3)), (150, 230, 170), 0.5, spread=6)
    c.shape(union(rrect(128, 52, 18, 46, 4), rrect(128, 52, 46, 18, 4)), pgreen)
    c.shape(rrect(128, 85, 10, 6, 2), DGREY, outline=False)
    c.save(path)


# ── 7. zebra: a pedestrian crossing on a street that runs into the distance, kerbs both sides ──
def zebra(path):
    c = Canvas()
    P = persp(y_h=72, y0=226, k=104)
    frame = poly([(22, 104), (234, 104), (234, 226), (22, 226)])
    Z0, Z1 = 1.0, 9.0
    c.shape(frame, LGREEN)
    for sx in (-1, 1):
        c.shape(inter(frame, quad(P, *sorted((sx * 1.0, sx * 1.45)), Z0 * 0.9, Z1)), STONE, outline=False)
    c.shape(inter(frame, quad(P, -1.0, 1.0, 0.9, Z1)), ASPHALT, outline=False)
    for sx in (-1, 1):  # kerb stones
        c.shape(inter(frame, quad(P, *sorted((sx * 1.0, sx * 1.1)), 0.9, Z1)), LGREY, outline=False)
    # the crossing: white bars side by side across the road
    za, zb = 1.25, 1.85
    n = 6
    for k in range(n):
        x0 = -0.86 + k * (1.72 / n) + 0.035
        x1 = x0 + 1.72 / n - 0.10
        c.shape(quad(P, x0, x1, za, zb), WHITE, outline=False)
    # dashed centre line beyond the crossing
    for (z0, z1) in [(2.4, 3.0), (3.7, 4.4), (5.5, 6.6)]:
        c.shape(quad(P, -0.035, 0.035, z0, z1), WHITE, outline=False)
    # outlines: the road edges and the frame
    for sx in (-1, 1):
        x = sx * 1.1
        a, b = P(x, 0.9), P(x, Z1)
        c.shape(inter(frame, seg(a[0], a[1], b[0], b[1], 3.2)), OUTLINE, outline=False)
        x = sx * 1.0
        a, b = P(x, 0.9), P(x, Z1)
        c.shape(inter(frame, seg(a[0], a[1], b[0], b[1], 2.0)), (150, 150, 158), outline=False)
    c.paint(np.clip(7.5 - np.abs(frame) + 0.5, 0, 1), OUTLINE)
    # two small trees for depth, like utca
    for (x, y, r) in [(44, 82, 20), (212, 82, 20)]:
        c.shape(rrect(x, y + 22, 8, 26, 3), BROWN)
        c.shape(circle(x, y, r), GREEN)
    c.save(path)


# ── 8. jarda: a pavement of square slabs running into the distance beside a kerb and the road ──
def jarda(path):
    c = Canvas()
    P = persp(y_h=78, y0=226, k=110, cx=128)
    frame = poly([(22, 106), (234, 106), (234, 226), (22, 226)])
    Z1 = 12.0
    c.shape(frame, LGREEN)
    xs0, xs1 = -1.25, 0.45
    road = inter(frame, quad(P, 0.62, 3.0, 0.8, Z1))
    c.shape(road, ASPHALT, outline=False)
    for (z0, z1) in [(0.8, 1.15), (1.6, 2.1), (2.8, 3.6), (4.8, 6.0)]:
        c.shape(inter(frame, quad(P, 1.55, 1.63, z0, z1)), WHITE, outline=False)
    c.shape(inter(frame, quad(P, xs0, xs1, 0.8, Z1)), (150, 140, 128), outline=False)
    # square slabs: 3 across, rows as deep as they are wide
    n = 3
    sw = (xs1 - xs0) / n
    gap = 0.03
    z = 0.8
    r = 0
    while z < Z1:
        for k in range(n):
            x0 = xs0 + k * sw
            col = STONE if (r + k) % 2 == 0 else (206, 198, 184)
            c.shape(inter(frame, quad(P, x0 + gap, x0 + sw - gap, z + gap, z + sw - gap)), col, outline=False)
        z += sw
        r += 1
    # the kerb: a light granite edge
    c.shape(inter(frame, quad(P, xs1, 0.62, 0.8, Z1)), (196, 198, 204), outline=False)
    for x in (xs0, xs1, 0.62):
        a, b = P(x, 0.8), P(x, Z1)
        c.shape(inter(frame, seg(a[0], a[1], b[0], b[1], 3.0)), OUTLINE, outline=False)
    c.paint(np.clip(7.5 - np.abs(frame) + 0.5, 0, 1), OUTLINE)
    # a small tree on the grass and a bush for scale
    c.shape(rrect(40, 116, 8, 28, 3), BROWN)
    c.shape(circle(40, 92, 20), GREEN)
    c.save(path)


# ── 9. kavezo: the café (green awning) with a cup sign and a little table with two chairs outside ──
def bistro_chair(c, x, y, face):
    """A small café chair seen from the side, facing +1 (right) or -1 (left); y = floor."""
    back_x = x - face * 15
    c.shape(seg(x + face * 14, y - 2, x + face * 14, y - 30, 6), WOOD_D)
    c.shape(seg(back_x, y - 2, back_x, y - 66, 7), WOOD_D)
    c.shape(rrect(x, y - 32, 40, 9, 3), WOOD)


def kavezo(path):
    c = Canvas()
    c.shape(rrect(128, 138, 196, 136, 6), (240, 230, 214))
    aw = poly([(30, 88), (226, 88), (240, 120), (16, 120)])
    c.shape(aw, DGREEN)
    for k in range(7):
        x = 30 + k * 28
        if k % 2:
            c.shape(inter(aw, poly([(x, 88), (x + 28, 88), (x + 30, 120), (x + 2, 120)])), CREAM, outline=False)
    # the sign above the awning: a white cup on a green board
    c.shape(rrect(128, 52, 92, 50, 10), DGREEN)
    c.shape(ring(144, 50, 7, 3), WHITE, outline=False)
    c.shape(poly([(110, 38), (142, 38), (138, 66), (114, 66)]), WHITE, outline=False)
    c.shape(rrect(126, 70, 44, 5, 2.5), WHITE, outline=False)
    for dx in (-6, 6):
        c.shape(seg(126 + dx, 22, 128 + dx, 30, 3), WHITE, outline=False)
    # window with warm light, door
    c.shape(rrect(78, 162, 72, 56, 3), WARM)
    c.shape(seg(56, 176, 72, 152, 5), (255, 236, 180), outline=False)
    c.shape(rrect(180, 168, 42, 80, 3), WOOD)
    c.shape(rrect(180, 150, 28, 30, 2), SKY)
    c.shape(circle(194, 176, 3.5), BRASS, outline=False)
    # pavement strip in front
    c.shape(rrect(128, 216, 236, 18, 6), STONE)
    # a round table with two chairs, in front of the window
    bistro_chair(c, 40, 222, 1)
    bistro_chair(c, 136, 222, -1)
    c.shape(seg(88, 220, 88, 176, 6), (70, 74, 84))
    c.shape(rrect(88, 222, 30, 7, 3), (70, 74, 84))
    c.shape(ellipse(88, 172, 28, 7), WHITE)
    c.shape(ellipse(88, 164, 8, 2.5), WHITE)
    c.shape(rrect(88, 158, 12, 11, 3), WHITE)
    c.save(path)


ALL = [szendvics, kavegep, kicsi, nagy, uborka, pult, gyogyszertar, zebra, jarda, kavezo]

if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    only = sys.argv[3].split(",") if len(sys.argv) > 3 and sys.argv[3] else None
    for f in ALL:
        if only and f.__name__ not in only:
            continue
        f(os.path.join(out, f.__name__ + ".png"))
    if len(sys.argv) > 2 and sys.argv[2]:
        extra = sys.argv[4].split(",") if len(sys.argv) > 4 and sys.argv[4] else []
        sheet([os.path.join(out, f.__name__ + ".png") for f in ALL] + extra, sys.argv[2], cols=4, cell=256)
    print("ok")
