"""World 2 · Lesson 1 v2 (12 voice lines, richer explanations). Uses helpers from w2l1.py.
python3 w2l1b.py render | python3 w2l1b.py still <scene> <t>"""
import sys, os, json, math, random
import cairocffi as cairo
import w2l1 as m
from w2l1 import *

HERE = m.HERE
m.LINES = json.load(open(os.path.join(HERE, 'w2_l1c.json')))
m.AUD = os.path.join(HERE, 'audio', 'w2_l1c')
m.KEY |= {'HTML,', 'CSS,', 'JS,', 'HTML.', 'CSS.', 'JS.', 'heading,', 'photo,', 'button.', 'blue', 'neeli!', 'badi!', 'website', 'page'}

def kw(word, n=0):
    """time (in scene) when `word` is spoken"""
    sc = m.CUR; line = m.LINES[m.CUR_I]['say']; idx = -1
    for _ in range(n+1): idx = line.find(word, idx+1)
    return sc['vstart']+m.speech_at(sc, max(0, idx)/len(line))

def punch(c, t, at, amt=.06, cx=W/2, cy=760):
    k = prog(t, at, at+.12)-prog(t, at+.12, at+.5); z = 1+amt*k
    c.translate(cx, cy); c.scale(z, z); c.translate(-cx, -cy)

def flash(c, t, at, a=.6):
    k = prog(t, at, at+.04)-prog(t, at+.04, at+.35)
    if k > 0: c.set_source_rgba(1, 1, 1, a*k); c.paint()

# ---------- chatgpt-style app ----------
def gpt_app(c, x, y, w, h, t, typed, sent, reply, thinking, q='Volcano kaise banta hai?'):
    c.set_source_rgb(*hexc('212121')); c.rectangle(x, y, w, h); c.fill()
    txt(c, 'ChatGPT', x+w/2, y+120, 34, WHITE, 'c')
    c.set_source_rgba(1, 1, 1, .08); c.rectangle(x, y+150, w, 2); c.fill()
    if sent:
        font(c, 30, False, 'Inter'); s = q; bw = tw(c, s)+56
        c.set_source_rgb(*hexc('303030')); rr(c, x+w-30-bw, y+200, bw, 72, 36); c.fill(); txt(c, s, x+w-30-bw+28, y+247, 30, WHITE, bold=False, face='Inter')
    if thinking:
        c.set_source_rgba(1, 1, 1, .6+.4*math.sin(t*8)); c.arc(x+60, y+330, 12, 0, 6.3); c.fill()
    if reply:
        lines = ['Zameen ke andar bahut garam', 'magma hota hai. Jab pressure', 'badhta hai, toh woh upar aakar', 'phat jaata hai. Yahi hai', 'volcano!']
        n = 0
        for i, ln in enumerate(lines):
            txt(c, reply[n:n+len(ln)], x+44, y+350+56*i, 31, hexc('ECECEC'), bold=False, face='Inter'); n += len(ln)+1
    c.set_source_rgb(*hexc('303030')); rr(c, x+24, y+h-130, w-48, 86, 43); c.fill()
    if not sent: txt(c, typed+('|' if int(t*3) % 2 else ''), x+60, y+h-75, 30, WHITE, bold=False, face='Inter')
    else: txt(c, 'Message ChatGPT', x+60, y+h-75, 30, hexc('8E8E8E'), bold=False, face='Inter')
    c.set_source_rgb(1, 1, 1); c.arc(x+w-80, y+h-87, 30, 0, 6.3); c.fill()
    c.set_source_rgb(*hexc('212121')); c.move_to(x+w-80, y+h-105); c.line_to(x+w-94, y+h-85); c.line_to(x+w-66, y+h-85); c.close_path(); c.fill(); c.rectangle(x+w-84, y+h-90, 8, 22); c.fill()

def stamp(c, s, cx, cy, k, col=RED):
    if k <= 0: return
    z = lerp(2.2, 1, eout(k)); c.save(); c.translate(cx, cy); c.rotate(-.12); c.scale(z, z)
    font(c, 64); w = tw(c, s)+60
    c.set_source_rgba(*col, min(1, k*2)); c.set_line_width(10); rr(c, -w/2, -60, w, 120, 18); c.stroke()
    txt(c, s, 0, 24, 64, col, 'c', min(1, k*2)); c.restore()

