"""World 2 · Lesson 1 concept video (vertical 1080x1920), Mr Chikoo teaching.
python3 w2l1.py render            -> out/w2_l1.mp4   (uses audio/w2_l1/NN.wav if present, else estimated timing)
python3 w2l1.py still <scene> <t> -> still png
"""
import cairocffi as cairo, math, subprocess, sys, os, json, wave, struct, random
W, H, FPS = 1080, 1920, 30
HERE = os.path.dirname(os.path.abspath(__file__))
SFX = os.environ.get('W2SFX', '/mnt/user-data/uploads/MR_Chikoo/reels/sfx/')
AUD = os.path.join(HERE, 'audio', 'w2_l1')
LINES = json.load(open(os.path.join(HERE, 'w2_l1.json')))
OUTNAME = 'w2_l1.mp4'; CUR = None; CUR_I = 0; BEDVOL = 0.10; BEDFILE = 'pad.wav'

def hexc(h): h = h.lstrip('#'); return tuple(int(h[i:i+2], 16)/255 for i in (0, 2, 4))
WHITE = (1, 1, 1); DARK = hexc('121A2B'); BLUE = hexc('1E78D7'); NAVY = hexc('0A2A66'); YEL = hexc('FFCB2E')
GREEN = hexc('22B35E'); RED = hexc('E5483B'); PINK = hexc('FF6FA3'); PURP = hexc('7048C8'); GREY = hexc('8A94A6'); LIME = hexc('5BE38A')

def cl(x, a=0., b=1.): return max(a, min(b, x))
def ease(x): x = cl(x); return x*x*(3-2*x)
def eout(x): x = cl(x); return 1-(1-x)**3
def back(x): x = cl(x); c = 1.9; return 1+(c+1)*(x-1)**3+c*(x-1)**2
def prog(t, a, b): return cl((t-a)/(b-a)) if b > a else float(t >= a)
def lerp(a, b, k): return a+(b-a)*k
def mix(a, b, k): return tuple(lerp(a[i], b[i], k) for i in range(3))

# ---------- images ----------
_IMG = {}
def surf(name):
    if name not in _IMG: _IMG[name] = cairo.ImageSurface.create_from_png(os.path.join(HERE, 'p', name+'.png'))
    return _IMG[name]
def img(c, name, cx, by, h, alpha=1., rot=0., sx=1., anchor='bottom'):
    s = surf(name); k = h/s.get_height()
    c.save(); c.translate(cx, by); c.rotate(rot); c.scale(k*sx, k)
    oy = -s.get_height() if anchor == 'bottom' else -s.get_height()/2
    c.set_source_surface(s, -s.get_width()/2, oy); c.get_source().set_filter(cairo.FILTER_GOOD)
    c.paint_with_alpha(alpha); c.restore()

# ---------- drawing helpers ----------
def rr(c, x, y, w, h, r):
    r = min(r, w/2, h/2); c.new_sub_path(); c.arc(x+w-r, y+r, r, -math.pi/2, 0); c.arc(x+w-r, y+h-r, r, 0, math.pi/2)
    c.arc(x+r, y+h-r, r, math.pi/2, math.pi); c.arc(x+r, y+r, r, math.pi, 1.5*math.pi); c.close_path()
def font(c, size, bold=True, face='Poppins'):
    c.select_font_face(face, 0, 1 if bold else 0); c.set_font_size(size)
def tw(c, s): return c.text_extents(s)[4]
def txt(c, s, x, y, size, col=WHITE, align='l', alpha=1., bold=True, face='Poppins', stroke=0):
    font(c, size, bold, face); w = tw(c, s); dx = {'l': 0, 'c': -w/2, 'r': -w}[align]
    if stroke:
        c.move_to(x+dx, y); c.text_path(s); c.set_source_rgba(0, 0, 0, alpha); c.set_line_width(stroke); c.set_line_join(1); c.stroke()
    c.set_source_rgba(*col, alpha); c.move_to(x+dx, y); c.show_text(s); return w
def shadow(c, x, y, w, h, r, a=.28, off=14):
    for i in range(4): c.set_source_rgba(0, 0, 0, a/4); rr(c, x-i*3, y+off-i*2, w+i*6, h+i*6, r+i*3); c.fill()
def pill(c, s, cx, cy, size, bg, fg=DARK, k=1., alpha=1.):
    if k <= 0: return
    font(c, size); w = tw(c, s)+size*1.3; h = size*1.75
    c.save(); c.translate(cx, cy); c.scale(k, k)
    c.set_source_rgba(0, 0, 0, .25*alpha); rr(c, -w/2+4, -h/2+8, w, h, h/2); c.fill()
    c.set_source_rgba(*bg, alpha); rr(c, -w/2, -h/2, w, h, h/2); c.fill()
    txt(c, s, 0, size*0.36, size, fg, 'c', alpha); c.restore()
def sparkles(c, x, y, k, n=12, r=160, seed=1):
    if k <= 0 or k >= 1: return
    rnd = random.Random(seed)
    for i in range(n):
        a = i/n*2*math.pi+rnd.random()*.4; d = r*eout(k)*(.6+.5*rnd.random()); col = [YEL, WHITE, LIME, PINK][i % 4]
        c.set_source_rgba(*col, 1-k); star(c, x+math.cos(a)*d, y+math.sin(a)*d, 14*(1-k)+4); c.fill()
