#!/usr/bin/env python3
"""Builds the Package C enemy art for Airron's Stand.

All outputs are derived from Airron Kennedy's own Airron's Fall sprites
(arena/assets) by recolor, nearest-neighbor upscale and procedural damage
painting, or are drawn procedurally here (plated overlays). Deterministic:
re-running produces the same files.  Run from airrons-stand/:
    python3 assets/enemies/build_art.py
"""
import math, os, random, colorsys
from PIL import Image, ImageDraw, ImageFilter, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
ARENA = os.path.normpath(os.path.join(HERE, '..', '..', '..', 'arena', 'assets'))
OUT = HERE

def src(p):
    return Image.open(os.path.join(ARENA, p)).convert('RGBA')

def save(im, *parts):
    d = os.path.join(OUT, *parts[:-1]); os.makedirs(d, exist_ok=True)
    im.save(os.path.join(d, parts[-1]), optimize=True)

def recolor(im, hue, sat_mul=1.0, val_mul=1.0, sat_min=0.0, keep=0.0):
    px = im.load(); w, h = im.size
    out = Image.new('RGBA', im.size)
    po = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0: continue
            hh, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255)
            nh = (hh*keep + hue*(1-keep)) % 1.0
            s2 = min(1, max(sat_min, s*sat_mul)); v2 = min(1, v*val_mul)
            rr, gg, bb = colorsys.hsv_to_rgb(nh, s2, v2)
            po[x, y] = (int(rr*255), int(gg*255), int(bb*255), a)
    return out

def edge_glow(im, color, radius=3, strength=0.8):
    a = im.split()[3]
    glow = a.filter(ImageFilter.MaxFilter(radius*2+1)).filter(ImageFilter.GaussianBlur(radius))
    glow = glow.point(lambda v: int(v*strength))
    layer = Image.new('RGBA', im.size, color + (0,)); layer.putalpha(glow)
    base = Image.new('RGBA', im.size, (0, 0, 0, 0))
    base.alpha_composite(layer); base.alpha_composite(im)
    return base

def pad(im, p):
    o = Image.new('RGBA', (im.width+2*p, im.height+2*p), (0, 0, 0, 0)); o.alpha_composite(im, (p, p)); return o

def upscale(im, target=560):
    f = max(2, math.ceil(target / max(im.size)))
    return im.resize((im.width*f, im.height*f), Image.NEAREST), f

def inside(a, x, y):
    return 0 <= x < a.width and 0 <= y < a.height and a.getpixel((x, y)) > 128