# ---------- scenes ----------
def s_hook(c, t, D):
    c.save(); punch(c, t, 1.3, .1)
    msg = 'Make my website'
    k = back(prog(t, 0, .4))
    def content(c, x, y, w, h):
        if t < 1.3:
            c.set_source_rgb(*hexc('F4F7FC')); c.rectangle(x, y, w, h); c.fill()
            txt(c, 'One line...', x+w/2, y+300, 44, GREY, 'c', bold=False, face='Inter')
            c.set_source_rgb(1, 1, 1); rr(c, x+30, y+380, w-60, 90, 45); c.fill()
            c.set_source_rgb(*BLUE); c.set_line_width(4); rr(c, x+30, y+380, w-60, 90, 45); c.stroke()
            txt(c, msg[:int(cl((t-.2)*18, 0, len(msg)))]+('|' if int(t*4) % 2 else ''), x+60, y+438, 34, DARK, bold=False, face='Inter')
        else:
            pages = [lambda c, x, y, w, h: page_chikoo(c, x, y, w, h, t), lambda c, x, y, w, h: page_space(c, x, y, w, h, t)]
            j = min(int((t-1.3)/.45), 3) % 2
            fit(pages[j])(c, x, y, w, h)
    phone(c, W/2, 640 if t < 2.6 else lerp(640, 760, eout(prog(t, 2.6, 3.0))), 440, 780, content, k*(1 if t < 2.6 else lerp(1, .82, eout(prog(t, 2.6, 3.0)))), tilt=.04*math.sin(t*3))
    c.restore()
    for i in range(3):   # page cards flying out
        tt = prog(t, 1.4+i*.3, 2.6+i*.3)
        if 0 < tt < 1:
            c.save(); c.translate(lerp(W/2, [120, W-120, W/2][i], eout(tt)), lerp(640, [400, 420, 230][i], eout(tt))); c.rotate((i-1)*.4*tt); c.scale(.35, .35)
            c.set_source_rgba(1, 1, 1, 1-tt*.6); rr(c, -200, -300, 400, 600, 40); c.fill()
            c.set_source_rgba(*[PINK, LIME, YEL][i], 1-tt*.6); rr(c, -170, -270, 340, 120, 20); c.fill(); c.restore()
    flash(c, t, 1.3)
    a = eout(prog(t, 2.8, 3.3)); z = lerp(1.8, 1, a)
    if a > 0:
        c.save(); c.translate(W/2, 230); c.scale(z, z)
        txt(c, 'Your First AI Build', 0, 0, 92, WHITE, 'c', a, stroke=16); c.restore()
        pill(c, 'UNIT 1  ·  LESSON 1', W/2, 120, 34, YEL, k=back(prog(t, 3.2, 3.6)))
    sparkles(c, W/2, 640, prog(t, 1.3, 2.6), 20, 480, 4)
    hy = lerp(2400, 1900, eout(prog(t, .2, .7))); jump = abs(math.sin(t*5))*40*(1 if t > 1.3 else 0)
    img(c, 'p_jump' if t > 1.3 else 'p_wave', W/2+240, hy-jump, 620, rot=.06*math.sin(t*4))

def s_chat(c, t, D):
    z = lerp(1.3, 1, ease(prog(t, 1.4, 2.4))); c.save(); c.translate(W/2, 700); c.scale(z, z); c.translate(-W/2, -700+lerp(-200, 0, ease(prog(t, 1.4, 2.4))))
    msg = 'Volcano kaise banta hai?'; typed = msg[:int(cl((t-.2)*20, 0, len(msg)))]; sent = t > 1.5
    ts = kw('smart')-.4; reply = '' if t < ts else ('Zameen ke andar bahut garam magma hota hai. Jab pressure badhta hai, toh woh upar aakar phat jaata hai. Yahi hai volcano!')[:int((t-ts)*60)]
    phone(c, W/2, 720, 560, 980, fit(lambda c, x, y, w, h: gpt_app(c, x, y, w, h, t, typed, sent, reply, sent and t < ts), 568), back(prog(t, 0, .4)))
    c.restore()
    k = prog(t, kw('Kamaal'), kw('Kamaal')+.35); stamp(c, 'SMART JAWAB!', W/2, 1165, k, GREEN)
    sparkles(c, W/2, 1165, prog(t, kw('Kamaal')+.1, kw('Kamaal')+1.3), 14, 300, 31)

