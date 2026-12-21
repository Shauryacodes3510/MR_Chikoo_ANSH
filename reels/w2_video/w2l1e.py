"""World 2 · Unit 1 · Lesson 1 v5: real-world explainer (shopping page -> HTML / CSS / JS).
python3 w2l1e.py render | python3 w2l1e.py still <scene> <t>"""
import sys, os, json, math, random
os.environ.setdefault('W2SFX', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sfx4') + '/')
import cairocffi as cairo
import w2l1 as m
from w2l1 import *
from w2l1c import stamp, flash, fit as fitv
import w2l1d as d4

HERE = m.HERE
m.LINES = json.load(open(os.path.join(HERE, 'w2_l1e.json')))
m.AUD = os.path.join(HERE, 'audio', 'w2_l1e')
m.OUTNAME = 'w2_l1e.mp4'; m.BEDFILE = 'music.wav'; m.BEDVOL = 0.13
m.KEY |= {'HTML', 'HTML,', 'HTML.', 'CSS', 'CSS,', 'JS', 'JS,', 'JS.', 'JS', 'website,', 'AI', 'plain!', 'peela!', 'bada,', 'kamaal'}
kw, amp = d4.kw, d4.amp
NAVY2 = hexc('15224A'); CREAM = hexc('FFF8E7'); SHOEC = hexc('FF5C5C'); ORANGE = hexc('FF9F43')

# ---------- small drawings ----------
def shoe(c, cx, cy, s, col=SHOEC):
    c.save(); c.translate(cx, cy); c.scale(s, s)
    c.set_source_rgb(*col)
    c.move_to(-120, 20); c.curve_to(-125, -40, -80, -70, -40, -60); c.line_to(10, -30); c.curve_to(60, -20, 110, -10, 125, 25); c.line_to(125, 40); c.line_to(-120, 40); c.close_path(); c.fill()
    c.set_source_rgb(1, 1, 1); rr(c, -128, 32, 258, 30, 14); c.fill()
    c.set_source_rgb(*hexc('2A2F3A')); c.rectangle(-128, 52, 258, 8); c.fill()
    c.set_source_rgb(1, 1, 1); c.set_line_width(5)
    for i in range(4): c.move_to(-50+i*18, -48+i*8); c.line_to(-30+i*18, -40+i*8); c.stroke()
    c.set_source_rgb(*YEL); c.set_line_width(10); c.move_to(-60, 10); c.curve_to(-10, -10, 40, 0, 90, 20); c.stroke()
    c.restore()
def cart_icon(c, x, y, s, count, bump=0., col=WHITE):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.set_source_rgb(*col); c.set_line_width(6); c.set_line_join(1)
    c.move_to(-34, -22); c.line_to(-22, -22); c.line_to(-12, 12); c.line_to(24, 12); c.line_to(32, -12); c.line_to(-17, -12); c.stroke()
    c.arc(-8, 24, 6, 0, 6.3); c.fill(); c.arc(20, 24, 6, 0, 6.3); c.fill()
    z = 1+.6*bump; c.save(); c.translate(26, -28); c.scale(z, z)
    c.set_source_rgb(*RED); c.arc(0, 0, 17, 0, 6.3); c.fill(); txt(c, str(count), 0, 8, 22, WHITE, 'c'); c.restore()
    c.restore()
def star5(c, x, y, r, col):
    c.set_source_rgb(*col); c.move_to(x, y-r)
    for i in range(1, 10): a = -math.pi/2+i*math.pi/5; rad = r if i % 2 == 0 else r*.45; c.line_to(x+math.cos(a)*rad, y+math.sin(a)*rad)
    c.close_path(); c.fill()
def heart(c, x, y, s, col, fill=True):
    c.save(); c.translate(x, y); c.scale(s, s); c.move_to(0, 18)
    c.curve_to(-30, -5, -22, -32, 0, -14); c.curve_to(22, -32, 30, -5, 0, 18); c.close_path()
    c.set_source_rgb(*col)
    if fill: c.fill()
    else: c.set_line_width(4/s); c.stroke()
    c.restore()
def thumb(c, x, y, s, col, fill=True):
    c.save(); c.translate(x, y); c.scale(s, s); c.set_source_rgb(*col); c.set_line_width(4)
    rr(c, -24, -4, 12, 30, 3); (c.fill() if fill else c.stroke())
    c.move_to(-8, -4); c.line_to(2, -26); c.curve_to(8, -32, 14, -26, 12, -18); c.line_to(8, -6); c.line_to(22, -6)
    c.curve_to(30, -6, 30, 4, 24, 6); c.curve_to(30, 10, 26, 18, 20, 18); c.curve_to(24, 22, 20, 28, 14, 28); c.line_to(-8, 28); c.close_path()
    (c.fill() if fill else c.stroke()); c.restore()

# ---------- the shopping page (virtual width 508) ----------
def shop_page(c, x, y, w, h, t, L=1., P=1., B=1., count=0, bump=0., toast=0., press=0., hl=None, built=1., hlk=1.):
    """L: colours+layout (0 = plain HTML), P: big price, B: styled button, hl: element highlighted with its tag"""
    c.set_source_rgb(*mix(WHITE, CREAM, L)); c.rectangle(x, y, w, h); c.fill()
    vis = lambda i: eout(prog(built, i*.18, i*.18+.3))
    # top bar
    a = vis(0)
    if a > 0:
        c.set_source_rgba(*NAVY2, L*a); c.rectangle(x, y, w, 140); c.fill()
        txt(c, 'ShoeShop', x+30, y+105, 40, WHITE, alpha=L*a)
        txt(c, 'ShoeShop', x+20, y+75, 40, DARK, alpha=(1-L)*a, bold=True, face='DejaVu Serif')
        cart_icon(c, x+w-60, y+92, 1.1, count, bump, WHITE) if L > .5 else None
        txt(c, 'Cart (%d)' % count, x+w-20, y+75, 28, hexc('1A0DAB'), 'r', (1-L)*a if L <= .5 else 0, bold=False, face='DejaVu Serif')
    # photo
    a = vis(1); px, py = lerp(20, 40, L), lerp(110, 170, L); pw, ph = lerp(240, w-80, L), lerp(170, 320, L)
    if a > 0:
        c.set_source_rgba(*hexc('EDEFF4'), L*a); rr(c, x+px, y+py, pw, ph, 28*L); c.fill()
        c.save(); c.translate(x+px+pw/2, y+py+ph/2+10); shoe(c, 0, 0, lerp(.6, 1.35, L)*(.4+.6*a)); c.restore()
    # title + stars
    a = vis(2); ty = lerp(330, 560, L)
    if a > 0:
        txt(c, 'Super Run Shoes', x+lerp(20, 40, L), y+ty, lerp(28, 42, L), DARK, alpha=a*L)
        txt(c, 'Super Run Shoes', x+lerp(20, 40, L), y+ty, lerp(36, 42, L), DARK, alpha=a*(1-L), bold=False, face='DejaVu Serif')
        if L > .1:
            for i in range(5): star5(c, x+55+i*38, y+ty+48, 15, mix(WHITE, YEL, L*a))
    # price
    a = vis(3); pry = lerp(390, 700, L); size = lerp(32, 74, P)
    if a > 0:
        txt(c, 'Price: ' if P < .5 else '', x+20, y+pry, 32, DARK, alpha=(1-P)*a, bold=False, face='DejaVu Serif')
        txt(c, '₹999', x+lerp(130, 40, P), y+pry, size, mix(DARK, hexc('E0303A'), P), alpha=a)
    # button
    a = vis(4); bx, by, bw, bh = lerp(20, 40, B), lerp(430, 760, B), lerp(220, w-80, B), lerp(60, 116, B)
    if a > 0:
        by += press*6
        c.set_source_rgba(*mix(hexc('E6E6E6'), mix(YEL, hexc('E0A800'), press), B), a); rr(c, x+bx, y+by, bw, bh, lerp(3, 58, B)); c.fill()
        if B < .6: c.set_source_rgba(.45, .45, .45, a*(1-B)); c.set_line_width(2); rr(c, x+bx, y+by, bw, bh, 3); c.stroke()
        txt(c, 'Add to Cart', x+bx+bw/2, y+by+bh/2+lerp(8, 15, B), lerp(28, 42, B), DARK, 'c', a, bold=B > .5, face='Poppins' if B > .5 else 'DejaVu Serif')
    # toast
    if toast > 0:
        tk = back(prog(toast, 0, .25))*(1-prog(toast, .8, 1))
        if tk > 0:
            c.save(); c.translate(x+w/2, y+200); c.scale(tk, tk); c.set_source_rgb(*GREEN); rr(c, -190, -40, 380, 80, 40); c.fill()
            txt(c, '✓ Added to cart!'.replace('✓ ', ''), 0, 14, 36, WHITE, 'c'); c.restore()
    # HTML tag highlights
    if hl:
        boxes = {'name': (lerp(14, 30, L), ty-45, w-60, 70, '<h1>'), 'photo': (px-6, py-6, pw+12, ph+12, '<img>'),
                 'price': (14, pry-lerp(30, 70, P), 300, lerp(46, 90, P), '<p>'), 'button': (bx-6, by-6, bw+12, bh+12, '<button>')}
        for k_, key in enumerate(hl):
            bxx, byy, bww, bhh, tag = boxes[key]; kk = hlk if k_ == len(hl)-1 else 1
            c.set_source_rgba(*hexc('FFB020'), kk); c.set_line_width(5); c.set_dash([14, 10]); rr(c, x+bxx, y+byy, bww, bhh, 14); c.stroke(); c.set_dash([])
            pill(c, tag, x+bxx+bww-70, y+byy-4, 28, hexc('FFB020'), DARK, k=back(kk))

def photo_app(c, x, y, w, h, t, liked=0., likes=120, bump=0.):
    c.set_source_rgb(1, 1, 1); c.rectangle(x, y, w, h); c.fill()
    txt(c, 'Photos', x+30, y+110, 40, DARK)
    for i in range(4):
        cx = x+70+i*120; g = cairo.LinearGradient(cx-40, y+150, cx+40, y+250); g.add_color_stop_rgb(0, *ORANGE); g.add_color_stop_rgb(1, *PINK)
        c.set_source(g); c.arc(cx, y+200, 44, 0, 6.3); c.fill(); c.set_source_rgb(*hexc('BFD6FF')); c.arc(cx, y+200, 36, 0, 6.3); c.fill()
    g = cairo.LinearGradient(0, y+280, 0, y+640); g.add_color_stop_rgb(0, *hexc('7FC8FF')); g.add_color_stop_rgb(1, *hexc('FFD38A'))
    c.set_source(g); c.rectangle(x, y+280, w, 360); c.fill()
    c.set_source_rgb(*hexc('FFE15A')); c.arc(x+w-110, y+370, 45, 0, 6.3); c.fill()
    c.set_source_rgb(*hexc('3E7C5A')); c.move_to(x, y+640); c.line_to(x+150, y+470); c.line_to(x+300, y+640); c.close_path(); c.fill()
    c.set_source_rgb(*hexc('2F6447')); c.move_to(x+200, y+640); c.line_to(x+360, y+500); c.line_to(x+w, y+640); c.close_path(); c.fill()
    z = 1+.5*bump; c.save(); c.translate(x+60, y+700); c.scale(z, z)
    heart(c, 0, 0, 1.6, mix(DARK, RED, liked), fill=liked > .5); c.restore()
    if liked <= .5: heart(c, x+60, y+700, 1.6, DARK, fill=False)
    c.set_source_rgb(*DARK); c.set_line_width(5); c.arc(x+150, y+698, 24, 0, 6.3); c.stroke()
    txt(c, '%d likes' % likes, x+30, y+790, 34, DARK)

def video_app(c, x, y, w, h, t, liked=0., likes=4520, bump=0.):
    c.set_source_rgb(*hexc('111318')); c.rectangle(x, y, w, h); c.fill()
    txt(c, 'Videos', x+30, y+110, 40, WHITE)
    g = cairo.LinearGradient(0, y+160, 0, y+440); g.add_color_stop_rgb(0, *hexc('5B3BC8')); g.add_color_stop_rgb(1, *hexc('2E8EEA'))
    c.set_source(g); rr(c, x+20, y+160, w-40, 280, 20); c.fill()
    c.set_source_rgba(1, 1, 1, .9); c.arc(x+w/2, y+300, 50, 0, 6.3); c.fill()
    c.set_source_rgb(*hexc('111318')); c.move_to(x+w/2-15, y+275); c.line_to(x+w/2+25, y+300); c.line_to(x+w/2-15, y+325); c.close_path(); c.fill()
    txt(c, 'How to make a paper rocket', x+30, y+500, 30, WHITE)
    c.set_source_rgba(1, 1, 1, .3); rr(c, x+30, y+530, 260, 20, 10); c.fill()
    z = 1+.5*bump; c.save(); c.translate(x+80, y+640); c.scale(z, z); thumb(c, 0, 0, 1.7, mix(WHITE, hexc('3EA6FF'), liked), fill=liked > .5); c.restore()
    txt(c, '{:,}'.format(likes), x+140, y+655, 36, WHITE)
    for i in range(2):
        c.set_source_rgba(1, 1, 1, .12); rr(c, x+20, y+720+i*110, w-40, 90, 16); c.fill()

def P_(fn, vw=508): return fitv(fn, vw)
PH = (W/2, 735, 520, 960)

# ---------- scenes ----------
def s_hook(c, t, D):
    apps = [(lambda c, x, y, w, h: video_app(c, x, y, w, h, t)), (lambda c, x, y, w, h: photo_app(c, x, y, w, h, t)),
            (lambda c, x, y, w, h: shop_page(c, x, y, w, h, t))]
    names = ['YouTube', 'Instagram', 'Amazon']
    for i, fn in enumerate(apps):
        ti = kw(names[i])-.25; k = back(prog(t, ti, ti+.35))
        if k <= 0: continue
        cx = [215, W/2, W-215][i]; cy = [760, 700, 760][i]; rot = [-.12, 0, .12][i]
        phone(c, cx, cy+12*math.sin(t*2+i), 390, 720, P_(fn), k*.95, tilt=rot)
        pill(c, names[i].upper(), cx, cy+420, 30, WHITE, DARK, k=k)
    q = prog(t, kw('Kabhi')-.1, kw('Kabhi')+.3)
    if q > 0:
        z = lerp(2, 1, eout(q)); c.save(); c.translate(W/2, 220); c.scale(z, z)
        txt(c, 'Yeh bante kaise hain?', 0, 0, 74, YEL, 'c', min(1, q*2), stroke=16); c.restore()

def layer_plane(c, kind, a):
    w, h = 380, 680
    if kind == 'HTML':
        c.set_source_rgba(1, 1, 1, .95*a); rr(c, -w/2, -h/2, w, h, 30); c.fill()
        c.set_source_rgba(.4, .45, .55, a); c.set_line_width(4); c.set_dash([12, 8])
        for (bx, by, bw, bh) in [(-150, -300, 300, 50), (-150, -220, 300, 220), (-150, 30, 220, 40), (-150, 100, 140, 50), (-150, 190, 300, 80)]: rr(c, bx, by, bw, bh, 10); c.stroke()
        c.set_dash([])
    elif kind == 'CSS':
        c.set_source_rgba(*PINK, .25*a); rr(c, -w/2, -h/2, w, h, 30); c.fill()
        for (bx, by, bw, bh, col) in [(-150, -300, 300, 50, NAVY2), (-150, -220, 300, 220, hexc('EDEFF4')), (-150, 100, 140, 50, RED), (-150, 190, 300, 80, YEL)]:
            c.set_source_rgba(*col, .9*a); rr(c, bx, by, bw, bh, 20); c.fill()
    else:
        c.set_source_rgba(*LIME, .18*a); rr(c, -w/2, -h/2, w, h, 30); c.fill()
        c.set_source_rgba(*LIME, a); c.set_line_width(5); rr(c, -w/2, -h/2, w, h, 30); c.stroke()
        for (ix, iy) in [(0, 230), (110, -270), (-80, -100)]: icon(c, 'bolt', ix, iy, .8, LIME)
def s_layers(c, t, D):
    order = [('JS', LIME, 'JS'), ('CSS', PINK, 'CSS'), ('HTML', YEL, 'HTML')]
    sep = eout(prog(t, kw('teen')-.3, kw('teen')+.6))
    for i, (kind, col, word) in enumerate(order):
        a = 1.0; off = (2-i)*sep
        c.save(); c.translate(W/2-40, 780)
        c.translate(lerp(0, (i-1)*-150, sep), lerp(0, (i-1)*-170, sep))
        c.transform(cairo.Matrix(1, -.32, 0, 1, 0, 0)); c.scale(.85, .85)
        layer_plane(c, kind, a); c.restore()
        kt = prog(t, kw(word, 1 if word == 'HTML' and m.LINES[1]['say'].count('HTML') > 1 else 0)-.15, kw(word)+.25)
        lx, ly = W/2+300+lerp(0, (i-1)*-150, sep), 780+lerp(0, (i-1)*-170, sep)-120
        if kt > 0:
            pill(c, word, min(lx, W-130), ly, 50, col, DARK, k=back(kt))
    q = back(prog(t, .1, .4)); pill(c, 'HAR WEBSITE = 3 LAYERS', W/2, 200, 40, WHITE, DARK, k=q)

def s_open(c, t, D):
    phone(c, PH[0], PH[1], PH[2], PH[3], P_(lambda c, x, y, w, h: shop_page(c, x, y, w, h, t)), back(prog(t, 0, .35)))
    pill(c, 'SHOPPING PAGE', W/2, 160, 46, YEL, k=back(prog(t, .2, .5)))

def s_html(c, t, D):
    d4.tracker(c, 0, prog(t, 0, .4))
    keys = [('name', 'naam'), ('photo', 'photo'), ('price', 'price'), ('button', 'button')]
    shown = [k for k, w_ in keys if t > kw(w_)-.15]; last = keys[len(shown)-1][1] if shown else None
    hk = prog(t, kw(last)-.15, kw(last)+.25) if last else 1
    phone(c, PH[0], PH[1]+40, PH[2]-40, PH[3]-80, P_(lambda c, x, y, w, h: shop_page(c, x, y, w, h, t, hl=shown, hlk=hk)), 1)
    pill(c, 'HTML = KYA HAI', W/2, 300, 42, YEL, k=back(prog(t, kw('HTML')-.1, kw('HTML')+.25)))

def s_plain(c, t, D):
    d4.tracker(c, 0, 1)
    L = 1-ease(prog(t, .1, 1.2))
    z = lerp(1, 1.06, ease(prog(t, 1.2, D)))
    c.save(); c.translate(W/2, 760); c.scale(z, z); c.translate(-W/2, -760)
    phone(c, PH[0], PH[1]+40, PH[2]-40, PH[3]-80, P_(lambda c, x, y, w, h: shop_page(c, x, y, w, h, t, L=L, P=L, B=L)), 1); c.restore()
    pill(c, 'SIRF HTML', W/2, 300, 42, WHITE, DARK, k=back(prog(t, .1, .4)))
    stamp(c, 'PLAIN!', W/2+170, 1120, prog(t, kw('plain')-.1, kw('plain')+.25), RED)

CSS_LINES = [('body', '{ background: ', 'cream', '; }'), ('.price', '{ font-size: ', '74px', '; }'), ('button', '{ background: ', 'yellow', '; }')]
def css_editor(c, t, times, active=None):
    lines = []
    for i, (sel, a, v, b) in enumerate(CSS_LINES):
        n = int(cl((t-times[i]+.6)*30, 0, len(sel+a+v+b))); s_ = (sel+' '+a+v+b)[:n]
        lines.append(s_)
    c.save(); c.translate(W/2, 395); c.scale(.74, .74); editor(c, -470, -170, 940, lines, 'style.css'); c.restore()
PE = (W/2, 885, 430, 720)
def s_css(c, t, D):
    d4.tracker(c, 1, 1)
    times = [kw('Colours'), kw('Price'), kw('button')]
    L = ease(prog(t, times[0], times[0]+.8)); P = back(prog(t, times[1], times[1]+.5)); B = ease(prog(t, times[2], times[2]+.6))
    css_editor(c, t, times)
    phone(c, PE[0], PE[1], PE[2], PE[3], P_(lambda c, x, y, w, h: shop_page(c, x, y, w, h, t, L=L, P=P, B=B)), 1)
    for tt in times: sparkles(c, W/2, 880, prog(t, tt+.2, tt+1.1), 12, 300, int(tt*7))
    pill(c, 'CSS = KAISA DIKHE', W/2, 600-330, 1, WHITE, k=0)

def js_editor(c, t, t0):
    s_ = 'button.onclick = addToCart'; n = int(cl((t-t0)*28, 0, len(s_)))
    c.save(); c.translate(W/2, 360); c.scale(.74, .74); editor(c, -470, -100, 940, [s_[:n]], 'script.js'); c.restore()
def s_js(c, t, D):
    d4.tracker(c, 2, 1); js_editor(c, t, kw('JS'))
    phone(c, PE[0], PE[1], PE[2], PE[3], P_(lambda c, x, y, w, h: shop_page(c, x, y, w, h, t)), 1)
    k = (PE[2]-32)/508; bx = PE[0]; by = PE[1]-PE[3]/2+16+(760+58)*k
    fp = eout(prog(t, kw('dabao')-.6, kw('dabao')+.1))
    if fp > 0: finger(c, lerp(W+80, bx+30, fp), lerp(1500, by+20, fp)+8*math.sin(t*6)*(fp >= 1), 0)
def s_tap(c, t, D):
    d4.tracker(c, 2, 1); js_editor(c, t, -5)
    press = prog(t, 0, .1)-prog(t, .1, .28); toast = prog(t, .15, 1.9); bump = prog(t, .2, .32)-prog(t, .32, .7)
    phone(c, PE[0], PE[1], PE[2], PE[3], P_(lambda c, x, y, w, h: shop_page(c, x, y, w, h, t, count=1 if t > .2 else 0, bump=bump, toast=toast, press=press)), 1)
    k = (PE[2]-32)/508; bx = PE[0]; by = PE[1]-PE[3]/2+16+(760+58)*k
    if t < 1.0: finger(c, bx+30, by+20, press)
    ripple(c, bx, by, prog(t, .05, .6))
    cx, cy = PE[0]+PE[2]/2-16-60*k, PE[1]-PE[3]/2+16+92*k
    sparkles(c, cx, cy, prog(t, .25, 1.2), 12, 120, 7)
    pill(c, 'JS = KYA KARE', W/2, 590-330, 1, WHITE, k=0)

def s_more(c, t, D):
    d4.tracker(c, 2, 1)
    td, tl = kw('dil'), kw('like')
    for i, (fn, tt) in enumerate([(photo_app, td), (video_app, tl)]):
        press = prog(t, tt, tt+.1)-prog(t, tt+.1, tt+.3); liked = 1. if t > tt+.05 else 0.; bump = prog(t, tt+.05, tt+.15)-prog(t, tt+.15, tt+.5)
        cnt = (120 if i == 0 else 4520)+(1 if t > tt+.05 else 0)
        cx = 270 if i == 0 else W-270
        c.save(); c.translate(cx, 780); c.scale(.86, .86)
        phone(c, 0, 0, 440, 820, P_(lambda c, x, y, w, h, fn=fn: fn(c, x, y, w, h, t, liked, cnt, bump)), back(prog(t, i*.15, .35+i*.15)))
        c.restore()
        fx = cx-440*.86/2+16*.86+(60 if i == 0 else 80)*((440-32)/508)*.86; fy = 780-820*.86/2+16*.86+(700 if i == 0 else 640)*((440-32)/508)*.86
        if tt-.6 < t < tt+.8: finger(c, lerp(fx+160, fx+10, eout(prog(t, tt-.6, tt))), lerp(fy+260, fy+20, eout(prog(t, tt-.6, tt))), press)
        txt(c, '+1', fx+60, fy-40-100*prog(t, tt+.05, tt+.9), 56, YEL, 'c', 1-prog(t, tt+.5, tt+.9) if t > tt+.05 else 0, stroke=10)
    stamp(c, 'JS KA KAMAAL!', W/2, 1180, prog(t, kw('kamaal')-.1, kw('kamaal')+.2), GREEN)

def s_recap(c, t, D):
    rows = [('HTML', YEL, 'kya hai', 'naam, photo, price, button'), ('CSS', PINK, 'kaisa dikhe', 'colours, size, layout'), ('JS', LIME, 'kya kare', 'click, like, add to cart')]
    words = ['HTML', 'CSS', 'JS']
    pill(c, 'YAAD RAKHO!', W/2, 200, 52, YEL, k=back(prog(t, .05, .35)))
    for i, (tag, col, big, small) in enumerate(rows):
        tt = kw(words[i], 0); p = prog(t, tt-.2, tt+.2)
        if p <= 0: continue
        y = 430+i*250; z = lerp(1.6, 1, eout(p))
        c.save(); c.translate(W/2, y); c.scale(z, z); c.set_source_rgba(0, 0, 0, .25); rr(c, -456, -96, 920, 200, 40); c.fill()
        c.set_source_rgb(1, 1, 1); rr(c, -460, -100, 920, 200, 40); c.fill()
        c.set_source_rgb(*col); rr(c, -460, -100, 270, 200, 40); c.fill(); c.rectangle(-230, -100, 40, 200); c.fill()
        txt(c, tag, -325, 26, 76, DARK, 'c'); txt(c, big, -150, 0, 64, DARK); txt(c, small, -150, 58, 32, GREY, bold=False, face='Inter')
        c.restore()
        if 0 < p < 1: c.save(); c.translate(W/2, y); shake = 0; c.restore()

AI_CODE = ['<h1>|Super Run Shoes|</h1>', '.price { |font-size: 74px| }', 'button.onclick = |addToCart|']
def s_ai(c, t, D):
    msg = 'Mere liye shoe shop page banao'; tb = kw('AI'); n = int(cl((t-tb+.2)*24, 0, len(msg)))
    c.save(); c.translate(W/2, 300); shadow(c, -460, -60, 920, 120, 60); c.set_source_rgb(1, 1, 1); rr(c, -460, -60, 920, 120, 60); c.fill()
    txt(c, (msg[:n] + ('|' if int(t*3) % 2 else '')) if n else 'Ask the builder AI...', -420, 14, 36, DARK if n else GREY, bold=False, face='Inter')
    c.set_source_rgb(*BLUE); c.arc(400, 0, 40, 0, 6.3); c.fill(); c.restore()
    tc = kw('likh'); full = '\n'.join(s.replace('|', '') for s in AI_CODE); k = int(cl((t-tc+.3)*50, 0, len(full))); sh = full[:k].split('\n')
    lines = []
    for i, s_ in enumerate(AI_CODE):
        raw = sh[i] if i < len(sh) else ''; parts = s_.split('|'); out = []
        for p in parts: out.append(raw[:len(p)]); raw = raw[len(p):]
        lines.append('|'.join(out))
    if t > tc-.4:
        c.save(); c.translate(W/2, 520); s = .66*back(prog(t, tc-.4, tc)); c.scale(max(s, .001), max(s, .001)); editor(c, -470, -150, 940, lines, 'builder AI'); c.restore()
    built = prog(t, tc+.4, tc+1.8)
    if t < kw('Pehle')+2.2:    # "pehle haath se": hand-typing look
        a = 1-prog(t, kw('AI')-.4, kw('AI')); pill(c, 'PEHLE: HAATH SE CODE', W/2, 520, 40, WHITE, DARK, k=back(prog(t, .1, .4))*a)
    if built > 0:
        phone(c, W/2, 975, 330, 560, P_(lambda c, x, y, w, h: shop_page(c, x, y, w, h, t, built=built*1.05)), back(prog(t, tc+.3, tc+.7)))
    if t > kw('deta'): stamp(c, 'AI NE LIKHA!', W/2+250, 1100, prog(t, kw('deta'), kw('deta')+.25), GREEN)

def s_cta(c, t, D):
    def empty(c, x, y, w, h):
        c.set_source_rgb(*hexc('F4F7FC')); c.rectangle(x, y, w, h); c.fill()
        c.set_source_rgba(*BLUE, .6); c.set_line_width(5); c.set_dash([16, 12])
        for (bx, by, bw, bh) in [(40, 120, w-80, 80), (40, 240, w-80, 300), (40, 580, 250, 50), (40, 680, w-80, 110)]: rr(c, x+bx, y+by, bw, bh, 18); c.stroke()
        c.set_dash([]); txt(c, 'YOUR PAGE', x+w/2, y+420, 52, BLUE, 'c')
    phone(c, W/2, 735, 520, 960, P_(empty), back(prog(t, 0, .4)))
    sparkles(c, W/2, 735, prog(t, .3, 1.6), 20, 520, 81)
    pill(c, 'TUMHARI BAARI!', W/2, 170, 54, YEL, k=back(prog(t, .2, .55)))

m.SCENES = [
 (s_hook, 'p_wave', 'L', [('pop', .3, .5), ('pop', 1.3, .5), ('pop', 2.3, .5), ('ding', 3.4, .5)], 0),
 (s_layers, 'p_explain', 'R', [('swoosh_low', 2.4, .5), ('pop', 5.4, .6), ('pop', 6.3, .6), ('pop', 7.2, .6)], .2),
 (s_open, 'p_pointup', 'L', [('pop', .25, .5)], 0),
 (s_html, 'p_explain', 'R', [('pop', 2.8, .6), ('pop', 3.6, .6), ('pop', 4.3, .6), ('pop', 6.0, .6)], 0),
 (s_plain, 'p_think', 'L', [('boing', .2, .5), ('impact', 3.2, .5)], 0),
 (s_css, 'p_paint', 'R', [('sparkle', 1.8, .5), ('sparkle', 3.8, .5), ('sparkle', 5.0, .5)], 0),
 (s_js, 'p_press', 'R', [('tick', 1.0, .3)], 0),
 (s_tap, 'p_thumbs', 'L', [('tick', 0, .8), ('correct', .15, .6), ('pop', .25, .5)], 0),
 (s_more, 'p_wow', 'R', [('tick', 1.5, .7), ('correct', 1.6, .4), ('tick', 3.1, .7), ('correct', 3.2, .4)], .15),
 (s_recap, 'p_explain', 'L', [('pop', 1.3, .7), ('pop', 3.2, .7), ('pop', 5.2, .7)], .25),
 (s_ai, 'p_pointup', 'R', [('tick', 2.2, .3), ('riser', 2.6, .3), ('sparkle', 3.6, .5)], .4),
 (s_cta, 'p_invite', 'R', [('sparkle', .3, .6), ('correct', .5, .4)], .2),
]
for sc_ in m.SCENES[1:]: sc_[3].insert(0, ('whoosh', 0.0, .4))
m.POSE_H.update({n: 600 for n in ['p_wave', 'p_explain', 'p_pointup', 'p_think', 'p_paint', 'p_press', 'p_thumbs', 'p_wow', 'p_invite']})
m.LEAD = [.25]+[.12]*11
d4.TRANS = ['none', 'whip', 'zoom', 'circle', 'none', 'bars', 'whip', 'none', 'zoom', 'bars', 'whip', 'circle']

def draw_frame(c, T, TL, _):
    i = max(j for j, s in enumerate(TL) if s['start'] <= T); sc = TL[i]; t = T-sc['start']
    m.CUR = sc; m.CUR_I = i
    fn, pose, side, sfx, hue = m.SCENES[i]
    bg(c, T, hue)
    c.save(); d4.trans_pre(c, d4.TRANS[i], t)
    z = 1+.03*ease(t/sc['D']); c.translate(W/2, 760); c.scale(z, z); c.translate(-W/2, -760)
    fn(c, t, sc['D']); c.restore()
    m.presenter(c, t, i, sc, m.SCENES[i-1][1] if i else None)
    cs = m.chunks(m.LINES[i]['say']); tot = sum(len(x) for x in cs); acc = 0
    for j, ch in enumerate(cs):
        a = sc['vstart']+m.speech_at(sc, acc/tot); acc += len(ch); b = sc['vstart']+m.speech_at(sc, acc/tot)
        if a <= t < (b if j < len(cs)-1 else sc['D']-.05): m.caption(c, ch, prog(t, a, a+.15), 1310)
    total = TL[-1]['start']+TL[-1]['D']
    c.set_source_rgba(1, 1, 1, .2); rr(c, 60, 60, W-120, 12, 6); c.fill(); c.set_source_rgb(*YEL); rr(c, 60, 60, (W-120)*cl(T/total), 12, 6); c.fill()
    d4.trans_post(c, d4.TRANS[i], t)
    if T < .2: c.set_source_rgba(*NAVY, 1-T/.2); c.paint()
    if T > total-.4: c.set_source_rgba(*NAVY, prog(T, total-.4, total)); c.paint()
m.draw_frame = draw_frame

if __name__ == '__main__':
    if sys.argv[1] == 'still':
        TL = m.timeline(); i = int(sys.argv[2]); T = TL[i]['start']+float(sys.argv[3])
        sf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(sf); draw_frame(c, T, TL, None); sf.write_to_png(f'f_{i:02d}_{sys.argv[3]}.png')
    else: m.render(os.path.join(HERE, 'out', 'w2_l1e.mp4'))
