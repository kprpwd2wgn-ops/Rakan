"""من الصور المصنوعة (PNG من scene.py) إلى ملفات الصفحة في small-bathroom/: قص وتصغير وضغط، ومواضع القياس بعد القص.
python assets.py <مجلد الصور>     (الصور: hero_a hero_b door_a plan_a pano_a)"""
import json, os, sys
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, '..', '..', 'small-bathroom'); os.makedirs(OUT, exist_ok=True)
A = json.load(open(os.path.join(D, 'anchors.json'))); size, pts = {}, {}
rd = lambda n: Image.open(os.path.join(SRC, n + '.png'))


def calm(im, g=1.7):
    """الجدران البيضاء في الصور الداخلية ساطعة: منحنى للسطوع يُظهر خطوط البلاط والحواف، ويخفّ على الملوّن (ومعه نثر خفيف يمنع الدرجات). الشفافية تبقى كما هي."""
    al = im.getchannel('A') if im.mode == 'RGBA' else None; a = np.asarray(im.convert('RGB'), np.float32) / 255; y = np.maximum(a.mean(axis=2, keepdims=True), 1e-4); d = np.random.default_rng(1).random(y.shape, np.float32)
    h = a.max(axis=2, keepdims=True); e = (g - 1) * (1 - np.clip(3 * (h - a.min(axis=2, keepdims=True)) / np.maximum(h, 1e-4), 0, .8)); out = Image.fromarray(np.clip(a * y ** e * 255 + d, 0, 255).astype('uint8'))
    if al: out.putalpha(al)
    return out


# المجسّم: قص حول الصورة وخطوط القياس
for k, wide in (('a', 1360), ('b', 1000)):
    im = rd('hero_' + k); n = im.width; b = [v / n for v in im.getchannel('A').getbbox()]; xs, ys = zip(*A[k].values())
    x0, y0, x1, y1 = min(b[0], *xs) - .012, min(b[1], *ys) - .012, max(b[2], *xs) + .012, max(b[3], *ys) + .012
    c = im.crop([round(v * n) for v in (x0, y0, x1, y1)]); c = c.resize((wide, round(wide * c.height / c.width)), Image.LANCZOS); c.save(os.path.join(OUT, f'hero-{k}.webp'), quality=94, method=6); size['hero-' + k] = c.size
    pts[k] = {q: [round((x - x0) / (x1 - x0), 4), round((y - y0) / (y1 - y0), 4)] for q, (x, y) in A[k].items()}
im = rd('door_a'); im = im.crop(im.getchannel('A').getbbox()); im = calm(im.resize((900, round(900 * im.height / im.width)), Image.LANCZOS), 1.35); im.save(os.path.join(OUT, 'door.webp'), quality=93, method=6); size['door'] = im.size
for n, w, q in (('plan', 760, 90), ('pano', 3840, 91)):
    im = rd(n + '_a').convert('RGB'); im = im if im.width <= w else im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
    im = im if n == 'plan' else calm(im); im.save(os.path.join(OUT, n + '.jpg'), quality=q, optimize=True, progressive=True); size[n] = im.size
json.dump(dict(img=size, pts=pts), open(os.path.join(D, 'images.json'), 'w'), separators=(',', ':'))
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, 'KB')
print(size)