def s_builder(c, t, D):
    a = 1-ease(prog(t, 0, .45))
    if a > 0: phone(c, lerp(W/2, -300, 1-a), 720, 560, 980, fit(lambda c, x, y, w, h: gpt_app(c, x, y, w, h, t, '', True, 'Zameen ke andar bahut garam magma hota hai. Jab pressure badhta hai', False), 568), a, a, tilt=-(1-a)*.5)
    c.set_source_rgba(*hexc('7FD3FF'), .12*ease(prog(t, .3, .8)))     # blueprint grid
    for gx in range(0, W, 90): c.rectangle(gx, 260, 2, 960)
    for gy in range(260, 1220, 90): c.rectangle(0, gy, W, 2)
    c.fill()
    tb = kw('code'); k = back(prog(t, .3, .8)); cx, cy = W/2, 700
    sb = prog(t, kw('bolo')-.2, kw('bolo')+.2)
    if sb > 0 and t < tb+.3:
        a2 = 1-prog(t, tb, tb+.3); c.save(); c.translate(W/2, 300); c.scale(back(sb), back(sb))
        c.set_source_rgba(1, 1, 1, a2); rr(c, -230, -50, 460, 100, 50); c.fill(); c.move_to(-40, 45); c.line_to(-10, 85); c.line_to(10, 45); c.fill()
        txt(c, '"Mujhe game bana do!"', 0, 14, 36, DARK, 'c', a2); c.restore()
    if k > 0 and t < tb+.2:
        s2 = k*(1-eout(prog(t, tb-.1, tb+.2))*.7)
        c.save(); c.translate(cx, cy); c.scale(s2, s2)
        for r, sp, col in [(330, .9, YEL), (260, -1.3, LIME), (190, 1.8, PINK)]:
            c.save(); c.rotate(t*sp); c.set_line_width(12); c.set_dash([40, 26]); c.set_source_rgba(*col, .9); c.arc(0, 0, r, 0, 6.3); c.stroke(); c.restore()
        c.set_dash([])
        g = cairo.RadialGradient(0, 0, 10, 0, 0, 160); g.add_color_stop_rgb(0, *hexc('7FD3FF')); g.add_color_stop_rgb(1, *BLUE)
        c.set_source(g); c.arc(0, 0, 150, 0, 6.3); c.fill(); txt(c, '</>', 0, 30, 96, WHITE, 'c'); c.restore()
    # phone outline draws itself, then fills
    p = prog(t, tb, tb+.9)
    if p > 0:
        c.save(); c.set_line_width(8); c.set_source_rgb(*YEL); per = 2*(440+780)
        c.set_dash([per*p, per]); rr(c, W/2-220, 330, 440, 780, 60); c.stroke(); c.restore(); c.set_dash([])
        f = prog(t, tb+.8, tb+1.3)
        if f > 0: phone(c, W/2, 720, 440, 780, fit(lambda c, x, y, w, h: page_chikoo(c, x, y, w, h, t, f*1.2, f)), lerp(.9, 1, back(f)))
        flash(c, t, tb+.8, .5)
    pill(c, 'BUILDER AI', W/2, 180, 48, BLUE, WHITE, k=back(prog(t, kw('builder')-.1, kw('builder')+.3)))
    stamp(c, 'BANA DIYA!', W/2, 1180, prog(t, tb+1.2, tb+1.5), GREEN)
    
