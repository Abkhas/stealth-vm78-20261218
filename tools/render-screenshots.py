#!/usr/bin/env python3
"""THE LANTERN FESTIVAL screenshots 1024x640.
One giant festival street fills every frame; light is the stealth
state: GUARDS SEE ONLY A LIT LANTERN — CARRY IT DARK, YOU ARE CROWD."""
import math, random, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def F(s): return ImageFont.truetype(B, s)
W, H = 1024, 640
AWN = ["#c2255c", "#1971c2", "#e8590c", "#2b8a3e", "#5f3dc4"]
COATS = ["#3b4a5a", "#5a3b4a", "#44553b", "#54453b", "#3b3b5a", "#5a513b", "#4a3b5a"]
LANT = ["#ffcf5c", "#ff8fa3", "#7be0c3", "#ffb35c"]

def txt(d, xy, s, size, fill="#ffffff", anchor="mm", stroke=0):
    d.text(xy, s, font=F(size), fill=fill, anchor=anchor,
           stroke_width=stroke, stroke_fill="#0a0e20")

def sign(d, x, y, s, bg, size=23, fg="#ffffff"):
    w = d.textlength(s, font=F(size)) + 32
    d.rounded_rectangle([x-w/2, y-23, x+w/2, y+23], 11, fill=bg, outline="#ffffff", width=3)
    txt(d, (x, y), s, size, fg)

def glow(img, x, y, r, color=(255, 190, 90), alpha=150):
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    for i in range(12, 0, -1):
        rr = r * i / 12
        od.ellipse([x-rr, y-rr, x+rr, y+rr], fill=color + (int(alpha * (1 - i/13)),))
    img.paste(Image.alpha_composite(img.convert("RGBA"), ov.filter(ImageFilter.GaussianBlur(18))).convert("RGB"), (0, 0))
    return ImageDraw.Draw(img)

def backdrop(img, seed=0, dawn=False):
    d = ImageDraw.Draw(img)
    top = (38, 30, 74) if not dawn else (74, 52, 92)
    bot = (107, 58, 74) if not dawn else (196, 116, 84)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=tuple(int(top[i] + (bot[i]-top[i]) * t) for i in range(3)))
    # moon + stars
    rnd = random.Random(seed)
    for _ in range(70):
        x, y = rnd.randrange(W), rnd.randrange(200)
        d.ellipse([x, y, x+2, y+2], fill="#dfe6ff")
    d = glow(img, 922, 66, 70, (245, 238, 210), 110)
    d.ellipse([894, 38, 950, 94], fill="#f5eeda")
    d.ellipse([912, 30, 958, 82], fill="#4a3560" if not dawn else "#8a5a6a")
    # rooftops, chimneys, lit windows
    for i in range(9):
        x = i * 122 - 24
        h = 150 + ((i * 53 + seed * 29) % 76)
        d.rectangle([x, 330-h, x+114, 420], fill="#1d2440" if i % 2 else "#252c4e")
        d.polygon([(x-8, 330-h), (x+57, 288-h), (x+122, 330-h)], fill="#121830")
        d.rectangle([x+78, 272-h, x+94, 306-h], fill="#121830")
        for r in range(4):
            for c in range(3):
                if (i*7 + r*3 + c + seed) % 3 == 0:
                    d.rectangle([x+14+c*34, 344-h+r*38, x+30+c*34, 366-h+r*38], fill="#ffc456")
                elif (i + r + c) % 4 == 0:
                    d.rectangle([x+14+c*34, 344-h+r*38, x+30+c*34, 366-h+r*38], fill="#2e3860")
    # cobbles + reflections
    d.rectangle([0, 420, W, H], fill="#2a2f45")
    for i in range(150):
        x = (i * 173 + seed * 61) % W
        y = 430 + (i * 67) % 190
        d.ellipse([x-26, y-5, x+26, y+5], fill="#3a4060" if i % 4 else "#6b5636")
    for i in range(46):  # confetti + footprint traces in the street
        x = (i * 211 + seed * 37) % W
        y = 470 + (i * 53) % 140
        d.rectangle([x, y, x+9, y+4], fill=LANT[i % 4])
    return d