def star(c, x, y, r):
    c.move_to(x, y-r)
    for i in range(1, 8): ang = -math.pi/2+i*math.pi/4; rad = r if i % 2 == 0 else r*.38; c.line_to(x+math.cos(ang)*rad, y+math.sin(ang)*rad)
    c.close_path()
def confetti(c, x, y, k, n=40, seed=3, spread=420):
    if k <= 0 or k >= 1: return
    rnd = random.Random(seed)
    for i in range(n):
        vx = (rnd.random()-.5)*spread*2; vy = -rnd.random()*900-300; t = k*1.6
        px = x+vx*t; py = y+vy*t+900*t*t; col = [YEL, PINK, LIME, BLUE, WHITE, RED][i % 6]
        c.save(); c.translate(px, py); c.rotate(t*8+i); c.set_source_rgba(*col, 1-k*.8); c.rectangle(-9, -5, 18, 10); c.fill(); c.restore()
def finger(c, x, y, press=0.):
    c.save(); c.translate(x, y); c.scale(1-.12*press, 1-.12*press)
    if press > 0:
        c.set_source_rgba(1, 1, 1, .45*press); c.arc(0, 0, 50*press+20, 0, 2*math.pi); c.fill()
    c.set_source_rgba(0, 0, 0, .25); c.arc(8, 34, 30, 0, 2*math.pi); c.fill()
    c.set_source_rgb(*hexc('FFD7B5')); rr(c, -16, -6, 32, 90, 16); c.fill(); c.arc(0, 70, 30, 0, 2*math.pi); c.fill()
    c.set_source_rgb(*hexc('FFF1E6')); rr(c, -9, -2, 18, 22, 8); c.fill(); c.restore()
def ripple(c, x, y, k):
    if 0 < k < 1:
        c.set_source_rgba(1, 1, 1, .7*(1-k)); c.set_line_width(6); c.arc(x, y, 20+90*eout(k), 0, 2*math.pi); c.stroke()

# ---------- phone mockup ----------
def phone(c, cx, cy, w, h, content, k=1., alpha=1., tilt=0.):
    if k <= 0: return
    c.save(); c.translate(cx, cy); c.rotate(tilt); c.scale(k, k); c.translate(-w/2, -h/2)
    shadow(c, 0, 0, w, h, 70, .35, 26)
    g = cairo.LinearGradient(0, 0, w, h); g.add_color_stop_rgb(0, *hexc('2A3550')); g.add_color_stop_rgb(1, *hexc('0E1424'))
    c.set_source(g); rr(c, 0, 0, w, h, 70); c.fill()
    sx, sy, sw, sh = 16, 16, w-32, h-32
    c.save(); rr(c, sx, sy, sw, sh, 56); c.clip(); content(c, sx, sy, sw, sh); c.restore()
    c.set_source_rgb(0, 0, 0); rr(c, w/2-60, 34, 120, 34, 17); c.fill()          # dynamic island
    c.set_source_rgba(1, 1, 1, .08); c.move_to(w*.62, 0); c.line_to(w, 0); c.line_to(w, h*.35); c.close_path(); c.fill()  # glare
    c.restore()

# ---------- background ----------
def bg(c, t, hue=0.):
    g = cairo.LinearGradient(0, 0, W*.3, H); g.add_color_stop_rgb(0, *mix(hexc('0B3D91'), hexc('2A1B6E'), hue)); g.add_color_stop_rgb(1, *mix(hexc('2E8EEA'), hexc('5B3BC8'), hue))
    c.set_source(g); c.paint()
    c.save(); c.translate(W/2, 760); c.rotate(t*.08)               # slow light rays
    for i in range(14):
        c.set_source_rgba(1, 1, 1, .035); c.move_to(0, 0); a = i*2*math.pi/14
        c.arc(0, 0, 1500, a, a+.12); c.close_path(); c.fill()
    c.restore()
    for i in range(12):
        x = (i*211+t*18*(1+i % 3)) % (W+240)-120; y = 120+(i*331) % 1700+22*math.sin(t*.7+i)
        c.set_source_rgba(1, 1, 1, .05); c.arc(x, y, 24+i*7, 0, 2*math.pi); c.fill()
    c.set_source_rgba(1, 1, 1, .07)
    for gx in range(0, W, 54):
        for gy in range(0, H, 54): c.rectangle(gx, gy, 3, 3)
    c.fill()

