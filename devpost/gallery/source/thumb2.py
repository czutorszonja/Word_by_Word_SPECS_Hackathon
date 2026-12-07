import sys
exec(open("make_gallery.py",encoding="utf-8").read().split("def slide_one")[0])
W, Hh = 1332, 888
def chip(d, x, y, text, size, pad=30, h=None):
    fc = font(SANS_B, size); tw = d.textlength(text, font=fc); h = h or int(size*1.9)
    d.rounded_rectangle([x, y, x + tw + 2*pad, y + h], h//2, fill=RED); d.text((x + pad, y + (h-size*1.33)//2), text, font=fc, fill=CREAM)
src = load("p_87.png")
def finish(c, name):
    out = c.convert("RGB").filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=2))
    out.save(name + ".png")
    sm = out.resize((333, 222), Image.LANCZOS); sm.save(name + "_333.png")
    # how it looks on the gallery card: 333 shown at ~2x
    sm.resize((666, 444), Image.BILINEAR).save(name + "_view.png")

# A: big title left, tight card crop right, no small text
c = background(W, Hh).convert("RGBA"); d = ImageDraw.Draw(c)
framed(c, src.crop((170, 240, 1310, 1300)), (700, 46, 600, 770), r=34, border=12)
fk = font(SERIF_K, 150); y = 120
for ln in ["Word", "by Word"]: d.text((60, y), ln, font=fk, fill=CREAM); y += 162
y += 26; fb = font(SANS_B, 62)
for ln in ["Learn words", "where you", "need them"]: d.text((66, y), ln, font=fb, fill=CREAM2); y += 74
finish(c, "tA")

# B: full-bleed scene, title band at the bottom
c = Image.new("RGBA", (W, Hh)); s = W / 1180
crop = src.crop((150, 220, 1330, 220 + int(Hh / s)))
c.paste(crop.resize((W, Hh), Image.LANCZOS), (0, 0))
band = Image.new("RGBA", (W, Hh), (0,0,0,0)); bd = ImageDraw.Draw(band)
for yy in range(560, Hh):
    a = min(255, int((yy-560)/90*245)); bd.line([(0,yy),(W,yy)], fill=GREEN_B + (a,))
c.alpha_composite(band); d = ImageDraw.Draw(c)
d.text((56, 676), "Word by Word", font=font(SERIF_K, 132), fill=CREAM)
chip(d, 940, 712, "Lens Studio", 50)
finish(c, "tB")

# C: like A but with a big 'Built in Lens Studio' chip instead of the 3-line tagline
c = background(W, Hh).convert("RGBA"); d = ImageDraw.Draw(c)
framed(c, src.crop((170, 240, 1310, 1300)), (700, 46, 600, 770), r=34, border=12)
fk = font(SERIF_K, 150); y = 110
for ln in ["Word", "by Word"]: d.text((60, y), ln, font=fk, fill=CREAM); y += 162
y += 30; fb = font(SANS_B, 60)
for ln in ["Learn words", "where you need", "them"][:0]: pass
for ln in ["Words where", "you need them"]: d.text((66, y), ln, font=fb, fill=CREAM2); y += 72
y += 40; chip(d, 62, y, "Built in Lens Studio", 50)
finish(c, "tC")
print("ok")
