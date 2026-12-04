# Card illustrations for the street, park and café place words (2026-12-04), in the same flat-cartoon style
# as draw_illustrations.py / _2.py (dark-brown outline, soft fills, transparent, 256 px). Until now these words
# showed white Material symbols (street, park) or no picture at all (café things) next to the colourful food
# pictures; the learner asked for one style everywhere.
# Run with Blender's bundled python (has numpy):
#   "C:/Program Files/Blender Foundation/Blender 5.0/5.0/python/bin/python.exe" -I draw_illustrations_3.py <outdir> [sheet.png]
import os, sys, struct, zlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from draw_illustrations import Canvas, circle, ellipse, rrect, union, inter, OUTLINE, xx, yy, S, OUT  # noqa: E402
from draw_illustrations_2 import poly, ring, erase, WOOD, WOOD_D, WHITE, CREAM, WARM  # noqa: E402

GREEN, DGREEN, LGREEN = (126, 186, 92), (84, 146, 72), (170, 214, 120)
SKY, WATER, LWATER = (150, 204, 236), (96, 168, 222), (188, 226, 246)
RED, DRED = (226, 86, 72), (176, 60, 52)
YELLOW, ORANGE = (252, 208, 84), (242, 152, 64)
GREY, DGREY, LGREY = (176, 178, 184), (112, 114, 122), (218, 220, 224)
TYRE = (72, 72, 80)
BROWN, TAN = (150, 100, 62), (214, 156, 96)
PINK, DPINK = (244, 156, 176), (226, 104, 136)
BLUE, NAVY = (84, 132, 204), (64, 86, 130)
SKIN, HAIR = (240, 196, 160), (110, 72, 46)
TERRA = (206, 112, 72)
MUSTARD = (214, 168, 64)
TILE = (60, 124, 92)
STONE = (222, 216, 202)
BRASS = (212, 160, 84)


def seg(x0, y0, x1, y1, w):
    """A rounded bar from (x0, y0) to (x1, y1), w wide."""
    L = float(np.hypot(x1 - x0, y1 - y0))
    ang = float(np.degrees(np.arctan2(y1 - y0, x1 - x0)))
    return rrect((x0 + x1) / 2, (y0 + y1) / 2, L + w, w, w / 2, ang)


def wheel(c, x, y, r):
    c.shape(circle(x, y, r), TYRE)
    c.shape(circle(x, y, r * 0.45), LGREY)


def ground(c, cx=128, cy=214, rx=104, ry=18, col=LGREEN):
    c.shape(ellipse(cx, cy, rx, ry), col)


# ── street ──
def utca(path):
    c = Canvas()
    c.shape(poly([(22, 120), (234, 120), (234, 226), (22, 226)]), LGREEN)
    c.shape(poly([(112, 120), (144, 120), (226, 226), (30, 226)]), GREY)
    for (y, w, h) in [(132, 5, 10), (156, 7, 16), (190, 9, 24)]:
        c.shape(rrect(128, y, w, h, 2), WHITE, outline=False)
    for (x, y, r) in [(48, 98, 24), (208, 98, 24)]:
        c.shape(rrect(x, y + 26, 8, 30, 3), BROWN)
        c.shape(circle(x, y, r), GREEN)
    c.save(path)


def jarda(path):
    c = Canvas()
    c.shape(poly([(28, 186), (228, 186), (228, 206), (28, 206)]), GREY)  # the kerb
    for row in range(3):
        for col in range(4):
            x = 52 + col * 50 + (25 if row % 2 else 0) - 12
            y = 72 + row * 40
            if x > 220:
                continue
            c.shape(rrect(x, y, 46, 36, 4), STONE if (row + col) % 2 else (204, 196, 182))
    c.save(path)


def bolt(path):
    c = Canvas()
    c.shape(rrect(128, 150, 180, 128, 6), CREAM)
    c.shape(rrect(84, 168, 64, 70, 3), SKY)
    c.shape(rrect(170, 172, 44, 84, 3), WOOD)
    c.shape(circle(184, 176, 3.5), BRASS, outline=False)
    aw = poly([(30, 70), (226, 70), (240, 110), (16, 110)])
    c.shape(aw, RED)
    for k in range(7):
        x = 30 + k * 28
        if k % 2:
            c.shape(inter(aw, poly([(x, 70), (x + 28, 70), (x + 30, 110), (x + 2, 110)])), WHITE, outline=False)
    for k in range(7):
        c.shape(circle(30 + k * 32, 112, 14), RED if k % 2 == 0 else WHITE)
    c.save(path)


def busz(path):
    c = Canvas()
    c.shape(rrect(128, 132, 216, 104, 16), (66, 132, 214))
    c.shape(rrect(128, 166, 216, 14, 0), WHITE, outline=False)
    for x in (52, 92, 132, 172):
        c.shape(rrect(x, 112, 32, 34, 5), SKY)
    c.shape(rrect(212, 128, 22, 66, 5), SKY)
    wheel(c, 70, 186, 20)
    wheel(c, 186, 186, 20)
    c.save(path)


