import sys, os, math, subprocess, cairocffi as cairo
from render import *

def title_scene(lesson, name, sub):
    def d(c, t):
        k = back(prog(t, 0.2, 0.8))
        chikoo(c, t, 330, 700, 420)
        c.save(); c.translate(860, 300); c.scale(k, k)
        rr(c, -60, -200, 120, 40, 20); c.set_source_rgb(*YEL); c.fill(); txt(c, lesson, 0, -172, 18, DARK, align="c")
        txt(c, name, 0, -70, 60, WHITE, align="c")
        txt(c, sub, 0, -15, 24, (0.85, 0.92, 1), "Inter", False, align="c")
        c.restore()
        k2 = ease(prog(t, 1.2, 1.8)); c.save(); c.translate(860, 430)
        rr(c, -170, -28, 340, 56, 28); c.set_source_rgba(1, 1, 1, 0.15*k2); c.fill()
        txt(c, "WORLD 2  ·  BUILD WITH AI", 0, 8, 18, WHITE, alpha=k2, align="c"); c.restore()
        sparkles(c, 860, 230, prog(t, 0.5, 1.6), 14, 260)
    return d

def outro_scene(line1, line2):
    def d(c, t):
        chikoo(c, t, 640, 690, 400)
        k = back(prog(t, 0.2, 0.7)); c.save(); c.translate(640, 150); c.scale(k, k)
        txt(c, line1, 0, 0, 54, WHITE, align="c"); txt(c, line2, 0, 50, 24, (0.85, 0.92, 1), "Inter", False, align="c"); c.restore()
        sparkles(c, 640, 120, prog(t, 0.4, 1.8), 16, 320)
    return d

# ================= LESSON 1 =================
def l1_chat(c, t):
    camera(c, t, [(0, 1.35, 840, 590), (0.6, 1.35, 840, 590), (3.0, 1, 840, 360)])
    title_tag(c, "Chat AI", t)
    x, y, w, h = 470, 90, 740, 560
    c.set_source_rgba(0, 0, 0, .25); rr(c, x+6, y+10, w, h, 22); c.fill()
    c.set_source_rgb(1, 1, 1); rr(c, x, y, w, h, 22); c.fill()
    txt(c, "Chat AI", x+28, y+42, 20, DARK)
    c.set_source_rgb(*hexc("E3E8EF")); c.rectangle(x, y+62, w, 2); c.fill()
    msg = "Make a webpage about Chikoo"
    sent = t > 2.6
    # input bar
    c.set_source_rgb(*hexc("F1F4F8")); rr(c, x+24, y+h-74, w-48, 52, 26); c.fill()
    if not sent:
        s = typed(msg, t, 0.7, 14); txt(c, s + ("|" if int(t*3) % 2 else ""), x+48, y+h-40, 19, DARK, "Inter", False)
    else: txt(c, "Ask anything...", x+48, y+h-40, 19, GREY, "Inter", False)
    c.set_source_rgb(*BLUE); c.arc(x+w-52, y+h-48, 20, 0, 2*math.pi); c.fill()
    txt(c, ">", x+w-52, y+h-41, 20, WHITE, align="c")
    if sent:
        k = back(prog(t, 2.6, 3.0)); c.save(); c.translate(x+w-40, y+110); c.scale(k, k)
        c.set_source_rgb(*BLUE); rr(c, -380, -26, 380, 52, 18); c.fill(); txt(c, msg, -360, 7, 19, WHITE, "Inter", False); c.restore()
    if t > 3.4:
        dots = t < 4.4
        c.set_source_rgb(*hexc("EEF2F7"))
        if dots:
            rr(c, x+28, y+170, 110, 50, 18); c.fill()
            for i in range(3):
                c.set_source_rgb(*GREY); c.arc(x+58+i*25, y+195-6*abs(math.sin(t*6+i)), 6, 0, 2*math.pi); c.fill()
        else:
            reply = ["Sure! A webpage about Chikoo could have", "a big title, a photo and some fun facts.", "You could also add a button to say hi!"]
            rr(c, x+28, y+170, 560, 140, 18); c.fill()
            full = " ".join(reply); s = typed(full, t, 4.4, 40); n = 0
            for i, ln in enumerate(reply):
                txt(c, s[n:n+len(ln)], x+50, y+210+36*i, 19, DARK, "Inter", False); n += len(ln)+1
    if t > 7.0:
        k = back(prog(t, 7.0, 7.4)); c.save(); c.translate(x+640, y+250); c.scale(k, k)
        c.set_source_rgb(*RED); rr(c, -80, -24, 160, 48, 24); c.fill(); txt(c, "Only words", 0, 8, 19, WHITE, align="c"); c.restore()

