"""من الصور المصنوعة (PNG من scene.py) إلى ملفات الصفحة في bathroom-2/: قص وتصغير وضغط، ومواضع القياس بعد القص.
python assets.py <مجلد الصور>     (الصور: door long hero in plan pano، كل واحدة بثلاثة ألوان: door-w door-b door-g …)"""
import json, os, sys
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, '..', '..', 'bathroom-2'); os.makedirs(OUT, exist_ok=True)
A = json.load(open(os.path.join(D, 'anchors.json'))); size, pts = {}, {}
rd = lambda n, c: Image.open(os.path.join(SRC, f'{n}-{c}.png'))
fit = lambda im, w: im if im.width == w else im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
COLORS = [c for c in 'wbg']


def calm(im, c, g):
    """الجدران الفاتحة ساطعة: منحنى يُظهر العروق وخطوط البلاط، ويخفّ على الملوّن فيبقى الخشب بلونه (ومعه نثر خفيف يمنع الدرجات). والبيج يُنقص اصفراره قليلًا."""
    al = im.getchannel('A') if im.mode == 'RGBA' else None
    a = np.asarray(im.convert('RGB'), np.float32) / 255
    if c == 'b': a = a * np.array([.985, 1., 1.045], np.float32)
    y = np.maximum(a.mean(axis=2, keepdims=True), 1e-4); d = np.random.default_rng(1).random(y.shape, np.float32)
    h = a.max(axis=2, keepdims=True); e = (g - 1) * (1 - np.clip(2.2 * (h - a.min(axis=2, keepdims=True)) / np.maximum(h, 1e-4), 0, .75))
    o = Image.fromarray(np.clip(a * y ** e * 255 + d * .9, 0, 255).astype('uint8'))
    if al: o.putalpha(al)
    return o


G = dict(w=1.36, b=1.22, g=1.08)                  # قوة المنحنى لكل لون
def save(im, n, c, q=88):
    ext = 'jpg' if n == 'pano' else 'webp'; f = os.path.join(OUT, f'{n}-{c}.{ext}')
    im.save(f, quality=q, optimize=True, progressive=True) if ext == 'jpg' else im.save(f, quality=q, method=6)
    size[n] = im.size


for c in COLORS:
    # من الباب: يُقص طرف الجدار المقطوع في الزاوية اليسرى
    im = rd('door', c).convert('RGB'); x = round(im.width * .022); save(calm(im.crop((x, 0, im.width, im.height - round(x * 1.25))), c, G[c]), 'door', c)
    # من الجنب: حول الجدار المقطوع
    im = rd('long', c); s = im.size; b = im.getchannel('A').getbbox(); i = round(s[0] * .005); b = (b[0] + i, b[1], b[2] - i, b[3] - i // 2); im = im.crop(b)
    pts['long'] = {k: [round((x * s[0] - b[0]) / im.width, 4), round((y * s[1] - b[1]) / im.height, 4)] for k, (x, y) in A['long'].items()}
    save(calm(fit(im, 1700), c, G[c]), 'long', c, 90)
    # المجسّم: حول الصورة وخطوط القياس
    im = rd('hero', c); n = im.width; b = im.getchannel('A').getbbox(); xs, ys = zip(*A['hero'].values())
    b = [max(0, round(v)) for v in (min(b[0], min(xs) * n) - 8, min(b[1], min(ys) * n) - 8, max(b[2], max(xs) * n) + 8, max(b[3], max(ys) * n) + 8)]
    pts['hero'] = {k: [round((x * n - b[0]) / (b[2] - b[0]), 4), round((y * n - b[1]) / (b[3] - b[1]), 4)] for k, (x, y) in A['hero'].items()}
    save(calm(fit(im.crop(b), 1200), c, 1 + (G[c] - 1) * .6), 'hero', c, 90)
    save(calm(rd('in', c), c, G[c]), 'in', c); save(calm(rd('plan', c).convert('RGB'), c, 1 + (G[c] - 1) * .6), 'plan', c); save(calm(rd('pano', c), c, G[c]), 'pano', c, 86)
json.dump(dict(img=size, pts=pts), open(os.path.join(D, 'images.json'), 'w'), separators=(',', ':'))
t = 0
for f in sorted(os.listdir(OUT)): k = os.path.getsize(os.path.join(OUT, f)); t += k; print(f, k // 1024, 'KB', end=' · ')
print('\nالمجموع', round(t / 1e6, 2), 'MB', size)
