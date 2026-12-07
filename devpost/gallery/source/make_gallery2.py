# Gallery v2: exactly 2x Devpost's 806x537 gallery size, bigger type and screenshots, light sharpening.
src = open("make_gallery.py", encoding="utf-8").read()
exec(src.split("def text_block")[0])
OUT2 = sys_out = OUT
W, Hh = 1612, 1074
def text_block(d, x, y, maxw, kicker, title, body, title_size=86, body_size=41, chip=None):
    if kicker:
        d.text((x, y), kicker.upper(), font=font(SANS_B, 30), fill=MUSTARD); y += 62
    ft = font(SERIF_B, title_size)
    for ln in wrap(d, title, ft, maxw): d.text((x, y), ln, font=ft, fill=CREAM); y += int(title_size * 1.1)
    y += 24
    fb = font(SANS, body_size)
    for ln in wrap(d, body, fb, maxw): d.text((x, y), ln, font=fb, fill=CREAM2); y += int(body_size * 1.34)
    if chip:
        y += 30; fc = font(SANS_SB, 34); tw = d.textlength(chip, font=fc)
        d.rounded_rectangle([x, y, x + tw + 48, y + 64], 32, fill=None, outline=MUSTARD, width=4)
        d.text((x + 24, y + 11), chip, font=fc, fill=MUSTARD); y += 74
    return y
def load(name, crop=None):
    im = Image.open(os.path.join(R, name)).convert("RGB")
    return im.crop(crop) if crop else im
def save(c, fname):
    out = c.convert("RGB").filter(ImageFilter.UnsharpMask(radius=1.4, percent=45, threshold=2))
    out.save(os.path.join(OUT, fname))
