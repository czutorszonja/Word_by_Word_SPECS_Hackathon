# Devpost thumbnail (1280x853) and gallery (1620x1080, 3:2) for Word by Word.
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, "raw")
OUT = r"C:\LensProjects\Word_by_Word_SPECS_Hackhaton\devpost\gallery"
os.makedirs(OUT, exist_ok=True)
F = r"C:\Windows\Fonts"
def font(name, size): return ImageFont.truetype(os.path.join(F, name), size)
SERIF_B, SERIF_K = "GeorgiaPro-Bold.ttf", "GeorgiaPro-Black.ttf"
SANS, SANS_SB, SANS_B = "segoeui.ttf", "seguisb.ttf", "segoeuib.ttf"
GREEN_T, GREEN_B = (47, 107, 79), (31, 77, 56)
CREAM, CREAM2, MUSTARD, ESPRESSO, RED = (246, 241, 232), (226, 236, 228), (232, 190, 92), (58, 42, 34), (216, 72, 58)

def background(w, h, checker=True):
    im = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(im)
    for y in range(h):
        t = y / h; c = tuple(int(GREEN_T[i] * (1 - t) + GREEN_B[i] * t) for i in range(3)); d.line([(0, y), (w, y)], fill=c)
    if checker:
        s = h // 27; y0 = h - s
        for i in range(w // s + 1):
            d.rectangle([i * s, y0, i * s + s, h], fill=CREAM if i % 2 == 0 else (58, 58, 58))
    return im

def rounded(im, r):
    m = Image.new("L", im.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, im.size[0] - 1, im.size[1] - 1], r, fill=255)
    out = im.convert("RGBA"); out.putalpha(m); return out

def framed(canvas, img, box, r=34, border=10):
    """paste img scaled to fit box (x, y, w, h), with cream border, rounded corners and a soft shadow; returns rect."""
    x, y, w, h = box
    s = min(w / img.width, h / img.height); iw, ih = int(img.width * s), int(img.height * s)
    px, py = x + (w - iw) // 2, y + (h - ih) // 2
    sh = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([px - border + 14, py - border + 18, px + iw + border + 14, py + ih + border + 18], r + border, fill=(10, 30, 20, 140))
    sh = sh.filter(ImageFilter.GaussianBlur(18))
    canvas.alpha_composite(sh) if canvas.mode == "RGBA" else None
    base = canvas
    ImageDraw.Draw(base).rounded_rectangle([px - border, py - border, px + iw + border, py + ih + border], r + border, fill=CREAM)
    base.alpha_composite(rounded(img.resize((iw, ih), Image.LANCZOS), r), (px, py))
    return (px - border, py - border, iw + 2 * border, ih + 2 * border)

