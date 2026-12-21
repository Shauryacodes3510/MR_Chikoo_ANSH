"""World 2 · Unit 1 · Lesson 1 v4: story (Jadoo's birthday, 60-sec timer) + heavy motion graphics.
python3 w2l1d.py render | python3 w2l1d.py still <scene> <t>"""
import sys, os, json, math, random
os.environ.setdefault('W2SFX', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sfx4') + '/')
import cairocffi as cairo
import w2l1 as m
from w2l1 import *
from w2l1c import gpt_app, stamp, flash, punch, house, fit as _fit

HERE = m.HERE
m.LINES = json.load(open(os.path.join(HERE, 'w2_l1d.json')))
m.AUD = os.path.join(HERE, 'audio', 'w2_l1d')
m.OUTNAME = 'w2_l1d.mp4'; m.BEDFILE = 'music.wav'; m.BEDVOL = 0.16
m.KEY |= {'HTML.', 'CSS.', 'JS.', 'website', 'Jadoo', 'Jadoo!', 'pink!', 'bada!', 'Oops!', 'perfect.', 'Teen...', 'do...', 'ek!', 'code', 'Builder', 'AI!'}
PINKC = hexc('FF5CA8'); TEAL = hexc('2EE6D6')

def kw(word, n=0):
    sc = m.CUR; line = m.LINES[m.CUR_I]['say']; idx = -1
    for _ in range(n+1): idx = line.find(word, idx+1)
    return sc['vstart']+m.speech_at(sc, max(0, idx)/len(line))
def amp(t):
    sc = m.CUR; env = sc['env']; vt = t-sc['vstart']
    return min(1.2, env[int(vt*FPS)]) if env and 0 <= vt*FPS < len(env) else 0
def chik(c, t, name, cx, by, h, rot=0., sx=1., alpha=1.):
    a = amp(t); img(c, name, cx, by-8*math.sin(t*2.6)-a*16, h*(1+a*.025), alpha, rot+.02*math.sin(t*1.9), sx)

# ---------- props ----------
def jadoo(c, cx, cy, s, t, hat=True, mood=1.):
    c.save(); c.translate(cx, cy); c.scale(s, s); c.rotate(.08*math.sin(t*4))
    g = cairo.RadialGradient(0, 0, 20, 0, 0, 200); g.add_color_stop_rgba(0, *TEAL, .55); g.add_color_stop_rgba(1, *TEAL, 0)
    c.set_source(g); c.arc(0, 0, 200, 0, 6.3); c.fill()
    c.set_source_rgb(*hexc('1B3B4A')); rr(c, -55, -190, 110, 90, 20); c.fill(); rr(c, -55, 100, 110, 90, 20); c.fill()
    c.set_source_rgb(*hexc('2A2F3A')); rr(c, -115, -115, 230, 230, 52); c.fill()
    c.set_source_rgb(*hexc('0B1830')); rr(c, -95, -95, 190, 190, 40); c.fill()
    c.set_source_rgb(*TEAL)
    for ex in (-38, 38): c.set_line_width(12); c.arc(ex, -10, 18, math.pi*1.1, math.pi*1.9); c.stroke()
    c.set_line_width(10); c.arc(0, 18, 34*mood, .2, math.pi-.2); c.stroke()
    if hat:
        c.save(); c.translate(0, -120); c.rotate(-.15)
        c.move_to(-60, 0); c.line_to(0, -130); c.line_to(60, 0); c.close_path(); c.set_source_rgb(*PINKC); c.fill_preserve(); c.clip()
        for i in range(-3, 4): c.set_source_rgb(*YEL); c.rectangle(-80, -i*36-18, 160, 12); c.fill()
        c.reset_clip(); c.set_source_rgb(*YEL); c.arc(0, -132, 16, 0, 6.3); c.fill(); c.restore()
    c.restore()

def cake(c, cx, cy, s, t, lit=1.):
    c.save(); c.translate(cx, cy); c.scale(s, s)
    c.set_source_rgb(*hexc('FFD7E8')); rr(c, -130, -20, 260, 110, 20); c.fill()
    c.set_source_rgb(*hexc('FF7FB5')); rr(c, -100, -100, 200, 90, 18); c.fill()
    c.set_source_rgb(1, 1, 1)
    for i in range(7): c.arc(-120+i*40, -20, 18, 0, math.pi); c.fill()
    for i in range(3):
        x = -50+i*50; c.set_source_rgb(*hexc('7FD3FF')); c.rectangle(x-7, -160, 14, 60); c.fill()
        if lit > 0:
            fl = 1+.15*math.sin(t*20+i); c.set_source_rgba(*hexc('FFB020'), lit); c.save(); c.translate(x, -175); c.scale(1, fl*1.4); c.arc(0, 0, 11, 0, 6.3); c.fill(); c.restore()
    c.restore()

def page_bday(c, x, y, w, h, t, style=1., huge=0., party=0., press=0.):
    g = cairo.LinearGradient(0, y, 0, y+h)
    g.add_color_stop_rgb(0, *mix(hexc('E9EDF3'), hexc('FF9AC8'), style)); g.add_color_stop_rgb(1, *mix(hexc('F4F6FA'), hexc('FFE27A'), style))
    c.set_source(g); c.rectangle(x, y, w, h); c.fill()
    hs = 1+huge*1.6; c.save(); c.translate(x+w/2, y+150); c.scale(hs, hs)
    txt(c, 'Happy Birthday', 0, 0, 52, mix(hexc('9AA3B2'), hexc('8A1F5B'), style), 'c'); txt(c, 'Jadoo!', 0, 64, 64, mix(hexc('9AA3B2'), hexc('E0216F'), style), 'c'); c.restore()
    jadoo(c, x+w/2-90, y+420, .62, t, hat=style > .5)
    cake(c, x+w/2+110, y+470, .62, t, lit=style)
    bx, by = x+w/2-150, y+h-210+press*6
    c.set_source_rgb(*mix(hexc('C9D0DC'), hexc('7048C8'), style)); rr(c, bx, by, 300, 100, 50); c.fill(); txt(c, 'SURPRISE!', x+w/2, by+66, 40, WHITE, 'c')
    if party > 0:
        rnd = random.Random(5)
        for i in range(7):
            bxx = x+40+rnd.random()*(w-80); byy = y+h+80-party*(h+200)*(0.6+rnd.random()*.6)
            col = [PINKC, YEL, TEAL, LIME, hexc('FF9F43'), PURP, RED][i]
            c.set_source_rgba(.3, .3, .3, .6); c.set_line_width(2); c.move_to(bxx, byy+44); c.line_to(bxx+6*math.sin(t*3+i), byy+130); c.stroke()
            c.set_source_rgb(*col); c.save(); c.translate(bxx, byy); c.scale(1, 1.2); c.arc(0, 0, 36, 0, 6.3); c.fill(); c.restore()
        confetti(c, x+w/2, y+300, cl(party*1.4), 60, 12, 300)
BDAY_BTN = (254, 0)   # virtual button centre x; y computed from h

def fitv(fn, vw=508): return _fit(fn, vw)

# ---------- timer ----------
TIMER = dict(end=None)
def timer(c, T, TL):
    if TL[0]['start'] > T or T > TL[8]['start']+TL[8]['D']: return
    end = TL[8]['start']+TL[8]['vstart']+.2; left = cl(1-T/end) if T < end else 0
    secs = int(math.ceil(60*left)); done = T >= end
    cx, cy, r = W-118, 186, 64
    k = back(prog(T, .6, 1.1))
    if k <= 0: return
    c.save(); c.translate(cx, cy); c.scale(k, k)
    pulse = 1+(.08*abs(math.sin(T*8)) if (left < .25 and not done) else 0); c.scale(pulse, pulse)
    c.set_source_rgba(0, 0, 0, .3); c.arc(4, 8, r+10, 0, 6.3); c.fill()
    c.set_source_rgb(*(GREEN if done else DARK)); c.arc(0, 0, r+10, 0, 6.3); c.fill()
    col = GREEN if done else (RED if left < .25 else YEL)
    c.set_source_rgba(1, 1, 1, .15); c.set_line_width(12); c.arc(0, 0, r-4, 0, 6.3); c.stroke()
    c.set_source_rgb(*col); c.arc(0, 0, r-4, -math.pi/2, -math.pi/2+2*math.pi*left if not done else 1.5*math.pi); c.stroke()
    txt(c, 'OK!' if done else str(secs), 0, 18, 46 if not done else 40, WHITE, 'c')
    c.restore()

# ---------- transitions ----------
TRANS = ['none', 'zoom', 'whip', 'circle', 'bars', 'zoom', 'whip', 'circle', 'zoom', 'bars']
def trans_pre(c, kind, t):
    k = eout(prog(t, 0, .38))
    if kind == 'zoom': z = lerp(1.5, 1, k); c.translate(W/2, H/2); c.scale(z, z); c.translate(-W/2, -H/2)
    if kind == 'whip': c.translate(lerp(W*.9, 0, k), 0)
def trans_post(c, kind, t):
    k = prog(t, 0, .42)
    if k >= 1: return
    if kind == 'zoom': c.set_source_rgba(1, 1, 1, .8*(1-k)); c.paint()
    if kind == 'whip':
        rnd = random.Random(2)
        for i in range(18):
            y = rnd.random()*H; L = 300+rnd.random()*600; x = W*(1-eout(k))*1.2-L+rnd.random()*400
            c.set_source_rgba(1, 1, 1, .5*(1-k)); c.rectangle(x, y, L, 6+rnd.random()*10); c.fill()
    if kind == 'circle':
        r = 1400*eout(k); c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); c.rectangle(0, 0, W, H); c.arc(W/2, 760, max(r, 1), 0, 6.3)
        c.set_source_rgb(*YEL); c.fill(); c.set_fill_rule(cairo.FILL_RULE_WINDING)
    if kind == 'bars':
        cols = [PINKC, YEL, TEAL, PURP, LIME]
        for i, col in enumerate(cols):
            kk = eout(prog(t, i*.04, .3+i*.04)); x = lerp(0, W+700, kk)
            c.save(); c.translate(x, 0); c.rotate(.25); c.set_source_rgb(*col); c.rectangle(-700+i*0, -400+i*(H+800)/5, W+1400, (H+800)/5+4); c.fill(); c.restore()