CODE2 = [('<h1>', 'Hi, Chikoo!', '</h1>'), ('<img ', 'chikoo.png', '>'), ('<button>', 'Wave', '</button>')]
def s_codepage(c, t, D):
    # prompt pill flies into editor
    pp = eout(prog(t, .1, .7))
    if pp < 1: pill(c, 'Make a page about Chikoo', W/2, lerp(170, 420, pp), 34, WHITE, DARK, k=lerp(1, .3, pp))
    tc = kw('code'); full = '\n'.join(''.join(x) for x in CODE2); n = int(cl((t-.6)*30, 0, len(full)))
    shown = full[:n].split('\n'); lines = []
    for i, parts in enumerate(CODE2):
        raw = shown[i] if i < len(shown) else ''; out = []
        for p in parts: out.append(raw[:len(p)]); raw = raw[len(p):]
        lines.append('|'.join(out))
    tp = kw('dekho'); flyt = [tp+i*.35 for i in range(3)]
    c.save(); z = lerp(1.1, .8, eout(prog(t, tp-.6, tp))); c.translate(W/2, lerp(560, 360, eout(prog(t, tp-.6, tp)))); c.scale(z, z)
    editor(c, -460, -190, 920, lines, 'AI is writing code...'); c.restore()
    # phone with elements appearing as lines land
    kp = back(prog(t, tp-.5, tp))
    built = sum(prog(t, f+.35, f+.6) for f in flyt)/3
    if kp > 0: phone(c, W/2, 900, 400, 700, fit(lambda c, x, y, w, h: page_chikoo(c, x, y, w, h, t, built*1.05, prog(t, flyt[2]+.4, flyt[2]+1.0))), kp)
    for i, f in enumerate(flyt):     # flying code chips
        q = prog(t, f, f+.4)
        if 0 < q < 1:
            sx, sy = W/2-200+i*60, 300+i*60; ex, ey = W/2, 650+i*120
            x = lerp(sx, ex, eout(q)); y = lerp(sy, ey, eout(q))-120*math.sin(q*math.pi)
            pill(c, ''.join(CODE2[i][:1]).strip()+'>' if i == 1 else CODE2[i][0], x, y, 34, [YEL, PINK, LIME][i], DARK, k=1-q*.3)
    sparkles(c, W/2, 900, prog(t, flyt[2]+.5, flyt[2]+1.6), 18, 360, 21)
    pill(c, 'CODE  =  PAGE!', W/2, 150, 46, GREEN, WHITE, k=back(prog(t, kw('page')-.2, kw('page')+.2)))

def house(c, cx, cy, k, col=WHITE):
    if k <= .01: return
    pts = [(-200, 0), (-200, 260), (200, 260), (200, 0), (0, -190), (-200, 0), (200, 0)]
    per = sum(math.dist(a, b) for a, b in zip(pts, pts[1:]))
    c.save(); c.translate(cx, cy); c.set_line_width(14); c.set_line_join(1); c.set_line_cap(1); c.set_source_rgb(*col)
    c.set_dash([per*k, per]); c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.stroke(); c.set_dash([])
    if k > .9:
        a = (k-.9)*10; c.set_source_rgba(*col, a); c.set_line_width(10)
        c.rectangle(-150, 60, 100, 80); c.rectangle(50, 60, 100, 80); c.rectangle(-40, 150, 80, 110); c.stroke()
    c.restore()

def s_html1(c, t, D):
    tracker(c, 0, prog(t, 0, .4))
    pre = 1-prog(t, kw('HTML')-.2, kw('HTML'))
    if pre > 0: pill(c, 'PART 1 OF 3', W/2, 360, 56, WHITE, DARK, k=back(prog(t, .1, .4))*pre)
    big = back(prog(t, kw('HTML')-.1, kw('HTML')+.3)); c.save(); c.translate(W/2, 390); c.scale(max(big, .001), max(big, .001))
    txt(c, 'HTML', 0, 0, 150, YEL, 'c', stroke=18); c.restore()
    hk = prog(t, kw('jaise')-.2, kw('jaise')+1.2); dk = prog(t, kw('dhaancha')-.2, kw('dhaancha')+.8)
    house(c, 300, 820, hk, YEL)
    if dk > 0:      # page wireframe
        c.save(); c.translate(780, 840); c.scale(.5, .5)
        phone(c, 0, 0, 470, 880, fit(lambda c, x, y, w, h: page_chikoo(c, x, y, w, h, t, dk*1.2, 0)), back(dk)); c.restore()
    if hk > .3: txt(c, '=', W/2+40, 880, 110, WHITE, 'c', ease((hk-.3)*3))
    txt(c, 'dhaancha  (structure)', W/2, 1150, 44, WHITE, 'c', ease(prog(t, kw('dhaancha'), kw('dhaancha')+.4)), bold=False, face='Inter')