# ---------- page content (inside the phone) ----------
def page_chikoo(c, x, y, w, h, t, built=1., colour=1., js=0., wave_k=0.):
    """built: blocks appear; colour: 0 = grey wireframe, 1 = styled; js: button press anim"""
    c.set_source_rgb(*mix(hexc('EEF1F6'), hexc('F4F8FF'), colour)); c.rectangle(x, y, w, h); c.fill()
    blocks = [('hdr', x+30, y+90, w-60, 120), ('img', x+70, y+240, w-140, 330), ('t1', x+60, y+600, w-120, 34), ('t2', x+110, y+650, w-220, 34), ('btn', x+w/2-130, y+730, 260, 90)]
    cols = {'hdr': BLUE, 'img': hexc('D7E9FF'), 't1': hexc('9CC9F5'), 't2': hexc('C7DFF8'), 'btn': hexc('FF6FA3')}
    for i, (nm, bx, by, bw, bh) in enumerate(blocks):
        a = eout(prog(built, i*.16, i*.16+.35))
        if a <= 0: continue
        c.save(); c.translate(bx+bw/2, by+bh/2); c.scale(lerp(.6, 1, a), lerp(.6, 1, a)); c.translate(-(bx+bw/2), -(by+bh/2))
        press = js if nm == 'btn' else 0
        col = mix(hexc('C9D0DC'), cols[nm], colour)
        if nm == 'btn': col = mix(col, hexc('D9407A'), press)
        c.set_source_rgba(*col, a); rr(c, bx, by+press*6, bw, bh, 26 if nm in ('btn', 'img') else 16); c.fill()
        if colour < .5:
            c.set_source_rgba(.45, .5, .6, a); c.set_line_width(3); c.set_dash([12, 9]); rr(c, bx, by, bw, bh, 16); c.stroke(); c.set_dash([])
        if colour > .3:
            ca = ease((colour-.3)/.7)*a
            if nm == 'hdr': txt(c, "Hi, I'm Chikoo!", bx+bw/2, by+78, 46, WHITE, 'c', ca)
            if nm == 'btn': txt(c, 'WAVE', bx+bw/2, by+60+press*6, 40, WHITE, 'c', ca)
        if nm == 'img' and colour > .3:
            bounce = math.sin(wave_k*math.pi*3)*(1-wave_k)*.15 if wave_k > 0 else 0
            img(c, 'auth', bx+bw/2, by+bh-6, bh-20, ease((colour-.3)/.7)*a, rot=bounce)
        c.restore()
    if wave_k > 0 and wave_k < 1:
        k = back(prog(wave_k, 0, .25)); c.save(); c.translate(x+w-120, y+300); c.scale(k, k)
        c.set_source_rgb(*LIME); rr(c, -95, -40, 190, 80, 40); c.fill(); txt(c, 'Hello!', 0, 15, 40, DARK, 'c'); c.restore()
        confetti(c, x+w/2, y+420, wave_k, 36, 5, 300)

def page_space(c, x, y, w, h, t, k=1.):
    c.set_source_rgb(*hexc('241A5C')); c.rectangle(x, y, w, h); c.fill()
    rnd = random.Random(9)
    for i in range(40):
        c.set_source_rgba(1, 1, 1, .4+.6*abs(math.sin(t*2+i))); c.arc(x+rnd.random()*w, y+rnd.random()*h, 2+rnd.random()*2.5, 0, 6.3); c.fill()
    c.set_source_rgb(*hexc('FF9F43')); c.arc(x+w-70, y+110, 34, 0, 6.3); c.fill()
    txt(c, 'Space Chikoo!', x+w/2, y+215, 54, YEL, 'c')
    img(c, 'full5', x+w/2, y+690+12*math.sin(t*3), 470)
    c.set_source_rgb(*LIME); rr(c, x+w/2-150, y+740, 300, 92, 46); c.fill(); txt(c, 'BLAST OFF', x+w/2, y+801, 38, DARK, 'c')

def chat_app(c, x, y, w, h, t, typed='', sent=False, reply='', dots=False):
    c.set_source_rgb(1, 1, 1); c.rectangle(x, y, w, h); c.fill()
    c.set_source_rgb(*hexc('F3F5F9')); c.rectangle(x, y, w, 150); c.fill()
    c.set_source_rgb(*BLUE); c.arc(x+70, y+105, 26, 0, 6.3); c.fill(); txt(c, 'AI', x+70, y+116, 26, WHITE, 'c')
    txt(c, 'Chat AI', x+112, y+118, 34, DARK)
    if sent:
        font(c, 30, False, 'Inter'); bw = tw(c, 'Make a webpage about Chikoo')+50
        c.set_source_rgb(*BLUE); rr(c, x+w-30-bw, y+200, bw, 70, 30); c.fill(); txt(c, 'Make a webpage about Chikoo', x+w-30-bw+25, y+246, 30, WHITE, bold=False, face='Inter')
    if dots:
        c.set_source_rgb(*hexc('EEF2F7')); rr(c, x+30, y+310, 150, 70, 30); c.fill()
        for i in range(3): c.set_source_rgb(*GREY); c.arc(x+70+i*35, y+345-8*abs(math.sin(t*7+i)), 9, 0, 6.3); c.fill()
    if reply:
        lines = ['Sure! A webpage about Chikoo', 'could have a big title, a photo', 'and some fun facts about him.']
        c.set_source_rgb(*hexc('EEF2F7')); rr(c, x+30, y+310, w-120, 200, 30); c.fill(); n = 0
        for i, ln in enumerate(lines):
            txt(c, reply[n:n+len(ln)], x+60, y+370+52*i, 30, DARK, bold=False, face='Inter'); n += len(ln)+1
    c.set_source_rgb(*hexc('F1F4F8')); rr(c, x+24, y+h-130, w-48, 86, 43); c.fill()
    if not sent: txt(c, typed+('|' if int(t*3) % 2 else ''), x+60, y+h-75, 30, DARK, bold=False, face='Inter')
    else: txt(c, 'Ask anything...', x+60, y+h-75, 30, GREY, bold=False, face='Inter')
    c.set_source_rgb(*BLUE); c.arc(x+w-80, y+h-87, 32, 0, 6.3); c.fill()
    c.set_source_rgb(1, 1, 1); c.move_to(x+w-92, y+h-100); c.line_to(x+w-68, y+h-87); c.line_to(x+w-92, y+h-74); c.close_path(); c.fill()