L1_CODE = ['<h1>Hi, I\'m Chikoo!</h1>', '<style> h1 { color: blue } </style>', '<button>Wave</button>']
def l1_build(c, t):
    camera(c, t, [(0, 1.45, 700, 230), (4.8, 1.45, 700, 230), (6.3, 1, 840, 360)])
    title_tag(c, "Builder AI", t)
    # prompt pill
    c.set_source_rgb(1, 1, 1); rr(c, 440, 92, 520, 50, 25); c.fill()
    txt(c, "Make a webpage about Chikoo", 466, 124, 19, DARK, "Inter", False)
    tick(c, 935, 117, ease(prog(t, 0.3, 0.6)))
    # code typing
    full = "\n".join(L1_CODE); s = typed(full, t, 0.8, 26); parts = s.split("\n")
    lines = [(parts[i] if i < len(parts) else "", None) for i in range(3)]
    editor(c, 440, 165, 520, lines, "AI is writing index.html...")
    # arrow + browser
    k = ease(prog(t, 5.2, 6.0))
    if k > 0:
        c.set_source_rgba(1, 1, 1, k); c.set_line_width(5); c.move_to(975, 260); c.line_to(1000+20*k, 260); c.stroke()
        browser(c, 990, 120, 270, 360, "chikoo.page", back(prog(t, 5.2, 5.9)))
        kk = back(prog(t, 5.6, 6.2))
        if kk > 0:
            c.save(); c.translate(1125, 300); c.scale(kk, kk); c.translate(-1125, -300)
            txt(c, "Hi, I'm Chikoo!", 1125, 215, 24, BLUE, align="c")
            robo(c, 1125, 315, 0.6)
            press = prog(t, 8.0, 8.3) - prog(t, 8.3, 8.6)
            c.set_source_rgb(*lerp3(BLUE, NAVY, press)); rr(c, 1065, 395, 120, 42, 21); c.fill(); txt(c, "Wave", 1125, 422, 18, WHITE, align="c")
            c.restore()
            if t > 7.4: cursor(c, lerp(1220, 1140, ease(prog(t, 7.4, 8.0))), lerp(470, 420, ease(prog(t, 7.4, 8.0))), press)
            sparkles(c, 1125, 300, prog(t, 8.3, 9.4), 12, 120)
    if t > 9.0:
        kb = back(prog(t, 9.0, 9.4)); c.save(); c.translate(700, 560); c.scale(kb, kb)
        c.set_source_rgb(*GREEN); rr(c, -150, -26, 300, 52, 26); c.fill(); txt(c, "A real, live page!", 0, 9, 20, WHITE, align="c"); c.restore()