def s_html2(c, t, D):
    tracker(c, 0, 1)
    tags = [('<h1>', 'heading'), ('<img>', 'photo'), ('<button>', 'button')]
    times = [kw('heading'), kw('photo'), kw('button')]
    built = sum(prog(t, x+.2, x+.45) for x in times)/3*1.05
    phone(c, 340, 740, 470, 880, fit(lambda c, x, y, w, h: page_chikoo(c, x, y, w, h, t, built, 0)), 1)
    ys = [740-440+16+150*.93, 740-440+16+405*.93, 740-440+16+775*.93]
    for i, ((tag, lab), ti) in enumerate(zip(tags, times)):
        q = prog(t, ti-.15, ti+.3)
        if q <= 0: continue
        x = lerp(W+150, 800, eout(q)); y = ys[i]
        c.set_source_rgba(1, 1, 1, .7*eout(q)); c.set_line_width(4); c.set_dash([10, 8]); c.move_to(x-130, y); c.line_to(560, y); c.stroke(); c.set_dash([])
        pill(c, tag, x, y-26, 38, [YEL, PINK, LIME][i], DARK, k=1)
        txt(c, lab, x, y+50, 34, WHITE, 'c', eout(q))

def s_css1(c, t, D):
    tracker(c, 1, 1)
    pre = 1-prog(t, kw('CSS')-.2, kw('CSS'))
    if pre > 0: pill(c, 'PART 2 OF 3', W/2, 360, 56, WHITE, DARK, k=back(prog(t, .1, .4))*pre)
    big = back(prog(t, kw('CSS')-.1, kw('CSS')+.3)); c.save(); c.translate(W/2, 390); c.scale(max(big, .001), max(big, .001)); txt(c, 'CSS', 0, 0, 130, PINK, 'c', stroke=18); c.restore()
    sweep = prog(t, kw('kapde')-.1, kw('style')+.4)
    phone(c, 340, 850, 420, 760, fit(lambda c, x, y, w, h: page_chikoo(c, x, y, w, h, t, 1, sweep)), 1)
    if 0 < sweep < 1:
        y = 850-380+40+sweep*680
        c.set_source_rgb(*PINK); rr(c, 340-190, y-28, 380, 56, 28); c.fill(); c.set_source_rgb(*DARK); c.rectangle(340+180, y-8, 70, 16); c.fill()
    k = back(prog(t, kw('kapde')-.1, kw('kapde')+.3))
    if k > 0:
        c.save(); c.translate(820, 640); c.scale(k, k); icon(c, 'shirt', 0, 0, 2.2, PINK); c.restore()
    for i, wd in enumerate(['colour', 'size', 'style']):
        pill(c, wd, 820, 880+i*100, 40, WHITE, DARK, k=back(prog(t, kw(wd)-.1, kw(wd)+.25)))

def s_css2(c, t, D):
    tracker(c, 1, 1)
    t1, t2 = kw('neeli'), kw('badi')
    l1 = 'h1 { color: ' + ('blue' if t > kw('blue') else 'grey') + ' }'
    l2 = 'img { size: ' + ('BIG' if t > kw('bada') else 'small') + ' }'
    c.save(); c.translate(W/2, 395); c.scale(.82, .82); editor(c, -460, -150, 920, [l1, l2], 'style.css'); c.restore()
    hb = ease(prog(t, t1-.3, t1)); ib = eout(prog(t, t2-.3, t2+.1))
    def page(c, x, y, w, h):
        c.set_source_rgb(*hexc('F4F8FF')); c.rectangle(x, y, w, h); c.fill()
        c.set_source_rgb(*mix(hexc('B8C0CC'), BLUE, hb)); rr(c, x+30, y+90, w-60, 120, 16); c.fill()
        txt(c, "Hi, I'm Chikoo!", x+w/2, y+168, 46, WHITE, 'c')
        s = lerp(.55, 1, ib); img(c, 'auth', x+w/2, y+250+lerp(200, 330, ib), 330*s)
    phone(c, W/2, 940, 420, 740, fit(page), 1)
    punch_at = [t1, t2]
    for pa in punch_at: sparkles(c, W/2, 820, prog(t, pa-.05, pa+.8), 12, 260, int(pa*10))

