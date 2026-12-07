exec(open("thumb2.py",encoding="utf-8").read().split("# A:")[0])
W, Hh = 1280, 720
c = Image.new("RGBA", (W, Hh)); cw = 1400; s = W / cw
crop = src.crop((40, 250, 40 + cw, 250 + int(Hh / s)))
c.paste(crop.resize((W, Hh), Image.LANCZOS), (0, 0))
B0 = 488
band = Image.new("RGBA", (W, Hh), (0,0,0,0)); bd = ImageDraw.Draw(band)
for yy in range(B0, Hh):
    t = (yy-B0)/(Hh-B0); a = min(255, int((yy-B0)/24*255))
    col = tuple(int(GREEN_T[i]*(1-t)+GREEN_B[i]*t) for i in range(3)); bd.line([(0,yy),(W,yy)], fill=col + (a,))
c.alpha_composite(band); d = ImageDraw.Draw(c)
ft = font(SERIF_K, 112); tw = d.textlength("Word by Word", font=ft)
d.text(((W - tw)//2, 506), "Word by Word", font=ft, fill=CREAM)
fs = font(SANS_B, 42); sub = "SNAP SPECTACLES  ·  BUILT IN LENS STUDIO"; sw = d.textlength(sub, font=fs)
d.text(((W - sw)//2, 648), sub, font=fs, fill=MUSTARD)
out = c.convert("RGB").filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=2))
out.save(r"C:\LensProjects\Word_by_Word_SPECS_Hackhaton\devpost\youtube\youtube_thumbnail.png")
out.resize((320,180), Image.LANCZOS).save("yt2_320.png")
