import cairocffi as cairo, math, subprocess, sys, os
W, H, FPS = 1280, 720, 30
MASCOT = cairo.ImageSurface.create_from_png(os.path.join(os.path.dirname(os.path.abspath(__file__)), "mascot.png"))
MW, MH = MASCOT.get_width(), MASCOT.get_height()
WHITE = (1, 1, 1); DARK = (0.08, 0.12, 0.2); BLUE = (0.12, 0.47, 0.84); NAVY = (0.04, 0.16, 0.38)
RED = (0.85, 0.19, 0.15); GREEN = (0.12, 0.62, 0.3); YEL = (1, 0.8, 0.2); GREY = (0.6, 0.65, 0.72)

def hexc(h): h = h.lstrip('#'); return tuple(int(h[i:i+2], 16)/255 for i in (0, 2, 4))
def cl(x, a=0, b=1): return max(a, min(b, x))
def ease(x): x = cl(x); return x*x*(3-2*x)
def back(x):  # overshoot pop
    x = cl(x); c = 1.7; return 1 + (c+1)*(x-1)**3 + c*(x-1)**2
def prog(t, a, b): return cl((t-a)/(b-a)) if b > a else float(t >= a)
def lerp(a, b, k): return a + (b-a)*k
def typed(s, t, a, cps=18): return s[:max(0, int((t-a)*cps))]

def rr(c, x, y, w, h, r):
    c.new_sub_path(); c.arc(x+w-r, y+r, r, -math.pi/2, 0); c.arc(x+w-r, y+h-r, r, 0, math.pi/2)
    c.arc(x+r, y+h-r, r, math.pi/2, math.pi); c.arc(x+r, y+r, r, math.pi, 1.5*math.pi); c.close_path()