PARTS = [("HTML", "Bones", "Structure", hexc("FFB020")), ("CSS", "Clothes", "Colours & style", hexc("FF6FA3")), ("JS", "Brain", "Makes it act", hexc("5BE38A"))]
def l1_parts(c, t):
    cards = [(470, 100), (720, 100), (970, 100)]
    camera(c, t, [(0, 1, 840, 360), (0.6, 1, 840, 360), (1.1, 1.6, 575, 190), (3.4, 1.6, 575, 190), (4.0, 1.6, 825, 190), (6.4, 1.6, 825, 190), (7.0, 1.6, 1075, 190), (9.6, 1.6, 1075, 190), (10.4, 1, 840, 360)])
    for i, ((x, y), (a, b, d, col)) in enumerate(zip(cards, PARTS)):
        k = back(prog(t, 0.3+i*0.25, 0.7+i*0.25))
        if k <= 0: continue
        c.save(); c.translate(x+105, y+70); c.scale(k, k); c.translate(-(x+105), -(y+70))
        active = [1.1, 4.0, 7.0][i] <= t
        c.set_source_rgb(1, 1, 1); rr(c, x, y, 210, 140, 18); c.fill()
        c.set_source_rgb(*col); rr(c, x, y, 210, 10, 5); c.fill()
        txt(c, a, x+20, y+52, 30, DARK); txt(c, "= " + b, x+20, y+90, 22, col if active else GREY)
        txt(c, d, x+20, y+120, 15, GREY, "Inter", False)
        c.restore()
    # page being assembled
    px, py, pw, ph = 600, 280, 480, 380
    browser(c, px, py, pw, ph, "my-first-page")
    kb, kc, kj = prog(t, 1.6, 2.6), prog(t, 4.6, 5.6), prog(t, 7.6, 8.4)
    # bones: grey wireframe blocks
    blocks = [(px+30, py+60, pw-60, 50), (px+30, py+125, 200, 150), (px+250, py+125, pw-280, 30), (px+250, py+170, pw-280, 30), (px+170, py+300, 140, 44)]
    cols = [BLUE, hexc("FFE1EC"), hexc("1E78D7"), hexc("9CC9F5"), hexc("FF6FA3")]
    for i, (bx, by, bw, bh) in enumerate(blocks):
        a = ease(prog(kb, i*0.15, i*0.15+0.4))
        if a <= 0: continue
        c.set_source_rgba(*lerp3((0.82, 0.85, 0.9), cols[i], ease(kc)), a); rr(c, bx, by, bw, bh, 10); c.fill()
        if kb > 0.9 and kc <= 0:
            c.set_source_rgba(0.5, 0.55, 0.62, 1); c.set_line_width(1.5); c.set_dash([6, 5]); rr(c, bx, by, bw, bh, 10); c.stroke(); c.set_dash([])
    if kc > 0.5:
        a = ease((kc-0.5)*2)
        txt(c, "Chikoo's Page", px+50, py+95, 24, WHITE, alpha=a)
        if a > 0.3: robo(c, px+130, py+200, 0.55)
        txt(c, "Hi!", px+240, py+329, 20, WHITE, align="c", alpha=a)
    if kj > 0:
        press = prog(t, 8.4, 8.6) - prog(t, 8.6, 8.8)
        cursor(c, lerp(px+400, px+250, ease(kj)), lerp(py+380, py+330, ease(kj)), press)
        if t > 8.6:
            k = back(prog(t, 8.6, 9.0)); c.save(); c.translate(px+360, py+160); c.scale(k, k)
            c.set_source_rgb(*hexc("5BE38A")); rr(c, -80, -24, 160, 48, 24); c.fill(); txt(c, "Hello! :)", 0, 8, 20, DARK, align="c"); c.restore()
            sparkles(c, px+240, py+322, prog(t, 8.6, 9.8), 12, 110)
    labels = [(kb, "HTML adds the bones"), (kc, "CSS adds the clothes"), (kj, "JS adds the brain")]

L1_CHIPS = [("Topic", ["Chikoo", "Space", "Cricket"], 1, 1.4), ("Colour", ["Blue", "Purple", "Green"], 2, 2.6), ("Vibe", ["Fun", "Cool", "Calm"], 0, 3.8)]
def l1_chips(c, t):
    camera(c, t, [(0, 1.15, 760, 300), (4.6, 1.15, 760, 300), (6.0, 1, 840, 360)])
    title_tag(c, "Your turn", t)
    pos = {}
    for r, (lab, opts, pick, tp) in enumerate(L1_CHIPS):
        y = 110 + r*90; txt(c, lab.upper(), 450, y+28, 15, (0.8, 0.88, 1))
        x = 560
        for j, o in enumerate(opts):
            sel = ease(prog(t, tp+0.25, tp+0.45)) if j == pick else 0
            w = chip(c, x, y, o, sel, 120); pos[(r, j)] = (x+60, y+21); x += w+14
    # build button
    press = prog(t, 5.0, 5.2) - prog(t, 5.2, 5.4)
    c.set_source_rgb(*lerp3(GREEN, (0.05, 0.4, 0.2), press)); rr(c, 560, 390, 400, 60, 30); c.fill(); txt(c, "BUILD", 760, 430, 24, WHITE, align="c")
    # cursor path
    pts = [(1250, 600, 0)] + [(*pos[(r, L1_CHIPS[r][2])], L1_CHIPS[r][3]) for r in range(3)] + [(760, 420, 4.6)]
    cx, cy = pts[0][:2]
    for (x0, y0, t0), (x1, y1, t1) in zip(pts, pts[1:]):
        if t >= t0 - 0.9: k = ease(prog(t, t1-0.9, t1)); cx, cy = lerp(x0, x1, k), lerp(y0, y1, k)
    pr = max([prog(t, tp, tp+0.2)-prog(t, tp+0.2, tp+0.4) for *_, tp in L1_CHIPS] + [press])
    if t < 6.2: cursor(c, cx, cy, pr)
    if t > 5.6:
        k = back(prog(t, 5.6, 6.3))
        browser(c, 990, 120, 270, 380, "space-chikoo.page", k)
        if t > 6.2:
            a = ease(prog(t, 6.2, 6.7)); c.set_source_rgba(*hexc("3A2A7A"), a); rr(c, 990, 160, 270, 340, 0); c.fill()
            for i in range(14): c.set_source_rgba(1, 1, 1, a*0.8); c.arc(1000+(i*53) % 250, 175+(i*97) % 300, 2, 0, 6.3); c.fill()
            txt(c, "Space Chikoo!", 1125, 215, 24, YEL, align="c", alpha=a)
            robo(c, 1125, 320, 0.6, face=hexc("7048C8"))
            c.set_source_rgba(*YEL, a); rr(c, 1065, 420, 120, 42, 21); c.fill(); txt(c, "Blast off", 1125, 447, 17, DARK, align="c", alpha=a)
            sparkles(c, 1125, 320, prog(t, 6.4, 7.6), 14, 130)