def strings(img, seed=0):
    d = ImageDraw.Draw(img)
    for swag in range(3):
        y0 = 128 + swag * 54
        pts = [(x, y0 + math.sin(x/W*math.pi*2 + swag + seed) * 24 + math.sin(x/128) * 6)
               for x in range(0, W+1, 16)]
        d.line(pts, fill="#0a0e20", width=3)
    for swag in range(3):
        y0 = 128 + swag * 54
        for i in range(14):
            x = 38 + i * 74 + swag * 20
            y = y0 + math.sin(x/W*math.pi*2 + swag + seed) * 24 + 18
            d = glow(img, x, y, 34, (255, 190, 90), 90)
            d.line([(x, y-18), (x, y-12)], fill="#0a0e20", width=2)
            d.ellipse([x-11, y-14, x+11, y+14], fill=LANT[(i+swag) % 4], outline="#7a4a12", width=2)
            d.line([(x-11, y), (x+11, y)], fill="#7a4a12", width=1)
    return d

def stall(d, x, y, awn, medal=False, pearl=False):
    d.rectangle([x-52, y, x+52, y+64], fill="#3a2c22", outline="#241a12", width=2)
    d.rectangle([x-44, y+18, x+44, y+30], fill="#54382a")
    for k in range(6):
        col = "#f3e9d2" if k % 2 else AWN[awn % 5]
        d.polygon([(x-60+k*20, y+8), (x-50+k*20, y-30), (x-30+k*20, y-30), (x-40+k*20, y+8)], fill=col)
    for i in range(5):
        d.ellipse([x-38+i*18, y+34, x-24+i*18, y+48], fill=LANT[(i+awn) % 4])
    if medal:
        d.ellipse([x-10, y+42, x+10, y+62], fill="#ffd43b", outline="#b8860b", width=3)
        txt(d, (x, y+52), "★", 15, "#8a5a00")
    if pearl:
        d.ellipse([x-16, y-58, x+16, y-26], fill="#fff4e0", outline="#ffd43b", width=4)
        txt(d, (x, y-72), "PEARL $660", 18, "#ffd43b", stroke=3)

def stalls(d, seed=0, pearl_at=None):
    for i, x in enumerate((92, 268, 444, 620, 796, 944)):
        stall(d, x, 392 + (i % 2) * 16, i + seed, medal=(i % 2 == 1), pearl=(x == pearl_at))

def figure(d, x, y, h, coat, hat="#22283d", scarf=None):
    d.ellipse([x-h*0.34, y-4, x+h*0.34, y+8], fill="#171c30")
    d.polygon([(x-h*0.27, y), (x-h*0.16, y-h*0.74), (x+h*0.16, y-h*0.74), (x+h*0.27, y)],
              fill=coat, outline="#10142a")
    d.line([(x, y-h*0.70), (x, y-h*0.08)], fill="#10142a", width=2)
    if scarf:
        d.rectangle([x-h*0.17, y-h*0.78, x+h*0.17, y-h*0.66], fill=scarf)
        d.polygon([(x+h*0.08, y-h*0.68), (x+h*0.22, y-h*0.68), (x+h*0.16, y-h*0.40)], fill=scarf)
    d.ellipse([x-h*0.13, y-h*0.95, x+h*0.13, y-h*0.69], fill="#e8c39a", outline="#8a5a3b")
    d.rectangle([x-h*0.21, y-h*1.0, x+h*0.21, y-h*0.92], fill=hat)
    d.rectangle([x-h*0.12, y-h*1.13, x+h*0.12, y-h*1.0], fill=hat)

def crowd(d, seed=0, skip_x=None):
    for row in range(3):
        y = 492 + row * 52
        h = 76 + row * 20
        for i in range(15):
            x = 26 + i * 70 + ((i*29 + row*41 + seed*17) % 31)
            if skip_x and abs(x - skip_x) < 52 and row == 2:
                continue
            figure(d, x, y + ((i*17) % 13), h, COATS[(i + row*2 + seed) % len(COATS)],
                   scarf=LANT[(i+row) % 4] if (i+row) % 3 == 0 else None)

