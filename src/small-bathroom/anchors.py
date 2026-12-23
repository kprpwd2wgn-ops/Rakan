"""مواضع خطوط القياس والأسماء على صورتي المجسّم (hero:a وhero:b)، من الكاميرا نفسها.
python anchors.py [مجلد مؤقت]  ->  anchors.json : لكل نموذج نقاط نسبتها من 0 إلى 1 من الصورة المربعة، قبل القص."""
import json, math, os, subprocess, sys, tempfile
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import geom as G
W, L, F, T, HD, d = G.W, G.L, G.FIN, G.BLOCK + G.FIN, 238, G.DOOR


def door(m):      # درفة الباب مفتوحة للخارج وقوس فتحها: المفصلة عند p0 في a (جهة المغسلة) وعند p1 في b (جهة الكرسي)
    q = G.MODELS[m]['door']; r = d['w']
    f = (lambda a, b, z: [q['p0'] + a, L + T + b, z]) if m == 'a' else (lambda a, b, z: [W + T + b, q['p1'] - a, z])
    p = {f'leaf{i}{n}': f(a, b, z) for n, z in (('t', 5), ('b', -10)) for i, (a, b) in enumerate(((0, 0), (4, 0), (4, r), (0, r)))}
    for i in range(13):
        t = math.radians(90 * i / 12); p[f'arc{i:02}'] = f(r * math.cos(t), r * math.sin(t), -10)
    return p


a, b = G.MODELS['a'], G.MODELS['b']; qa, qb = a['wc'], b['wc']
P = dict(
    a={'W0': [-F, -T - 14, HD], 'W1': [W + T, -T - 14, HD], 'L0': [-T - 13, -F, HD], 'L1': [-T - 13, L + F, HD], 'N0': [0, L - 5, 0], 'N1': [W, L - 5, 0], 'S0': [W - 6, 0, 0], 'S1': [W - 6, G.GY, 0],
       'F0': [G.HUNG['d'], qa['c'], 0], 'F1': [W, qa['c'], 0], 'P0': [G.BASIN['d'], a['basin']['c'], 0], 'P1': [W, a['basin']['c'], 0], 'glass': [15, G.GY, 165], 'shat': [6, a['shat']['p'], 68], 'plate': [1.5, qa['c'], G.HUNG['plate']], **door('a')},
    b={'F0': [66, G.GY + 1, 0], 'F1': [66, qb['y0'], 0], **door('b')})
tmp = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(); out = {}
for k, pts in P.items():
    f = os.path.join(tmp, f'anchors_{k}.json')
    subprocess.run([sys.executable, os.path.join(D, 'scene.py'), f'hero:{k}', f, '1800', '1'], input=json.dumps(pts), text=True, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    out[k] = json.load(open(f))
json.dump(out, open(os.path.join(D, 'anchors.json'), 'w'), separators=(',', ':'))
for k in out: xs, ys = zip(*out[k].values()); print(k, 'x', round(min(xs), 3), round(max(xs), 3), 'y', round(min(ys), 3), round(max(ys), 3))
