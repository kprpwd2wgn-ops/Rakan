"""من الصور المصنوعة (PNG من scene.py) إلى ملفات الصفحة في bathroom/: قص وتصغير وضغط، ومواضع القياس بعد القص.
python assets.py <مجلد الصور>     (الصور: hero_a hero_b door_a door_b plan_a plan_b tub_a tub_b pano_a pano_b)"""
import json, os, sys
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, '..', '..', 'bathroom'); os.makedirs(OUT, exist_ok=True)
A = json.load(open(os.path.join(D, 'anchors.json'))); size = {}
rd = lambda n: Image.open(os.path.join(SRC, n + '.png'))

# صورتا المجسّم: قص بمقاس واحد حول الصورة وخطوط القياس، حتى يظهر النموذجان بحجم واحد
box = {}
for k in 'ab':
    im = rd('hero_' + k); b = [v / im.width for v in im.getchannel('A').getbbox()]; xs, ys = zip(*A[k].values())
    box[k] = [min(b[0], *xs) - .012, min(b[1], *ys) - .014, max(b[2], *xs) + .012, max(b[3], *ys) + .012]
sw, sh = max(b[2] - b[0] for b in box.values()), max(b[3] - b[1] for b in box.values()); pts = {}
for k, b in box.items():
    x0, y0 = (b[0] + b[2] - sw) / 2, (b[1] + b[3] - sh) / 2; im = rd('hero_' + k); n = im.width
    c = im.crop([round(v * n) for v in (x0, y0, x0 + sw, y0 + sh)]); c = c.resize((1360, round(1360 * sh / sw)), Image.LANCZOS)
    c.save(os.path.join(OUT, f'hero-{k}.webp'), quality=95, method=6); size['hero'] = c.size
    pts[k] = {q: [round((x - x0) / sw, 4), round((y - y0) / sh, 4)] for q, (x, y) in A[k].items()}
# من جهة الباب: القص نفسه للنموذجين
lo = max(rd('door_' + k).getchannel('A').getbbox()[3] for k in 'ab')
for k in 'ab':
    im = rd('door_' + k); c = im.crop((0, round(im.width * .03), im.width, lo + 4)); c = c.resize((1040, round(1040 * c.height / c.width)), Image.LANCZOS)
    c.save(os.path.join(OUT, f'door-{k}.webp'), quality=95, method=6); size['door'] = c.size


def calm(im, g=1.7):
    """الجدران البيضاء في الصور الداخلية ساطعة: منحنى للسطوع يُظهر خطوط البلاط والحواف، ويخفّ على الملوّن فيبقى الماء بلونه (ومعه نثر خفيف يمنع الدرجات)."""
    a = np.asarray(im, np.float32) / 255; y = np.maximum(a.mean(axis=2, keepdims=True), 1e-4); d = np.random.default_rng(1).random(y.shape, np.float32)
    h = a.max(axis=2, keepdims=True); e = (g - 1) * (1 - np.clip(3 * (h - a.min(axis=2, keepdims=True)) / np.maximum(h, 1e-4), 0, .8))
    return Image.fromarray(np.clip(a * y ** e * 255 + d, 0, 255).astype('uint8'))


for n, w, q in (('plan', 1000, 90), ('tub', 1000, 90), ('pano', 3840, 91)):
    for k in 'ab':
        im = rd(f'{n}_{k}').convert('RGB'); im = im if im.width <= w else im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
        im = im if n == 'plan' else calm(im); im.save(os.path.join(OUT, f'{n}-{k}.jpg'), quality=q, optimize=True, progressive=True); size[n] = im.size
json.dump(dict(img=size, pts=pts), open(os.path.join(D, 'images.json'), 'w'), separators=(',', ':'))
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, 'KB')
print(size)
