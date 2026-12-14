import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
import chikoo_reel as R

OUT = 'build/doraemon_pm_chikoo_promo.mp4'
BED = [('pad', 0.08)]

TS = json.load(open(R.P('audio', 'doraemon_pm', 'timestamps.json'), encoding='utf-8'))


def _split_vo(idx, ratios, pad=0.0):
    """Split voice line idx into sub-slices by proportional duration ratios."""
    t = TS[f'{idx:02d}']
    a0, b0 = t['start'], t['end']
    span = b0 - a0
    out = []
    cur = a0
    for k, r in enumerate(ratios):
        nxt = b0 if k == len(ratios) - 1 else round(cur + span * r, 2)
        v = R.vo('doraemon_pm', idx, cur, nxt)
        d = R.length(v, pad=(pad if k == len(ratios) - 1 else 0.02))
        out.append((v, d, cur, nxt))
        cur = nxt
    return out


def _sub_caps(idx, a_sub, b_sub, chunks, vdelay=0.04):
    """Map caption chunks evenly/proportionally across a voice sub-slice."""
    t = TS[f'{idx:02d}']
    words = [w for w in t.get('words', []) if w['end'] > a_sub and w['start'] < b_sub]
    dur = max(0.5, b_sub - a_sub)
    n = len(chunks)
    if len(words) < n:
        step = dur / n
        return [(c, round(vdelay + i * step, 2), round(vdelay + (i + 1) * step, 2)) for i, c in enumerate(chunks)]
    weights = [max(1, len(c)) for c in chunks]
    tot = sum(weights)
    out = []
    wi = 0
    for i, c in enumerate(chunks):
        if i == n - 1:
            end_wi = len(words) - 1
        else:
            take = max(1, round(len(words) * (weights[i] / tot)))
            end_wi = min(len(words) - (n - i), wi + take - 1)
        st = max(0.0, words[wi]['start'] - a_sub) + vdelay
        en = max(st + 0.30, min(dur, words[end_wi]['end'] - a_sub)) + vdelay
        out.append((c, round(st, 2), round(en, 2)))
        wi = min(len(words) - 1, end_wi + 1)
    for i in range(len(out) - 1):
        out[i] = (out[i][0], out[i][1], out[i + 1][1])
    return out


# Split every line into fast 2.5 - 3.8s visual beats!
s0 = _split_vo(0, [0.52, 0.48], pad=0.12)
s1 = _split_vo(1, [0.52, 0.48], pad=0.12)
s2 = _split_vo(2, [0.34, 0.36, 0.30], pad=0.12)
s3 = _split_vo(3, [0.50, 0.50], pad=0.12)
s4 = _split_vo(4, [0.50, 0.50], pad=0.12)
s5 = _split_vo(5, [0.46, 0.54], pad=0.12)
s6 = _split_vo(6, [0.48, 0.52], pad=0.12)
s7 = _split_vo(7, [0.50, 0.50], pad=0.12)
s8 = _split_vo(8, [0.20, 0.22, 0.20, 0.20, 0.18], pad=0.15)
s9 = _split_vo(9, [0.34, 0.33, 0.33], pad=0.12)
s10 = _split_vo(10, [0.34, 0.33, 0.33], pad=0.45)