def villamos(path):
    c = Canvas()
    c.shape(seg(110, 30, 140, 62, 4), DGREY)
    c.shape(seg(146, 30, 116, 62, 4), DGREY)
    c.shape(rrect(128, 30, 72, 5, 2), DGREY)
    c.shape(rrect(128, 132, 220, 110, 20), YELLOW)
    c.shape(rrect(128, 96, 220, 8, 0), (236, 180, 60), outline=False)
    for x in (48, 92, 136, 180):
        c.shape(rrect(x, 124, 32, 38, 6), SKY)
    c.shape(rrect(222, 128, 10, 40, 4), SKY, outline=False)
    for x in (62, 90, 166, 194):
        wheel(c, x, 192, 11)
    c.save(path)


def megallo(path):
    c = Canvas()
    c.shape(rrect(128, 150, 12, 150, 5), GREY)
    c.shape(ellipse(128, 226, 34, 8), DGREY)
    c.shape(circle(128, 72, 52), (64, 150, 96))
    c.shape(circle(128, 72, 40), WHITE)
    # a small tram on the sign
    c.shape(rrect(128, 74, 44, 28, 7), YELLOW)
    c.shape(rrect(116, 70, 12, 10, 2), SKY, outline=False)
    c.shape(rrect(140, 70, 12, 10, 2), SKY, outline=False)
    c.shape(rrect(128, 54, 18, 3, 1), DGREY, outline=False)
    c.save(path)


def lampa(path):
    c = Canvas()
    c.shape(rrect(128, 204, 12, 60, 5), DGREY)
    c.shape(rrect(128, 104, 74, 176, 18), (70, 74, 84))
    for (y, col) in [(52, RED), (104, YELLOW), (156, (92, 200, 110))]:
        c.shape(circle(128, y, 22), col)
        c.shape(circle(120, y - 8, 6), WHITE, outline=False)
    c.save(path)


def car_body(c, col):
    c.shape(union(rrect(128, 150, 216, 56, 20), poly([(66, 128), (96, 86), (170, 86), (200, 128)])), col)
    c.shape(poly([(80, 126), (102, 96), (128, 96), (128, 126)]), SKY)
    c.shape(poly([(138, 126), (138, 96), (164, 96), (186, 126)]), SKY)
    c.shape(rrect(30, 146, 10, 14, 3), YELLOW, outline=False)
    wheel(c, 72, 180, 22)
    wheel(c, 186, 180, 22)


def auto(path):
    c = Canvas()
    car_body(c, RED)
    c.save(path)


def bicikli(path):
    c = Canvas()
    for x in (66, 190):
        c.shape(ring(x, 164, 44, 5), TYRE, outline=False)
        c.shape(circle(x, 164, 6), DGREY, outline=False)
    col = (52, 160, 170)
    for (a, b) in [((66, 164), (112, 166)), ((112, 166), (150, 104)), ((66, 164), (100, 104)), ((100, 104), (154, 104)),
                   ((112, 166), (100, 104)), ((150, 104), (190, 164)), ((150, 104), (144, 80))]:
        c.shape(seg(a[0], a[1], b[0], b[1], 8), col)
    c.shape(rrect(96, 94, 30, 9, 4), (70, 60, 56))
    c.shape(seg(132, 80, 160, 76, 7), DGREY)
    c.shape(circle(112, 166, 9), DGREY)
    c.save(path)


def taxi(path):
    c = Canvas()
    c.shape(rrect(133, 74, 50, 18, 5), WHITE)
    for k in range(5):
        c.shape(rrect(113 + k * 10, 74, 6, 6, 1), (50, 50, 56) if k % 2 == 0 else YELLOW, outline=False)
    car_body(c, YELLOW)
    c.save(path)


def posta(path):
    c = Canvas()
    c.shape(poly([(128, 34), (230, 92), (26, 92)]), (90, 140, 96))
    c.shape(rrect(128, 156, 188, 132, 4), CREAM)
    c.shape(rrect(128, 186, 40, 72, 3), WOOD)
    c.shape(rrect(64, 160, 36, 40, 3), SKY)
    c.shape(rrect(192, 160, 36, 40, 3), SKY)
    # the envelope sign
    c.shape(rrect(128, 112, 64, 40, 4), (226, 70, 60))
    c.shape(seg(100, 98, 128, 118, 5), WHITE)
    c.shape(seg(156, 98, 128, 118, 5), WHITE)
    c.save(path)


def gyogyszertar(path):
    c = Canvas()
    c.shape(rrect(128, 128, 176, 176, 30), WHITE)
    c.shape(union(rrect(128, 128, 48, 130, 8), rrect(128, 128, 130, 48, 8)), (70, 176, 100))
    c.save(path)


# ── park ──
def fa(path):
    c = Canvas()
    ground(c)
    c.shape(union(rrect(128, 176, 30, 80, 8), seg(128, 160, 158, 132, 12)), BROWN)
    crown = union(circle(128, 86, 58), circle(80, 116, 42), circle(176, 116, 42), circle(128, 128, 46))
    c.shape(crown, GREEN)
    for (x, y, r) in [(104, 70, 14), (150, 96, 11), (90, 116, 9)]:
        c.shape(circle(x, y, r), LGREEN, outline=False)
    c.save(path)


