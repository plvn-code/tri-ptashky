"""Short muted loops for the home «Reels» block: research/vids.json → public/video/<code>.mp4 (480 px wide, ≤9 s, no audio).
usage: reels.py <code>[:start] ..."""
import json, os, sys, subprocess, tempfile, urllib.request
import imageio_ffmpeg
FF = imageio_ffmpeg.get_ffmpeg_exe()
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
V = json.load(open(os.path.join(ROOT, 'research', 'vids.json')))
OUT = os.path.join(ROOT, 'public', 'video'); os.makedirs(OUT, exist_ok=True)
for arg in sys.argv[1:]:
    code, _, ss = arg.partition(':')
    dst = os.path.join(OUT, f'{code}.mp4')
    if os.path.exists(dst): continue
    with tempfile.TemporaryDirectory() as td:
        src = os.path.join(td, 'v.mp4')
        req = urllib.request.Request(V[code][0]['u'], headers={'User-Agent': 'Mozilla/5.0'})
        open(src, 'wb').write(urllib.request.urlopen(req, timeout=60).read())
        subprocess.run([FF, '-y', '-loglevel', 'error', '-ss', ss or '0.5', '-i', src, '-t', '9', '-an', '-vf', 'scale=480:-2,fps=30',
                        '-c:v', 'libx264', '-profile:v', 'main', '-crf', '28', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dst], check=True)
    print(code, os.path.getsize(dst) // 1024, 'KB')