# ---------- scenes ----------
def s_panic(c, t, D):
    a = .18*abs(math.sin(t*6))*(1-prog(t, D-1, D)); c.set_source_rgba(*RED, a); c.paint()
    k = back(prog(t, .05, .45)); jadoo(c, W/2, 520+16*math.sin(t*5), .95*k if k > 0 else .001, t)
    tm = kw('minute'); s1 = prog(t, tm-.15, tm+.15)
    if s1 > 0:
        z = lerp(2.4, 1, eout(s1)); c.save(); c.translate(W/2, 230); c.scale(z, z); c.rotate(-.05)
        txt(c, '1 MINUTE!', 0, 0, 110, YEL, 'c', min(1, s1*2), stroke=20); c.restore()
    tw_ = kw('website'); s2 = back(prog(t, tw_-.2, tw_+.2))
    if s2 > 0:
        c.save(); c.translate(W/2, 860); c.scale(s2, s2); shadow(c, -400, -80, 800, 160, 40)
        c.set_source_rgb(1, 1, 1); rr(c, -400, -80, 800, 160, 40); c.fill(); c.set_source_rgb(*PINKC); rr(c, -400, -80, 22, 160, 11); c.fill()
        txt(c, 'MISSION', -350, -18, 30, PINKC); txt(c, 'Jadoo ki birthday website!', -350, 40, 46, DARK); c.restore()
    sh = 10*math.sin(t*40)*(1-prog(t, 0, 2.5)) + (14*math.sin(t*45) if 0 < t-tm < .4 else 0)
    chik(c, t, 'p_wow', W/2+sh, 1910, 640)
    for i in range(3):    # sweat drops
        p = ((t*1.6+i*.33) % 1)
        c.set_source_rgba(*hexc('8FD8FF'), 1-p); c.save(); c.translate(W/2+[-170, 180, 140][i]+[-60, 60, 40][i]*p, 1350-120*p+260*p*p); c.scale(1, 1.4); c.arc(0, 0, 14, 0, 6.3); c.fill(); c.restore()

