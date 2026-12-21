"""Map backgrounds v2: still clean (middle open for the path) but rich: deeper colours,
layered scenery on both edges, soft light, painterly grain."""
import math, random
W, H = 860, 1290
OUT = '../../../public/unit_bgs/'
GRAIN = ('<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/>'
         '<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .09 0"/></filter>')
SOFT = '<filter id="soft"><feGaussianBlur stdDeviation="14"/></filter>'

def svg(defs, body, bg):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice"><defs>'
            f'<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">' + ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in bg) +
            f'</linearGradient>{GRAIN}{SOFT}{defs}</defs><rect width="{W}" height="{H}" fill="url(#bg)"/>{body}'
            f'<rect width="{W}" height="{H}" filter="url(#grain)"/></svg>')

def leaf(cx, cy, L, ang, col, vein='#eaffdf', w=.32):
    a = math.radians(ang); dx, dy = math.cos(a)*L, math.sin(a)*L
    nx, ny = -math.sin(a)*L*w, math.cos(a)*L*w
    ex, ey = cx+dx, cy+dy
    return (f'<path d="M{cx:.0f},{cy:.0f} Q{cx+dx/2+nx:.0f},{cy+dy/2+ny:.0f} {ex:.0f},{ey:.0f} Q{cx+dx/2-nx:.0f},{cy+dy/2-ny:.0f} {cx:.0f},{cy:.0f}Z" fill="{col}"/>'
            f'<path d="M{cx:.0f},{cy:.0f} L{ex:.0f},{ey:.0f}" stroke="{vein}" stroke-width="3.5" stroke-linecap="round" opacity=".35"/>')

def blades(x, y, n, col, h=40, seed=0):
    r = random.Random(seed); out = ''
    for i in range(n):
        bx = x + i*9 + r.randint(-3, 3); hh = h*r.uniform(.6, 1.1); lean = r.randint(-12, 12)
        out += f'<path d="M{bx-4},{y} Q{bx+lean/2},{y-hh*.6} {bx+lean},{y-hh} Q{bx+lean/3+2},{y-hh*.5} {bx+4},{y}Z" fill="{col}"/>'
    return out

def flower(x, y, c='#ffffff', mid='#ffd84a', s=1):
    return ''.join(f'<circle cx="{x+11*s*math.cos(i*1.256):.0f}" cy="{y+11*s*math.sin(i*1.256):.0f}" r="{8*s:.0f}" fill="{c}"/>' for i in range(5)) + f'<circle cx="{x}" cy="{y}" r="{6*s:.0f}" fill="{mid}"/>'

def rock(x, y, w, h, c1, c2):
    return (f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="{h}" fill="{c2}"/>'
            f'<ellipse cx="{x-w*.15:.0f}" cy="{y-h*.2:.0f}" rx="{w*.8:.0f}" ry="{h*.7:.0f}" fill="{c1}"/>')