def editor(c, x, y, w, lines, title='index.html'):
    h = 120+76*len(lines)
    shadow(c, x, y, w, h, 30)
    c.set_source_rgb(*hexc('0F1B2D')); rr(c, x, y, w, h, 30); c.fill()
    for i, col in enumerate(['FF5F57', 'FEBC2E', '28C840']): c.set_source_rgb(*hexc(col)); c.arc(x+40+i*32, y+44, 11, 0, 6.3); c.fill()
    txt(c, title, x+150, y+54, 28, hexc('8FA3C0'), bold=False, face='Inter')
    for i, s in enumerate(lines):
        ly = y+100+76*i
        txt(c, str(i+1), x+36, ly+46, 28, hexc('51627A'), bold=False, face='DejaVu Sans Mono')
        parts = s.split('|')   # crude colouring: tag|text|tag
        xx = x+80
        for j, p in enumerate(parts):
            col = [hexc('7CC4FF'), hexc('E8F0FF'), hexc('FFB86B')][j % 3]
            xx += txt(c, p, xx, ly+46, 30, col, bold=False, face='DejaVu Sans Mono')
    return h

# ---------- bone / shirt / bolt icons ----------
def icon(c, kind, cx, cy, s, col):
    c.save(); c.translate(cx, cy); c.scale(s, s); c.set_source_rgb(*col)
    if kind == 'bone':
        rr(c, -40, -10, 80, 20, 10); c.fill()
        for dx in (-40, 40):
            for dy in (-12, 12): c.arc(dx, dy, 14, 0, 6.3); c.fill()
    elif kind == 'shirt':
        c.move_to(-20, -40); c.line_to(-50, -25); c.line_to(-40, 0); c.line_to(-28, -6); c.line_to(-28, 40); c.line_to(28, 40); c.line_to(28, -6)
        c.line_to(40, 0); c.line_to(50, -25); c.line_to(20, -40); c.curve_to(10, -26, -10, -26, -20, -40); c.close_path(); c.fill()
    elif kind == 'bolt':
        c.move_to(8, -45); c.line_to(-30, 8); c.line_to(-4, 8); c.line_to(-12, 45); c.line_to(30, -10); c.line_to(4, -10); c.close_path(); c.fill()
    c.restore()

def part_card(c, label, word, kind, col, cx, cy, k):
    if k <= 0: return
    c.save(); c.translate(cx, cy); c.scale(back(k), back(k))
    shadow(c, -150, -95, 300, 190, 34)
    c.set_source_rgb(1, 1, 1); rr(c, -150, -95, 300, 190, 34); c.fill()
    c.set_source_rgb(*col); rr(c, -150, -95, 300, 16, 8); c.fill()
    icon(c, kind, -88, 5, .9, col)
    txt(c, label, -30, -2, 58, DARK); txt(c, '= '+word, -30, 52, 34, col)
    c.restore()

def tracker(c, active, k):
    if k <= 0: return
    labs = [('HTML', YEL), ('CSS', PINK), ('JS', LIME)]
    for i, (l, col) in enumerate(labs):
        x = W/2+(i-1)*230; on = i == active; done = i < active
        a = ease(k)
        c.set_source_rgba(*(col if on or done else (1, 1, 1)), (1 if on or done else .25)*a); rr(c, x-95, 150, 190, 70, 35); c.fill()
        txt(c, l, x, 197, 34, DARK if on or done else WHITE, 'c', a)
        if i < 2: c.set_source_rgba(1, 1, 1, .35*a); c.rectangle(x+100, 183, 30, 5); c.fill()

# ---------- scenes: fn(c, t, D) ----------
def s_intro(c, t, D):
    k = back(prog(t, .1, .6)); pill(c, 'WORLD 2  ·  LESSON 1', W/2, 330, 38, YEL, k=k)
    for i, (s, y) in enumerate([('Your First', 520), ('AI Build', 680)]):
        a = eout(prog(t, .35+i*.18, .9+i*.18)); c.save(); c.translate(0, 60*(1-a))
        txt(c, s, W/2, y, 150, WHITE, 'c', a, stroke=0); c.restore()
    a = eout(prog(t, 1.0, 1.5)); txt(c, 'AI can build, not just chat', W/2, 790, 44, hexc('CFE3FF'), 'c', a, bold=False, face='Inter')
    sparkles(c, W/2, 560, prog(t, .5, 1.8), 18, 520)
    # hero walks in
    x = lerp(-300, W/2, eout(prog(t, .2, 1.3))); bob = abs(math.sin(t*6))*14*(1-prog(t, 1.2, 1.4))
    img(c, 'hero', x, 1900-bob, 800, rot=.05*math.sin(t*3))

