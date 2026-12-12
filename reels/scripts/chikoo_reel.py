#!/usr/bin/env python3
"""Chikoo reel engine: turns a list of clips (image + motion + Chikoo voice + SFX + captions
+ graphics) into a 1080x1920, 30 fps MP4. Pure ffmpeg, Python standard library only.

Do not call this file directly. Write a spec in scripts/videos/<id>.py and run
    python scripts/make_video.py <id>
from the reels folder. See LESSON_VIDEO_PLAYBOOK.md for the clip fields.

Windows-safe: ffmpeg runs with cwd = reels folder, and every path that goes *inside* a
filter (font, caption text files) is relative with forward slashes, so "C:" never
breaks the filter syntax.
"""
import hashlib, os, subprocess, textwrap

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
FPS, W, H = 30, 1080, 1920
FONT = 'assets/fonts/Poppins-Bold.ttf'            # relative to ROOT on purpose
YELLOW, BLUE, GREEN, RED, WHITE, INK = '0xFFD43B', '0x7CE0FF', '0x8CF08C', '0xFF6B6B', '0xFFFFFF', '0x1A1A1A'


def P(*a):
    return os.path.join(ROOT, *a)


def img(rel):
    """img('story2/s01_window') -> assets/story2/s01_window.jpg (or .png)."""
    for ext in ('', '.jpg', '.png', '.webp'):
        f = P('assets', rel + ext)
        if os.path.isfile(f):
            return f
    raise FileNotFoundError(f'image not found: assets/{rel}(.jpg/.png)')


def _probe(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                         capture_output=True, text=True).stdout.strip()
    return float(out or 0)


def vo(vid, i, a=0.0, b=None):
    """Voice slice for a clip: vo('l1_story3', 1) = whole line 01 of audio/l1_story3/;
    vo('l1_story3', 1, 0.0, 1.6) = only its first 1.6 s (to split one line over two images)."""
    f = P('audio', vid, f'{i:02d}.wav')
    if not os.path.isfile(f):
        raise FileNotFoundError(f'missing voice {f} - run: python scripts/chikoo_voice.py gen {vid}')
    return (f'{vid}/{i:02d}.wav', float(a), float(b if b is not None else _probe(f)))


def length(v, pad=0.3):
    """Clip duration that fits a voice slice: length(vo(...)) = spoken time + a small breath."""
    return round(v[2] - v[1] + pad, 2)


def _rel(path):
    return os.path.relpath(path, ROOT).replace('\\', '/')


class _Ctx:
    tmp = None


def tfile(text):
    """Write caption text to a small file (drawtext textfile=) and return its ROOT-relative path."""
    h = hashlib.md5(text.encode('utf-8')).hexdigest()[:12]
    f = os.path.join(_Ctx.tmp, f't_{h}.txt')
    if not os.path.exists(f):
        with open(f, 'w', encoding='utf-8') as fh:
            fh.write(text)
    return _rel(f)


def text(t, size=64, color=WHITE, y=90, x='(w-tw)/2', start=None, end=None, box=None, fade=0.0):
    """Big on-screen title/label (not a caption). box='0xFFD43B' draws a coloured pill behind it."""
    en = ''
    if start is not None or end is not None:
        a = 0 if start is None else start
        b = 9999 if end is None else end
        en = f":enable='between(t,{a},{b})'"
    alpha = f":alpha='min(1,max(0,(t-{start or 0})/{fade}))'" if fade else ''
    if box:
        style = f"fontcolor={INK}:box=1:boxcolor={box}:boxborderw=26"
    else:
        style = f"fontcolor={color}:borderw=6:bordercolor=black@0.85"
    return f"drawtext=fontfile={FONT}:textfile={tfile(t)}:fontsize={size}:{style}:x={x}:y={y}{alpha}{en}"