def jungle():
    b = '<ellipse cx="430" cy="640" rx="300" ry="700" fill="#c9f0a8" opacity=".35" filter="url(#soft)"/>'
    # river on the right with banks, ripples
    b += '<path d="M690,-20 C620,200 770,380 670,620 C590,830 760,1000 680,1310 L860,1310 L860,-20Z" fill="#7ccf6a"/>'
    b += '<path d="M715,-20 C655,200 795,380 700,620 C625,830 785,1000 710,1310 L860,1310 L860,-20Z" fill="#53c1e3"/>'
    b += '<path d="M745,-20 C690,200 820,380 735,620 C665,830 810,1000 745,1310 L860,1310 L860,-20Z" fill="#7fd6ef"/>'
    for y in range(40, H, 150):
        b += f'<path d="M{760+ (y%300)/6:.0f},{y} q20,-8 40,0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>'
    b += rock(700, 420, 34, 20, '#b8b1a3', '#8f887b') + rock(690, 1010, 40, 22, '#b8b1a3', '#8f887b')
    # left jungle: back layer dark leaves, front layer bright leaves
    for y0 in (-40, 400, 840, 1240):
        for k, ang in enumerate([-55, -25, 5, 35]):
            b += leaf(-40, y0 + k*40, 250, ang, '#2f8a3a')
        for k, ang in enumerate([-35, -5, 25]):
            b += leaf(-20, y0 + 60 + k*35, 200, ang, ['#4fae52', '#62c05e', '#45a04a'][k])
    # right bank small ferns
    for y0 in (250, 760, 1180):
        b += leaf(870, y0, 160, 205, '#3e9b45') + leaf(870, y0+30, 140, 170, '#52b052')
    b += blades(150, 300, 6, '#2f7f36', seed=1) + blades(560, 860, 5, '#2f7f36', seed=2) + blades(170, 1150, 6, '#2f7f36', seed=3)
    b += flower(205, 250) + flower(160, 700, '#ff8fb1') + flower(590, 470, '#fff', '#ffb020', .8) + flower(210, 1100, '#ffd84a', '#e8590c')
    return svg('', b, [(0, '#7fcb63'), (.5, '#6bbf52'), (1, '#5cb247')])

def cave():
    d = ('<radialGradient id="g" r=".5"><stop offset="0" stop-color="#d8b4fe" stop-opacity=".7"/><stop offset="1" stop-color="#d8b4fe" stop-opacity="0"/></radialGradient>'
         '<radialGradient id="gc" r=".5"><stop offset="0" stop-color="#67e8f9" stop-opacity=".6"/><stop offset="1" stop-color="#67e8f9" stop-opacity="0"/></radialGradient>'
         '<radialGradient id="pool" r=".5"><stop offset="0" stop-color="#ffd58a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient>')
    b = '<ellipse cx="430" cy="640" rx="360" ry="760" fill="url(#pool)"/>'
    # two-tone rock walls
    b += '<path d="M0,-20 L170,-20 C220,200 130,330 200,520 C250,700 140,860 190,1060 C220,1200 170,1260 180,1310 L0,1310Z" fill="#2e1f52"/>'
    b += '<path d="M0,-20 L110,-20 C160,200 80,330 140,520 C190,700 90,860 130,1060 C160,1200 110,1260 120,1310 L0,1310Z" fill="#1d1238"/>'
    b += '<path d="M860,-20 L700,-20 C650,180 740,360 670,560 C620,740 720,900 680,1100 C660,1220 700,1270 690,1310 L860,1310Z" fill="#2e1f52"/>'
    b += '<path d="M860,-20 L760,-20 C710,180 800,360 730,560 C680,740 780,900 740,1100 C720,1220 760,1270 750,1310 L860,1310Z" fill="#1d1238"/>'
    def crystal(x, y, s, flip=1, glow='g'):
        out = f'<circle cx="{x}" cy="{y-30*s:.0f}" r="{110*s:.0f}" fill="url(#{glow})"/>'
        for dx, h, c in [(-26, 95, '#a78bfa'), (0, 140, '#e9d5ff'), (26, 85, '#7dd3fc'), (46, 55, '#c084fc')]:
            dx *= s*flip; h *= s; w = 20*s
            out += (f'<path d="M{x+dx-w:.0f},{y+20*s:.0f} L{x+dx-w*.75:.0f},{y-h+25*s:.0f} L{x+dx:.0f},{y-h:.0f} L{x+dx+w*.75:.0f},{y-h+25*s:.0f} L{x+dx+w:.0f},{y+20*s:.0f}Z" fill="{c}"/>'
                    f'<path d="M{x+dx:.0f},{y-h:.0f} L{x+dx+w*.75:.0f},{y-h+25*s:.0f} L{x+dx+w:.0f},{y+20*s:.0f} L{x+dx:.0f},{y+20*s:.0f}Z" fill="#000" opacity=".15"/>')
        return out
    b += crystal(150, 330, 1.0) + crystal(710, 760, 1.0, -1, 'gc') + crystal(140, 1170, .85, 1, 'gc') + crystal(720, 120, .7, -1)
    # glowing mushrooms
    for (x, y, c) in [(210, 700, '#22d3ee'), (650, 1080, '#f0abfc'), (630, 410, '#22d3ee')]:
        b += f'<circle cx="{x}" cy="{y-10}" r="40" fill="{c}" opacity=".18"/><rect x="{x-4}" y="{y-12}" width="8" height="22" rx="3" fill="#e2e8f0"/><path d="M{x-20},{y-10} Q{x},{y-38} {x+20},{y-10}Z" fill="{c}"/>'
    random.seed(2)
    b += ''.join(f'<circle cx="{random.randint(230,630)}" cy="{random.randint(0,H)}" r="{random.choice([2,2.5,3.5])}" fill="#fef3c7" opacity="{random.uniform(.3,.8):.2f}"/>' for _ in range(22))
    return svg(d, b, [(0, '#4a3480'), (.5, '#3b2a6b'), (1, '#2e2058')])

