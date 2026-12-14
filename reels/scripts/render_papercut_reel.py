#!/usr/bin/env python3
"""Render @PAPERKAHAANI-style 2D paper-cutout animated reel with talking rigs & red-pill captions."""
import hashlib
import json
import os
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(__file__))
import chikoo_reel as R

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PC = os.path.join(ROOT, 'assets', 'papercut')
FONT_PATH = os.path.join(ROOT, 'assets', 'fonts', 'Poppins-Bold.ttf')
TMP = os.path.join(ROOT, 'build', '_tmp', 'doraemon_papercut')
os.makedirs(TMP, exist_ok=True)

TS = json.load(open(R.P('audio', 'doraemon_pm', 'timestamps.json'), encoding='utf-8'))


def _F(sz):
    return ImageFont.truetype(FONT_PATH, sz)


def make_papercut_caption_png(text):
    """Render @PAPERKAHAANI style caption: white box with last word in coral-red highlight box."""
    h = hashlib.md5(text.encode('utf-8')).hexdigest()[:10]
    out = os.path.join(TMP, f'cap_{h}.png')
    if os.path.exists(out):
        return out
    words = text.strip().split()
    f = _F(56)
    tmp = Image.new('RGBA', (10, 10))
    d = ImageDraw.Draw(tmp)
    pad_x, pad_y, gap = 22, 14, 16

    if len(words) <= 1:
        lead, last = '', words[0] if words else ''
    else:
        lead, last = ' '.join(words[:-1]), words[-1]

    w_lead = int(d.textlength(lead, font=f)) if lead else 0
    w_last = int(d.textlength(last, font=f))
    total_w = (w_lead + gap if lead else 0) + w_last + pad_x * 2 + 24
    total_h = 56 + pad_y * 2 + 12

    im = Image.new('RGBA', (total_w, total_h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # White pill background
    d.rounded_rectangle((0, 0, total_w - 1, total_h - 1), 16, fill=(255, 255, 255, 245), outline=(26, 26, 30, 255), width=5)

    x = pad_x
    if lead:
        d.text((x, pad_y - 2), lead, font=f, fill=(26, 26, 30, 255))
        x += w_lead + gap

    # Coral-red highlight pill on the active/last word
    rx0, ry0 = x - 8, 6
    rx1, ry1 = x + w_last + 14, total_h - 7
    d.rounded_rectangle((rx0, ry0, rx1, ry1), 12, fill=(238, 68, 68, 255))
    d.text((x + 3, pad_y - 2), last, font=f, fill=(255, 255, 255, 255))
    im.save(out)
    return out


def _split_vo(idx, ratios, pad=0.0):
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


def render_clip(idx, spec):
    dur = float(spec['dur'])
    bg = os.path.join(PC, spec['bg'])
    inputs = ['-loop', '1', '-t', str(dur), '-i', bg,
              '-f', 'lavfi', '-t', str(dur), '-i', 'anullsrc=r=48000:cl=stereo']
    af = ['[1:a]anull[a0]']
    mix = ['[a0]']
    k = 2

    if spec.get('voice') is not None:
        vfile, a, b = spec['voice']
        inputs += ['-i', R.P('audio', vfile)]
        d = int(spec.get('vdelay', 0.04) * 1000)
        af.append(
            f"[{k}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,"
            f"afade=t=in:d=0.02,afade=t=out:st={max(0, b - a - 0.04)}:d=0.04,volume=1.35,adelay={d}|{d}[a{k}]"
        )
        mix.append(f'[a{k}]')
        k += 1

    for name, at, vol in spec.get('sfx', []):
        inputs += ['-i', R.P('sfx', f'{name}.wav')]
        d = int(at * 1000)
        af.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={vol},adelay={d}|{d}[a{k}]")
        mix.append(f'[a{k}]')
        k += 1
    af.append(f"{''.join(mix)}amix=inputs={len(mix)}:duration=first:normalize=0,atrim=0:{dur}[aout]")

    # Video layers: subtle camera push/zoom on bg + animated cutout layers + papercut captions
    vchain = [f"[0:v]scale=1080:1920,setsar=1[v0]"]
    last = 'v0'
    layer_i = 0

    for png, x_ex, y_ex, en_ex in spec.get('layers', []):
        p_abs = png if os.path.isabs(png) else os.path.join(PC, png)
        inputs += ['-loop', '1', '-t', str(dur), '-i', p_abs]
        vchain.append(f"[{last}][{k}:v]overlay=x='{x_ex}':y='{y_ex}':eval=frame:enable='{en_ex}'[l{layer_i}]")
        last = f'l{layer_i}'
        layer_i += 1
        k += 1

    for text, st, en in spec.get('caps', []):
        cap_png = make_papercut_caption_png(text)
        inputs += ['-loop', '1', '-t', str(dur), '-i', cap_png]
        vchain.append(
            f"[{last}][{k}:v]overlay=x='(W-w)/2':y='1420':eval=frame:enable='between(t,{st},{en})'[l{layer_i}]"
        )
        last = f'l{layer_i}'
        layer_i += 1
        k += 1

    post = "format=yuv420p"
    if spec.get('flash'):
        post = f"eq=brightness='0.40*between(t,0,0.10)':eval=frame,{post}"
    vchain.append(f"[{last}]{post}[vout]")
    fc = ';'.join(vchain) + ';' + ';'.join(af)

    out = os.path.join(TMP, f'pc_clip_{idx:02d}.mp4')
    fc_file = os.path.join(TMP, f'fc_{idx:02d}.txt')
    with open(fc_file, 'w', encoding='utf-8') as fh:
        fh.write(fc)

    r = subprocess.run(
        ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error'] + inputs + [
            '-/filter_complex', fc_file, '-map', '[vout]', '-map', '[aout]', '-t', str(dur),
            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-r', '30', '-pix_fmt', 'yuv420p',
            '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', out
        ],
        cwd=ROOT, capture_output=True, text=True
    )
    if r.returncode != 0:
        raise RuntimeError(f'clip {idx} failed:\n{r.stderr[-2000:]}')
    print(f'papercut clip {idx + 1} ok', flush=True)
    return out


def main():
    s0 = _split_vo(0, [0.52, 0.48], pad=0.12)
    s1 = _split_vo(1, [0.52, 0.48], pad=0.12)
    s2 = _split_vo(2, [0.34, 0.36, 0.30], pad=0.12)
    s3 = _split_vo(3, [0.50, 0.50], pad=0.12)
    s4 = _split_vo(4, [0.50, 0.50], pad=0.12)
    s5 = _split_vo(5, [0.46, 0.54], pad=0.12)
    s6 = _split_vo(6, [0.48, 0.52], pad=0.12)
    s7 = _split_vo(7, [0.50, 0.50], pad=0.12)
    s8 = _split_vo(8, [0.22, 0.26, 0.26, 0.26], pad=0.15)
    s9 = _split_vo(9, [0.50, 0.50], pad=0.12)
    s10 = _split_vo(10, [0.50, 0.50], pad=0.45)

    # Shorthand for talking Doraemon PM rig (swaps happy/talk every 0.22s + bobs!)
    def dora_talk(x_ex):
        return [
            ('char_dora_happy.png', x_ex, '580+14*abs(sin(t*7))', 'lt(mod(t,0.44),0.22)'),
            ('char_dora_talk.png', x_ex, '580+14*abs(sin(t*7))', 'gte(mod(t,0.44),0.22)'),
        ]

    tada = R.P('assets', 'promo', 'poses', 'tada.png')
    wink = R.P('assets', 'promo', 'poses', 'wink.png')
    point = R.P('assets', 'promo', 'poses', 'point.png')
    present = R.P('assets', 'promo', 'poses', 'present.png')
    fist = R.P('assets', 'promo', 'poses', 'fist.png')
    ov_ban = R.P('assets', 'doraemon_pm', 'ov_ban.png')
    ov_clock = R.P('assets', 'doraemon_pm', 'ov_clock.png')
    ov_goa = R.P('assets', 'doraemon_pm', 'ov_goa.png')
    ov_free = R.P('assets', 'doraemon_pm', 'ov_free_ai.png')
    ov_mac = R.P('assets', 'doraemon_pm', 'ov_macbook.png')

    clips = [
        # 0a: Doraemon PM slides in + talking + ! bubbles
        {
            'bg': 'bg_sunburst_gold.png', 'dur': s0[0][1], 'voice': s0[0][0], 'flash': True,
            'layers': dora_talk('min(230,-400+t*2600)') + [
                ('prop_bang.png', '120', '330+22*sin(t*8)', 'gt(t,0.2)'),
                ('prop_bang.png', '760', '380+22*cos(t*9)', 'gt(t,0.4)'),
            ],
            'caps': _sub_caps(0, s0[0][2], s0[0][3], ['AGAR DORAEMON', 'INDIA KA PM HOTA']),
            'sfx': [('impact', 0.0, 0.7)],
        },
        # 0b: Doraemon PM thinking + ? bubbles
        {
            'bg': 'bg_sunburst_gold.png', 'dur': s0[1][1], 'voice': s0[1][0],
            'layers': [
                ('char_dora_think.png', '230', '580+10*sin(t*5)', '1'),
                ('prop_qmark.png', '140', '310+20*sin(t*7)', 'gt(t,0.1)'),
                ('prop_qmark.png', '740', '350+20*cos(t*6)', 'gt(t,0.3)'),
            ],
            'caps': _sub_caps(0, s0[1][2], s0[1][3], ['TOH SABSE PEHLE', 'KYA KARTA?']),
            'sfx': [('pop', 0.1, 0.6)],
        },
        # 1a: Classroom + Cheering Kids + BANNED!
        {
            'bg': 'bg_classroom.png', 'dur': s1[0][1], 'voice': s1[0][0], 'flash': True,
            'layers': [
                ('char_kid_cheer.png', '120', '560+28*abs(sin(t*9))', '1'),
                ('char_kid_cheer.png', '500', '560+28*abs(cos(t*9))', '1'),
            ],
            'caps': _sub_caps(1, s1[0][2], s1[0][3], ['SABSE PEHLE TOH', 'SCHOOL BAND KAR DETA']),
            'sfx': [('whoosh', 0.0, 0.6)],
        },
        # 1b: Homework Ban stamp slams in!
        {
            'bg': 'bg_sunburst_gold.png', 'dur': s1[1][1], 'voice': s1[1][0], 'flash': True,
            'layers': [
                ('char_kid_cheer.png', '290', '590+24*abs(sin(t*10))', '1'),
                (ov_ban, '(W-w)/2', '260+15*sin(t*12)', 'gt(t,0.35)'),
            ],
            'caps': _sub_caps(1, s1[1][2], s1[1][3], ['HOMEWORK?', 'WOH TOH SEEDHA BAN!']),
            'sfx': [('boing', 0.35, 0.7)],
        },
        # 2a: Pink Anywhere Door slides in + Doraemon talking
        {
            'bg': 'bg_classroom.png', 'dur': s2[0][1], 'voice': s2[0][0], 'flash': True,
            'layers': [
                ('prop_door.png', 'min(540,1150-t*2000)', '520', '1'),
            ] + dora_talk('90'),
            'caps': _sub_caps(2, s2[0][2], s2[0][3], ['HAR BACHCHE KO APNA', 'ANYWHERE DOOR DETA']),
            'sfx': [('sparkle', 0.1, 0.65)],
        },
        # 2b: Kid jumps out of Anywhere Door at 7:59 -> 8:00
        {
            'bg': 'bg_classroom.png', 'dur': s2[1][1], 'voice': s2[1][0],
            'layers': [
                ('prop_door.png', '140', '520', '1'),
                ('char_kid_happy.png', 'min(480,140+t*550)', '560+24*abs(sin(t*9))', '1'),
                (ov_clock, '(W-w)/2', '250+18*sin(t*8)', 'gt(t,0.1)'),
            ],
            'caps': _sub_caps(2, s2[1][2], s2[1][3], ['SUBAH 7:59 PAR UTHO', '8 BAJE SEEDHA CLASS!']),
            'sfx': [('ding', 0.2, 0.6)],
        },
        # 2c: No traffic tension!
        {
            'bg': 'bg_sunburst_gold.png', 'dur': s2[2][1], 'voice': s2[2][0],
            'layers': [
                ('char_kid_cheer.png', '290', '560+30*abs(sin(t*10))', '1'),
                ('prop_bang.png', '760', '350+20*sin(t*8)', 'gt(t,0.2)'),
            ],
            'caps': _sub_caps(2, s2[2][2], s2[2][3], ['NA TRAFFIC', 'NA BUS KA TENSION!']),
            'sfx': [('pop', 0.1, 0.55)],
        },
        # 3a: Mom Angry + Kid sneaking
        {
            'bg': 'bg_classroom.png', 'dur': s3[0][1], 'voice': s3[0][0], 'flash': True,
            'layers': [
                ('char_mom_angry.png', 'min(120,-350+t*2200)', '560+14*sin(t*14)', '1'),
                ('char_kid_shock.png', '530', '580+16*sin(t*10)', '1'),
                ('prop_bang.png', '140', '320+25*sin(t*12)', 'gt(t,0.2)'),
            ],
            'caps': _sub_caps(3, s3[0][2], s3[0][3], ['AUR JAB MUMMY BOLEIN', '"IDHAR AAO ZARA"']),
            'sfx': [('whoosh', 0.0, 0.6)],
        },
        # 3b: Goa Beach + Sunglasses Kid + Door!
        {
            'bg': 'bg_goa.png', 'dur': s3[1][1], 'voice': s3[1][0], 'flash': True,
            'layers': [
                ('prop_door.png', '110', '520', '1'),
                ('char_kid_goa.png', 'min(480,150+t*600)', '560+24*abs(sin(t*8))', '1'),
                (ov_goa, '(W-w)/2', '250+22*sin(t*8)', 'gt(t,0.25)'),
            ],
            'caps': _sub_caps(3, s3[1][2], s3[1][3], ['DARWAZA KHOLO AUR', 'SEEDHA GOA!!']),
            'sfx': [('boing', 0.2, 0.7)],
        },
        # 4a: Small Light Hack
        {
            'bg': 'bg_sunburst_gold.png', 'dur': s4[0][1], 'voice': s4[0][0], 'flash': True,
            'layers': [
                ('char_kid_happy.png', '290', '570+18*sin(t*7)', '1'),
                ('prop_bang.png', '750', '360+20*sin(t*8)', 'gt(t,0.2)'),
            ],
            'caps': _sub_caps(4, s4[0][2], s4[0][3], ['HAR BACHCHE KE PAAS', 'SMALL LIGHT BHI HOTI']),
            'sfx': [('sparkle', 0.1, 0.6)],
        },
        # 4b: Confused / Shocked + ?
        {
            'bg': 'bg_dark_stage.png', 'dur': s4[1][1], 'voice': s4[1][0],
            'layers': [
                ('char_kid_shock.png', '290', '570+14*sin(t*8)', '1'),
                ('prop_qmark.png', '150', '330+22*sin(t*7)', 'gt(t,0.15)'),
                ('prop_qmark.png', '730', '330+22*cos(t*7)', 'gt(t,0.35)'),
            ],
            'caps': _sub_caps(4, s4[1][2], s4[1][3], ['REPORT CARD CHHOTA KAR DO', 'KISI KO DIKHE HI NAHI!']),
            'sfx': [('pop', 0.3, 0.6)],
        },
        # 5a: Pizza grows!
        {
            'bg': 'bg_sunburst_gold.png', 'dur': s5[0][1], 'voice': s5[0][0], 'flash': True,
            'layers': [
                ('prop_pizza.png', '(W-w)/2', '580+20*sin(t*7)', '1'),
            ],
            'caps': _sub_caps(5, s5[0][2], s5[0][3], ['AUR PIZZA PAR', 'BIG LIGHT MAARO']),
            'sfx': [('impact', 0.0, 0.65)],
        },
        # 5b: Pizza Party with cheering kids!
        {
            'bg': 'bg_sunburst_gold.png', 'dur': s5[1][1], 'voice': s5[1][0], 'flash': True,
            'layers': [
                ('prop_pizza.png', '(W-w)/2', '480+16*sin(t*8)', '1'),
                ('char_kid_cheer.png', '80', '640+28*abs(sin(t*10))', '1'),
                ('char_kid_cheer.png', '540', '640+28*abs(cos(t*10))', '1'),
            ],
            'caps': _sub_caps(5, s5[1][2], s5[1][3], ['EK PIZZA MEIN', 'POORI CLASS KI PARTY!']),
            'sfx': [('correct', 0.2, 0.65)],
        },
        # 6a: Kid flying up!
        {
            'bg': 'bg_goa.png', 'dur': s6[0][1], 'voice': s6[0][0], 'flash': True,
            'layers': [
                ('char_kid_cheer.png', '290+50*sin(t*4)', 'max(360,720-t*140)', '1'),
            ],
            'caps': _sub_caps(6, s6[0][2], s6[0][3], ['SIR PAR TAKE-COPTER LAGAO', 'TUITION SE UD JAO!']),
            'sfx': [('whoosh', 0.0, 0.6)],
        },
        # 6b: Memory Bread!
        {
            'bg': 'bg_classroom.png', 'dur': s6[1][1], 'voice': s6[1][0],
            'layers': [
                ('char_kid_happy.png', '140', '580+16*sin(t*7)', '1'),
                ('prop_bread.png', '580', '520+28*sin(t*8)', '1'),
            ],
            'caps': _sub_caps(6, s6[1][2], s6[1][3], ['EXAM SE PEHLE MEMORY BREAD', 'POORI KITAAB DIMAAG MEIN!']),
            'sfx': [('ding', 0.2, 0.6)],
        },
        # 7a: Time Machine
        {
            'bg': 'bg_blue_stage.png', 'dur': s7[0][1], 'voice': s7[0][0], 'flash': True,
            'layers': [
                ('char_kid_happy.png', '290', '580+25*sin(t*12)', '1'),
            ],
            'caps': _sub_caps(7, s7[0][2], s7[0][3], ['AUR TIME MACHINE SE', 'EK DIN AAGE JAAKAR']),
            'sfx': [('sparkle', 0.1, 0.65)],
        },
        # 7b: Exam paper peek
        {
            'bg': 'bg_dark_stage.png', 'dur': s7[1][1], 'voice': s7[1][0],
            'layers': [
                ('char_kid_shock.png', '290', '580+14*sin(t*8)', '1'),
                ('prop_bang.png', '740', '350+22*sin(t*9)', 'gt(t,0.2)'),
            ],
            'caps': _sub_caps(7, s7[1][2], s7[1][3], ['DEKH AAO KI PAPER MEIN', 'KYA AANE WALA HAI!']),
            'sfx': [('pop', 0.2, 0.6)],
        },
        # 8a: Dark Spotlight Pivot (Shizuka ref frame 7!)
        {
            'bg': 'bg_dark_stage.png', 'dur': s8[0][1], 'voice': s8[0][0],
            'layers': dora_talk('230'),
            'caps': _sub_caps(8, s8[0][2], s8[0][3], ['LEKIN DORAEMON SIRF', 'MASTI NAHI KARTA']),
            'sfx': [('swoosh_low', 0.0, 0.7)],
        },
        # 8b: Smart Kids
        {
            'bg': 'bg_blue_stage.png', 'dur': s8[1][1], 'voice': s8[1][0], 'flash': True,
            'layers': [
                ('char_kid_happy.png', '110', '580+14*sin(t*6)', '1'),
                ('char_kid_cheer.png', '510', '580+14*cos(t*6)', '1'),
            ],
            'caps': _sub_caps(8, s8[1][2], s8[1][3], ['WOH CHAHTA THA BACHCHE', 'SMART BANEIN AUR', 'PROBLEM SOLVE KAREIN']),
        },
        # 8c: Free AI Education + Glowing AI Brain
        {
            'bg': 'bg_blue_stage.png', 'dur': s8[2][1], 'voice': s8[2][0], 'flash': True,
            'layers': [
                (R.P('assets', 'fx', 'ai.png'), '(W-w)/2', '480+22*sin(t*6)', '1'),
                (ov_free, '(W-w)/2', '240+18*sin(t*8)', 'gt(t,0.3)'),
            ],
            'caps': _sub_caps(8, s8[2][2], s8[2][3], ['HAR BACHCHE KO AI KI PADHAI', 'WOH BHI BILKUL FREE!']),
            'sfx': [('ding', 0.2, 0.65)],
        },
        # 8d: Asli Gadget AI Hi Hai
        {
            'bg': 'bg_blue_stage.png', 'dur': s8[3][1], 'voice': s8[3][0], 'flash': True,
            'layers': [
                (R.P('assets', 'fx', 'ai.png'), '(W-w)/2', '320+20*sin(t*7)', '1'),
                ('char_kid_cheer.png', '290', '640+24*abs(sin(t*9))', '1'),
            ],
            'caps': _sub_caps(8, s8[3][2], s8[3][3], ['KYUNKI AAJ KA ASLI GADGET', 'AI HI HAI!']),
            'sfx': [('impact', 0.0, 0.65)],
        },
        # 9a: Official Mr. Chikoo Grand Entry! (tada -> wink swap)
        {
            'bg': 'bg_blue_stage.png', 'dur': s9[0][1], 'voice': s9[0][0], 'flash': True,
            'layers': [
                (tada, '(W-w)/2', 'max(420,1400-t*2600)+18*sin(t*8)', 'lt(t,2.2)'),
                (wink, '(W-w)/2', '420+16*sin(t*7)', 'gte(t,2.2)'),
            ],
            'caps': _sub_caps(9, s9[0][2], s9[0][3], ['AUR ISILIYE AAYA HAI', 'DORAEMON KA CHHOTA BHAI', 'MR. CHIKOO!!']),
            'sfx': [('impact', 0.0, 0.75)],
        },
        # 9b: Official Mr. Chikoo Teaching Free AI (point + ov_free)
        {
            'bg': 'bg_blue_stage.png', 'dur': s9[1][1], 'voice': s9[1][0], 'flash': True,
            'layers': [
                (point, '(W-w)/2', '420+18*sin(t*8)', '1'),
                (ov_free, '(W-w)/2', '210+18*sin(t*8)', 'gt(t,0.2)'),
            ],
            'caps': _sub_caps(9, s9[1][2], s9[1][3], ['CHIKOO SAARE BACHCHON KO', 'FREE MEIN AI SIKHA RAHA HAI!']),
            'sfx': [('sparkle', 0.1, 0.7)],
        },
        # 10a: Official Mr. Chikoo + MacBook Card!
        {
            'bg': 'bg_blue_stage.png', 'dur': s10[0][1], 'voice': s10[0][0], 'flash': True,
            'layers': [
                (present, '(W-w)/2', '340+16*sin(t*7)', '1'),
                (ov_mac, '(W-w)/2', '960+24*sin(t*8)', 'gt(t,0.3)'),
            ],
            'caps': _sub_caps(10, s10[0][2], s10[0][3], ['AI SEEKHNA HAI AUR', 'MACBOOK JAISE GADGETS CHAHIYE']),
            'sfx': [('ding', 0.0, 0.65)],
        },
        # 10b: Official Mr. Chikoo Fist CTA Finale!
        {
            'bg': 'bg_sunburst_gold.png', 'dur': s10[1][1], 'voice': s10[1][0], 'flash': True,
            'layers': [
                (fist, '(W-w)/2', '420+24*abs(sin(t*9))', '1'),
                ('prop_bang.png', '110', '350+22*sin(t*9)', 'gt(t,0.2)'),
                ('prop_bang.png', '760', '350+22*cos(t*9)', 'gt(t,0.2)'),
            ],
            'caps': _sub_caps(10, s10[1][2], s10[1][3], ['TOH AAJ HI CHIKOO KO', 'JOIN KAR LO!!']),
            'sfx': [('impact', 0.0, 0.7), ('correct', 1.2, 0.7)],
        },
    ]

    parts = [render_clip(i, c) for i, c in enumerate(clips)]
    lst = os.path.join(TMP, 'list.txt')
    with open(lst, 'w', encoding='utf-8') as fh:
        fh.write(''.join(f"file '{os.path.basename(p)}'\n" for p in parts))
    joined = os.path.join(TMP, 'joined.mp4')
    subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', joined], check=True)

    final = os.path.join(ROOT, 'build', 'doraemon_pm_papercut_style.mp4')
    subprocess.run([
        'ffmpeg', '-y', '-hide_banner', '-loglevel', 'error',
        '-i', joined, '-stream_loop', '-1', '-i', R.P('sfx', 'pad.wav'),
        '-filter_complex', '[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.08[b];[0:a][b]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]',
        '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', final
    ], check=True)
    print('DONE', final)

    # Contact sheet
    frames = []
    t = 0.0
    for i, c in enumerate(clips):
        mid = t + float(c['dur']) * 0.55
        f = os.path.join(TMP, f'still_{i:02d}.png')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{mid:.2f}', '-i', final, '-frames:v', '1', '-vf', 'scale=270:480', f], check=True)
        frames.append(f)
        t += float(c['dur'])
    sheet = os.path.join(ROOT, 'build', '_check', 'doraemon_pm_papercut.png')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '1', '-i', os.path.join(TMP, 'still_%02d.png'),
                    '-vf', 'tile=6x5:padding=6:color=white', '-frames:v', '1', sheet], check=True)
    print('SHEET', sheet)


if __name__ == '__main__':
    main()