def _motion(kind, n):
    c = "(iw/2-(iw/zoom/2))"; m = "(ih/2-(ih/zoom/2))"
    if kind == 'zoomIn':   return f"z='1+0.14*on/{n}':x='{c}':y='{m}'"
    if kind == 'zoomOut':  return f"z='1.16-0.14*on/{n}':x='{c}':y='{m}'"
    if kind == 'pushFace': return f"z='1.05+0.22*on/{n}':x='{c}':y='(ih-ih/zoom)*0.30'"
    if kind == 'look':     return f"z='1.22':x='(iw-iw/zoom)*(0.5+0.48*sin(on/{FPS}*2.3))':y='{m}'"
    if kind == 'panUp':    return f"z='1.15':x='{c}':y='(ih-ih/zoom)*(1-on/{n})'"
    if kind == 'panDown':  return f"z='1.15':x='{c}':y='(ih-ih/zoom)*(on/{n})'"
    if kind == 'panLeft':  return f"z='1.15':x='(iw-iw/zoom)*(1-on/{n})':y='{m}'"
    if kind == 'panRight': return f"z='1.15':x='(iw-iw/zoom)*(on/{n})':y='{m}'"
    return f"z='1.08':x='{c}':y='{m}'"                     # 'still' = very slight crop, no move


def _captions(caps, capy=1450, fs=74, wrap=22):
    out = []
    for t, a, b in caps:
        lines = textwrap.wrap(t, wrap)
        y0 = capy - (len(lines) - 1) * int(fs * 0.62)
        for k, ln in enumerate(lines):
            out.append(
                f"drawtext=fontfile={FONT}:textfile={tfile(ln)}:fontsize={fs}:fontcolor=white:"
                f"borderw=7:bordercolor=black@0.9:shadowx=0:shadowy=6:shadowcolor=black@0.5:"
                f"x=(w-tw)/2:y={y0 + k * int(fs * 1.24)}:enable='between(t,{a},{b})'")
    return out


def _chips(chips):
    out = []
    for c in chips:
        t, a, b = c[0], c[1], c[2]
        y = c[3] if len(c) > 3 else 230
        col = c[4] if len(c) > 4 else YELLOW
        x = c[5] if len(c) > 5 else '(w-tw)/2'
        out.append(
            f"drawtext=fontfile={FONT}:textfile={tfile(t)}:fontsize=58:fontcolor={INK}:"
            f"box=1:boxcolor={col}:boxborderw=28:x={x}:y={y}:"
            f"alpha='if(lt(t,{a}),0,min(1,(t-{a})/0.18))':enable='between(t,{a},{b})'")
    return out


def _run(cmd):
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError('ffmpeg failed:\n' + (r.stderr or '')[-3000:])