def txt(c, s, x, y, size, col=WHITE, font="Poppins", bold=True, align="l", alpha=1):
    c.select_font_face(font, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    c.set_font_size(size); ext = c.text_extents(s)
    dx = {"l": 0, "c": -ext[4]/2, "r": -ext[4]}[align]
    c.set_source_rgba(*col, alpha); c.move_to(x+dx, y); c.show_text(s); return ext[4]

def wrap(c, s, size, maxw, font="Poppins"):
    c.select_font_face(font, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); c.set_font_size(size)
    lines, cur = [], ""
    for w in s.split(" "):
        n = (cur+" "+w).strip()
        if c.text_extents(n)[4] > maxw and cur: lines.append(cur); cur = w
        else: cur = n
    lines.append(cur); return lines

def bg(c, t):
    g = cairo.LinearGradient(0, 0, W*0.4, H); g.add_color_stop_rgb(0, *hexc("0B3D91")); g.add_color_stop_rgb(1, *hexc("2E8EEA"))
    c.set_source(g); c.paint()
    for i in range(9):
        x = (i*167 + t*14*(1+i%3)) % (W+200) - 100; y = 80 + (i*263) % 600 + 18*math.sin(t*0.8+i)
        c.set_source_rgba(1, 1, 1, 0.05); c.arc(x, y, 30+i*9, 0, 2*math.pi); c.fill()
    c.set_source_rgba(1, 1, 1, 0.06)
    for gx in range(0, W, 40):
        for gy in range(0, H, 40): c.rectangle(gx, gy, 2, 2)
    c.fill()

def chikoo(c, t, cx, by, h, talk=True):
    s = h/MH; bob = 6*math.sin(t*2.4); tilt = 0.03*math.sin(t*1.7) + (0.025*math.sin(t*14) if talk else 0)
    c.save(); c.translate(cx, by+bob); c.rotate(tilt); c.scale(s, s)
    c.set_source_rgba(0, 0, 0, 0.18); c.save(); c.scale(1, 0.18); c.arc(0, 0, MW*0.38, 0, 2*math.pi); c.restore(); c.fill()
    c.set_source_surface(MASCOT, -MW/2, -MH); c.paint(); c.restore()
    # teacher badge
    c.save(); c.translate(cx-60, by-30+bob); rr(c, 0, 0, 120, 30, 15); c.set_source_rgb(*YEL); c.fill()
    txt(c, "MR CHIKOO", 60, 21, 14, DARK, align="c"); c.restore()

def bubble(c, t, lines_tl):
    cur = None
    for (a, s) in lines_tl:
        if t >= a: cur = (a, s)
    if not cur: return
    a, s = cur; k = back(prog(t, a, a+0.35))
    lines = wrap(c, s, 22, 300); bh = 30 + 30*len(lines); x, y = 28, 395 - bh - 10
    c.save(); c.translate(200, 395); c.scale(k, k); c.translate(-200, -395)
    c.set_source_rgba(0, 0, 0, 0.18); rr(c, x+4, y+6, 350, bh, 20); c.fill()
    c.set_source_rgb(1, 1, 1); rr(c, x, y, 350, bh, 20); c.fill()
    c.move_to(150, y+bh-1); c.line_to(185, y+bh+28); c.line_to(195, y+bh-1); c.close_path(); c.fill()
    shown = typed(s, t, a+0.15, 45); n = 0
    for i, ln in enumerate(lines):
        part = shown[n:n+len(ln)]; n += len(ln)+1
        txt(c, part, x+22, y+40+30*i, 22, DARK)
    c.restore()

# ---------- reusable props ----------
def browser(c, x, y, w, h, url="chikoo.page", k=1):
    c.save(); c.translate(x+w/2, y+h/2); c.scale(k, k); c.translate(-(x+w/2), -(y+h/2))
    c.set_source_rgba(0, 0, 0, 0.25); rr(c, x+6, y+10, w, h, 16); c.fill()
    c.set_source_rgb(1, 1, 1); rr(c, x, y, w, h, 16); c.fill()
    c.set_source_rgb(*hexc("E9EEF5")); rr(c, x, y, w, 40, 16); c.fill(); c.rectangle(x, y+24, w, 16); c.fill()
    for i, col in enumerate(["FF5F57", "FEBC2E", "28C840"]):
        c.set_source_rgb(*hexc(col)); c.arc(x+22+i*20, y+20, 6, 0, 2*math.pi); c.fill()
    c.set_source_rgb(1, 1, 1); rr(c, x+90, y+9, w-110, 22, 11); c.fill()
    txt(c, url, x+104, y+25, 13, GREY, "Inter", False)
    c.restore()

def robo(c, cx, cy, s, eye=WHITE, face=BLUE, eye_alpha=1, smile=True, glow=0):
    c.save(); c.translate(cx, cy); c.scale(s, s)
    c.set_source_rgb(*face); rr(c, -70, -60, 140, 120, 30); c.fill()
    c.set_source_rgb(*face); c.rectangle(-4, -82, 8, 24); c.fill(); c.arc(0, -86, 9, 0, 2*math.pi); c.set_source_rgb(*YEL); c.fill()
    for ex in (-30, 30):
        if glow: c.set_source_rgba(*eye, 0.3*glow); c.arc(ex, -12, 26, 0, 2*math.pi); c.fill()
        if eye_alpha > 0:
            c.set_source_rgba(*eye, eye_alpha); c.arc(ex, -12, 15, 0, 2*math.pi); c.fill()
            c.set_source_rgba(*DARK, eye_alpha); c.arc(ex+3, -10, 6, 0, 2*math.pi); c.fill()
        else:
            c.set_source_rgba(1, 1, 1, 0.5); c.set_line_width(2); c.set_dash([4, 4]); c.arc(ex, -12, 15, 0, 2*math.pi); c.stroke(); c.set_dash([])
    if smile: c.set_source_rgb(1, 1, 1); c.set_line_width(5); c.arc(0, 18, 20, 0.2, math.pi-0.2); c.stroke()
    c.restore()

def editor(c, x, y, w, lines, title="index.html", hl=None):
    """lines: list of (text, state) state in None/'red'/'green'/'focus'"""
    h = 70 + 44*len(lines)
    c.set_source_rgba(0, 0, 0, 0.25); rr(c, x+6, y+10, w, h, 16); c.fill()
    c.set_source_rgb(*hexc("0F1B2D")); rr(c, x, y, w, h, 16); c.fill()
    txt(c, title, x+20, y+30, 14, (0.6, 0.7, 0.85), "Inter")
    for i, (s, st) in enumerate(lines):
        ly = y+50+44*i
        if st:
            col = {"red": (0.85, 0.19, 0.15, 0.35), "green": (0.12, 0.7, 0.35, 0.35), "focus": (1, 0.8, 0.2, 0.22)}[st]
            c.set_source_rgba(*col); rr(c, x+8, ly, w-16, 38, 8); c.fill()
            c.set_source_rgba(*col[:3], 1); c.rectangle(x+8, ly, 5, 38); c.fill()
        txt(c, str(i+1), x+24, ly+26, 16, (0.4, 0.5, 0.62), "DejaVu Sans Mono", False)
        txt(c, s, x+56, ly+26, 19, (0.88, 0.93, 1), "DejaVu Sans Mono", False)
        if st == "green": tick(c, x+w-34, ly+19, 1)
        if st == "red": txt(c, "!", x+w-38, ly+28, 24, RED)
    return h

def tick(c, x, y, k):
    if k <= 0: return
    c.save(); c.translate(x, y); c.scale(k, k); c.set_source_rgb(*GREEN); c.arc(0, 0, 13, 0, 2*math.pi); c.fill()
    c.set_source_rgb(1, 1, 1); c.set_line_width(3); c.move_to(-6, 0); c.line_to(-1, 5); c.line_to(7, -5); c.stroke(); c.restore()

def cursor(c, x, y, press=0):
    c.save(); c.translate(x, y); s = 1-0.15*press; c.scale(s, s)
    if press: c.set_source_rgba(1, 1, 1, 0.35*press); c.arc(0, 0, 26, 0, 2*math.pi); c.fill()
    c.set_source_rgb(1, 1, 1); c.move_to(0, 0); c.line_to(0, 30); c.line_to(8, 23); c.line_to(14, 36); c.line_to(19, 33); c.line_to(13, 21); c.line_to(23, 21); c.close_path(); c.fill_preserve()
    c.set_source_rgb(*DARK); c.set_line_width(2); c.stroke(); c.restore()

def sparkles(c, x, y, k, n=10, r=90):
    if k <= 0 or k >= 1: return
    for i in range(n):
        a = i/n*2*math.pi; d = r*ease(k)
        c.set_source_rgba(*[YEL, WHITE, (0.5, 1, 0.6)][i % 3], 1-k); c.arc(x+math.cos(a)*d, y+math.sin(a)*d, 6*(1-k)+2, 0, 2*math.pi); c.fill()

def chip(c, x, y, label, sel=0, w=None):
    c.select_font_face("Poppins", 0, 1); c.set_font_size(18); w = w or c.text_extents(label)[4]+36
    c.set_source_rgb(*lerp3(WHITE, YEL, sel)); rr(c, x, y, w, 42, 21); c.fill()
    txt(c, label, x+w/2, y+28, 18, DARK, align="c"); return w

def lerp3(a, b, k): return tuple(lerp(a[i], b[i], k) for i in range(3))

def camera(c, t, keys):
    # keys: (time, zoom, fx, fy)
    if t <= keys[0][0]: z, fx, fy = keys[0][1:]
    elif t >= keys[-1][0]: z, fx, fy = keys[-1][1:]
    else:
        for (t0, *a), (t1, *b) in zip(keys, keys[1:]):
            if t0 <= t <= t1: k = ease((t-t0)/(t1-t0)); z, fx, fy = (lerp(a[i], b[i], k) for i in range(3)); break
    PCX, PCY = 840, 360
    c.translate(PCX, PCY); c.scale(z, z); c.translate(-fx, -fy)

def title_tag(c, s, t):
    k = ease(prog(t, 0, 0.5)); c.save(); c.translate(0, -30*(1-k))
    c.set_source_rgba(1, 1, 1, 0.15*k); rr(c, 430, 26, len(s)*11+40, 38, 19); c.fill()
    txt(c, s, 450, 52, 17, WHITE, alpha=k); c.restore()

# ---------- scene runner ----------
def render_scene(path, dur, draw, bub, clip=True, talk=True, chik=True):
    tmp = path.replace(".mp4", ".tmp.mp4")
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); n = int(dur*FPS)
    for f in range(n):
        t = f/FPS; c = cairo.Context(surf); bg(c, t)
        c.save()
        if clip: c.rectangle(400, 0, W-400, H); c.clip()
        draw(c, t); c.restore()
        if chik: chikoo(c, t, 200, 712, 300, talk); bubble(c, t, bub)
        fade = min(prog(t, 0, 0.25), 1-prog(t, dur-0.25, dur))
        if fade < 1: c.set_source_rgba(*NAVY, 1-fade); c.paint()
        p.stdin.write(bytes(surf.get_data()))
    p.stdin.close(); p.wait()
    if p.returncode == 0: os.replace(tmp, path)