def virag(path):
    c = Canvas()
    c.shape(rrect(128, 176, 10, 110, 5), DGREEN)
    c.shape(ellipse(104, 176, 26, 11, -30), GREEN)
    c.shape(ellipse(152, 194, 26, 11, 30), GREEN)
    for k in range(6):
        a = k * np.pi / 3
        c.shape(circle(128 + np.cos(a) * 34, 88 + np.sin(a) * 34, 26), PINK)
    c.shape(circle(128, 88, 24), YELLOW)
    c.save(path)


def fu(path):
    c = Canvas()
    ground(c, ry=16, col=(150, 110, 70))
    for k in range(9):
        x = 52 + k * 19
        h = 70 + (k * 37 % 5) * 16
        lean = ((k * 53) % 7 - 3) * 6
        c.shape(poly([(x - 9, 214), (x + lean, 214 - h), (x + 9, 214)]), GREEN if k % 2 else DGREEN)
    c.save(path)


def pad(path):
    c = Canvas()
    for x in (60, 196):
        c.shape(rrect(x, 176, 12, 70, 4), DGREY)
    for y in (66, 96):
        c.shape(rrect(128, y, 200, 22, 6), WOOD)
    c.shape(rrect(128, 140, 216, 22, 6), WOOD)
    c.shape(rrect(128, 166, 210, 18, 6), WOOD_D)
    for x in (66, 190):
        c.shape(rrect(x, 110, 10, 64, 4), DGREY, outline=False)
    c.save(path)


def szokokut(path):
    c = Canvas()
    for (x0, x1) in [(128, 70), (128, 186)]:
        for k in range(10):
            t0, t1 = k / 10, (k + 1) / 10
            px = lambda t: 128 + (x1 - 128) * t
            py = lambda t: 70 - 120 * t + 150 * t * t
            c.shape(seg(px(t0), py(t0), px(t1), py(t1), 9), LWATER, outline=False)
    c.shape(rrect(128, 62, 12, 70, 5), LWATER, outline=False)
    c.shape(rrect(128, 154, 26, 50, 6), STONE)
    c.shape(ellipse(128, 186, 104, 30), STONE)
    c.shape(ellipse(128, 176, 88, 18), WATER)
    c.shape(ellipse(128, 128, 40, 10), STONE)
    for (x, y) in [(84, 120), (176, 116), (100, 150), (160, 152)]:
        c.shape(circle(x, y, 5), LWATER)
    c.save(path)


def kutya(path):
    c = Canvas()
    c.shape(seg(186, 182, 214, 140, 14), TAN)  # tail
    c.shape(ellipse(150, 176, 62, 46), TAN)
    c.shape(ellipse(118, 196, 26, 16), TAN)
    c.shape(circle(98, 104, 50), TAN)
    c.shape(ellipse(56, 104, 18, 36, 15), BROWN)
    c.shape(ellipse(140, 100, 18, 36, -15), BROWN)
    c.shape(ellipse(96, 128, 26, 18), CREAM)
    c.shape(ellipse(96, 118, 10, 7), (60, 44, 40), outline=False)
    for x in (80, 114):
        c.shape(circle(x, 94, 6), (60, 44, 40), outline=False)
    c.shape(rrect(102, 152, 52, 9, 4), RED)
    c.save(path)


def madar(path):
    c = Canvas()
    c.shape(seg(110, 196, 104, 222, 5), ORANGE)
    c.shape(seg(140, 196, 146, 222, 5), ORANGE)
    c.shape(poly([(46, 120), (84, 100), (84, 140)]), BLUE)  # tail
    c.shape(ellipse(128, 148, 66, 56), BLUE)
    c.shape(ellipse(142, 166, 40, 28), LWATER, outline=False)
    c.shape(circle(170, 96, 36), BLUE)
    c.shape(poly([(200, 92), (228, 100), (200, 108)]), ORANGE)
    c.shape(ellipse(116, 140, 36, 22, -15), NAVY)
    c.shape(circle(180, 88, 6), (40, 36, 40), outline=False)
    c.shape(circle(182, 86, 2), WHITE, outline=False)
    c.save(path)


def to(path):
    c = Canvas()
    c.shape(ellipse(128, 150, 112, 64), LGREEN)
    c.shape(ellipse(128, 154, 92, 46), WATER)
    for (x, y, w) in [(98, 140, 34), (152, 160, 40), (120, 176, 26)]:
        c.shape(rrect(x, y, w, 6, 3), LWATER, outline=False)
    for x in (40, 52, 214):
        c.shape(rrect(x, 108, 6, 50, 3), DGREEN)
        c.shape(ellipse(x, 82, 6, 14), BROWN)
    c.save(path)


def jatszoter(path):
    c = Canvas()
    ground(c, cy=216, ry=14)
    for x in (64, 104):
        c.shape(rrect(x, 150, 9, 128, 4), BLUE)
    for y in (110, 140, 170, 200):
        c.shape(rrect(84, y, 40, 7, 3), BLUE, outline=False)
    c.shape(rrect(96, 86, 72, 12, 4), YELLOW)
    c.shape(seg(124, 92, 222, 200, 22), RED)
    c.shape(seg(124, 84, 214, 186, 5), DRED)
    c.save(path)