def cone(img, x, y, ang, rng=380, half=0.42, hot=False):
    pts = [(x, y)] + [(x + math.cos(ang-half+2*half*i/24)*rng,
                        y + math.sin(ang-half+2*half*i/24)*rng) for i in range(25)]
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    od.polygon(pts, fill=(255, 55, 35, 112 if hot else 78))
    od.line(pts[1:], fill=(255, 45, 20, 255), width=4)
    img.paste(Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB"), (0, 0))
    return ImageDraw.Draw(img)

def warden(d, x, y, name, coat, state=None, timer=None):
    figure(d, x, y, 152, coat, hat="#7a1f2b", scarf="#ffd43b")
    txt(d, (x, y-178), name, 20, "#ffffff", stroke=3)
    if timer:
        txt(d, (x, y-154), timer, 16, "#ffe8a3", stroke=3)
    if state:
        sign(d, x, y-208, state, "#e03131", 22)

def player(img, x, y, lit, label):
    d = ImageDraw.Draw(img)
    if lit:
        d = glow(img, x+40, y-58, 165, (255, 205, 100), 175)
    figure(d, x, y, 140, "#0e7c86", hat="#083f45", scarf="#ffd43b")
    d.line([(x+16, y-72), (x+40, y-66)], fill="#e8c39a", width=7)
    d.line([(x+40, y-84), (x+40, y-74)], fill="#2b2b2b", width=3)
    d.ellipse([x+25, y-76, x+55, y-38], fill="#ffd43b" if lit else "#8a8f98",
              outline="#2b2b2b", width=3)
    d.line([(x+25, y-57), (x+55, y-57)], fill="#7a4a12", width=2)
    d.rectangle([x-38, y-156, x+66, y+6], outline="#ffffff", width=4)
    sign(d, x+12, y-182, label, "#e03131" if lit else "#1e7a34", 21)
    return d

def banner(d, sub):
    d.rectangle([0, 0, W, 92], fill="#0a0e20")
    txt(d, (W/2, 30), "GUARDS SEE ONLY A LIT LANTERN. CARRY IT DARK.", 33, "#ffd43b")
    txt(d, (W/2, 68), sub, 20, "#e7f5ff")

def footer(d, state, seen):
    d.rectangle([0, H-48, W, H], fill="#0a0e20")
    txt(d, (16, H-24), "1 BANK $320 · 2 DECOY -$40 · 3 BELL -$45 · 4 CARRY $660",
        18, "#e7f5ff", "lm")
    txt(d, (W-16, H-24), f"{state} · SEEN {seen}%", 25,
        "#ff8787" if state == "LIT" else "#8ce99a", "rm")

def roster(d):
    chips = [("YARA turns 3.2s · forgets 9s", "#c2255c"), ("BOREK 4.1s · 7s", "#1971c2"),
             ("SENNA 2.7s · 12s", "#5f3dc4"), ("TAM 3.6s · 8s", "#0b7285")]
    x = 14
    for s, col in chips:
        w = d.textlength(s, font=F(16)) + 22
        d.rounded_rectangle([x, 100, x+w, 130], 8, fill=col, outline="#fff", width=2)
        txt(d, (x+w/2, 115), s, 16)
        x += w + 10

def shot1():
    img = Image.new("RGB", (W, H)); d = backdrop(img, 1); d = strings(img, 1)
    stalls(d, 1); crowd(d, 1, skip_x=512)
    d = cone(img, 300, 430, 0.12, 430)
    d = cone(img, 760, 476, math.pi - 0.1, 400)
    warden(d, 300, 540, "YARA", "#c2255c", state="WARY", timer="turns 3.2s")
    warden(d, 760, 586, "SENNA", "#5f3dc4", timer="turns 2.7s")
    d = player(img, 512, 566, False, "YOU · DARK = CROWD")
    banner(d, "352 STREETS · 1,408 WARDENS · 1,056 MEDALS · BANK $320 OR CARRY THE PEARL $660")
    roster(d)
    sign(d, 512, 168, "CONE WASHES OVER YOU — SEEN 82% → 30% IN THE CROWD", "#1e7a34", 22)
    sign(d, 196, 352, "YARA REMEMBERS THE CIDER STALL", "#5f3dc4", 19)
    footer(d, "DARK", 30)
    return img

def shot2():
    img = Image.new("RGB", (W, H)); d = backdrop(img, 2); d = strings(img, 2)
    stalls(d, 2, pearl_at=796); crowd(d, 2, skip_x=470)
    d = cone(img, 742, 438, math.pi + 0.08, 430, hot=True)
    d = cone(img, 214, 476, -0.15, 360)
    warden(d, 742, 548, "YARA", "#c2255c", state="WARY", timer="forgets 9s")
    warden(d, 214, 586, "BOREK", "#1971c2", timer="turns 4.1s")
    d = player(img, 470, 566, True, "YOU · LIT = SEEN!")
    banner(d, "LIGHT READS THE MAP: MEDAL STALLS + PEARL GATE SHOW — AND SO DO YOU")
    sign(d, 470, 168, "LIT IN A CONE — SEEN 82% AND CLIMBING · SNUFF IT (L)", "#e03131", 22)
    sign(d, 796, 300, "MAP: PEARL GATE EAST →", "#1971c2", 19)
    footer(d, "LIT", 82)
    return img

def shot3():
    img = Image.new("RGB", (W, H)); d = backdrop(img, 3); d = strings(img, 3)
    stalls(d, 3); crowd(d, 3, skip_x=640)
    # decoy lantern blazing on the west stall; every gaze turns to it
    d = glow(img, 268, 360, 130, (255, 205, 100), 180)
    d.ellipse([250, 338, 286, 384], fill="#ffd43b", outline="#2b2b2b", width=3)
    sign(d, 268, 308, "DECOY -$40", "#e8590c", 22)
    for (x, y, name, coat) in [(512, 540, "YARA", "#c2255c"), (796, 586, "SENNA", "#5f3dc4"),
                               (944, 540, "TAM", "#0b7285")]:
        d = cone(img, x, y-110, math.atan2(360-(y-110), 268-x), 420)
        warden(d, x, y, name, coat)
    d = player(img, 640, 566, False, "YOU · DARK, SLIPPING EAST")
    banner(d, "DECOY LANTERN -$40: EVERY GAZE TURNS TO THE LIGHT FOR 4 SECONDS")
    sign(d, 640, 168, "THEY SEARCH THE LIGHT, NOT YOU · HEARD, NOT SEEN", "#1e7a34", 22)
    footer(d, "DARK", 12)
    return img

def shot4():
    img = Image.new("RGB", (W, H)); d = backdrop(img, 4, dawn=True); d = strings(img, 4)
    stalls(d, 4, pearl_at=944); crowd(d, 4, skip_x=800)
    # dawn gate east, bank stall west
    d = glow(img, 962, 430, 120, (255, 220, 150), 150)
    d.rounded_rectangle([920, 330, 1004, 540], 16, fill="#ffe08a", outline="#fff", width=4)
    d.rounded_rectangle([936, 352, 988, 540], 10, fill="#fff3bf")
    txt(d, (950, 312), "DAWN GATE", 18, "#ffd43b", stroke=3)
    d.rounded_rectangle([24, 452, 176, 540], 12, fill="#0b3d2e", outline="#8ce99a", width=4)
    txt(d, (100, 482), "BANK $320", 24, "#8ce99a")
    txt(d, (100, 514), "UNSEEN · SURE", 16, "#d3f9d8")
    d = cone(img, 560, 438, 0.25, 380)
    warden(d, 560, 548, "YARA", "#c2255c", state="SEARCH", timer="last lit stall")
    d = player(img, 800, 566, False, "YOU · CARRYING THE PEARL")
    d.ellipse([748, 462, 784, 498], fill="#fff4e0", outline="#ffd43b", width=4)
    banner(d, "DAWN -$2/s · BLIND LIT DASH EV -$318 · BELL ROPE -$45 SWINGS EVERY CONE EAST")
    sign(d, 512, 168, "CARRY $660 OUT DARK — OR BANK $320 AND LIVE", "#5f3dc4", 23)
    sign(d, 800, 352, "CAUGHT LIT = LOSE ALL", "#e03131", 20)
    footer(d, "DARK", 18)
    return img

if __name__ == "__main__":
    os.makedirs("screenshots", exist_ok=True)
    for name, fn in [("1-the-lantern-festival.jpg", shot1), ("2-lit-is-seen.jpg", shot2),
                     ("3-decoy-lantern.jpg", shot3), ("4-dawn-gate.jpg", shot4)]:
        img = fn()
        img.save(f"screenshots/{name}", quality=86)
        print(name, img.size, os.path.getsize(f"screenshots/{name}"))
