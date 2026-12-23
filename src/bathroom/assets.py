"""من الصور المصنوعة (PNG من scene.py) إلى ملفات الصفحة في bathroom/: قص وتصغير وضغط، ومواضع القياس بعد القص.
python assets.py <مجلد الصور>     (الصور: hero وdoor وplan وtub وpano، كل واحدة لثلاثة نماذج: _a و_b و_c)"""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, '..', '..', 'bathroom'); os.makedirs(OUT, exist_ok=True)
A = json.load(open(os.path.join(D, 'anchors.json'))); size = {}
M = 'abc'; op = lambda n: Image.open(os.path.join(SRC, n + '.png')); low = lambda n: op(n).getchannel('A').getbbox()[3]


def calm(im, g=1.7):
    """الجدران البيضاء في الصور الداخلية ساطعة: منحنى للسطوع يُظهر خطوط البلاط والحواف، ويخفّ على الملوّن فيبقى الماء بلونه (ومعه نثر خفيف يمنع الدرجات)."""
    a = np.asarray(im, np.float32) / 255; y = np.maximum(a.mean(axis=2, keepdims=True), 1e-4); d = np.random.default_rng(1).random(y.shape, np.float32)
    h = a.max(axis=2, keepdims=True); e = (g - 1) * (1 - np.clip(3 * (h - a.min(axis=2, keepdims=True)) / np.maximum(h, 1e-4), 0, .8))
    return Image.fromarray(np.clip(a * y ** e * 255 + d, 0, 255).astype('uint8'))


def cut(job):      # صورة مقصوصة شفافة الخلفية (المجسّم، ومن جهة الباب)
    n, k, crop, w, h = job; c = op(f'{n}_{k}').crop(crop).resize((w, h), Image.LANCZOS)
    c.save(os.path.join(OUT, f'{n}-{k}.webp'), quality=95, method=6); return n, k, c.size


def full(job):     # صورة كاملة (من فوق، ومن الجاكوزي، والدائرية)
    n, k, w, q = job; im = op(f'{n}_{k}').convert('RGB'); im = im if im.width <= w else im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
    im = im if n == 'plan' else calm(im); im.save(os.path.join(OUT, f'{n}-{k}.jpg'), quality=q, optimize=True, progressive=True); return n, k, im.size


# صور المجسّم: قص بمقاس واحد حول الصورة وخطوط القياس، حتى تظهر النماذج بحجم واحد
box, pts, hero, n = {}, {}, [], op('hero_a').width
for k in M:
    b = [v / n for v in op('hero_' + k).getchannel('A').getbbox()]; xs, ys = zip(*A[k].values())
    box[k] = [min(b[0], *xs) - .012, min(b[1], *ys) - .014, max(b[2], *xs) + .012, max(b[3], *ys) + .012]
sw, sh = max(b[2] - b[0] for b in box.values()), max(b[3] - b[1] for b in box.values())
for k, b in box.items():
    x0, y0 = (b[0] + b[2] - sw) / 2, (b[1] + b[3] - sh) / 2; hero.append(('hero', k, tuple(round(v * n) for v in (x0, y0, x0 + sw, y0 + sh)), 1360, round(1360 * sh / sw)))
    pts[k] = {q: [round((x - x0) / sw, 4), round((y - y0) / sh, 4)] for q, (x, y) in A[k].items()}
# من جهة الباب: القص نفسه لنموذجي الباب الحالي، ولباب الغرفة قصّه (الصورة من الجدار الأيسر)
wd = op('door_a').width; end = dict(zip('abc', [max(low('door_a'), low('door_b'))] * 2 + [low('door_c')])); door = []
for k in M: y0, y1, w = round(wd * .03), end[k] + 4, 1240 if k == 'c' else 1040; door.append(('door', k, (0, y0, wd, y1), w, round(w * (y1 - y0) / wd)))
with ProcessPoolExecutor(max(1, os.cpu_count() - 1)) as pool:
    for n, k, s in [*pool.map(cut, hero + door), *pool.map(full, [(n, k, w, q) for n, w, q in (('pano', 3840, 91), ('plan', 1000, 90), ('tub', 1000, 90)) for k in M])]: size[n + 'c' * (n == 'door' and k == 'c')] = s
json.dump(dict(img=size, pts=pts), open(os.path.join(D, 'images.json'), 'w'), separators=(',', ':'))
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, 'KB')
print(size)