def hinta(path):
    c = Canvas()
    ground(c, cy=218, ry=12)
    c.shape(seg(44, 210, 76, 48, 12), WOOD)
    c.shape(seg(212, 210, 180, 48, 12), WOOD)
    c.shape(rrect(128, 46, 172, 14, 6), WOOD_D)
    for x in (104, 152):
        c.shape(rrect(x, 110, 4, 118, 2), DGREY, outline=False)
    c.shape(rrect(128, 172, 66, 14, 5), RED)
    c.save(path)


def labda(path):
    c = Canvas()
    ball = circle(128, 128, 92)
    c.shape(ball, WHITE)
    for k, col in enumerate([RED, YELLOW, BLUE]):
        a0 = np.radians(-90 + k * 120 - 30)
        a1 = a0 + np.radians(60)
        p = [(128, 128), (128 + 160 * np.cos(a0), 128 + 160 * np.sin(a0)), (128 + 160 * np.cos(a1), 128 + 160 * np.sin(a1))]
        c.shape(inter(circle(128, 128, 88), poly(p)), col, outline=False)
    c.shape(circle(128, 128, 14), WHITE)
    c.shape(ellipse(96, 84, 20, 10, -35), WHITE, outline=False)
    c.save(path)


def osveny(path):
    c = Canvas()
    c.shape(ellipse(128, 140, 116, 88), LGREEN)
    for (x, y, rx, ry) in [(150, 214, 34, 14), (116, 186, 30, 12), (140, 160, 26, 11), (114, 138, 22, 9), (134, 118, 18, 8), (118, 100, 14, 6), (130, 86, 11, 5)]:
        c.shape(ellipse(x, y, rx, ry), STONE)
    for (x, y) in [(50, 120), (200, 140), (66, 176)]:
        c.shape(circle(x, y, 14), GREEN)
    c.save(path)


# ── the café's things ──
def szek(path):
    c = Canvas()
    for x in (82, 174):
        c.shape(rrect(x, 186, 12, 72, 4), WOOD_D)
    c.shape(rrect(84, 92, 14, 108, 5), WOOD_D)
    c.shape(rrect(172, 92, 14, 108, 5), WOOD_D)
    for y in (56, 86):
        c.shape(rrect(128, y, 100, 16, 5), WOOD)
    c.shape(rrect(128, 148, 124, 24, 7), WOOD)
    c.save(path)


def barszek(path):
    c = Canvas()
    c.shape(seg(96, 90, 70, 226, 9), DGREY)
    c.shape(seg(160, 90, 186, 226, 9), DGREY)
    c.shape(rrect(128, 178, 108, 8, 4), DGREY)
    c.shape(rrect(128, 92, 16, 30, 4), DGREY)
    c.shape(ellipse(128, 76, 66, 16), (184, 112, 62))
    c.shape(ellipse(128, 66, 66, 18), (206, 136, 78))
    c.save(path)


def kanape(path):
    c = Canvas()
    for x in (52, 204):
        c.shape(rrect(x, 196, 10, 22, 3), WOOD_D)
    c.shape(rrect(128, 98, 168, 70, 22), MUSTARD)
    c.shape(rrect(128, 160, 196, 56, 14), MUSTARD)
    c.shape(rrect(88, 138, 74, 34, 12), (232, 192, 96))
    c.shape(rrect(168, 138, 74, 34, 12), (232, 192, 96))
    for x in (34, 222):
        c.shape(rrect(x, 140, 36, 86, 16), (196, 148, 52))
    c.shape(rrect(84, 96, 34, 30, 8, -10), (126, 160, 120))
    c.save(path)


def dohanyzoasztal(path):
    c = Canvas()
    for x in (64, 192):
        c.shape(seg(x, 150, x + (-10 if x < 128 else 10), 210, 10), WOOD_D)
    c.shape(ellipse(128, 156, 104, 26), WOOD_D)
    c.shape(ellipse(128, 146, 104, 26), WOOD)
    c.shape(ring(166, 118, 9, 3), WHITE)
    c.shape(ellipse(150, 136, 26, 7), WHITE)
    c.shape(rrect(150, 120, 30, 26, 6), WHITE)
    c.shape(ellipse(150, 108, 15, 4), (120, 76, 46), outline=False)
    c.save(path)


def szonyeg(path):
    c = Canvas()
    rug = poly([(70, 84), (186, 84), (232, 190), (24, 190)])
    for k in range(12):
        x0 = 72 + k * 10
        c.shape(rrect(x0 + (k - 6) * 0.0, 76, 3, 14, 1), CREAM, outline=False)
        c.shape(rrect(30 + k * 18, 200, 3, 16, 1), CREAM, outline=False)
    c.shape(rug, (196, 84, 74))
    c.shape(poly([(86, 98), (170, 98), (204, 176), (52, 176)]), (232, 196, 140), outline=False)
    c.shape(poly([(102, 112), (154, 112), (176, 162), (80, 162)]), (70, 110, 150), outline=False)
    c.shape(ellipse(128, 137, 22, 12), (232, 196, 140), outline=False)
    c.save(path)


def noveny(path):
    c = Canvas()
    for (ang, L, col) in [(-60, 70, GREEN), (-100, 82, DGREEN), (-130, 70, GREEN), (-80, 90, LGREEN), (-30, 60, DGREEN), (-150, 60, DGREEN)]:
        a = np.radians(ang)
        x, y = 128 + np.cos(a) * L * 0.6, 140 + np.sin(a) * L * 0.6
        c.shape(ellipse(x, y, L * 0.55, 18, ang), col)
    c.shape(poly([(78, 140), (178, 140), (164, 222), (92, 222)]), TERRA)
    c.shape(rrect(128, 144, 112, 18, 5), (226, 132, 90))
    c.save(path)