def wrap(d, text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: lines.append(cur); cur = wd
    if cur: lines.append(cur)
    return lines

def text_block(d, x, y, maxw, kicker, title, body, title_size=74, body_size=34, chip=None):
    if kicker:
        d.text((x, y), kicker.upper(), font=font(SANS_B, 24), fill=MUSTARD); y += 52
    ft = font(SERIF_B, title_size)
    for ln in wrap(d, title, ft, maxw): d.text((x, y), ln, font=ft, fill=CREAM); y += int(title_size * 1.12)
    y += 22
    fb = font(SANS, body_size)
    for para in body.split("\n"):
        for ln in wrap(d, para, fb, maxw): d.text((x, y), ln, font=fb, fill=CREAM2); y += int(body_size * 1.38)
        y += 12
    if chip:
        y += 16; fc = font(SANS_SB, 25); tw = d.textlength(chip, font=fc)
        d.rounded_rectangle([x, y, x + tw + 40, y + 50], 25, fill=None, outline=MUSTARD, width=3)
        d.text((x + 20, y + 9), chip, font=fc, fill=MUSTARD); y += 60
    return y

def load(name, crop=None):
    im = Image.open(os.path.join(R, name)).convert("RGB")
    return im.crop(crop) if crop else im

KICK = "Word by Word · Snap Spectacles"

def slide_one(fname, img, title, body, chip=None, kicker=KICK):
    W, Hh = 1620, 1080
    c = background(W, Hh).convert("RGBA"); d = ImageDraw.Draw(c)
    framed(c, img, (730, 40, 840, 960))
    text_block(d, 90, 0, 640, kicker, title, body, chip=chip) if False else None
    # vertically centre the text block
    tmp = Image.new("RGBA", (W, Hh)); hgt = text_block(ImageDraw.Draw(tmp), 0, 0, 600, kicker, title, body, chip=chip)
    text_block(d, 80, max(70, (Hh - 40 - hgt) // 2), 600, kicker, title, body, chip=chip)
    c.convert("RGB").save(os.path.join(OUT, fname), quality=92)

def slide_multi(fname, imgs, title, body, kicker=KICK, labels=None, img_h=640):
    W, Hh = 1620, 1080
    c = background(W, Hh).convert("RGBA"); d = ImageDraw.Draw(c)
    y = 70
    d.text((90, y), kicker.upper(), font=font(SANS_B, 24), fill=MUSTARD); y += 50
    ft = font(SERIF_B, 64); d.text((90, y), title, font=ft, fill=CREAM); y += 86
    fb = font(SANS, 31)
    for ln in wrap(d, body, fb, 1440): d.text((90, y), ln, font=fb, fill=CREAM2); y += 42
    y += 30
    n = len(imgs); gap = 44; avail_w = W - 180 - gap * (n - 1); avail_h = Hh - y - 80
    widths = [im.width * min(avail_h, img_h) / im.height for im in imgs]
    s = min(1.0, avail_w / sum(widths)); hh = int(min(avail_h, img_h) * s)
    total = sum(int(im.width * hh / im.height) for im in imgs) + gap * (n - 1)
    x = (W - total) // 2
    for i, im in enumerate(imgs):
        w = int(im.width * hh / im.height)
        framed(c, im, (x, y, w, hh), r=26, border=8)
        if labels:
            fl = font(SANS_SB, 26); tw = d.textlength(labels[i], font=fl)
            d.rounded_rectangle([x + w / 2 - tw / 2 - 18, y + hh + 18, x + w / 2 + tw / 2 + 18, y + hh + 60], 21, fill=MUSTARD)
            d.text((x + w / 2 - tw / 2, y + hh + 22), labels[i], font=fl, fill=ESPRESSO)
        x += w + gap
    c.convert("RGB").save(os.path.join(OUT, fname), quality=92)

# ---------- gallery ----------
slide_one("01_word_on_the_thing.png", load("p_37.png", (60, 380, 1420, 1480)),
    "The word sits on the thing",
    "Look at something and its name appears right beside it, in the language you're learning, with the meaning underneath.",
    chip="perec · pretzel")
slide_one("02_hear_it_save_it.png", load("p_87.png", (120, 330, 1400, 1430)),
    "Hear it. Save it.",
    "Tap a word to open its card. Listen plays a native speaker's recording, and Save keeps it in your own dictionary.")
slide_one("03_how_do_i_ask.png", load("p_95.png", (0, 300, 1480, 1420)),
    "How do I ask for it?",
    "From any word, one tap gives you the sentence to ask for it, with the meaning and the sound.",
    chip="Egy szendvicset kérek.")
slide_one("04_subtitles.png", load("p_106.5.png", (0, 150, 1480, 1686)),
    "Subtitles for the person in front of you",
    "What the barista says shows under his face, with the meaning. A suggested reply waits above him once he has finished.")
slide_one("05_build_a_sentence.png", load("p_127.png", (380, 160, 1480, 1300)),
    "Words become sentences",
    "Ask for ham, cheese and tomato, and the three fillings join into one sentence you can say.",
    chip="Kérek sonkát, sajtot és paradicsomot…")
slide_multi("06_palm_menu.png", [load("p_68.png", (0, 150, 1480, 1686)), load("p_165.png", (0, 150, 1480, 1686))],
    "The menu sits on your palm",
    "Raise your hand for Home, the language, sound and the menu. This came from feedback at the Specs pop-up in L.A., where I got my own pair.",
    labels=["On the palm", "The full menu"])
slide_one("07_practice.png", load("p_175.png", (40, 215, 1440, 1400)),
    "Practice while you wait",
    "A quick round of matching: today's words and their meanings, mixed with words saved on earlier visits. Words you get right come back over the next two weeks.")
def slide_saved():
    W, Hh = 1620, 1080
    c = background(W, Hh).convert("RGBA"); d = ImageDraw.Draw(c)
    big = load("p_190.5.png", (90, 300, 1400, 1440)); a = load("p_196.5.png", (90, 300, 1400, 1440)); b = load("p_202.5.png", (90, 300, 1400, 1440))
    framed(c, big, (590, 40, 690, 950), r=28, border=9)
    r1 = framed(c, a, (1310, 80, 270, 360), r=20, border=7); r2 = framed(c, b, (1310, 550, 270, 360), r=20, border=7)
    for (x, y, w, h), lab in [(r1, "By category"), (r2, "A to Z")]:
        fl = font(SANS_SB, 24); tw = d.textlength(lab, font=fl)
        d.rounded_rectangle([x + w / 2 - tw / 2 - 16, y + h + 12, x + w / 2 + tw / 2 + 16, y + h + 50], 19, fill=MUSTARD)
        d.text((x + w / 2 - tw / 2, y + h + 15), lab, font=fl, fill=ESPRESSO)
    tmp = Image.new("RGBA", (W, Hh)); body = "Saved words stay on the glasses, kept per language pair. Find them by date, by category or A to Z, and tap one to hear it again."
    hgt = text_block(ImageDraw.Draw(tmp), 0, 0, 450, KICK, "Your words, kept", body)
    text_block(d, 80, max(70, (Hh - 40 - hgt) // 2), 450, KICK, "Your words, kept", body)
    c.convert("RGB").save(os.path.join(OUT, "08_saved_words.png"), quality=92)
slide_saved()
slide_multi("09_outside.png", [load("p_18.8.png", (0, 150, 1480, 1686)), load("p_22.5.png", (0, 150, 1480, 1686))],
    "Not just the café",
    "The street and the park carry their words too: the car, the bus stop, the trees and benches.",
    labels=["autó · car", "megálló · stop"])
full = load("full_13.png", (0, 0, 3840, 2030))
slide_multi("10_built_in_lens_studio.png", [full],
    "Built in Lens Studio",
    "TypeScript on Spectacles Interaction Kit, tested with automated LEAF scenarios in the Lens Studio preview. The 3D street and café stand in for the real world you'd see through the glasses.",
    img_h=660, labels=["Lens Studio 5.25: the Scene (left), the Spectacles Preview (right), the LEAF test runner (Inspector)"])

# ---------- thumbnail ----------
W, Hh = 1280, 853
c = background(W, Hh).convert("RGBA"); d = ImageDraw.Draw(c)
framed(c, load("p_87.png", (60, 200, 1480, 1500)), (690, 50, 540, 700), r=30, border=9)
y = 120
d.text((70, y), "SNAP SPECTACLES LENS", font=font(SANS_B, 26), fill=MUSTARD); y += 56
fk = font(SERIF_K, 118)
for ln in ["Word", "by Word"]: d.text((64, y), ln, font=fk, fill=CREAM); y += 128
y += 24
fb = font(SANS_SB, 36)
for ln in wrap(d, "Learn a language where you use it", fb, 560): d.text((70, y), ln, font=fb, fill=CREAM2); y += 48
y += 30
fc = font(SANS_SB, 26); chip = "Built in Lens Studio"; tw = d.textlength(chip, font=fc)
d.rounded_rectangle([70, y, 70 + tw + 44, y + 54], 27, fill=RED); d.text((92, y + 10), chip, font=fc, fill=CREAM)
c.convert("RGB").save(os.path.join(OUT, "00_thumbnail.png"), quality=92)
print("done", sorted(os.listdir(OUT)))