def s_gpt(c, t, D):
    tl = kw('Lekin'); sh = eout(prog(t, tl-.2, tl+.3))
    c.save(); s = lerp(1, .62, sh); c.translate(lerp(W/2, 300, sh), lerp(720, 640, sh)); c.scale(s, s); c.translate(-W/2, -720)
    msg = 'Birthday page idea do!'; typed = msg[:int(cl((t-.2)*22, 0, len(msg)))]; sent = t > 1.2
    ts = 1.6; reply = '' if t < ts else 'Ideas: 1. Happy Birthday heading 2. Jadoo ki photo 3. Cake 4. Surprise button 5. Confetti!'[:int((t-ts)*70)]
    def app(c, x, y, w, h):
        gpt_app(c, x, y, w, h, t, typed, sent, '', 1.2 < t < ts, q=msg)
        if reply:
            lines = ['Ideas:', '1. Happy Birthday heading', '2. Jadoo ki photo', '3. Cake', '4. Surprise button', '5. Confetti!']; n = 0
            for i, ln in enumerate(lines): txt(c, reply[n:n+len(ln)], x+44, y+350+56*i, 31, hexc('ECECEC'), bold=(i == 0), face='Inter'); n += len(ln)+1
    phone(c, W/2, 720, 560, 980, fitv(app, 568), back(prog(t, 0, .35)))
    c.restore()
    if t > kw('smart'): stamp(c, 'SMART IDEA!', W/2, 1180, prog(t, kw('smart'), kw('smart')+.3), GREEN) if t < tl else None
    if sh > 0:
        for i, (qx, qy) in enumerate([(700, 420), (860, 640), (760, 900)]):
            k = back(prog(t, tl+.2+i*.15, tl+.5+i*.15))
            if k > 0: c.save(); c.translate(qx, qy+10*math.sin(t*4+i)); c.scale(k, k); c.rotate(.2*math.sin(t*3+i)); txt(c, '?', 0, 50, 190, YEL, 'c', stroke=18); c.restore()
        pill(c, 'PAGE KAUN BANAYEGA?', W/2, 1180, 40, WHITE, DARK, k=back(prog(t, kw('banayega')-.2, kw('banayega')+.2)))

