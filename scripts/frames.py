"""Download reels listed by code, keep N evenly spaced frames as research/raw/<code>_f<k>.jpg, delete the mp4.
usage: frames.py <code> <code> ...   (needs research/vids.json; CDN URLs expire → re-scrape)"""
import json, os, sys, subprocess, tempfile, urllib.request, concurrent.futures as cf
import imageio_ffmpeg
FF = imageio_ffmpeg.get_ffmpeg_exe()
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'research')
V = json.load(open(os.path.join(R, 'vids.json')))
N = 10
os.makedirs(os.path.join(R, 'raw'), exist_ok=True)

def dur(path):
    out = subprocess.run([FF, '-i', path], capture_output=True, text=True).stderr
    for line in out.splitlines():
        if 'Duration:' in line:
            h, m, s = line.split('Duration:')[1].split(',')[0].strip().split(':')
            return int(h) * 3600 + int(m) * 60 + float(s)
    return 0

def job(code):
    if os.path.exists(os.path.join(R, 'raw', f'{code}_f{N-1}.jpg')):
        return code, 'skip'
    if code not in V:
        return code, 'no video'
    u = V[code][0]['u']
    with tempfile.TemporaryDirectory() as td:
        mp4 = os.path.join(td, 'v.mp4')
        req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=60) as r:
            open(mp4, 'wb').write(r.read())
        d = dur(mp4)
        for k in range(N):
            t = d * (0.04 + 0.92 * k / (N - 1))
            subprocess.run([FF, '-y', '-loglevel', 'error', '-ss', f'{t:.2f}', '-i', mp4, '-frames:v', '1', '-q:v', '2',
                            os.path.join(R, 'raw', f'{code}_f{k}.jpg')], check=True)
    return code, f'{d:.0f}s'

with cf.ThreadPoolExecutor(6) as ex:
    for c, s in ex.map(job, sys.argv[1:]):
        print(c, s)