def olajfa(path):
    c = Canvas()
    c.shape(seg(128, 180, 118, 110, 12), BROWN)
    c.shape(seg(122, 130, 156, 96, 8), BROWN)
    for (x, y, r) in [(92, 84, 30), (128, 64, 34), (166, 80, 30), (110, 110, 26), (156, 112, 24)]:
        c.shape(circle(x, y, r), (150, 172, 122))
    for (x, y) in [(96, 76), (138, 54), (170, 90), (116, 112), (150, 72)]:
        c.shape(ellipse(x, y, 5, 7), (84, 96, 60), outline=False)
    c.shape(poly([(84, 168), (172, 168), (160, 226), (96, 226)]), TERRA)
    c.shape(rrect(128, 172, 98, 16, 5), (226, 132, 90))
    c.save(path)


def lampa_benti(path):
    c = Canvas()
    c.shape(rrect(128, 40, 5, 80, 2), DGREY, outline=False)
    c.shape(circle(128, 168, 26), (255, 236, 170))
    c.shape(union(poly([(104, 84), (152, 84), (210, 160), (46, 160)]), rrect(128, 84, 48, 16, 6)), (200, 120, 70))
    c.shape(rrect(128, 158, 168, 8, 3), (170, 96, 54), outline=False)
    for (x0, y0, x1, y1) in [(70, 196, 56, 214), (186, 196, 200, 214), (128, 206, 128, 228)]:
        c.shape(seg(x0, y0, x1, y1, 5), WARM, outline=False)
    c.save(path)


def villanykorte(path):
    c = Canvas()
    c.shape(union(circle(128, 100, 62), poly([(96, 140), (160, 140), (148, 176), (108, 176)])), (255, 228, 140))
    c.shape(circle(108, 78, 16), (255, 248, 214), outline=False)
    c.shape(seg(112, 150, 122, 118, 3), BRASS)
    c.shape(seg(144, 150, 134, 118, 3), BRASS)
    c.shape(rrect(128, 116, 20, 6, 3), BRASS, outline=False)
    for k in range(3):
        c.shape(rrect(128, 186 + k * 13, 46 - k * 3, 12, 5), GREY)
    c.shape(rrect(128, 222, 18, 10, 4), DGREY)
    c.save(path)


def ablak(path):
    c = Canvas()
    c.shape(rrect(128, 124, 176, 196, 8), WOOD)
    for (x, y) in [(88, 78), (168, 78), (88, 164), (168, 164)]:
        c.shape(rrect(x, y, 64, 70, 3), SKY)
        c.shape(seg(x - 18, y + 10, x + 6, y - 14, 6), LWATER, outline=False)
    c.shape(rrect(128, 228, 196, 14, 4), WOOD_D)
    c.save(path)


def ajto(path):
    c = Canvas()
    c.shape(rrect(128, 134, 140, 216, 8), WOOD_D)
    c.shape(rrect(128, 140, 116, 196, 4), WOOD)
    c.shape(rrect(128, 86, 84, 60, 6), SKY)
    c.shape(rrect(128, 178, 84, 72, 6), (196, 140, 88))
    c.shape(circle(170, 140, 7), BRASS)
    c.save(path)


def labtorlo(path):
    c = Canvas()
    mat = poly([(60, 96), (196, 96), (228, 180), (28, 180)])
    c.shape(mat, (150, 104, 66))
    for k in range(9):
        c.shape(inter(mat, rrect(128, 104 + k * 9, 240, 3, 1)), (120, 80, 48), outline=False)
    c.shape(poly([(92, 116), (164, 116), (180, 160), (76, 160)]), (186, 140, 90), outline=False)
    c.save(path)


def polc(path):
    c = Canvas()
    c.shape(rrect(128, 156, 216, 16, 4), WOOD)
    for x in (60, 196):
        c.shape(poly([(x - 6, 164), (x + 6, 164), (x + 6, 210), (x - 6, 176)]), DGREY)
    c.shape(rrect(64, 122, 34, 52, 6), (186, 222, 214))
    c.shape(rrect(64, 94, 38, 10, 3), BRASS)
    c.shape(poly([(110, 126), (146, 126), (140, 148), (116, 148)]), TERRA)
    for (ang, col) in [(-60, GREEN), (-120, DGREEN), (-90, LGREEN)]:
        a = np.radians(ang)
        c.shape(ellipse(128 + np.cos(a) * 20, 126 + np.sin(a) * 20, 22, 9, ang), col)
    for k, col in enumerate([RED, BLUE, YELLOW]):
        c.shape(rrect(176 + k * 14, 116, 12, 64, 2), col)
    c.save(path)