CODE4 = [('<h1>', 'Happy Birthday Jadoo!', '</h1>'), ('<img ', 'cake.png', '>'), ('<button>', 'SURPRISE!', '</button>')]
def s_build(c, t, D):
    c.set_source_rgba(*hexc('7FD3FF'), .12)
    for gx in range(0, W, 90): c.rectangle(gx, 230, 2, 1000)
    for gy in range(230, 1230, 90): c.rectangle(0, gy, W, 2)
    c.fill()
    tb = kw('bola'); tc = kw('code')
    # speech bubble flies into the core
    q = prog(t, tb, tb+.35); f = eout(prog(t, tb+.6, tb+1.1))
    if q > 0 and f < 1:
        c.save(); c.translate(W/2, lerp(330, 640, f)); s = back(q)*lerp(1, .2, f); c.scale(s, s)
        c.set_source_rgb(1, 1, 1); rr(c, -260, -55, 520, 110, 55); c.fill(); c.move_to(-40, 50); c.line_to(-10, 95); c.line_to(15, 50); c.fill()
        txt(c, '"Birthday page bana do!"', 0, 14, 38, DARK, 'c'); c.restore()
    zc = eout(prog(t, tc-.4, tc+.1))   # core zooms out of view, editor in
    if zc < 1:
        k = max(.001, back(prog(t, .2, .7))*(1+zc*3)); a = 1-zc
        c.save(); c.translate(W/2, 700); c.scale(k, k)
        for r, sp, col in [(330, 1.0, YEL), (260, -1.4, LIME), (190, 2.0, PINKC)]:
            c.save(); c.rotate(t*sp); c.set_line_width(12); c.set_dash([40, 26]); c.set_source_rgba(*col, .9*a); c.arc(0, 0, r, 0, 6.3); c.stroke(); c.restore()
        c.set_dash([]); g = cairo.RadialGradient(0, 0, 10, 0, 0, 160); g.add_color_stop_rgba(0, *hexc('7FD3FF'), a); g.add_color_stop_rgba(1, *BLUE, a)
        c.set_source(g); c.arc(0, 0, 150, 0, 6.3); c.fill(); txt(c, '</>', 0, 30, 96, WHITE, 'c', a); c.restore()
    if zc > 0:
        full = '\n'.join(''.join(x) for x in CODE4); n = int(cl((t-tc+.1)*45, 0, len(full))); shown = full[:n].split('\n'); lines = []
        for i, parts in enumerate(CODE4):
            raw = shown[i] if i < len(shown) else ''; out = []
            for p in parts: out.append(raw[:len(p)]); raw = raw[len(p):]
            lines.append('|'.join(out))
        c.save(); s = lerp(.4, .95, back(zc)); c.translate(W/2, 690); c.scale(s, s); c.rotate(lerp(-.2, 0, eout(zc)))
        editor(c, -470, -190, 940, lines, 'builder AI is coding...'); c.restore()
    flash(c, t, tc-.1, .5)
    pill(c, 'BUILDER AI', W/2, 190, 48, BLUE, WHITE, k=back(prog(t, .1, .45)))
    if t > tc+1.1: stamp(c, 'CODE READY!', W/2, 1150, prog(t, tc+1.1, tc+1.4), GREEN)