KICK = "Word by Word"
def slide_one(fname, img, title, body, chip=None, kicker=KICK, tw=520):
    c = background(W, Hh).convert("RGBA"); d = ImageDraw.Draw(c)
    framed(c, img, (tw + 110, 30, W - tw - 140, Hh - 100), r=34, border=10)
    hgt = text_block(ImageDraw.Draw(Image.new("RGBA", (W, Hh))), 0, 0, tw, kicker, title, body, chip=chip)
    text_block(d, 64, max(50, (Hh - 40 - hgt) // 2), tw, kicker, title, body, chip=chip)
    save(c, fname)
def slide_multi(fname, imgs, title, body, kicker=KICK, labels=None, img_h=700, lab_size=34):
    c = background(W, Hh).convert("RGBA"); d = ImageDraw.Draw(c)
    y = 44
    ft = font(SERIF_B, 78); d.text((70, y), title, font=ft, fill=CREAM); y += 100
    fb = font(SANS, 38)
    for ln in wrap(d, body, fb, W - 140): d.text((70, y), ln, font=fb, fill=CREAM2); y += 50
    y += 26
    n = len(imgs); gap = 40; avail_w = W - 100 - gap * (n - 1); avail_h = Hh - y - (130 if labels else 70)
    hh = min(avail_h, img_h); widths = [im.width * hh / im.height for im in imgs]
    s = min(1.0, avail_w / sum(widths)); hh = int(hh * s)
    total = sum(int(im.width * hh / im.height) for im in imgs) + gap * (n - 1)
    x = (W - total) // 2
    for i, im in enumerate(imgs):
        w = int(im.width * hh / im.height)
        framed(c, im, (x, y, w, hh), r=26, border=8)
        if labels:
            fl = font(SANS_SB, lab_size); tw = d.textlength(labels[i], font=fl)
            d.rounded_rectangle([x + w / 2 - tw / 2 - 22, y + hh + 20, x + w / 2 + tw / 2 + 22, y + hh + 20 + lab_size * 1.6], 26, fill=MUSTARD)
            d.text((x + w / 2 - tw / 2, y + hh + 22), labels[i], font=fl, fill=ESPRESSO)
        x += w + gap
    save(c, fname)

slide_one("01_word_on_the_thing.png", load("p_37.png", (110, 470, 1300, 1420)),
    "The word sits on the thing",
    "Look at something and its name appears beside it, with the meaning underneath.",
    chip="perec · pretzel")
slide_one("02_hear_it_save_it.png", load("p_87.png", (170, 250, 1310, 1220)),
    "Hear it. Save it.",
    "Tap a word to open its card. Listen plays the word, and Save keeps it in your own dictionary.")
slide_one("03_how_do_i_ask.png", load("p_95.png", (0, 300, 1480, 1420)),
    "How do I ask for it?",
    "One tap gives you the sentence to ask for it, with the meaning and the sound.",
    chip="Egy szendvicset kérek.")
slide_one("04_subtitles.png", load("p_106.5.png", (60, 260, 1420, 1560)),
    "Subtitles for the barista",
    "What the barista says shows under his face, with the meaning. Then a suggested reply appears.")
slide_one("05_build_a_sentence.png", load("p_127.png", (380, 160, 1480, 1300)),
    "Words become sentences",
    "Ask for ham, cheese and tomato, and they join into one sentence you can say.",
    chip="Kérek sonkát, sajtot…")
slide_multi("06_palm_menu.png", [load("p_68.png", (100, 250, 1480, 1600)), load("p_165.png", (100, 250, 1480, 1600))],
    "The menu sits on your palm",
    "Home, language, sound, menu. From feedback I got at the Specs pop-up in L.A.",
    labels=["On the palm", "The full menu"])
slide_one("07_practice.png", load("p_175.png", (40, 215, 1440, 1400)),
    "Practice while you wait",
    "A quick matching round: today's words mixed with ones saved earlier. Words you get right come back over two weeks.")
def slide_saved():
    c = background(W, Hh).convert("RGBA"); d = ImageDraw.Draw(c)
    big = load("p_190.5.png", (90, 300, 1400, 1440)); a = load("p_196.5.png", (90, 300, 1400, 1440)); b = load("p_202.5.png", (90, 300, 1400, 1440))
    framed(c, big, (540, 30, 740, 990), r=28, border=9)
    r1 = framed(c, a, (1300, 60, 280, 360), r=20, border=7); r2 = framed(c, b, (1300, 560, 280, 360), r=20, border=7)
    for (x, y, w, h), lab in [(r1, "By category"), (r2, "A to Z")]:
        fl = font(SANS_SB, 30); tw = d.textlength(lab, font=fl)
        d.rounded_rectangle([x + w / 2 - tw / 2 - 18, y + h + 14, x + w / 2 + tw / 2 + 18, y + h + 62], 24, fill=MUSTARD)
        d.text((x + w / 2 - tw / 2, y + h + 17), lab, font=fl, fill=ESPRESSO)
    body = "Saved words stay on the glasses, per language pair. By date, by category or A to Z."
    hgt = text_block(ImageDraw.Draw(Image.new("RGBA", (W, Hh))), 0, 0, 420, KICK, "Your words, kept", body)
    text_block(d, 64, max(50, (Hh - 40 - hgt) // 2), 420, KICK, "Your words, kept", body)
    save(c, "08_saved_words.png")
slide_saved()
slide_multi("09_outside.png", [load("p_18.8.png", (60, 250, 1420, 1600)), load("p_22.5.png", (60, 250, 1420, 1600))],
    "Not just the café",
    "The street and the park carry their words too: the car, the bus stop, the trees.",
    labels=["autó · car", "megálló · stop"])
full = load("full_13.png", (0, 0, 3840, 2030))
slide_multi("10_built_in_lens_studio.png", [full],
    "Built in Lens Studio",
    "TypeScript, Spectacles Interaction Kit, LEAF tests in the Lens Studio preview.",
    img_h=760, labels=["Lens Studio 5.25: Scene · Spectacles Preview · LEAF test runner"], lab_size=30)
print("done")