def _clip(i, c):
    dur = float(c['dur']); n = int(round(dur * FPS))
    vf = [f"scale=1620:2880,setsar=1,zoompan={_motion(c.get('move', 'still'), n)}:d={n}:s={W}x{H}:fps={FPS}"]
    if c.get('shake'):
        vf.append("crop=1020:1814:x='30+22*sin(t*47)*exp(-t*1.6)':y='53+22*cos(t*41)*exp(-t*1.6)',scale=1080:1920")
    if c.get('flash'):
        e = '+'.join(f"between(t,{t},{t + 0.12})" for t in c['flash'])
        vf.append(f"eq=brightness='0.45*({e})':eval=frame")
    if c.get('glow'):
        vf.append("eq=brightness='0.06+0.06*sin(t*5)':saturation=1.15:eval=frame")
    if c.get('end'):                                         # blurred, darker background for graphics scenes
        vf.append("gblur=sigma=18,eq=brightness=-0.22")
    vf += c.get('extra', [])
    post = _chips(c.get('chips', [])) + _captions(c.get('caps', []), c.get('capy', 1450),
                                                  c.get('capfs', 74), c.get('capw', 22))
    post += c.get('texts', [])
    if c.get('fadein'):
        post.append('fade=t=in:st=0:d=0.15')
    if c.get('fadeout'):
        post.append(f"fade=t=out:st={max(0, dur - 0.5)}:d=0.5")
    post.append('format=yuv420p')

    inputs = ['-i', c['img'], '-f', 'lavfi', '-t', str(dur), '-i', 'anullsrc=r=48000:cl=stereo']
    af = ['[1:a]anull[a0]']; mix = ['[a0]']; k = 2
    if c.get('voice') is not None:
        vfile, a, b = c['voice']
        inputs += ['-i', P('audio', vfile)]
        echo = ',aecho=0.8:0.6:280:0.35' if c.get('echo') else ''
        d = int(c.get('vdelay', 0.08) * 1000)
        af.append(f"[{k}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,"
                  f"afade=t=in:d=0.03,afade=t=out:st={max(0, b - a - 0.05)}:d=0.05,volume=1.35{echo},adelay={d}|{d}[a{k}]")
        mix.append(f'[a{k}]'); k += 1
    for name, at, vol in c.get('sfx', []):
        inputs += ['-i', P('sfx', f'{name}.wav')]
        d = int(at * 1000)
        af.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={vol},adelay={d}|{d}[a{k}]")
        mix.append(f'[a{k}]'); k += 1
    af.append(f"{''.join(mix)}amix=inputs={len(mix)}:duration=first:normalize=0,atrim=0:{dur}[aout]")
    vchain = [f"[0:v]{','.join(vf)}[v0]"]; last = 'v0'
    for j, (png, x, y, en) in enumerate(c.get('overlays', [])):
        inputs += ['-loop', '1', '-t', str(dur), '-i', P('assets', png)]
        vchain.append(f"[{last}][{k}:v]overlay=x='{x}':y='{y}':eval=frame:enable='{en}'[o{j}]")
        last = f'o{j}'; k += 1
    vchain.append(f"[{last}]{','.join(post)}[vout]")
    fc = ';'.join(vchain) + ';' + ';'.join(af)

    # cache: same filter + same input files (and their sizes/mtimes) -> reuse the clip
    sig = fc + '|' + '|'.join(f"{x}:{os.path.getsize(x)}:{int(os.path.getmtime(x))}" if os.path.isfile(x) else x
                              for x in inputs)
    h = hashlib.md5(sig.encode('utf-8')).hexdigest()[:10]
    out = os.path.join(_Ctx.tmp, f'clip_{i:02d}_{h}.mp4')
    if os.path.exists(out):
        return out
    script = os.path.join(_Ctx.tmp, f'fc_{i:02d}.txt')
    with open(script, 'w', encoding='utf-8') as fh:
        fh.write(fc)
    _run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error'] + inputs + [
        '-/filter_complex', script, '-map', '[vout]', '-map', '[aout]', '-t', str(dur),
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-r', str(FPS), '-pix_fmt', 'yuv420p',
        '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', out])
    return out


def begin(video_id):
    _Ctx.tmp = P('build', '_tmp', video_id)
    os.makedirs(_Ctx.tmp, exist_ok=True)


def build(video_id, out_rel, clips, bed):
    """clips: list of clip dicts. bed: [('rain', 0.10)] looped background sounds.
    out_rel: output path under the reels folder, e.g. 'lessons/lesson1/Lesson 1 Story 3.mp4'."""
    if _Ctx.tmp is None:
        begin(video_id)
    parts = []
    for i, c in enumerate(clips):
        parts.append(_clip(i, c))
        print(f'{video_id} clip {i + 1}/{len(clips)} ok', flush=True)
    lst = os.path.join(_Ctx.tmp, 'list.txt')
    with open(lst, 'w', encoding='utf-8') as fh:
        fh.write(''.join(f"file '{os.path.basename(p)}'\n" for p in parts))
    joined = os.path.join(_Ctx.tmp, 'joined.mp4')
    _run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst,
          '-c', 'copy', joined])
    final = P(*out_rel.split('/'))
    os.makedirs(os.path.dirname(final), exist_ok=True)
    ins = []
    for s, _ in bed:
        ins += ['-stream_loop', '-1', '-i', P('sfx', f'{s}.wav')]
    if bed:
        bf = ';'.join(f"[{i + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={v}[b{i}]"
                      for i, (_, v) in enumerate(bed))
        labels = ''.join(f'[b{i}]' for i in range(len(bed)))
        fcx = f"{bf};[0:a]{labels}amix=inputs={len(bed) + 1}:duration=first:normalize=0,alimiter=limit=0.95[a]"
    else:
        fcx = "[0:a]alimiter=limit=0.95[a]"
    _run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', joined] + ins + [
        '-filter_complex', fcx, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
        '-movflags', '+faststart', final])
    print('DONE', final, flush=True)
    return final