def kavegep(path):
    c = Canvas()
    c.shape(rrect(128, 200, 196, 20, 6), DGREY)
    c.shape(rrect(128, 120, 180, 140, 18), (212, 64, 52))
    c.shape(rrect(128, 66, 140, 14, 5), LGREY)
    for x in (98, 128, 158):
        c.shape(rrect(x, 48, 20, 22, 4), WHITE)
    c.shape(circle(78, 110, 16), LGREY)
    c.shape(circle(178, 110, 16), LGREY)
    c.shape(rrect(128, 140, 30, 18, 5), LGREY)
    c.shape(rrect(170, 146, 60, 10, 5), (60, 56, 56))
    c.shape(rrect(128, 176, 30, 22, 6), WHITE)
    c.shape(rrect(128, 132, 196, 8, 3), (180, 50, 44), outline=False)
    c.save(path)


def pult(path):
    c = Canvas()
    c.shape(rrect(128, 156, 216, 116, 6), TILE)
    for k in range(1, 9):
        c.shape(rrect(20 + k * 24, 160, 3, 104, 1), (90, 156, 120), outline=False)
    c.shape(rrect(128, 92, 236, 22, 6), STONE)
    c.shape(rrect(128, 218, 216, 10, 3), WOOD_D)
    c.save(path)


def vitrin(path):
    c = Canvas()
    c.shape(rrect(128, 190, 212, 48, 6), WOOD)
    c.shape(rrect(128, 120, 204, 104, 8), (214, 236, 246))
    c.shape(rrect(128, 132, 196, 6, 2), LGREY, outline=False)
    for (x, col) in [(70, PINK), (128, (150, 96, 60)), (184, YELLOW)]:
        c.shape(rrect(x, 110, 40, 26, 6), col)
        c.shape(rrect(x, 100, 40, 8, 4), CREAM, outline=False)
    c.shape(seg(44, 160, 84, 76, 6), WHITE, outline=False)
    c.save(path)


def croissant(path):
    c = Canvas()
    # a crescent: fat in the middle, thin curled tips, along an arc (centre below)
    parts = [(-62, 14), (-40, 24), (-14, 34), (14, 34), (40, 24), (62, 14)]
    for (deg, r) in parts:
        a = np.radians(deg)
        x, y = 128 + np.sin(a) * 92, 196 - np.cos(a) * 92
        c.shape(ellipse(x, y, r * 0.95, r * 1.25, deg), (226, 162, 80))
    for (deg, r) in parts[1:5]:
        a = np.radians(deg)
        x, y = 128 + np.sin(a) * 92, 196 - np.cos(a) * 92
        c.shape(ellipse(x - np.sin(a) * 4, y - 8, r * 0.45, r * 0.3, deg), (248, 206, 128), outline=False)
    c.save(path)


def etlap(path):
    c = Canvas()
    c.shape(rrect(128, 128, 192, 200, 10), WOOD)
    c.shape(rrect(128, 128, 164, 172, 4), (62, 76, 68))
    c.shape(rrect(128, 66, 80, 10, 4), WHITE, outline=False)
    for k in range(5):
        y = 98 + k * 24
        c.shape(rrect(102, y, 70, 6, 3), (232, 232, 222), outline=False)
        c.shape(rrect(178, y, 26, 6, 3), (232, 232, 222), outline=False)
    c.save(path)


def neonfelirat(path):
    c = Canvas()
    c.shape(rrect(128, 128, 216, 168, 12), WHITE)
    for k in range(1, 4):
        c.shape(rrect(128, 44 + k * 42, 216, 2, 1), LGREY, outline=False)
    glow = (255, 160, 176)
    tube = (255, 70, 100)
    cup = union(np.abs(rrect(118, 136, 84, 70, 16)) - 4 * 4, np.abs(circle(170, 132, 18)) - 4 * 4)
    c.paint(np.clip(-cup / 12 + 2.5, 0, 1), glow, 0.6)
    c.shape(cup, tube, outline=False)
    for x in (100, 118, 136):
        c.shape(seg(x, 88, x + 6, 70, 6), tube, outline=False)
    c.save(path)


def tanyer(path):
    c = Canvas()
    c.shape(ellipse(128, 136, 108, 70), WHITE)
    c.shape(ellipse(128, 136, 74, 46), (238, 238, 234))
    c.shape(ellipse(128, 136, 74, 46), (238, 238, 234))
    c.shape(ellipse(96, 112, 24, 8, -20), WHITE, outline=False)
    c.save(path)


def papirpohar(path):
    c = Canvas()
    c.shape(poly([(76, 64), (180, 64), (164, 222), (92, 222)]), WHITE)
    c.shape(inter(poly([(76, 64), (180, 64), (164, 222), (92, 222)]), rrect(128, 140, 200, 56, 0)), (176, 120, 72))
    c.shape(rrect(128, 58, 120, 22, 8), (236, 234, 230))
    c.shape(rrect(128, 42, 84, 14, 6), (236, 234, 230))
    c.save(path)


def kancso(path):
    c = Canvas()
    c.shape(ring(184, 134, 30, 7), GREY)
    c.shape(union(poly([(80, 70), (172, 70), (184, 214), (68, 214)]), poly([(60, 60), (96, 70), (96, 96)])), LGREY)
    c.shape(seg(96, 100, 112, 196, 10), WHITE, outline=False)
    c.shape(ellipse(128, 70, 46, 9), GREY)
    c.save(path)


def csipesz(path):
    c = Canvas()
    c.shape(ring(128, 52, 18, 5), GREY)
    c.shape(seg(118, 62, 70, 206, 14), LGREY)
    c.shape(seg(138, 62, 186, 206, 14), LGREY)
    for x in (70, 186):
        c.shape(ellipse(x, 214, 18, 12), GREY)
    c.save(path)