def s_js1(c, t, D):
    tracker(c, 2, 1)
    pre = 1-prog(t, kw('JS')-.2, kw('JS'))
    if pre > 0: pill(c, 'PART 3 OF 3', W/2, 360, 56, WHITE, DARK, k=back(prog(t, .1, .4))*pre)
    big = back(prog(t, kw('JS')-.1, kw('JS')+.3)); c.save(); c.translate(W/2, 390); c.scale(max(big, .001), max(big, .001)); txt(c, 'JS', 0, 0, 130, LIME, 'c', stroke=18); c.restore()
    tp = kw('dabao')+.1; press = prog(t, tp, tp+.12)-prog(t, tp+.12, tp+.3); wave = prog(t, tp+.15, tp+2.0)
    phone(c, 340, 850, 420, 760, ph_page(t, 1, 1, press, wave), 1)
    k = back(prog(t, kw('dimaag')-.1, kw('dimaag')+.3))
    if k > 0: c.save(); c.translate(820, 640); c.scale(k, k); icon(c, 'bolt', 0, 0, 2.4, LIME); c.restore()
    if k > 0: txt(c, 'dimaag', 820, 800, 44, WHITE, 'c', k)
    bx, by = 340, 850-380+16+775*(388/508)
    fx = lerp(800, bx+10, eout(prog(t, tp-.7, tp))); fy = lerp(1150, by+10, eout(prog(t, tp-.7, tp)))
    if tp-.8 < t < tp+1.2: finger(c, fx, fy, press)
    ripple(c, bx, by, prog(t, tp, tp+.6))
    pill(c, 'TAP = ACTION', 820, 920, 36, WHITE, DARK, k=back(prog(t, tp+.2, tp+.5)))

def score_app(c, x, y, w, h, t, score, pop):
    c.set_source_rgb(*hexc('FFF6E0')); c.rectangle(x, y, w, h); c.fill()
    txt(c, 'SCORE', x+w/2, y+200, 44, GREY, 'c'); z = 1+.3*pop
    c.save(); c.translate(x+w/2, y+380); c.scale(z, z); txt(c, str(score), 0, 50, 180, DARK, 'c'); c.restore()
    c.set_source_rgb(*hexc('FF9F43')); rr(c, x+w/2-130, y+620, 260, 100, 50); c.fill(); txt(c, '+1', x+w/2, y+688, 52, WHITE, 'c')
def s_js2(c, t, D):
    tracker(c, 2, 1)
    th, ts = kw('hello'), kw('score')
    ph = prog(t, th-.1, th)-prog(t, th, th+.2); wave = prog(t, th, th+1.8)
    c.save(); c.translate(270, 760); c.scale(.92, .92); phone(c, 0, 0, 440, 800, ph_page(t, 1, 1, ph, wave), back(prog(t, 0, .4))); c.restore()
    taps = [ts, ts+.45, ts+.9]; sc = sum(1 for x in taps if t > x); pop = max(prog(t, x, x+.1)-prog(t, x+.1, x+.35) for x in taps)
    c.save(); c.translate(W-270, 760); c.scale(.92, .92); phone(c, 0, 0, 440, 800, fit(lambda c, x, y, w, h: score_app(c, x, y, w, h, t, 7+sc, pop)), back(prog(t, .15, .55))); c.restore()
    for x in taps:
        q = prog(t, x, x+.8)
        if 0 < q < 1: txt(c, '+1', W-200, 560-200*q, 60, YEL, 'c', 1-q, stroke=10)
    if t > ts-.6 and t < taps[-1]+.6: finger(c, W-270, 760+180*.92+40, pop)
    pill(c, 'EXAMPLE 1', 270, 300, 32, WHITE, DARK, k=back(prog(t, .1, .4))); pill(c, 'EXAMPLE 2', W-270, 300, 32, WHITE, DARK, k=back(prog(t, .3, .6)))

def s_turn(c, t, D):
    pill(c, 'TUMHARI BAARI!', W/2, 200, 52, YEL, k=back(prog(t, .1, .5)))
    items = [('1', 'Apna khud ka page banao', kw('khud'), YEL), ('2', 'Code hack karo', kw('code'), PINK), ('3', 'Challenge jeeto', kw('hack')+.4, LIME)]
    for i, (n, s, ti, col) in enumerate(items):
        k = back(prog(t, ti-.2, ti+.2))
        if k <= 0: continue
        y = 420+i*230; c.save(); c.translate(lerp(W+500, W/2, eout(prog(t, ti-.2, ti+.2))), y)
        shadow(c, -440, -90, 880, 180, 40)
        c.set_source_rgb(1, 1, 1); rr(c, -440, -90, 880, 180, 40); c.fill()
        c.set_source_rgb(*col); c.arc(-340, 0, 60, 0, 6.3); c.fill(); txt(c, n, -340, 24, 64, DARK, 'c')
        txt(c, s, -250, 16, 40, DARK); c.restore()
        tick_k = prog(t, ti+.5, ti+.8)
        if tick_k > 0:
            c.save(); c.translate(W/2+360, y); c.scale(back(tick_k), back(tick_k)); c.set_source_rgb(*GREEN); c.arc(0, 0, 34, 0, 6.3); c.fill()
            c.set_source_rgb(1, 1, 1); c.set_line_width(8); c.move_to(-14, 0); c.line_to(-3, 12); c.line_to(16, -12); c.stroke(); c.restore()