def forest():
    d = '<linearGradient id="ray" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbe0" stop-opacity=".55"/><stop offset="1" stop-color="#fffbe0" stop-opacity="0"/></linearGradient>'
    b = ''
    for k in range(4):
        b += f'<path d="M{560+k*70},-40 L{620+k*70},-40 L{220+k*70},{1300} L{170+k*70},{1300}Z" fill="url(#ray)" opacity=".5"/>'
    def tree(x, y, r, c1, c2, c3):
        return (f'<rect x="{x-r*.11:.0f}" y="{y:.0f}" width="{r*.22:.0f}" height="{r*1.2:.0f}" rx="8" fill="#8a5a32"/>'
                f'<circle cx="{x-r*.5:.0f}" cy="{y+r*.12:.0f}" r="{r*.66:.0f}" fill="{c3}"/><circle cx="{x+r*.5:.0f}" cy="{y+r*.15:.0f}" r="{r*.64:.0f}" fill="{c3}"/>'
                f'<circle cx="{x:.0f}" cy="{y-r*.3:.0f}" r="{r*.82:.0f}" fill="{c2}"/><circle cx="{x-r*.22:.0f}" cy="{y-r*.5:.0f}" r="{r*.45:.0f}" fill="{c1}"/>')
    def pine(x, y, s, c):
        return f'<rect x="{x-6*s:.0f}" y="{y:.0f}" width="{12*s:.0f}" height="{40*s:.0f}" fill="#7a4e28"/><path d="M{x},{y-150*s:.0f} L{x+60*s:.0f},{y+5:.0f} L{x-60*s:.0f},{y+5:.0f}Z" fill="{c}"/><path d="M{x},{y-150*s:.0f} L{x+60*s:.0f},{y+5:.0f} L{x},{y+5:.0f}Z" fill="#000" opacity=".12"/>'
    # back row pines (lighter), front round trees
    for (x, y, s) in [(120, 260, .9), (60, 900, 1.0), (790, 640, .95), (760, 1240, .85)]:
        b += pine(x, y, s, '#6bb04c')
    for (x, y, r) in [(10, 150, 150), (30, 700, 165), (20, 1200, 140)]:
        b += tree(x, y, r, '#b6e58a', '#8fd16a', '#6fb64c')
    for (x, y, r) in [(850, 380, 155), (845, 980, 150)]:
        b += tree(x, y, r, '#c0ea92', '#9ad670', '#78bf55')
    b += '<circle cx="720" cy="40" r="150" fill="#fff3b0" opacity=".8" filter="url(#soft)"/>'
    for (x, y) in [(190, 520), (640, 820), (200, 1060)]:
        b += f'<ellipse cx="{x}" cy="{y}" rx="70" ry="32" fill="#78bf55"/><ellipse cx="{x-25}" cy="{y-12}" rx="40" ry="24" fill="#8fd16a"/>'
    b += flower(240, 560, '#fff', '#ffb020', .8) + flower(600, 860, '#ff8fb1', '#ffd84a', .8) + flower(250, 1100, '#ffd84a', '#e8590c', .8)
    # a few faint paw prints (the dogs) near the edge
    for i, (x, y) in enumerate([(240, 330), (265, 380), (240, 430)]):
        b += f'<g opacity=".28" fill="#7a4e28"><ellipse cx="{x}" cy="{y}" rx="9" ry="7"/><circle cx="{x-9}" cy="{y-10}" r="3.5"/><circle cx="{x-3}" cy="{y-14}" r="3.5"/><circle cx="{x+4}" cy="{y-14}" r="3.5"/><circle cx="{x+10}" cy="{y-10}" r="3.5"/></g>'
    return svg(d, b, [(0, '#f7dc7a'), (.45, '#cde37a'), (1, '#9fd065')])