# ================= LESSON 2 =================
def code_lines(t, ops):
    """ops: list of [prefix, values timeline [(t, text)], suffix, state timeline [(t,state)]]"""
    out = []
    for pre, vals, suf, sts in ops:
        v = vals[0][1]
        for i, (tt, s) in enumerate(vals[1:], 1):
            if t >= tt:  # delete then type animation
                prev = vals[i-1][1]; dt = t-tt
                nd = int(dt*16)
                v = prev[:max(0, len(prev)-nd)] if nd < len(prev) else s[:int((dt-len(prev)/16)*12)+0]
                if (dt-len(prev)/16)*12 >= len(s): v = s
        st = None
        for tt, s in sts:
            if t >= tt: st = s
        out.append((pre+v+suf, st))
    return out

def l2_read(c, t):
    camera(c, t, [(0, 1, 840, 360), (1.5, 1, 840, 360), (2.4, 1.7, 640, 270), (4.4, 1.7, 640, 270), (5.4, 1.7, 1110, 290), (7.4, 1.7, 1110, 290), (8.3, 1, 840, 360)])
    title_tag(c, "Read the code", t)
    st = [(0, None), (2.2, "focus")]
    lines = code_lines(t, [[".face { background: ", [(0, "blue")], "; }", [(0, None)]],
                           [".eyes { color: ", [(0, "white")], "; }", st],
                           ["h1 { font-size: ", [(0, "32px")], "; }", [(0, None)]]])
    editor(c, 440, 170, 520, lines, "style.css")
    browser(c, 990, 120, 270, 360, "chikoo.page")
    txt(c, "Hi, I'm Chikoo!", 1125, 215, 24, BLUE, align="c")
    glow = ease(prog(t, 4.4, 5.0)) * (0.6+0.4*math.sin(t*6))
    robo(c, 1125, 330, 0.7, glow=glow if t > 4.4 else 0)
    k = ease(prog(t, 3.6, 4.6))
    if k > 0:
        c.set_source_rgba(*YEL, 1); c.set_line_width(4); c.set_dash([10, 8])
        x0, y0, x1, y1 = 905, 283, 1085, 322
        c.move_to(x0, y0); c.curve_to(lerp(x0, 1000, k), y0-40*k, lerp(x0, 1040, k), lerp(y0, y1, k)-30*k, lerp(x0, x1, k), lerp(y0, y1, k)); c.stroke(); c.set_dash([])