def s_chat(c, t, D):
    z = lerp(1.25, 1, ease(prog(t, 1.6, 2.6)))
    c.save(); c.translate(W/2, 720); c.scale(z, z); c.translate(-W/2, -720+lerp(-180, 0, ease(prog(t, 1.6, 2.6))))
    msg = 'Make a webpage about Chikoo'
    typed = msg[:int(cl((t-.3)*16, 0, len(msg)))]; sent = t > 2.3
    reply = '' if t < 3.4 else ('Sure! A webpage about Chikoo could have a big title, a photo and some fun facts about him.')[:int((t-3.4)*38)]
    k = back(prog(t, 0, .45))
    phone(c, W/2, 720, 560, 980, fit(lambda c, x, y, w, h: chat_app(c, x, y, w, h, t, typed, sent, reply, 2.6 < t < 3.4), 568), k)
    c.restore()
    if t > D-2.2: pill(c, 'SIRF WORDS', W/2, 240, 44, WHITE, k=back(prog(t, D-2.2, D-1.9)))

def s_mystery(c, t, D):
    a = 1-ease(prog(t, 0, .5))
    if a > 0: phone(c, lerp(W/2, -200, 1-a), 720, 560, 980, fit(lambda c, x, y, w, h: chat_app(c, x, y, w, h, t, '', True, 'x'*200), 568), a, a)
    k = back(prog(t, .3, .9)); cx, cy = W/2, 700
    if k > 0:
        c.save(); c.translate(cx, cy); c.scale(k, k)
        for r, sp, col in [(330, .6, YEL), (260, -.9, LIME), (190, 1.3, PINK)]:
            c.save(); c.rotate(t*sp); c.set_line_width(10); c.set_dash([40, 26]); c.set_source_rgba(*col, .85); c.arc(0, 0, r, 0, 6.3); c.stroke(); c.restore()
        c.set_dash([])
        g = cairo.RadialGradient(0, 0, 10, 0, 0, 160); g.add_color_stop_rgb(0, *hexc('7FD3FF')); g.add_color_stop_rgb(1, *BLUE)
        c.set_source(g); c.arc(0, 0, 150, 0, 6.3); c.fill()
        txt(c, '</>', 0, 30, 96, WHITE, 'c')
        for i, sym in enumerate(['{ }', '#', '( )', '<h1>', ';', 'px']):
            a2 = t*.8+i*math.pi/3; txt(c, sym, math.cos(a2)*400, math.sin(a2)*400+14, 40, WHITE, 'c', .8)
        c.restore()
    sparkles(c, cx, cy, prog(t, .6, 1.9), 16, 420, 7)
    pill(c, 'BUILDER AI', W/2, 240, 48, BLUE, WHITE, k=back(prog(t, .5, .9)))

CODE = ['<h1>|Hi, I\'m Chikoo!|</h1>', 'h1 { |color: blue| }', '<button>|Wave|</button>']
def s_reveal(c, t, D):
    full = '\n'.join(s.replace('|', '') for s in CODE); n = int(cl((t-.2)*30, 0, len(full)))
    shown = full[:n].split('\n'); lines = []
    for i, s in enumerate(CODE):
        if i < len(shown):
            raw = shown[i]; parts = s.split('|'); out = []; rem = raw
            for p in parts: out.append(rem[:len(p)]); rem = rem[len(p):]
            lines.append('|'.join(out))
        else: lines.append('')
    m = ease(prog(t, 1.6, 2.4))     # editor moves up & shrinks
    c.save(); c.translate(W/2, lerp(640, 345, m)); s = lerp(1.15, .72, m); c.scale(s, s)
    editor(c, -460, -190, 920, lines, 'AI is writing index.html...'); c.restore()
    kp = back(prog(t, 2.0, 2.7))
    if kp > 0:
        phone(c, W/2, 830, 420, 780, fit(lambda c, x, y, w, h: page_chikoo(c, x, y, w, h, t, prog(t, 2.3, 3.4), prog(t, 2.8, 3.6))), kp)
        c.set_source_rgba(1, 1, 1, .9); c.set_line_width(8)
    sparkles(c, W/2, 830, prog(t, 3.3, 4.6), 18, 380, 11)
    if t > 3.4: pill(c, 'ASLI WEBPAGE!', W/2, 128, 46, GREEN, WHITE, k=back(prog(t, 3.4, 3.8)))

def fit(fn, vw=508):
    def f(c, x, y, w, h):
        k = w/vw; c.save(); c.translate(x, y); c.scale(k, k); fn(c, 0, 0, vw, h/k); c.restore()
    return f
def ph_page(t, built=1, colour=1, js=0, wave=0):
    return fit(lambda c, x, y, w, h: page_chikoo(c, x, y, w, h, t, built, colour, js, wave))
PH = (320, 735, 470, 880)   # phone x, y, w, h for the 3-part scenes (left side)
def s_html(c, t, D):
    tracker(c, 0, prog(t, 0, .5))
    z = lerp(1.0, 1.06, ease(prog(t, .5, D)))
    c.save(); c.translate(PH[0], PH[1]); c.scale(z, z); c.translate(-PH[0], -PH[1])
    phone(c, PH[0], PH[1], PH[2], PH[3], ph_page(t, prog(t, .3, 2.0), 0), back(prog(t, 0, .5)))
    c.restore()
    part_card(c, 'HTML', 'Bones', 'bone', hexc('F2A20C'), 805, 480, prog(t, 2.8, 3.3))
    txt(c, 'structure', 805, 640, 40, WHITE, 'c', ease(prog(t, 5.0, 5.4)), bold=False, face='Inter')