def three_cards(c, t, active, k_in, y=400):
    labs = [('HTML', YEL), ('CSS', PINKC), ('JS', LIME)]
    for i, (l, col) in enumerate(labs):
        k = back(prog(t, k_in+i*.15, k_in+.35+i*.15))
        if k <= 0: continue
        on = i == active; s = k*(1.25 if on else .85)
        c.save(); c.translate(W/2+(i-1)*300, y); c.scale(s, s); c.rotate((i-1)*.06)
        shadow(c, -120, -70, 240, 140, 30); c.set_source_rgba(*(col if on else (1, 1, 1)), 1 if on else .9); rr(c, -120, -70, 240, 140, 30); c.fill()
        txt(c, l, 0, 22, 62, DARK, 'c'); c.restore()

def s_xray(c, t, D):
    th = kw('Pehla'); td = kw('dhaancha'); tb_ = kw('haddiyon')
    if t < th+.6: three_cards(c, t, -1 if t < th else 0, .2, 420)
    else: tracker(c, 0, 1)
    if t >= th: pill(c, 'PART 1 OF 3', W/2, 330, 44, WHITE, DARK, k=back(prog(t, th+.5, th+.8)))
    cx, by, hh = W/2 if t < td else lerp(W/2, 330, eout(prog(t, tb_-.3, tb_+.2))), 1230, 760
    chik(c, t, 'p_wave', cx, by, hh)
    sc = prog(t, td-.2, td+1.0)       # scanner sweeps down
    if sc > 0:
        top = by-hh-20; yy = lerp(top, by+10, ease(sc))
        c.save(); c.rectangle(0, top, W, yy-top); c.clip(); chik(c, t, 'p_xray', cx, by, hh); c.restore()
        if sc < 1:
            g = cairo.LinearGradient(0, yy-40, 0, yy+6); g.add_color_stop_rgba(0, *TEAL, 0); g.add_color_stop_rgba(1, *TEAL, .7)
            c.set_source(g); c.rectangle(cx-420, yy-40, 840, 46); c.fill(); c.set_source_rgb(*TEAL); c.rectangle(cx-420, yy, 840, 6); c.fill()
    pg = eout(prog(t, tb_-.1, tb_+.5))
    if pg > 0:
        txt(c, '=', 640, 820, 120, WHITE, 'c', pg)
        c.save(); c.translate(lerp(W+300, 850, pg), 840); c.scale(.55, .55)
        phone(c, 0, 0, 440, 800, fitv(lambda c, x, y, w, h: page_bday(c, x, y, w, h, t, 0)), 1); c.restore()
        txt(c, 'dhaancha', 850, 1150, 40, WHITE, 'c', pg, bold=False, face='Inter')

def s_hoodie(c, t, D):
    tracker(c, 1, 1); pill(c, 'PART 2 OF 3', W/2, 330, 44, WHITE, DARK, k=back(prog(t, .1, .4))*(1-prog(t, kw('kapde')-.4, kw('kapde'))))
    tk = kw('kapde'); tp = kw('pink'); tbd = kw('bada')
    l1 = 'hoodie { color: ' + ('pink' if t > tp-.5 else 'red') + '; }'; l2 = 'chikoo { size: ' + ('BIG' if t > tbd-.4 else 'normal') + '; }'
    ke = back(prog(t, tk-.3, tk+.1))
    if ke > 0:
        c.save(); c.translate(W/2, 400); c.scale(.8*ke, .8*ke)
        st = [None, None]; st[0] = 'green' if t > tp else ('focus' if t > tk else None); st[1] = 'green' if t > tbd else ('focus' if t > tbd-1.2 else None)
        h = 120+76*2; shadow(c, -470, -150, 940, h, 30); editor(c, -470, -150, 940, [l1, l2], 'style.css'); c.restore()
    pinkk = t > tp; big = back(prog(t, tbd-.1, tbd+.4))
    s = 1+big*.75; name = 'p_wow_pink' if pinkk else 'p_wow'
    sh = 12*math.sin(t*50)*(1 if 0 < t-tbd < .35 else 0)
    chik(c, t, name, W/2+sh, 1230+big*500, 700*s)
    flash(c, t, tp, .7); sparkles(c, W/2, 950, prog(t, tp, tp+1.0), 16, 360, 41)
    if t > tp: pill(c, 'PINK!', 860, 700, 48, PINKC, WHITE, k=back(prog(t, tp, tp+.3))*(1-prog(t, tbd-.3, tbd)))

