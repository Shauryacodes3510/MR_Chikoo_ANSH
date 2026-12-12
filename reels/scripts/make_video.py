#!/usr/bin/env python3
"""Render one Chikoo video from its spec.

    cd reels
    python scripts/make_video.py l1_story3            # render
    python scripts/make_video.py l1_story3 --sheet    # render + contact sheet of every clip (QA)

Spec file: scripts/videos/<id>.py with OUT, BED and CLIPS (see LESSON_VIDEO_PLAYBOOK.md).
Unchanged clips are cached in build/_tmp/<id>/, so re-renders after a small edit are fast.
"""
import importlib.util, os, subprocess, sys

sys.path.insert(0, os.path.dirname(__file__))
import chikoo_reel as R


def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    vid = sys.argv[1]
    spec_path = os.path.join(os.path.dirname(__file__), 'videos', f'{vid}.py')
    if not os.path.exists(spec_path):
        sys.exit(f'no spec: {spec_path}')
    R.begin(vid)
    spec = importlib.util.spec_from_file_location(vid, spec_path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    final = R.build(vid, mod.OUT, mod.CLIPS, getattr(mod, 'BED', []))
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', final],
                               capture_output=True, text=True).stdout.strip() or 0)
    print(f'LENGTH {dur:.1f}s  ({len(mod.CLIPS)} clips)')
    if '--sheet' in sys.argv:
        sheet(vid, final, mod.CLIPS)


def sheet(vid, final, clips):
    """One still from the middle of every clip, tiled 6 per row -> build/_check/<id>.png"""
    out_dir = R.P('build', '_check'); os.makedirs(out_dir, exist_ok=True)
    t = 0.0; frames = []
    for i, c in enumerate(clips):
        mid = t + float(c['dur']) * 0.6
        f = os.path.join(R._Ctx.tmp, f'still_{i:02d}.png')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{mid:.2f}', '-i', final, '-frames:v', '1',
                        '-vf', 'scale=270:480', f], check=True)
        frames.append(f); t += float(c['dur'])
    cols = 6; rows = (len(frames) + cols - 1) // cols
    png = os.path.join(out_dir, f'{vid}.png')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '1', '-i',
                    os.path.join(R._Ctx.tmp, 'still_%02d.png'), '-vf', f'tile={cols}x{rows}:padding=6:color=white',
                    '-frames:v', '1', png], check=True)
    print('SHEET', png)


if __name__ == '__main__':
    main()