def l2_change(c, t):
    camera(c, t, [(0, 1.5, 700, 280), (3.8, 1.5, 700, 280), (4.8, 1, 840, 360)])
    title_tag(c, "Change one word", t)
    lines = code_lines(t, [[".face { background: ", [(0, "blue")], "; }", [(0, None)]],
                           [".eyes { color: ", [(0, "white"), (1.0, "red")], "; }", [(0, "focus"), (3.0, "green")]],
                           ["h1 { font-size: ", [(0, "32px")], "; }", [(0, None)]]])
    editor(c, 440, 170, 520, lines, "style.css")
    browser(c, 990, 120, 270, 360, "chikoo.page")
    txt(c, "Hi, I'm Chikoo!", 1125, 215, 24, BLUE, align="c")
    k = ease(prog(t, 3.1, 3.5))
    robo(c, 1125, 330, 0.7 + 0.08*math.sin(math.pi*prog(t, 3.1, 3.6)), eye=lerp3(WHITE, RED, k))
    sparkles(c, 1125, 318, prog(t, 3.2, 4.4), 12, 110)
    if t > 5.2:
        kb = back(prog(t, 5.2, 5.6)); c.save(); c.translate(700, 520); c.scale(kb, kb)
        c.set_source_rgb(*GREEN); rr(c, -170, -26, 340, 52, 26); c.fill(); txt(c, "Page updates live!", 0, 9, 20, WHITE, align="c"); c.restore()

def l2_fix(c, t):
    camera(c, t, [(0, 1, 840, 360), (0.8, 1, 840, 360), (1.6, 1.6, 700, 280), (4.2, 1.6, 700, 280), (5.0, 1, 840, 360)])
    title_tag(c, "Red to Green", t)
    lines = code_lines(t, [[".face { background: ", [(0, "blue")], "; }", [(0, None)]],
                           [".eyes { color: ", [(0, "whiet"), (5.4, "white")], "; }", [(0, "red"), (6.9, "green")]],
                           ["h1 { font-size: ", [(0, "32px")], "; }", [(0, None)]]])
    editor(c, 440, 170, 520, lines, "style.css")
    browser(c, 990, 120, 270, 360, "chikoo.page")
    txt(c, "Hi, I'm Chikoo!", 1125, 215, 24, BLUE, align="c")
    fixed = ease(prog(t, 6.9, 7.3))
    robo(c, 1125, 330, 0.7, eye_alpha=fixed)
    if t < 6.9:
        k = back(prog(t, 1.0, 1.4)); c.save(); c.translate(1125, 440); c.scale(k, k)
        c.set_source_rgb(*RED); rr(c, -95, -22, 190, 44, 22); c.fill(); txt(c, "Eyes missing!", 0, 7, 17, WHITE, align="c"); c.restore()
        if t > 4.4:
            k = back(prog(t, 4.4, 4.8)); c.save(); c.translate(700, 520); c.scale(k, k)
            c.set_source_rgb(1, 1, 1); rr(c, -190, -26, 380, 52, 26); c.fill(); txt(c, 'Hint: "whiet" is not a colour', 0, 8, 19, RED, align="c"); c.restore()
    sparkles(c, 1125, 318, prog(t, 7.0, 8.2), 14, 120); sparkles(c, 920, 280, prog(t, 6.9, 7.9), 10, 60)

def l2_dark(c, t):
    camera(c, t, [(0, 1, 840, 360), (0.6, 1, 840, 360), (1.4, 1.6, 700, 240), (5.8, 1.6, 700, 240), (6.8, 1, 840, 360)])
    k = back(prog(t, 0.1, 0.5)); c.save(); c.translate(700, 120); c.scale(k, k)
    c.set_source_rgb(*hexc("7048C8")); rr(c, -230, -26, 460, 52, 26); c.fill(); txt(c, "CHALLENGE: dark mode in 2 lines", 0, 8, 19, WHITE, align="c"); c.restore()
    lines = code_lines(t, [["body { background: ", [(0, "white"), (1.8, "black")], "; }", [(1.5, "focus"), (3.2, "green")]],
                           [".face { background: ", [(0, "blue"), (3.6, "navy")], "; }", [(3.4, "focus"), (5.2, "green")]],
                           [".eyes { color: ", [(0, "white")], "; }", [(0, None)]]])
    editor(c, 440, 170, 520, lines, "style.css")
    browser(c, 990, 120, 270, 360, "chikoo.page")
    d1 = ease(prog(t, 3.2, 3.7)); d2 = ease(prog(t, 5.2, 5.7))
    c.set_source_rgba(*hexc("0B1020"), d1); c.rectangle(990, 160, 270, 304); c.fill(); rr(c, 990, 400, 270, 80, 16); c.fill()
    txt(c, "Hi, I'm Chikoo!", 1125, 215, 24, lerp3(BLUE, WHITE, d1), align="c")
    robo(c, 1125, 330, 0.7, face=lerp3(BLUE, hexc("1B2A5C"), d2), glow=d2*0.7)
    if t > 6.8:
        kb = back(prog(t, 6.8, 7.2)); c.save(); c.translate(700, 520); c.scale(kb, kb)
        c.set_source_rgb(*GREEN); rr(c, -150, -26, 300, 52, 26); c.fill(); txt(c, "Dark mode: done!", 0, 9, 20, WHITE, align="c"); c.restore()
        sparkles(c, 1125, 320, prog(t, 6.8, 8.0), 14, 130)