def s_css(c, t, D):
    tracker(c, 1, 1)
    sweep = prog(t, .4, 1.8)
    phone(c, PH[0], PH[1], PH[2], PH[3], ph_page(t, 1, sweep), 1)
    if 0 < sweep < 1:   # paint roller
        y = PH[1]-PH[3]/2+60+sweep*(PH[3]-120)
        c.set_source_rgb(*PINK); rr(c, PH[0]-200, y-28, 400, 56, 28); c.fill(); c.set_source_rgb(*DARK); c.rectangle(PH[0]+190, y-8, 60, 16); c.fill()
    part_card(c, 'CSS', 'Clothes', 'shirt', PINK, 805, 480, prog(t, .2, .7))
    for i, s in enumerate(['colours', 'size', 'style']):
        pill(c, s, 805, 650+i*95, 36, WHITE, DARK, k=back(prog(t, 1.2+i*.35, 1.6+i*.35)))
def s_js(c, t, D):
    tracker(c, 2, 1)
    tp = 2.9; press = prog(t, tp, tp+.12)-prog(t, tp+.12, tp+.3); wave = prog(t, tp+.15, tp+2.2)
    phone(c, PH[0], PH[1], PH[2], PH[3], ph_page(t, 1, 1, press, wave), 1)
    kk = (PH[2]-32)/508; bx, by = PH[0], PH[1]-PH[3]/2+16+775*kk
    fx = lerp(PH[0]+330, bx+10, eout(prog(t, .5, tp))); fy = lerp(PH[1]+500, by+10, eout(prog(t, .5, tp)))
    if t < tp+1.2: finger(c, fx, fy, press)
    ripple(c, bx, by, prog(t, tp+.1, tp+.7))
    part_card(c, 'JS', 'Brain', 'bolt', GREEN, 805, 480, prog(t, .2, .7))
    txt(c, 'makes it act!', 805, 640, 40, WHITE, 'c', ease(prog(t, .8, 1.2)), bold=False, face='Inter')

CHIPS = [('TOPIC', ['Chikoo', 'Space', 'Cricket'], 1), ('COLOUR', ['Blue', 'Purple', 'Green'], 1), ('VIBE', ['Fun', 'Cool', 'Calm'], 0)]
def builder_app(c, x, y, w, h, t, picks, press):
    c.set_source_rgb(*hexc('F4F7FC')); c.rectangle(x, y, w, h); c.fill()
    txt(c, 'Build with AI', x+w/2, y+150, 44, DARK, 'c')
    pos = {}
    for r, (lab, opts, pick) in enumerate(CHIPS):
        yy = y+230+r*190; txt(c, lab, x+40, yy, 26, GREY)
        for j, o in enumerate(opts):
            bx = x+30+j*(w-60)/3; bw = (w-60)/3-14; sel = picks[r] if j == pick else 0
            c.set_source_rgb(*mix(WHITE, YEL, sel)); rr(c, bx, yy+20, bw, 84, 42); c.fill()
            c.set_source_rgba(*mix(hexc('D5DCE6'), hexc('E0A800'), sel), 1); c.set_line_width(3); rr(c, bx, yy+20, bw, 84, 42); c.stroke()
            txt(c, o, bx+bw/2, yy+74, 30, DARK, 'c'); pos[(r, j)] = (bx+bw/2, yy+62)
    c.set_source_rgb(*mix(GREEN, hexc('137A43'), press)); rr(c, x+40, y+h-200+press*6, w-80, 110, 55); c.fill()
    txt(c, 'BUILD', x+w/2, y+h-130+press*6, 46, WHITE, 'c')
    return pos
PB = (W/2, 735, 560, 960)
def s_turn(c, t, D):
    taps = [3.1, 3.8, 4.5]; bt = 5.8
    picks = [prog(t, tp, tp+.2) for tp in taps]; press = prog(t, bt, bt+.12)-prog(t, bt+.12, bt+.3)
    holder = {}
    def content(c, x, y, w, h): holder['pos'] = builder_app(c, x, y, w, h, t, picks, press); holder['xy'] = (x, y, w, h)
    phone(c, PB[0], PB[1], PB[2], PB[3], content, back(prog(t, 0, .5)))
    pos = holder.get('pos', {}); x0, y0 = PB[0]-PB[2]/2, PB[1]-PB[3]/2
    pts = [(W+100, 1700, 0)]+[(x0+pos[(r, CHIPS[r][2])][0], y0+pos[(r, CHIPS[r][2])][1], taps[r]) for r in range(3)]+[(PB[0], PB[1]+PB[3]/2-130, bt)]
    fx, fy = pts[0][:2]
    for (xa, ya, ta), (xb, yb, tb) in zip(pts, pts[1:]):
        if t >= tb-.6: k = eout(prog(t, tb-.6, tb)); fx, fy = lerp(xa, xb, k), lerp(ya, yb, k)
    pr = max([prog(t, tp, tp+.1)-prog(t, tp+.1, tp+.25) for tp in taps]+[press])
    for tp in taps+[bt]: ripple(c, *(pts[[*taps, bt].index(tp)+1][:2]), prog(t, tp, tp+.5))
    if t < bt+.8: finger(c, fx, fy, pr)
    pill(c, 'TUMHARI BAARI!', W/2, 150, 46, YEL, k=back(prog(t, .2, .6)))