def galaxy():
    d = ''.join(f'<radialGradient id="{i}" r=".5"><stop offset="0" stop-color="{c}" stop-opacity="{o}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>'
                for i, c, o in [('n1', '#f0abfc', .55), ('n2', '#67e8f9', .4), ('n3', '#a78bfa', .5)])
    b = ('<ellipse cx="60" cy="280" rx="320" ry="230" fill="url(#n1)"/><ellipse cx="820" cy="960" rx="320" ry="260" fill="url(#n2)"/>'
         '<ellipse cx="430" cy="640" rx="380" ry="300" fill="url(#n3)" opacity=".6"/><ellipse cx="120" cy="1180" rx="260" ry="180" fill="url(#n1)" opacity=".7"/>')
    b += ('<circle cx="845" cy="400" r="120" fill="#f59e0b"/><path d="M745,340 a120,120 0 0,1 200,0" fill="#fcd34d" opacity=".5"/>'
          '<ellipse cx="845" cy="410" rx="195" ry="32" fill="none" stroke="#fde68a" stroke-width="12" opacity=".85" transform="rotate(-18 845 410)"/>')
    b += '<circle cx="60" cy="760" r="70" fill="#22d3ee"/><circle cx="40" cy="740" r="70" fill="#67e8f9" opacity=".5"/><circle cx="80" cy="785" r="14" fill="#0e7490" opacity=".5"/>'
    b += '<circle cx="770" cy="1180" r="34" fill="#f472b6"/><circle cx="760" cy="1170" r="12" fill="#fbcfe8" opacity=".6"/>'
    random.seed(4)
    for _ in range(70):
        x, y = random.randint(0, W), random.randint(0, H)
        r = random.choice([1.2, 1.8, 2.4, 3.2])
        b += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity="{random.uniform(.35,.95):.2f}"/>'
    for (x, y, s) in [(200, 150, 1), (640, 700, .8), (300, 1210, .9), (120, 520, .7), (690, 1000, .6)]:
        b += f'<path d="M{x},{y-16*s:.0f} L{x+4*s:.0f},{y-4*s:.0f} L{x+16*s:.0f},{y} L{x+4*s:.0f},{y+4*s:.0f} L{x},{y+16*s:.0f} L{x-4*s:.0f},{y+4*s:.0f} L{x-16*s:.0f},{y} L{x-4*s:.0f},{y-4*s:.0f}Z" fill="#fff"/>'
    return svg(d, b, [(0, '#24195e'), (.5, '#38207f'), (1, '#4c1d95')])

for name, fn in [('unit1_jungle_river', jungle), ('unit2_cave', cave), ('unit3_forest_trail', forest), ('unit4_ai_galaxy', galaxy)]:
    open(OUT + name + '.svg', 'w', encoding='utf8').write(fn())
print('ok')