CLIPS = [
    # 0a: Doraemon PM Podium
    {
        'img': R.img('doraemon_pm/s01_pm_doraemon'),
        'dur': s0[0][1], 'voice': s0[0][0], 'vdelay': 0.04,
        'move': 'pushFace', 'shake': True, 'flash': [0.0],
        'chips': [('DORAEMON PM HOTA TOH?', 0.05, s0[0][1], 150, R.YELLOW)],
        'overlays': [('doraemon_pm/ov_bang.png', '820', '340+25*sin(t*8)', 'between(t,0.3,2.6)')],
        'caps': _sub_caps(0, s0[0][2], s0[0][3], ['AGAR DORAEMON', 'INDIA KA PM HOTA']),
        'sfx': [('impact', 0.0, 0.7)],
    },
    # 0b: Doraemon PM Thinking
    {
        'img': R.img('doraemon_pm/s01b_pm_thinking'),
        'dur': s0[1][1], 'voice': s0[1][0], 'vdelay': 0.04,
        'move': 'zoomIn', 'flash': [0.0],
        'chips': [('DORAEMON PM HOTA TOH?', 0.0, s0[1][1], 150, R.YELLOW)],
        'overlays': [('doraemon_pm/ov_qmark.png', '80', '360+25*cos(t*7)', 'between(t,0.1,2.5)')],
        'caps': _sub_caps(0, s0[1][2], s0[1][3], ['TOH SABSE PEHLE', 'KYA KARTA?']),
        'sfx': [('pop', 0.1, 0.55)],
    },
    # 1a: School Band
    {
        'img': R.img('doraemon_pm/s02_school_ban'),
        'dur': s1[0][1], 'voice': s1[0][0], 'vdelay': 0.04,
        'move': 'zoomIn', 'shake': True, 'flash': [0.0],
        'chips': [('SCHOOL BAND!!', 0.05, s1[0][1], 150, R.RED)],
        'caps': _sub_caps(1, s1[0][2], s1[0][3], ['SABSE PEHLE TOH', 'SCHOOL BAND KAR DETA']),
        'sfx': [('whoosh', 0.0, 0.6)],
    },
    # 1b: Homework Ban + Animated BANNED Stamp
    {
        'img': R.img('doraemon_pm/s02b_homework_burn'),
        'dur': s1[1][1], 'voice': s1[1][0], 'vdelay': 0.04,
        'move': 'zoomOut', 'shake': True, 'flash': [0.0],
        'chips': [('HOMEWORK = BANNED!', 0.05, s1[1][1], 150, R.RED)],
        'overlays': [('doraemon_pm/ov_ban.png', '(W-w)/2', '320+18*sin(t*10)', 'between(t,0.4,3.0)')],
        'caps': _sub_caps(1, s1[1][2], s1[1][3], ['HOMEWORK?', 'WOH TOH SEEDHA BAN!']),
        'sfx': [('boing', 0.3, 0.7)],
    },
    # 2a: Anywhere Door Intro
    {
        'img': R.img('doraemon_pm/s03_anywhere_door_class'),
        'dur': s2[0][1], 'voice': s2[0][0], 'vdelay': 0.04,
        'move': 'zoomIn', 'flash': [0.0],
        'chips': [('ANYWHERE DOOR', 0.05, s2[0][1], 150, R.BLUE)],
        'caps': _sub_caps(2, s2[0][2], s2[0][3], ['HAR BACHCHE KO APNA', 'ANYWHERE DOOR DETA']),
        'sfx': [('sparkle', 0.1, 0.65)],
    },
    # 2b: 7:59 -> 8:00 Class
    {
        'img': R.img('doraemon_pm/s03_anywhere_door_class'),
        'dur': s2[1][1], 'voice': s2[1][0], 'vdelay': 0.04,
        'move': 'pushFace',
        'chips': [('7:59 -> 8:00 AM!', 0.05, s2[1][1], 150, R.YELLOW)],
        'overlays': [('doraemon_pm/ov_clock.png', '(W-w)/2', '290+20*sin(t*8)', 'between(t,0.1,4.0)')],
        'caps': _sub_caps(2, s2[1][2], s2[1][3], ['SUBAH 7:59 PAR UTHO', '8 BAJE SEEDHA CLASS!']),
        'sfx': [('ding', 0.2, 0.6)],
    },
    # 2c: Bus Traffic Stuck
    {
        'img': R.img('doraemon_pm/s03b_bus_traffic'),
        'dur': s2[2][1], 'voice': s2[2][0], 'vdelay': 0.04,
        'move': 'panLeft', 'shake': True,
        'chips': [('NO TRAFFIC TENSION!', 0.05, s2[2][1], 150, R.GREEN)],
        'caps': _sub_caps(2, s2[2][2], s2[2][3], ['NA TRAFFIC', 'NA BUS KA TENSION!']),
        'sfx': [('pop', 0.1, 0.55)],
    },
    # 3a: Mom Angry
    {
        'img': R.img('doraemon_pm/s04a_mom_shock'),
        'dur': s3[0][1], 'voice': s3[0][0], 'vdelay': 0.04,
        'move': 'pushFace', 'shake': True, 'flash': [0.0],
        'chips': [('MUMMY: IDHAR AAO!', 0.05, s3[0][1], 150, R.RED)],
        'overlays': [('doraemon_pm/ov_bang.png', '820', '340+25*sin(t*12)', 'between(t,0.2,3.5)')],
        'caps': _sub_caps(3, s3[0][2], s3[0][3], ['AUR JAB MUMMY BOLEIN', '"IDHAR AAO ZARA"']),
        'sfx': [('whoosh', 0.0, 0.6)],
    },
    # 3b: Seedha Goa!
    {
        'img': R.img('doraemon_pm/s04_anywhere_door_goa'),
        'dur': s3[1][1], 'voice': s3[1][0], 'vdelay': 0.04,
        'move': 'zoomOut', 'shake': True, 'flash': [0.0],
        'chips': [('SEEDHA GOA!!', 0.05, s3[1][1], 150, R.YELLOW)],
        'overlays': [('doraemon_pm/ov_goa.png', '(W-w)/2', '290+25*sin(t*8)', 'between(t,0.3,3.5)')],
        'caps': _sub_caps(3, s3[1][2], s3[1][3], ['DARWAZA KHOLO AUR', 'SEEDHA GOA!!']),
        'sfx': [('boing', 0.2, 0.7)],
    },
    # 4a: Small Light
    {
        'img': R.img('doraemon_pm/s05_small_light'),
        'dur': s4[0][1], 'voice': s4[0][0], 'vdelay': 0.04,
        'move': 'zoomIn', 'flash': [0.0],
        'chips': [('SMALL LIGHT HACK', 0.05, s4[0][1], 150, R.BLUE)],
        'caps': _sub_caps(4, s4[0][2], s4[0][3], ['HAR BACHCHE KE PAAS', 'SMALL LIGHT BHI HOTI']),
        'sfx': [('sparkle', 0.1, 0.6)],
    },
    # 4b: Confused Parents + Tiny Report Card
    {
        'img': R.img('doraemon_pm/s05b_tiny_report_card'),
        'dur': s4[1][1], 'voice': s4[1][0], 'vdelay': 0.04,
        'move': 'pushFace', 'flash': [0.0],
        'chips': [('REPORT CARD GAYAB!', 0.05, s4[1][1], 150, R.YELLOW)],
        'overlays': [('doraemon_pm/ov_qmark.png', '820', '330+22*sin(t*7)', 'between(t,0.2,4.0)')],
        'caps': _sub_caps(4, s4[1][2], s4[1][3], ['REPORT CARD CHHOTA KAR DO', 'KISI KO DIKHE HI NAHI!']),
        'sfx': [('pop', 0.3, 0.6)],
    },
    # 5a: Pizza Big Light Beam
    {
        'img': R.img('doraemon_pm/s06_big_light_pizza'),
        'dur': s5[0][1], 'voice': s5[0][0], 'vdelay': 0.04,
        'move': 'panDown', 'flash': [0.0],
        'chips': [('BIG LIGHT BEAM!', 0.05, s5[0][1], 150, R.YELLOW)],
        'caps': _sub_caps(5, s5[0][2], s5[0][3], ['AUR PIZZA PAR', 'BIG LIGHT MAARO']),
        'sfx': [('impact', 0.0, 0.65)],
    },
    # 5b: Giant Pizza Party Close-up
    {
        'img': R.img('doraemon_pm/s06b_pizza_cu'),
        'dur': s5[1][1], 'voice': s5[1][0], 'vdelay': 0.04,
        'move': 'zoomOut', 'shake': True, 'flash': [0.0],
        'chips': [('POORI CLASS KI PARTY!', 0.05, s5[1][1], 150, R.YELLOW)],
        'caps': _sub_caps(5, s5[1][2], s5[1][3], ['EK PIZZA MEIN', 'POORI CLASS KI PARTY!']),
        'sfx': [('correct', 0.2, 0.65)],
    },
    # 6a: Take-copter Fly
    {
        'img': R.img('doraemon_pm/s07_takecopter_bread'),
        'dur': s6[0][1], 'voice': s6[0][0], 'vdelay': 0.04,
        'move': 'panUp', 'flash': [0.0],
        'chips': [('TAKE-COPTER FLY!', 0.05, s6[0][1], 150, R.GREEN)],
        'caps': _sub_caps(6, s6[0][2], s6[0][3], ['SIR PAR TAKE-COPTER LAGAO', 'TUITION SE UD JAO!']),
        'sfx': [('whoosh', 0.0, 0.6)],
    },
    # 6b: Memory Bread Close-up
    {
        'img': R.img('doraemon_pm/s07b_bread_cu'),
        'dur': s6[1][1], 'voice': s6[1][0], 'vdelay': 0.04,
        'move': 'pushFace', 'glow': True,
        'chips': [('MEMORY BREAD!', 0.05, s6[1][1], 150, R.YELLOW)],
        'caps': _sub_caps(6, s6[1][2], s6[1][3], ['EXAM SE PEHLE MEMORY BREAD', 'POORI KITAAB DIMAAG MEIN!']),
        'sfx': [('ding', 0.2, 0.6)],
    },
    # 7a: Time Machine Vortex
    {
        'img': R.img('doraemon_pm/s08_time_machine'),
        'dur': s7[0][1], 'voice': s7[0][0], 'vdelay': 0.04,
        'move': 'zoomIn', 'glow': True, 'flash': [0.0],
        'chips': [('TIME MACHINE!', 0.05, s7[0][1], 150, R.BLUE)],
        'caps': _sub_caps(7, s7[0][2], s7[0][3], ['AUR TIME MACHINE SE', 'EK DIN AAGE JAAKAR']),
        'sfx': [('sparkle', 0.1, 0.65)],
    },
    # 7b: Exam Paper Peek
    {
        'img': R.img('doraemon_pm/s08b_paper_cu'),
        'dur': s7[1][1], 'voice': s7[1][0], 'vdelay': 0.04,
        'move': 'pushFace', 'glow': True, 'flash': [0.0],
        'chips': [('PAPER MEIN KYA AAYEGA?', 0.05, s7[1][1], 150, R.YELLOW)],
        'caps': _sub_caps(7, s7[1][2], s7[1][3], ['DEKH AAO KI PAPER MEIN', 'KYA AANE WALA HAI!']),
        'sfx': [('pop', 0.2, 0.6)],
    },
    # 8a: Pivot - Dark Dramatic Beat
    {
        'img': R.img('doraemon_pm/s09a_ai_dark'),
        'dur': s8[0][1], 'voice': s8[0][0], 'vdelay': 0.04,
        'move': 'zoomIn',
        'chips': [('PAR EK MINUTE...', 0.05, s8[0][1], 150, R.WHITE)],
        'caps': _sub_caps(8, s8[0][2], s8[0][3], ['LEKIN DORAEMON SIRF', 'MASTI NAHI KARTA']),
        'sfx': [('swoosh_low', 0.0, 0.7)],
    },
    # 8b: Kids Smart & Problem Solving
    {
        'img': R.img('doraemon_pm/s09_ai_smart_kids'),
        'dur': s8[1][1], 'voice': s8[1][0], 'vdelay': 0.04,
        'move': 'look',
        'chips': [('SMART BANNA HAI!', 0.05, s8[1][1], 150, R.BLUE)],
        'caps': _sub_caps(8, s8[1][2], s8[1][3], ['WOH CHAHTA THA BACHCHE', 'SMART BANEIN AUR']),
    },
    # 8c: Solve Problems
    {
        'img': R.img('doraemon_pm/s09b_brain_cu'),
        'dur': s8[2][1], 'voice': s8[2][0], 'vdelay': 0.04,
        'move': 'pushFace', 'glow': True,
        'chips': [('PROBLEM SOLVER!', 0.05, s8[2][1], 150, R.GREEN)],
        'caps': _sub_caps(8, s8[2][2], s8[2][3], ['APNI PROBLEM KHUD', 'SOLVE KAREIN']),
        'sfx': [('sparkle', 0.2, 0.65)],
    },
    # 8d: Free AI Padhai + Floating Free AI Badge
    {
        'img': R.img('doraemon_pm/s09_ai_smart_kids'),
        'dur': s8[3][1], 'voice': s8[3][0], 'vdelay': 0.04,
        'move': 'zoomOut', 'flash': [0.0],
        'chips': [('AI KI PADHAI = FREE!', 0.05, s8[3][1], 150, R.YELLOW)],
        'overlays': [('doraemon_pm/ov_free_ai.png', '(W-w)/2', '280+25*sin(t*8)', 'between(t,0.3,4.0)')],
        'caps': _sub_caps(8, s8[3][2], s8[3][3], ['HAR BACHCHE KO AI KI PADHAI', 'WOH BHI BILKUL FREE!']),
        'sfx': [('ding', 0.2, 0.65)],
    },
    # 8e: Asli Gadget AI Hi Hai
    {
        'img': R.img('doraemon_pm/s09b_brain_cu'),
        'dur': s8[4][1], 'voice': s8[4][0], 'vdelay': 0.04,
        'move': 'zoomIn', 'glow': True, 'shake': True, 'flash': [0.0],
        'chips': [('ASLI GADGET = AI!', 0.05, s8[4][1], 150, R.YELLOW)],
        'caps': _sub_caps(8, s8[4][2], s8[4][3], ['KYUNKI AAJ KA ASLI GADGET', 'AI HI HAI!']),
        'sfx': [('impact', 0.0, 0.65)],
    },
    # 9a: Enter Chikoo (Official Mascot Tada!)
    {
        'img': R.img('doraemon_pm/s10a_chikoo_enter'),
        'dur': s9[0][1], 'voice': s9[0][0], 'vdelay': 0.04,
        'move': 'pushFace', 'shake': True, 'flash': [0.0],
        'chips': [('MEET MR. CHIKOO!', 0.05, s9[0][1], 150, R.YELLOW)],
        'caps': _sub_caps(9, s9[0][2], s9[0][3], ['AUR ISILIYE AAYA HAI', 'DORAEMON KA CHHOTA BHAI']),
        'sfx': [('impact', 0.0, 0.75)],
    },
    # 9b: Chikoo Wink!
    {
        'img': R.img('doraemon_pm/s10b_chikoo_wink'),
        'dur': s9[1][1], 'voice': s9[1][0], 'vdelay': 0.04,
        'move': 'zoomOut', 'flash': [0.0],
        'chips': [('CHHOTA BHAI: CHIKOO!', 0.05, s9[1][1], 150, R.BLUE)],
        'caps': _sub_caps(9, s9[1][2], s9[1][3], ['MR. CHIKOO!!']),
        'sfx': [('sparkle', 0.1, 0.7)],
    },
    # 9c: Chikoo Point + Free AI
    {
        'img': R.img('doraemon_pm/s10c_chikoo_point'),
        'dur': s9[2][1], 'voice': s9[2][0], 'vdelay': 0.04,
        'move': 'zoomIn', 'flash': [0.0],
        'chips': [('FREE AI SIKHATA HAI!', 0.05, s9[2][1], 150, R.GREEN)],
        'overlays': [('doraemon_pm/ov_free_ai.png', '(W-w)/2', '1080+20*sin(t*8)', 'between(t,0.1,4.0)')],
        'caps': _sub_caps(9, s9[2][2], s9[2][3], ['CHIKOO SAARE BACHCHON KO', 'FREE MEIN AI SIKHA RAHA HAI!']),
        'sfx': [('correct', 0.2, 0.65)],
    },
    # 10a: Chikoo Lookup + AI Learning
    {
        'img': R.img('doraemon_pm/s11a_chikoo_lookup'),
        'dur': s10[0][1], 'voice': s10[0][0], 'vdelay': 0.04,
        'move': 'zoomIn', 'flash': [0.0],
        'chips': [('AI SEEKHNA HAI?', 0.05, s10[0][1], 150, R.YELLOW)],
        'caps': _sub_caps(10, s10[0][2], s10[0][3], ['TOH AGAR TUMHEIN BHI', 'AI SEEKHNA HAI AUR']),
        'sfx': [('ding', 0.0, 0.65)],
    },
    # 10b: Chikoo Present + Bouncing MacBook Card!
    {
        'img': R.img('doraemon_pm/s11b_chikoo_present'),
        'dur': s10[1][1], 'voice': s10[1][0], 'vdelay': 0.04,
        'move': 'zoomOut', 'flash': [0.0],
        'chips': [('WIN REAL MACBOOK!', 0.05, s10[1][1], 150, R.YELLOW)],
        'overlays': [('doraemon_pm/ov_macbook.png', '(W-w)/2', '960+28*sin(t*8)', 'between(t,0.1,4.0)')],
        'caps': _sub_caps(10, s10[1][2], s10[1][3], ['MAZEDAAR GADGETS CHAHIYE', 'JAISE MACBOOK!']),
        'sfx': [('sparkle', 0.1, 0.7)],
    },
    # 10c: Chikoo Fist CTA Finale
    {
        'img': R.img('doraemon_pm/s11c_chikoo_fist'),
        'dur': s10[2][1], 'voice': s10[2][0], 'vdelay': 0.04,
        'move': 'pushFace', 'shake': True, 'flash': [0.0], 'fadeout': True,
        'chips': [('JOIN MR. CHIKOO TODAY!', 0.05, s10[2][1], 150, R.YELLOW)],
        'caps': _sub_caps(10, s10[2][2], s10[2][3], ['TOH AAJ HI CHIKOO KO', 'JOIN KAR LO!!']),
        'sfx': [('impact', 0.0, 0.7), ('correct', 1.2, 0.7)],
    },
]
