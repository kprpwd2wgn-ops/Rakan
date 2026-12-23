"""من الصور المصنوعة (PNG من scene.py) إلى ملفات الصفحة في bathroom-2/: قص وتصغير وضغط، ومواضع القياس بعد القص.
python assets.py <مجلد الصور> [اللون]     (الصور: door long hero in plan pano wall floor wood metal، واسم كل ملف معه لونه: door-b.png؛ واللون b بيج إن لم يُكتب، أو w أبيض أو g رمادي)"""
import json, os, sys
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(D, '..', '..', 'bathroom-2'); os.makedirs(OUT, exist_ok=True)
A = json.load(open(os.path.join(D, 'anchors.json'))); size, pts = {}, {}
c = sys.argv[2] if len(sys.argv) > 2 else 'b'; rd = lambda n: Image.open(os.path.join(SRC, f'{n}-{c}.png'))
fit = lambda im, w: im if im.width == w else im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)


def calm(im, k=1.):
    """الجدران الفاتحة ساطعة: منحنى يُظهر العروق وخطوط البلاط، ويخفّ على الملوّن فيبقى الخشب بلونه (ومعه نثر خفيف يمنع الدرجات). والبيج يُنقص اصفراره قليلًا."""
    g = 1 + (dict(w=1.36, b=1.22, g=1.08)[c] - 1) * k; al = im.getchannel('A') if im.mode == 'RGBA' else None
    a = np.asarray(im.convert('RGB'), np.float32) / 255
    if c == 'b': a = a * np.array([.985, 1., 1.045], np.float32)
    y = np.maximum(a.mean(axis=2, keepdims=True), 1e-4); d = np.random.default_rng(1).random(y.shape, np.float32)
    h = a.max(axis=2, keepdims=True); e = (g - 1) * (1 - np.clip(2.2 * (h - a.min(axis=2, keepdims=True)) / np.maximum(h, 1e-4), 0, .75))
    o = Image.fromarray(np.clip(a * y ** e * 255 + d * .9, 0, 255).astype('uint8'))
    if al: o.putalpha(al)
    return o


def save(im, n, q=88):
    f = os.path.join(OUT, n + ('.jpg' if n == 'pano' else '.webp'))
    im.save(f, quality=q, optimize=True, progressive=True) if n == 'pano' else im.save(f, quality=q, method=6)
    size[n] = im.size


# من الباب: يُقص طرف الجدار المقطوع في الزاوية اليسرى
im = rd('door').convert('RGB'); x = round(im.width * .022); save(calm(im.crop((x, 0, im.width, im.height - round(x * 1.25)))), 'door')
# من الجنب: حول الجدار المقطوع
im = rd('long'); s = im.size; b = im.getchannel('A').getbbox(); i = round(s[0] * .005); b = (b[0] + i, b[1], b[2] - i, b[3] - i // 2); im = im.crop(b)
pts['long'] = {k: [round((x * s[0] - b[0]) / im.width, 4), round((y * s[1] - b[1]) / im.height, 4)] for k, (x, y) in A['long'].items()}
save(calm(fit(im, 1700)), 'long', 90)
# المجسّم: حول الصورة وخطوط القياس
im = rd('hero'); n = im.width; b = im.getchannel('A').getbbox(); xs, ys = zip(*A['hero'].values())
b = [max(0, round(v)) for v in (min(b[0], min(xs) * n) - 8, min(b[1], min(ys) * n) - 8, max(b[2], max(xs) * n) + 8, max(b[3], max(ys) * n) + 8)]
pts['hero'] = {k: [round((x * n - b[0]) / (b[2] - b[0]), 4), round((y * n - b[1]) / (b[3] - b[1]), 4)] for k, (x, y) in A['hero'].items()}
save(calm(fit(im.crop(b), 1200), .6), 'hero', 90)
save(calm(rd('plan').convert('RGB'), .6), 'plan'); save(calm(rd('pano')), 'pano', 88)
for n in ('in', 'floor', 'wood', 'metal'): save(calm(rd(n)), n)
im = rd('wall'); x = round(im.width * .04); save(calm(im.crop((0, x // 2, im.width - x, im.height - x + x // 2))), 'wall')      # بلا طرف الخلاط عند الحافة
json.dump(dict(img=size, pts=pts), open(os.path.join(D, 'images.json'), 'w'), separators=(',', ':'))
t = 0
for f in sorted(os.listdir(OUT)): k = os.path.getsize(os.path.join(OUT, f)); t += k; print(f, k // 1024, 'KB', end=' · ')
print('\nالمجموع', round(t / 1e6, 2), 'MB', size)