def crack_layer(im, rnd, n, f, hot=(255, 140, 40)):
    a = im.split()[3]; w, h = im.size
    lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    glow = Image.new('RGBA', im.size, (0, 0, 0, 0)); dg = ImageDraw.Draw(glow)
    tries = 0
    while n > 0 and tries < 400:
        tries += 1
        x, y = rnd.randrange(w), rnd.randrange(h)
        if not inside(a, x, y): continue
        n -= 1
        ang = rnd.random()*math.tau; pts = [(x, y)]
        for _ in range(rnd.randint(4, 9)):
            ang += rnd.uniform(-0.9, 0.9); L = rnd.uniform(4, 11)*f
            x += math.cos(ang)*L; y += math.sin(ang)*L
            if not inside(a, int(x), int(y)): break
            pts.append((x, y))
            if rnd.random() < 0.3:
                bx, by = x + math.cos(ang+1.3)*L*0.8, y + math.sin(ang+1.3)*L*0.8
                if inside(a, int(bx), int(by)): d.line([(x, y), (bx, by)], fill=(20, 8, 4, 255), width=max(1, f//2)); dg.line([(x, y), (bx, by)], fill=hot+(255,), width=f*2)
        if len(pts) > 1:
            dg.line(pts, fill=hot+(255,), width=f*3)
            d.line(pts, fill=(18, 6, 2, 255), width=f)
    glow = glow.filter(ImageFilter.GaussianBlur(f*1.2))
    out = im.copy(); out.alpha_composite(ImageChops.multiply(glow, Image.merge('RGBA', (a, a, a, a))) if False else glow)
    out.alpha_composite(lay)
    # clip back to sprite silhouette (slight bleed of glow allowed)
    clip = a.filter(ImageFilter.MaxFilter(3))
    r, g, b, aa = out.split(); out.putalpha(ImageChops.multiply(aa, clip))
    return out

def darken(im, k):
    r, g, b, a = im.split()
    r, g, b = [c.point(lambda v: int(v*(1-k))) for c in (r, g, b)]
    return Image.merge('RGBA', (r, g, b, a))

def chips(im, rnd, n, f):
    a = im.split()[3].copy(); d = ImageDraw.Draw(a); w, h = im.size
    edge = ImageChops.subtract(a, a.filter(ImageFilter.MinFilter(5)))
    pts = [(x, y) for y in range(0, h, f) for x in range(0, w, f) if edge.getpixel((x, y)) > 100]
    rnd.shuffle(pts)
    for (x, y) in pts[:n]:
        rr = rnd.randint(2, 5)*f; d.ellipse([x-rr, y-rr, x+rr, y+rr], fill=0)
    o = im.copy(); o.putalpha(ImageChops.multiply(im.split()[3], a)); return o

def embers(im, rnd, n, f, col=(255, 170, 60)):
    o = im.copy(); d = ImageDraw.Draw(o); a = im.split()[3]; w, h = im.size
    for _ in range(n):
        x, y = rnd.randrange(w), rnd.randrange(h)
        if inside(a, x, y):
            s = rnd.choice([1, 1, 2])*f//2 + 1; d.rectangle([x, y, x+s, y+s], fill=col+(255,))
    return o

def damage_states(name, im, seed, hot=(255, 140, 40), states=4):
    big, f = upscale(im); big = pad(big, 24)
    out = [edge_glow(big, (20, 14, 10), 6, 0.5)]
    rnd = random.Random(seed)
    for s in range(1, states):
        st = crack_layer(big, random.Random(seed*10+s), 2+s*3, f, hot)
        st = darken(st, 0.1*s)
        if s >= 2: st = chips(st, random.Random(seed*7+s), 4*s, f)
        st = embers(st, random.Random(seed*3+s), 10*s, f, hot)
        out.append(edge_glow(st, hot if s == states-1 else (20, 14, 10), 6, 0.35+0.1*s))
    for i, st in enumerate(out):
        save(st, name, 'state%d.png' % i)
    return out

def aura(im, col, r, strength):
    return edge_glow(im, col, r, strength)

def main():
    # Cinder Moth: ember-orange recolor of the Gloam Moth
    moth = src('foes/foe-moth.png')
    cm = edge_glow(recolor(moth, 0.06, 1.4, 1.1, 0.55, keep=0.15), (255, 120, 30), 4, 0.75)
    save(pad(cm, 0), 'cm', 'sprite.png')
    # Rime Husk: frost-blue ashling with a rime crust along its top edges
    ash = src('ashling.webp')
    rh = recolor(ash, 0.56, 0.9, 1.25, 0.35, keep=0.1)
    px = rh.load(); w, h = rh.size; a = ash.split()[3]
    for y in range(1, h):
        for x in range(w):
            if a.getpixel((x, y)) > 128 and a.getpixel((x, y-1)) < 60:
                for k in range(3):
                    if y+k < h and a.getpixel((x, y+k)) > 128: px[x, y+k] = (232, 246, 255, 255) if k < 2 else (170, 214, 245, 255)
    rh = edge_glow(rh, (150, 210, 255), 3, 0.6)
    save(rh, 'rh', 'sprite.png')
    # Gloamwing: huge dark Gloam Moth, violet veil shimmer, 4 damage states
    gw = edge_glow(recolor(moth, 0.75, 0.8, 0.62, 0.3, keep=0.2), (120, 70, 200), 3, 0.7)
    damage_states('gw', gw, 31, hot=(170, 110, 255))
    # Carriers (4 damage states each)
    damage_states('re', src('foes/foe-engine.png'), 11)
    damage_states('cc', src('foes/foe-leaper.png'), 12)
    damage_states('aw', src('ash-elite.webp'), 13)
    damage_states('mc', src('foes/foe-matron.png'), 14, hot=(255, 110, 30))
    # Knellbearer cracked-bell states (2)
    damage_states('kb', src('foes/foe-knell.png'), 15, hot=(255, 200, 110), states=2)
    # Drowned Cardinal: 3 phases, crozier light grows, tide water drips
    card = src('foes/foe-cardinal.png'); big, f = upscale(card); big = pad(big, 30)
    for p in range(3):
        st = big if p == 0 else crack_layer(big, random.Random(40+p), p*3, f, (120, 230, 220))
        st = darken(st, 0.06*p)
        st = edge_glow(st, (90, 210, 200), 6+p*4, 0.4+0.2*p)
        d = ImageDraw.Draw(st); rnd = random.Random(50+p)
        for _ in range(8+p*10):
            x = rnd.randrange(st.width); y0 = rnd.randrange(st.height//3, st.height)
            if inside(st.split()[3], x, y0):
                d.line([(x, y0), (x, y0+rnd.randint(2, 6)*f)], fill=(110, 200, 220, 200), width=max(1, f//2))
        save(st, 'dc', 'phase%d.png' % (p+1))
    # Unlit Regnant: phases 1-2 from foe-regent with a deepening dark aura, phase 3 from final-boss
    reg = src('foes/foe-regent.png'); big, f = upscale(reg); big = pad(big, 36)
    save(edge_glow(edge_glow(big, (10, 4, 20), 10, 0.8), (60, 30, 110), 4, 0.5), 'ur', 'phase1.png')
    p2 = embers(darken(big, 0.15), random.Random(61), 40, f, (190, 170, 255))
    save(edge_glow(edge_glow(p2, (6, 2, 14), 16, 0.95), (110, 60, 200), 6, 0.6), 'ur', 'phase2.png')
    fb = src('final-boss.png'); fbig = fb.resize((int(fb.width*big.height/ fb.height*0.94), int(big.height*0.94)), Image.NEAREST)
    fbig = pad(fbig, 36)
    p3 = crack_layer(fbig, random.Random(63), 6, f, (200, 150, 255))
    save(edge_glow(edge_glow(p3, (0, 0, 0), 20, 1.0), (150, 90, 255), 8, 0.7), 'ur', 'phase3.png')
    # Plated overlays: rusted riveted plates, drawn at 1/4 scale and upscaled
    for name, size, n in (('small', 64, 3), ('tank', 128, 5), ('carrier', 256, 8)):
        s = size//4; im = Image.new('RGBA', (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        rnd = random.Random(size)
        cx, cy = s/2, s/2
        for i in range(n):
            ang = math.pi*(1.05 + 0.9*i/max(1, n-1)); rr = s*0.36
            x, y = cx + math.cos(ang)*rr, cy + math.sin(ang)*rr*0.8
            pw, ph = max(4, s*0.26), max(3, s*0.18)
            poly = [(x-pw/2, y-ph/2), (x+pw/2, y-ph/2+1), (x+pw/2-1, y+ph/2), (x-pw/2+1, y+ph/2)]
            d.polygon(poly, fill=(122, 66, 38, 255), outline=(40, 20, 12, 255))
            d.line([poly[0], poly[1]], fill=(196, 120, 64, 255))
            for k in range(rnd.randint(1, 3)):
                rx, ry = x + rnd.uniform(-pw/3, pw/3), y + rnd.uniform(-ph/4, ph/4)
                d.point((rx, ry), fill=(78, 46, 30, 255))
            d.point((x-pw/2+1.5, y), fill=(230, 190, 120, 255)); d.point((x+pw/2-1.5, y), fill=(230, 190, 120, 255))
        im = im.resize((size, size), Image.NEAREST)
        save(im, 'plated', name + '.png')
    # flat engine sprites (js/bloons.js loads assets/enemies/<code>.png)
    for c in ('cm', 'rh'):
        Image.open(os.path.join(OUT, c, 'sprite.png')).save(os.path.join(OUT, c + '.png'), optimize=True)
    g = Image.open(os.path.join(OUT, 'gw', 'state0.png')); g.resize((g.width // 4, g.height // 4), Image.NEAREST).save(os.path.join(OUT, 'gw.png'), optimize=True)
    print('ok')

if __name__ == '__main__':
    main()