def s_oops(c, t, D):
    tracker(c, 1, 1)
    to = .05; tl = kw('badlo'); tpf = kw('perfect')
    stamp(c, 'OOPS!', W/2, 600, prog(t, to, to+.3), RED) if t < tl-.3 else None
    shake = 14*math.sin(t*50)*(1-prog(t, 0, .8))
    l2 = 'chikoo { size: ' + ('normal' if t > tl+.2 else 'BIG') + '; }'
    st = 'green' if t > tl+.5 else 'red'
    c.save(); c.translate(W/2+shake, 360); c.scale(.8, .8); editor(c, -470, -100, 940, [l2], 'style.css'); c.restore()
    shrink = eout(prog(t, tl+.4, tl+.9)); s = lerp(1.75, 1, shrink)
    chik(c, t, 'p_laugh_pink' if t > tl+.4 else 'p_wow_pink', W/2+shake, 1230+(1-shrink)*500, 700*s)
    if st == 'red' and t > .3:
        c.set_source_rgba(*RED, .25+.15*math.sin(t*12)); c.paint()
    if t > tpf-.1:
        k = prog(t, tpf-.1, tpf+.2); stamp(c, 'PERFECT!', W/2, 640, k, GREEN); sparkles(c, W/2, 640, prog(t, tpf, tpf+1), 16, 380, 51)

def s_brain(c, t, D):
    tracker(c, 2, 1); pill(c, 'PART 3 OF 3', W/2, 330, 44, WHITE, DARK, k=back(prog(t, .1, .4))*(1-prog(t, kw('dimaag')-.4, kw('dimaag'))))
    td = kw('dimaag'); tp = kw('dabao')+.1
    dance = prog(t, tp+.15, D)
    cx = 360
    if dance <= 0:
        chik(c, t, 'p_thumbs_pink', cx, 1230, 700)
        g = ease(prog(t, td-.2, td+.3))
        if g > 0:   # brain glow + bolts around head
            rg = cairo.RadialGradient(cx, 650, 20, cx, 650, 260); rg.add_color_stop_rgba(0, *YEL, .55*g); rg.add_color_stop_rgba(1, *YEL, 0)
            c.set_source(rg); c.arc(cx, 650, 260, 0, 6.3); c.fill()
            for i in range(4):
                a = t*2+i*math.pi/2; icon(c, 'bolt', cx+math.cos(a)*230, 640+math.sin(a)*150, .7*g, YEL)
    else:
        f = int(t*5) % 2; rot = .18*math.sin(t*10); hop = abs(math.sin(t*10))*50
        chik(c, t, 'p_laugh_pink' if f else 'p_thumbs_pink', cx, 1230-hop, 700, rot=rot)
        for i in range(4):
            p = ((t*.8+i*.25) % 1); x = cx+lerp(-180, 220, (i*.37) % 1); y = 600-300*p
            c.set_source_rgba(*[YEL, PINKC, LIME, WHITE][i], 1-p); c.save(); c.translate(x, y); c.rotate(.3*math.sin(t*4+i))
            c.arc(0, 0, 18, 0, 6.3); c.fill(); c.rectangle(14, -70, 7, 70); c.fill(); c.restore()
        pill(c, 'DANCE MODE!', cx, 300, 40, LIME, DARK, k=back(prog(t, tp+.2, tp+.5)))
    # big button
    press = prog(t, tp, tp+.12)-prog(t, tp+.12, tp+.3); k = back(prog(t, .3, .7))
    bx, byy = 820, 800
    if k > 0:
        c.save(); c.translate(bx, byy+press*10); c.scale(k, k)
        c.set_source_rgba(0, 0, 0, .3); c.arc(6, 18, 130, 0, 6.3); c.fill()
        c.set_source_rgb(*mix(PURP, hexc('4A2A99'), press)); c.arc(0, 0, 130, 0, 6.3); c.fill()
        c.set_source_rgb(*mix(hexc('9B7BFF'), PURP, press)); c.arc(0, -10, 112, 0, 6.3); c.fill()
        txt(c, 'TAP', 0, 6, 54, WHITE, 'c'); c.restore()
    fx = lerp(1000, bx+20, eout(prog(t, tp-.7, tp))); fy = lerp(1250, byy+30, eout(prog(t, tp-.7, tp)))
    if tp-.8 < t < tp+.8: finger(c, fx, fy, press)
    ripple(c, bx, byy, prog(t, tp, tp+.6))