VIDEOS = {
 "lesson1": [
  ("a", 5, title_scene("LESSON 1", "Your First AI Build", "AI can build, not just chat"), [], False),
  ("b", 9, l1_chat, [(0.3, "This is a chat AI. You type a message..."), (3.6, "...and it answers in words. Useful, but it only talks!")], True),
  ("c", 11, l1_build, [(0.3, "Now meet a builder AI. Same prompt..."), (2.8, "...but it writes real code for you!"), (5.6, "And the code turns into a live webpage. Tap the button!")], True),
  ("d", 11, l1_parts, [(0.3, "Every webpage has 3 parts."), (1.3, "HTML is the bones. It gives the page its structure."), (4.2, "CSS is the clothes. Colours, sizes and style."), (7.2, "JS is the brain. It makes things happen when you tap!")], True),
  ("e", 9, l1_chips, [(0.3, "Your turn! Pick a topic, a colour and a vibe..."), (5.0, "...press Build and boom: your very own page!")], True),
  ("f", 4, outro_scene("Let's build!", "Lesson 1 · Your First AI Build"), [], False),
 ],
 "lesson2": [
  ("a", 5, title_scene("LESSON 2", "Hack the Code", "Reading code is a superpower"), [], False),
  ("b", 9.5, l2_read, [(0.3, "Here's the code for Chikoo's page. Just 3 lines!"), (2.3, "Each line controls one thing. This line..."), (4.8, "...sets the colour of Chikoo's eyes!")], True),
  ("c", 8, l2_change, [(0.3, "Let's hack it. Change white to red..."), (3.4, "Whoa! Change one word, and the page updates live.")], True),
  ("d", 9.5, l2_fix, [(0.3, "Uh oh. A typo! The line turns red..."), (2.6, "...and Chikoo's eyes disappear. Can you spot it?"), (5.3, "Fix the spelling... and it turns green!")], True),
  ("e", 9, l2_dark, [(0.3, "Challenge time: dark mode in just 2 lines."), (1.6, "First, make the page background black..."), (3.5, "...then make Chikoo's face navy."), (6.9, "Done! You just hacked your first code.")], True),
  ("f", 4, outro_scene("You're a hacker!", "Lesson 2 · Hack the Code"), [], False),
 ]}

if __name__ == "__main__":
    vid = sys.argv[1]; mode = sys.argv[2] if len(sys.argv) > 2 else "render"
    os.makedirs(vid, exist_ok=True)
    if mode == "preview":  # args: scene time
        sc = dict((s[0], s) for s in VIDEOS[vid])[sys.argv[3]]; t = float(sys.argv[4])
        _, dur, fn, bub, clip = sc
        surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(surf); bg(c, t)
        c.save()
        if clip: c.rectangle(400, 0, W-400, H); c.clip()
        fn(c, t); c.restore()
        if clip: chikoo(c, t, 200, 712, 300); bubble(c, t, bub)
        surf.write_to_png(f"prev_{vid}_{sys.argv[3]}_{t}.png")
    else:
        files = []
        for key, dur, fn, bub, clip in VIDEOS[vid]:
            out = f"{vid}/{key}.mp4"; render_scene(out, dur, fn, bub, clip=clip, chik=clip); files.append(out)
        open(f"{vid}/list.txt", "w").write("".join(f"file '{os.path.basename(f)}'\n" for f in files))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", f"{vid}/list.txt", "-c", "copy", f"{vid}.mp4"], check=True)
        print("done", vid)