def s_end(c, t, D):
    k = back(prog(t, 0, .45))
    phone(c, W/2, 735, 560, 960, fit(lambda c, x, y, w, h: page_space(c, x, y, w, h, t)), k)
    confetti(c, W/2, 640, prog(t, .2, 2.8), 80, 8, 560); sparkles(c, W/2, 735, prog(t, .3, 1.8), 20, 520, 13)
    pill(c, "LET'S BUILD!", W/2, 150, 52, GREEN, WHITE, k=back(prog(t, .4, .8)))
    pill(c, '+100 XP', W-170, 330, 38, YEL, k=back(prog(t, 1.0, 1.4)))

m.SCENES = [
 (s_hook, None, None, [('tick', .25, .4), ('whoosh', 1.25, .6), ('sparkle', 1.35, .6), ('pop', 2.8, .6), ('ding', 3.2, .5)], 0),
 (s_chat, 'p_explain', 'R', [('pop', .1, .5), ('tick', 1.6, .5), ('correct', -1.9, .5)], 0),
 (s_builder, 'p_wow', 'L', [('whoosh', .05, .6), ('riser', .3, .4), ('sparkle', 3.6, .6), ('correct', 4.6, .5)], .4),
 (s_codepage, 'p_pointup', 'R', [('whoosh', .1, .4), ('tick', .7, .3), ('pop', 2.9, .5), ('pop', 3.25, .5), ('pop', 3.6, .5), ('sparkle', 4.0, .6)], 0),
 (s_html1, 'p_think', 'R', [('pop', 1.3, .6), ('swoosh_low', 3.2, .5), ('ding', 4.5, .5)], 0),
 (s_html2, 'p_explain', 'L', [('pop', 3.4, .6), ('pop', 4.4, .6), ('pop', 5.9, .6)], 0),
 (s_css1, 'p_paint', 'R', [('pop', 1.1, .6), ('swoosh_low', 2.3, .5), ('pop', 4.3, .4), ('pop', 5.0, .4), ('pop', 5.6, .4)], 0),
 (s_css2, 'p_wow', 'L', [('sparkle', 2.4, .5), ('sparkle', 5.0, .5)], 0),
 (s_js1, 'p_press', 'R', [('pop', .4, .6), ('tick', 3.9, .7), ('correct', 4.1, .5)], 0),
 (s_js2, 'p_laugh', 'L', [('tick', 1.3, .6), ('correct', 1.4, .4), ('tick', 2.6, .6), ('tick', 3.05, .6), ('tick', 3.5, .6)], 0),
 (s_turn, 'p_invite', 'R', [('pop', 2.0, .6), ('pop', 4.0, .6), ('pop', 5.6, .6)], .2),
 (s_end, 'p_jump', 'L', [('whoosh', .05, .5), ('sparkle', .3, .6), ('correct', .5, .5)], .25),
]
m.POSE_H.update({n: 600 for n in ['p_explain','p_wow','p_pointup','p_think','p_paint','p_press','p_laugh','p_invite','p_jump','p_thumbs','p_wave']})
m.LEAD = [.3]+[.1]*11
m.OUTNAME = 'w2_l1c.mp4'

if __name__ == '__main__':
    if sys.argv[1] == 'still':
        TL = m.timeline(); i = int(sys.argv[2]); T = TL[i]['start']+float(sys.argv[3])
        sf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(sf); m.draw_frame(c, T, TL, None); sf.write_to_png(f'c_{i:02d}_{sys.argv[3]}.png')
    else: m.render(os.path.join(HERE, 'out', 'w2_l1c.mp4'))