PB4 = (W/2, 720, 540, 960)
def s_guess(c, t, D):
    def content(c, x, y, w, h): page_bday(c, x, y, w, h, t, 1)
    phone(c, PB4[0], PB4[1], PB4[2], PB4[3], fitv(content), back(prog(t, 0, .4)))
    q = back(prog(t, kw('Guess')-.1, kw('Guess')+.3))
    if q > 0 and t < kw('Teen')-.1:
        c.save(); c.translate(W/2, 640); c.scale(q, q); c.rotate(.15*math.sin(t*5)); txt(c, '?', 0, 110, 380, YEL, 'c', stroke=26); c.restore()
    for word, n in [('Teen', '3'), ('do.', '2'), ('ek!', '1')]:
        tt = kw(word); p = prog(t, tt-.05, tt+.75)
        if 0 < p < 1:
            z = lerp(2.4, 1, eout(min(1, p*3))); a = 1-prog(p, .75, 1)
            c.set_source_rgba(0, 0, 0, .35*a); c.paint()
            c.save(); c.translate(W/2, 700); c.scale(z, z); txt(c, n, 0, 140, 400, YEL, 'c', a, stroke=30); c.restore()
            c.set_source_rgba(*YEL, .8*(1-p)); c.set_line_width(14); c.arc(W/2, 600, 200+300*p, 0, 6.3); c.stroke()
    # finger hovering the button
    bx = PB4[0]; by = PB4[1]+PB4[3]/2-16-(210-50)*((PB4[2]-32)/508)
    if t > kw('button'): finger(c, bx+lerp(200, 0, eout(prog(t, kw('button'), kw('button')+.5))), by+60+10*math.sin(t*6), 0)

def s_party(c, t, D):
    press = prog(t, 0, .1)-prog(t, .1, .3); party = prog(t, .15, 3.5)
    phone(c, PB4[0], PB4[1], PB4[2], PB4[3], fitv(lambda c, x, y, w, h: page_bday(c, x, y, w, h, t, 1, 0, party, press)), 1)
    flash(c, t, .12, .8)
    confetti(c, W/2, 500, prog(t, .15, 3.0), 90, 21, 620); sparkles(c, W/2, 700, prog(t, .2, 1.6), 22, 560, 61)
    stamp(c, 'ON TIME!', W/2, 1180, prog(t, kw('time')-.1, kw('time')+.2), GREEN)
    pill(c, 'HAPPY BIRTHDAY JADOO!', W/2, 150, 42, PINKC, WHITE, k=back(prog(t, .3, .7)))

def s_turn(c, t, D):
    pill(c, 'TUMHARI BAARI!', W/2, 210, 54, YEL, k=back(prog(t, .1, .45)))
    items = [('1', 'Apna khud ka page banao', 1.0, YEL), ('2', 'Code hack karo', 1.8, PINKC), ('3', 'Challenge jeeto', 2.6, LIME)]
    for i, (n, s, ti, col) in enumerate(items):
        p = prog(t, ti-.25, ti+.15)
        if p <= 0: continue
        y = 430+i*220; c.save(); c.translate(lerp(-W, W/2, eout(p)), y); c.rotate(lerp(-.2, 0, eout(p)))
        shadow(c, -440, -88, 880, 176, 40); c.set_source_rgb(1, 1, 1); rr(c, -440, -88, 880, 176, 40); c.fill()
        c.set_source_rgb(*col); c.arc(-340, 0, 58, 0, 6.3); c.fill(); txt(c, n, -340, 22, 62, DARK, 'c'); txt(c, s, -255, 15, 40, DARK); c.restore()
        tk = prog(t, ti+.4, ti+.7)
        if tk > 0:
            c.save(); c.translate(W/2+360, y); c.scale(back(tk), back(tk)); c.set_source_rgb(*GREEN); c.arc(0, 0, 34, 0, 6.3); c.fill()
            c.set_source_rgb(1, 1, 1); c.set_line_width(8); c.move_to(-14, 0); c.line_to(-3, 12); c.line_to(16, -12); c.stroke(); c.restore()