def s_outro(c, t, D):
    k = back(prog(t, 0, .5))
    phone(c, W/2, 735, 560, 960, fit(lambda c, x, y, w, h: page_space(c, x, y, w, h, t)), k)
    confetti(c, W/2, 640, prog(t, .2, 2.6), 70, 8, 520)
    sparkles(c, W/2, 735, prog(t, .3, 1.8), 20, 520, 13)
    pill(c, 'PEHLA PAGE READY!', W/2, 150, 46, GREEN, WHITE, k=back(prog(t, .5, .9)))
    pill(c, '+100 XP', W-170, 330, 38, YEL, k=back(prog(t, 1.2, 1.6)))

# scene table: (fn, pose, side, sfx[(name, t, vol)], hue)
SCENES = [
 (s_intro, None, None, [('whoosh', .15, .5), ('sparkle', .6, .5)], 0),
 (s_chat, 'u3_ask', 'R', [('pop', .1, .5), ('tick', 2.3, .6), ('pop', 3.4, .5), ('boing', -2.2, .5)], 0),
 (s_mystery, 'u2_ask', 'L', [('whoosh', .05, .5), ('riser', .3, .4), ('pop', .55, .5)], .4),
 (s_reveal, 'u2_right', 'R', [('tick', .3, .3), ('whoosh', 2.0, .5), ('sparkle', 3.3, .6), ('correct', 3.4, .5)], 0),
 (s_html, 't_think', 'R', [('pop', 2.9, .6), ('ding', 5.0, .4)], 0),
 (s_css, 'point', 'R', [('swoosh_low', .4, .5), ('pop', 1.2, .4), ('pop', 1.55, .4), ('pop', 1.9, .4)], 0),
 (s_js, 'u4_right', 'R', [('pop', .25, .5), ('tick', 2.9, .7), ('correct', 3.05, .5)], 0),
 (s_turn, 't_right', 'R', [('pop', .2, .5), ('tick', 3.1, .6), ('tick', 3.8, .6), ('tick', 4.5, .6), ('tick', 5.8, .7)], 0),
 (s_outro, 'full5', 'L', [('whoosh', .05, .5), ('sparkle', .3, .6), ('correct', .5, .5), ('ding', 1.2, .5)], .25),
]
POSE_H = {'full5': 520, 'point': 620}
LEAD = [.9, .1, .1, .1, .1, .1, .1, .1, .1]