def vagodeszka(path):
    c = Canvas()
    board = union(rrect(116, 140, 180, 140, 22), rrect(222, 140, 50, 40, 16))
    c.shape(board, WOOD)
    erase(c, circle(230, 140, 9))
    for k in range(3):
        c.shape(rrect(116, 108 + k * 30, 140, 3, 1), WOOD_D, outline=False)
    c.shape(ellipse(110, 140, 44, 30), (226, 172, 98))
    c.shape(ellipse(110, 134, 36, 22), (250, 226, 176), outline=False)
    c.save(path)


def konyharuha(path):
    c = Canvas()
    c.shape(rrect(128, 30, 120, 12, 6), WOOD_D)
    towel = rrect(128, 132, 132, 184, 6)
    c.shape(towel, WHITE)
    for y in (78, 92, 178, 192):
        c.shape(inter(towel, rrect(128, y, 140, 7, 0)), RED, outline=False)
    c.shape(rrect(128, 44, 132, 14, 5), (234, 232, 226))
    c.save(path)


def kosar(path):
    c = Canvas()
    for (x, ang) in [(98, -20), (148, 15)]:
        c.shape(ellipse(x, 92, 26, 52, ang), (208, 146, 76))
        for k in (-1, 0, 1):
            c.shape(seg(x - 12 + k * 4, 80 + k * 18, x + 12 + k * 4, 72 + k * 18, 4), (176, 110, 54), outline=False)
    bowl = inter(ellipse(128, 120, 104, 96), rrect(128, 180, 240, 120, 0))
    c.shape(bowl, (204, 156, 92))
    for k in range(5):
        c.shape(inter(bowl, rrect(128, 136 + k * 18, 240, 4, 1)), (166, 116, 62), outline=False)
    c.shape(ellipse(128, 124, 104, 14), (226, 182, 116))
    c.save(path)


def kep(path):
    c = Canvas()
    c.shape(rrect(128, 128, 200, 160, 6), WOOD)
    inner = rrect(128, 128, 168, 128, 2)
    c.shape(inner, SKY)
    c.shape(inter(inner, circle(176, 92, 18)), YELLOW, outline=False)
    c.shape(inter(inner, ellipse(90, 200, 110, 70)), GREEN, outline=False)
    c.shape(inter(inner, ellipse(190, 210, 90, 60)), DGREEN, outline=False)
    c.save(path)


def plakat(path):
    c = Canvas()
    c.shape(rrect(128, 132, 156, 200, 4), CREAM)
    c.shape(rrect(128, 112, 64, 50, 10), (204, 120, 80))
    c.shape(ring(166, 110, 12, 4), (204, 120, 80))
    c.shape(ellipse(128, 142, 46, 8), (204, 120, 80))
    for k in range(3):
        c.shape(rrect(128, 176 + k * 14, 100 - k * 24, 6, 3), BROWN, outline=False)
    for (x, y, a) in [(60, 38, -30), (196, 38, 30)]:
        c.shape(rrect(x, y, 40, 14, 3, a), (240, 220, 160, ), outline=False)
    c.save(path)


def barista(path):
    c = Canvas()
    c.shape(union(rrect(128, 210, 168, 110, 40)), WHITE)
    c.shape(poly([(92, 166), (164, 166), (176, 256), (80, 256)]), (128, 84, 56))
    c.shape(rrect(128, 150, 30, 30, 8), SKIN)
    c.shape(circle(128, 96, 50), SKIN)
    c.shape(union(ellipse(128, 62, 54, 26), circle(86, 82, 16)), HAIR)
    for x in (110, 146):
        c.shape(circle(x, 100, 5), (60, 44, 40), outline=False)
    c.shape(inter(ring(128, 112, 18, 2.5), rrect(128, 126, 40, 16, 0)), (150, 80, 70), outline=False)
    c.save(path)


def kavezo(path):
    c = Canvas()
    c.shape(rrect(128, 150, 196, 140, 6), (240, 230, 214))
    c.shape(rrect(128, 72, 120, 26, 6), DGREEN)
    c.shape(rrect(128, 72, 80, 6, 3), CREAM, outline=False)
    aw = poly([(30, 100), (226, 100), (240, 132), (16, 132)])
    c.shape(aw, DGREEN)
    for k in range(7):
        x = 30 + k * 28
        if k % 2:
            c.shape(inter(aw, poly([(x, 100), (x + 28, 100), (x + 30, 132), (x + 2, 132)])), CREAM, outline=False)
    c.shape(rrect(84, 182, 64, 56, 3), WARM)
    c.shape(rrect(176, 184, 40, 76, 3), WOOD)
    c.shape(rrect(84, 190, 22, 16, 5), WHITE)
    c.save(path)


def haz(path):
    c = Canvas()
    c.shape(rrect(176, 58, 20, 44, 3), (180, 90, 70))
    c.shape(rrect(128, 158, 168, 120, 4), CREAM)
    c.shape(poly([(128, 34), (228, 104), (28, 104)]), RED)
    c.shape(rrect(128, 186, 36, 64, 3), WOOD)
    for x in (74, 182):
        c.shape(rrect(x, 150, 36, 36, 3), SKY)
    c.save(path)


