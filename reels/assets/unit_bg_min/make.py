"""Minimal flat map backgrounds per unit world (SVG, 860x1290): soft gradient, a few big shapes
only at the left/right edges, the middle left open for the learning path."""
import math, random
W, H = 860, 1290
OUT = '../../../public/unit_bgs/'

def svg(defs, body, bg):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{bg[0]}"/><stop offset="1" stop-color="{bg[1]}"/></linearGradient>{defs}</defs>
<rect width="{W}" height="{H}" fill="url(#bg)"/>{body}</svg>'''

def leaf(cx, cy, L, ang, col, vein):
    a = math.radians(ang); dx, dy = math.cos(a)*L, math.sin(a)*L
    nx, ny = -math.sin(a)*L*0.32, math.cos(a)*L*0.32
    ex, ey = cx+dx, cy+dy
    return (f'<path d="M{cx:.0f},{cy:.0f} Q{cx+dx/2+nx:.0f},{cy+dy/2+ny:.0f} {ex:.0f},{ey:.0f} Q{cx+dx/2-nx:.0f},{cy+dy/2-ny:.0f} {cx:.0f},{cy:.0f}Z" fill="{col}"/>'
            f'<path d="M{cx:.0f},{cy:.0f} L{ex:.0f},{ey:.0f}" stroke="{vein}" stroke-width="4" stroke-linecap="round" opacity=".45"/>')

def jungle():
    b = ''
    # soft river ribbon along the right side
    b += '<path d="M700,-20 C640,200 780,380 690,620 C610,830 770,1000 700,1310 L860,1310 L860,-20Z" fill="#9fdcef" opacity=".55"/>'
    b += '<path d="M730,-20 C680,200 800,380 720,620 C650,830 790,1000 730,1310" stroke="#ffffff" stroke-width="5" fill="none" opacity=".45" stroke-dasharray="40 60"/>'
    # big leaf clusters only at the left edge, two small on the right bank
    for (x, y, s) in [(-20, 160, 1.1), (-30, 620, 1.25), (-20, 1080, 1.05)]:
        for k, ang in enumerate([-40, -5, 30]):
            b += leaf(x, y + k*30, 210*s, ang, ['#4fae52', '#5dbd5c', '#459e48'][k], '#e9ffe0')
    for (x, y) in [(870, 380), (870, 900)]:
        b += leaf(x, y, 150, 200, '#56b457', '#e9ffe0') + leaf(x, y+30, 130, 160, '#4aa54d', '#e9ffe0')
    # three tiny flowers
    for (x, y) in [(150, 330), (120, 860), (650, 1180)]:
        b += ''.join(f'<circle cx="{x+12*math.cos(i*1.256):.0f}" cy="{y+12*math.sin(i*1.256):.0f}" r="9" fill="#ffffff" opacity=".9"/>' for i in range(5)) + f'<circle cx="{x}" cy="{y}" r="7" fill="#ffd84a"/>'
    return svg('', b, ('#dff3cf', '#b9e3a3'))

def cave():
    d = '<radialGradient id="g" r=".5"><stop offset="0" stop-color="#c4b5fd" stop-opacity=".55"/><stop offset="1" stop-color="#c4b5fd" stop-opacity="0"/></radialGradient>'
    b = ''
    # soft rock walls at the edges
    b += '<path d="M0,-20 L120,-20 C170,200 90,330 150,520 C200,700 100,860 140,1060 C170,1200 120,1260 130,1310 L0,1310Z" fill="#221640"/>'
    b += '<path d="M860,-20 L750,-20 C700,180 790,360 720,560 C670,740 770,900 730,1100 C710,1220 750,1270 740,1310 L860,1310Z" fill="#221640"/>'
    # a few crystal clusters with glow
    def crystal(x, y, s, flip=1):
        out = f'<circle cx="{x}" cy="{y}" r="{90*s:.0f}" fill="url(#g)"/>'
        for k, (dx, h, c) in enumerate([(-22, 90, '#a78bfa'), (0, 130, '#c4b5fd'), (24, 80, '#7dd3fc')]):
            dx *= s*flip; h *= s; w = 22*s
            out += f'<path d="M{x+dx-w:.0f},{y+30*s:.0f} L{x+dx-w*.7:.0f},{y-h+25*s:.0f} L{x+dx:.0f},{y-h:.0f} L{x+dx+w*.7:.0f},{y-h+25*s:.0f} L{x+dx+w:.0f},{y+30*s:.0f}Z" fill="{c}" opacity=".9"/>'
        return out
    b += crystal(120, 420, 1.0) + crystal(735, 870, 0.9, -1) + crystal(110, 1180, 0.75)
    # faint dust specks
    random.seed(2)
    b += ''.join(f'<circle cx="{random.randint(200,660)}" cy="{random.randint(0,H)}" r="{random.choice([2,3])}" fill="#e9d5ff" opacity=".35"/>' for _ in range(14))
    return svg(d, b, ('#3d2b66', '#2c1f4d'))

def forest():
    b = ''
    def tree(x, y, r, c1, c2):
        return (f'<rect x="{x-r*.12:.0f}" y="{y:.0f}" width="{r*.24:.0f}" height="{r*1.1:.0f}" rx="8" fill="#9a6b3f"/>'
                f'<circle cx="{x-r*.45:.0f}" cy="{y+r*.1:.0f}" r="{r*.7:.0f}" fill="{c2}"/><circle cx="{x+r*.45:.0f}" cy="{y+r*.15:.0f}" r="{r*.68:.0f}" fill="{c2}"/>'
                f'<circle cx="{x:.0f}" cy="{y-r*.35:.0f}" r="{r*.8:.0f}" fill="{c1}"/>')
    for (x, y, r) in [(20, 120, 150), (40, 760, 170)]:
        b += tree(x, y, r, '#8fd16a', '#79be55')
    for (x, y, r) in [(850, 450, 160), (840, 1100, 140)]:
        b += tree(x, y, r, '#9ad670', '#7fc45a')
    # soft sun glow top right + two tiny bushes
    b += '<circle cx="700" cy="60" r="160" fill="#fff6c9" opacity=".7"/>'
    b += '<ellipse cx="160" cy="1230" rx="110" ry="50" fill="#86c95f"/><ellipse cx="720" cy="700" rx="90" ry="40" fill="#86c95f" opacity=".8"/>'
    return svg('', b, ('#fbf3cf', '#dcefb2'))

def galaxy():
    d = ('<radialGradient id="n1" r=".5"><stop offset="0" stop-color="#f0abfc" stop-opacity=".45"/><stop offset="1" stop-color="#f0abfc" stop-opacity="0"/></radialGradient>'
         '<radialGradient id="n2" r=".5"><stop offset="0" stop-color="#67e8f9" stop-opacity=".3"/><stop offset="1" stop-color="#67e8f9" stop-opacity="0"/></radialGradient>')
    b = '<ellipse cx="80" cy="300" rx="260" ry="200" fill="url(#n1)"/><ellipse cx="800" cy="980" rx="260" ry="220" fill="url(#n2)"/>'
    # ringed planet peeking from the right edge, small moon on the left
    b += '<circle cx="840" cy="420" r="110" fill="#f59e0b"/><circle cx="820" cy="400" r="110" fill="#fbbf24" opacity=".6"/>'
    b += '<ellipse cx="840" cy="430" rx="180" ry="30" fill="none" stroke="#fde68a" stroke-width="10" opacity=".8" transform="rotate(-18 840 430)"/>'
    b += '<circle cx="70" cy="1080" r="46" fill="#a5b4fc"/><circle cx="58" cy="1068" r="10" fill="#818cf8"/>'
    random.seed(4)
    for _ in range(46):
        x, y = random.randint(0, W), random.randint(0, H)
        r = random.choice([1.5, 2, 2.5, 3.5])
        b += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity="{random.uniform(.35,.9):.2f}"/>'
    for (x, y) in [(200, 150), (640, 760), (300, 1200)]:
        b += f'<path d="M{x},{y-14} L{x+4},{y-4} L{x+14},{y} L{x+4},{y+4} L{x},{y+14} L{x-4},{y+4} L{x-14},{y} L{x-4},{y-4}Z" fill="#fff" opacity=".85"/>'
    return svg(d, b, ('#2a1f6e', '#4a2391'))

for name, fn in [('unit1_jungle_river', jungle), ('unit2_cave', cave), ('unit3_forest_trail', forest), ('unit4_ai_galaxy', galaxy)]:
    open(OUT + name + '.svg', 'w', encoding='utf8').write(fn())
print('ok')