# ---------- timing from audio ----------
def wav_info(p):
    with wave.open(p) as w:
        n = w.getnframes(); sr = w.getframerate(); raw = w.readframes(n); sw = w.getsampwidth()
    vals = struct.unpack('<%dh' % (len(raw)//2), raw) if sw == 2 else []
    hop = sr//FPS; env = []
    for i in range(0, len(vals), hop):
        seg = vals[i:i+hop]; env.append((sum(v*v for v in seg[::4])/max(1, len(seg[::4])))**.5/9000 if seg else 0)
    return n/sr, env
def timeline():
    out = []; t0 = 0.
    for i, ln in enumerate(LINES):
        p = os.path.join(AUD, '%02d.wav' % i)
        if os.path.exists(p): d, env = wav_info(p)
        else: d, env = len(ln['say'])/14.5+.2, None
        D = LEAD[i]+d+.35+(1.2 if i == len(LINES)-1 else 0)
        out.append(dict(start=t0, D=D, vstart=LEAD[i], vdur=d, env=env, wav=p if env is not None else None)); t0 += D
    return out

def speech_at(sc, f):
    env = sc['env']
    if not env: return sc['vdur']*f
    on = [k for k, v in enumerate(env) if v > .05]
    if not on: return sc['vdur']*f
    return on[min(len(on)-1, int(f*len(on)))]/FPS
# ---------- captions ----------
KEY = {'HTML', 'CSS', 'JS', 'AI', 'ChatGPT', 'Build', 'website', 'webpage!', 'prompt', 'code'}
def chunks(s, maxc=26):
    words = s.split(); out = []; cur = ''
    for w in words:
        if len(cur)+len(w)+1 > maxc and cur: out.append(cur); cur = w
        else: cur = (cur+' '+w).strip()
        if cur.endswith(('.', '!', '?', ',', ':')) and len(cur) > 12: out.append(cur); cur = ''
    if cur: out.append(cur)
    return out
def caption(c, s, k, y=1310):
    if k <= 0: return
    font(c, 66); words = s.split(); total = sum(tw(c, w+' ') for w in words); x = W/2-total/2
    c.save(); c.translate(W/2, y); sc = lerp(.85, 1, back(k)); c.scale(sc, sc); c.translate(-W/2, -y)
    for w in words:
        col = YEL if w.strip('.,!?:') in KEY or w in KEY else WHITE
        x += txt(c, w+' ', x, y, 66, col, stroke=14)
    c.restore()

# ---------- presenter ----------
def presenter(c, t, i, sc, prev_pose):
    _, pose, side, _, _ = SCENES[i]
    if not pose: return
    env = sc['env']; vt = t-sc['vstart']
    amp = (env[int(vt*FPS)] if env and 0 <= vt*FPS < len(env) else (abs(math.sin(vt*9))*.6 if 0 < vt < sc['vdur'] else 0))
    k = back(prog(t, 0, .35)) if pose != prev_pose else 1
    h = POSE_H.get(pose, 560); cx = 260 if side == 'L' else W-260
    if pose == 'point': cx = W-300
    by = 1920+(40 if pose not in POSE_H else 10)+(1-k)*500
    bob = 8*math.sin(t*2.4)+min(amp, 1.2)*-14
    img(c, pose, cx, by+bob, h*(1+min(amp, 1)*.03), rot=.025*math.sin(t*1.8)+min(amp, 1)*.02, sx=-1 if (side == 'L' and pose == 'point') else 1)

# ---------- render ----------
def draw_frame(c, T, TL, pose_prev):
    i = max(j for j, s in enumerate(TL) if s['start'] <= T); sc = TL[i]; t = T-sc['start']
    global CUR, CUR_I; CUR = sc; CUR_I = i
    fn, pose, side, sfx, hue = SCENES[i]
    bg(c, T, hue)
    # scene transition: slide/zoom-in from previous
    c.save(); z = lerp(1.08, 1, eout(prog(t, 0, .35))); c.translate(W/2, H/2); c.scale(z, z); c.translate(-W/2, -H/2)
    fn(c, t, sc['D']); c.restore()
    presenter(c, t, i, sc, SCENES[i-1][1] if i else None)
    # captions
    cs = chunks(LINES[i]['say']); tot = sum(len(x) for x in cs); acc = 0
    for j, ch in enumerate(cs):
        a = sc['vstart']+speech_at(sc, acc/tot); acc += len(ch); b = sc['vstart']+speech_at(sc, acc/tot)
        if a <= t < (b if j < len(cs)-1 else sc['D']-.05): caption(c, ch, prog(t, a, a+.18), 960 if (i == 0 and SCENES[0][0].__name__ == 's_intro') else 1310)
    # progress bar
    total = TL[-1]['start']+TL[-1]['D']
    c.set_source_rgba(1, 1, 1, .2); rr(c, 60, 60, W-120, 12, 6); c.fill()
    c.set_source_rgb(*YEL); rr(c, 60, 60, (W-120)*cl(T/total), 12, 6); c.fill()
    # fades
    if T < .3: c.set_source_rgba(*NAVY, 1-T/.3); c.paint()
    if T > total-.4: c.set_source_rgba(*NAVY, prog(T, total-.4, total)); c.paint()

def render(out):
    TL = timeline(); total = TL[-1]['start']+TL[-1]['D']; n = int(total*FPS)
    os.makedirs(os.path.dirname(out), exist_ok=True); vtmp = out.replace('.mp4', '.v.mp4')
    if not (len(sys.argv) > 2 and sys.argv[2] == 'audio-only'): render_video(vtmp, TL, n)
    mix_audio(out, vtmp, TL, total)

def render_video(vtmp, TL, n):
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', vtmp], stdin=subprocess.PIPE)
    sf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    for f in range(n):
        c = cairo.Context(sf); draw_frame(c, f/FPS, TL, None); p.stdin.write(bytes(sf.get_data()))
        if f % 150 == 0: print('frame', f, '/', n, flush=True)
    p.stdin.close(); p.wait()

def mix_audio(out, vtmp, TL, total):
    ins = ['-i', SFX+BEDFILE]; flt = ['[1:a]aloop=loop=-1:size=2e9,atrim=0:%.2f,volume=%.2f[bed]' % (total, BEDVOL)]; labels = ['[bed]']; idx = 2
    for i, sc in enumerate(TL):
        if sc['wav']:
            ins += ['-i', sc['wav']]; ms = int((sc['start']+sc['vstart'])*1000)
            flt.append('[%d:a]aresample=44100,adelay=%d|%d,volume=1.6[v%d]' % (idx, ms, ms, idx)); labels.append('[v%d]' % idx); idx += 1
        for name, at, vol in SCENES[i][3]:
            at = at if at >= 0 else sc['D']+at
            ins += ['-i', SFX+name+'.wav']; ms = int((sc['start']+at)*1000)
            flt.append('[%d:a]aresample=44100,adelay=%d|%d,volume=%.2f[s%d]' % (idx, ms, ms, vol, idx)); labels.append('[s%d]' % idx); idx += 1
    flt.append('%samix=inputs=%d:normalize=0:duration=first,alimiter=limit=0.95[a]' % (''.join(labels), len(labels)))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', vtmp]+ins+['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', out+'.tmp.mp4'], check=True)
    os.replace(out+'.tmp.mp4', out); print('done', out, round(total, 1), 's', 'voice' if TL[0]['wav'] else 'NO VOICE (estimated timing)')

if __name__ == '__main__':
    if sys.argv[1] == 'still':
        TL = timeline(); i = int(sys.argv[2]); T = TL[i]['start']+float(sys.argv[3])
        sf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(sf); draw_frame(c, T, TL, None); sf.write_to_png(f'still_{i}_{sys.argv[3]}.png')
    else: render(os.path.join(HERE, 'out', OUTNAME))