m.SCENES = [
 (s_panic, None, None, [('impact', .0, .4), ('riser', .2, .3), ('impact', 2.55, .6), ('pop', 3.4, .6)], 0),
 (s_gpt, 'p_think', 'R', [('pop', .1, .5), ('tick', 1.2, .5), ('correct', 1.7, .4), ('boing', 2.9, .5)], 0),
 (s_build, 'p_wow', 'L', [('riser', .2, .4), ('whoosh', 1.4, .6), ('tick', 2.6, .4), ('correct', 3.9, .5)], .4),
 (s_xray, None, None, [('pop', .3, .5), ('pop', .45, .5), ('pop', .6, .5), ('riser', 3.0, .4), ('sparkle', 4.1, .6)], 0),
 (s_hoodie, None, None, [('pop', 1.9, .5), ('sparkle', 4.8, .7), ('boing', 7.5, .7)], 0),
 (s_oops, None, None, [('boing', .05, .8), ('impact', .1, .5), ('tick', 2.6, .6), ('correct', 3.4, .6)], 0),
 (s_brain, None, None, [('sparkle', 1.9, .6), ('tick', 3.8, .7), ('correct', 4.0, .5)], 0),
 (s_guess, 'p_think', 'R', [('pop', .4, .5), ('tick', 2.4, .7), ('tick', 3.3, .7), ('tick', 4.4, .8)], .15),
 (s_party, 'p_jump', 'L', [('impact', .05, .6), ('sparkle', .15, .7), ('correct', .2, .6), ('ding', 2.6, .5)], .25),
 (s_turn, 'p_invite', 'R', [('pop', .8, .6), ('pop', 1.6, .6), ('pop', 2.4, .6)], .2),
]
for sc_ in m.SCENES[1:]: sc_[3].insert(0, ('whoosh', 0.0, .45))
m.POSE_H.update({n: 600 for n in ['p_think', 'p_wow', 'p_jump', 'p_invite']})
m.LEAD = [.25]+[.12]*9

def draw_frame(c, T, TL, _):
    i = max(j for j, s in enumerate(TL) if s['start'] <= T); sc = TL[i]; t = T-sc['start']
    m.CUR = sc; m.CUR_I = i
    fn, pose, side, sfx, hue = m.SCENES[i]
    bg(c, T, hue)
    c.save(); trans_pre(c, TRANS[i], t)
    z = 1+.035*ease(t/sc['D']); c.translate(W/2, 760); c.scale(z, z); c.translate(-W/2, -760)   # slow camera drift
    fn(c, t, sc['D']); c.restore()
    m.presenter(c, t, i, sc, m.SCENES[i-1][1] if i else None)
    cs = m.chunks(m.LINES[i]['say']); tot = sum(len(x) for x in cs); acc = 0
    for j, ch in enumerate(cs):
        a = sc['vstart']+m.speech_at(sc, acc/tot); acc += len(ch); b = sc['vstart']+m.speech_at(sc, acc/tot)
        if a <= t < (b if j < len(cs)-1 else sc['D']-.05): m.caption(c, ch, prog(t, a, a+.15), 1310)
    timer(c, T, TL)
    total = TL[-1]['start']+TL[-1]['D']
    c.set_source_rgba(1, 1, 1, .2); rr(c, 60, 60, W-120, 12, 6); c.fill(); c.set_source_rgb(*YEL); rr(c, 60, 60, (W-120)*cl(T/total), 12, 6); c.fill()
    trans_post(c, TRANS[i], t)
    if T < .2: c.set_source_rgba(*NAVY, 1-T/.2); c.paint()
    if T > total-.4: c.set_source_rgba(*NAVY, prog(T, total-.4, total)); c.paint()
m.draw_frame = draw_frame

if __name__ == '__main__':
    if sys.argv[1] == 'still':
        TL = m.timeline(); i = int(sys.argv[2]); T = TL[i]['start']+float(sys.argv[3])
        sf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(sf); draw_frame(c, T, TL, None); sf.write_to_png(f'd_{i:02d}_{sys.argv[3]}.png')
    else: m.render(os.path.join(HERE, 'out', 'w2_l1d.mp4'))