def zebra(path):
    c = Canvas()
    c.shape(rrect(128, 128, 240, 132, 6), GREY)
    for y in (70, 186):
        c.shape(rrect(128, y, 240, 4, 2), WHITE, outline=False)
    for k in range(6):
        c.shape(rrect(43 + k * 34, 128, 20, 96, 3), WHITE)
    c.save(path)


def bokor(path):
    c = Canvas()
    ground(c, cy=208, ry=14)
    c.shape(union(circle(80, 160, 46), circle(128, 130, 56), circle(178, 160, 46), rrect(128, 186, 190, 40, 18)), GREEN)
    for (x, y, r) in [(110, 112, 14), (164, 150, 10), (72, 150, 9)]:
        c.shape(circle(x, y, r), LGREEN, outline=False)
    for (x, y) in [(96, 172), (140, 150), (184, 182), (126, 192)]:
        c.shape(circle(x, y, 6), RED)
    c.save(path)


ALL = [utca, jarda, bolt, busz, villamos, megallo, lampa, auto, bicikli, taxi, posta, gyogyszertar,
       fa, virag, fu, pad, szokokut, kutya, madar, to, jatszoter, hinta, labda, osveny,
       szek, barszek, kanape, dohanyzoasztal, szonyeg, noveny, olajfa, lampa_benti, villanykorte, ablak, ajto,
       labtorlo, polc, kavegep, pult, vitrin, croissant, etlap, neonfelirat, tanyer, papirpohar, kancso, csipesz,
       vagodeszka, konyharuha, kosar, kep, plakat, barista, kavezo, haz, zebra, bokor]


def read_png(path):
    """Minimal reader for the RGBA PNGs written by Canvas.save (filter 0) and simple 8-bit RGBA/RGB PNGs."""
    data = open(path, 'rb').read()
    pos, idat, w, h, ct = 8, b'', 0, 0, 6
    while pos < len(data):
        L = struct.unpack('>I', data[pos:pos + 4])[0]
        t = data[pos + 4:pos + 8]
        d = data[pos + 8:pos + 8 + L]
        if t == b'IHDR':
            w, h, _, ct = struct.unpack('>IIBB', d[:10])
        elif t == b'IDAT':
            idat += d
        pos += 12 + L
    raw = zlib.decompress(idat)
    bpp = 4 if ct == 6 else 3
    stride = w * bpp
    out = np.zeros((h, stride), np.uint8)
    prev = np.zeros(stride, np.int32)
    i = 0
    for y in range(h):
        f = raw[i]
        line = np.frombuffer(raw[i + 1:i + 1 + stride], np.uint8).astype(np.int32)
        i += 1 + stride
        cur = np.zeros(stride, np.int32)
        if f == 0:
            cur = line
        elif f == 2:
            cur = (line + prev) & 255
        else:
            for x in range(stride):
                a = cur[x - bpp] if x >= bpp else 0
                b = prev[x]
                cc = prev[x - bpp] if x >= bpp else 0
                if f == 1:
                    p = a
                elif f == 3:
                    p = (a + b) // 2
                else:
                    pa, pb, pc = abs(b - cc), abs(a - cc), abs(a + b - 2 * cc)
                    p = a if pa <= pb and pa <= pc else (b if pb <= pc else cc)
                cur[x] = (line[x] + p) & 255
        out[y] = cur
        prev = cur
    img = out.reshape(h, w, bpp)
    if bpp == 3:
        img = np.dstack([img, np.full((h, w), 255, np.uint8)])
    return img


def write_png(path, img):
    h, w = img.shape[:2]
    raw = b''.join(b'\x00' + img[y].tobytes() for y in range(h))

    def chunk(t, dd):
        return struct.pack('>I', len(dd)) + t + dd + struct.pack('>I', zlib.crc32(t + dd) & 0xffffffff)
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))
                           + chunk(b'IDAT', zlib.compress(raw, 6)) + chunk(b'IEND', b''))


def sheet(paths, out, cols=10, cell=128, bg=(92, 112, 140)):
    rows = (len(paths) + cols - 1) // cols
    img = np.zeros((rows * cell, cols * cell, 3), np.float32) + np.array(bg, np.float32)
    for k, p in enumerate(paths):
        a = read_png(p).astype(np.float32)
        a = a.reshape(cell, a.shape[0] // cell, cell, a.shape[1] // cell, 4).mean(axis=(1, 3))
        y, x = (k // cols) * cell, (k % cols) * cell
        al = a[..., 3:4] / 255
        img[y:y + cell, x:x + cell] = img[y:y + cell, x:x + cell] * (1 - al) + a[..., :3] * al
    write_png(out, np.clip(img, 0, 255).astype(np.uint8))


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    only = sys.argv[3].split(",") if len(sys.argv) > 3 and sys.argv[3] else None
    for f in ALL:
        if only and f.__name__ not in only:
            continue
        f(os.path.join(out, f.__name__ + ".png"))
    if len(sys.argv) > 2:
        existing = sys.argv[4].split(",") if len(sys.argv) > 4 else []
        sheet([os.path.join(out, f.__name__ + ".png") for f in ALL] + existing, sys.argv[2])
    print("ok")
