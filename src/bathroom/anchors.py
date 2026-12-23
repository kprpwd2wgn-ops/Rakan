"""مواضع خطوط القياس والأسماء على صور المجسّم (hero:a وhero:b وhero:c)، من الكاميرا نفسها.
python anchors.py  ->  anchors.json : لكل نموذج نقاط نسبتها من 0 إلى 1 من الصورة المربعة، قبل القص."""
import json, math, os, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import geom as G
W, L, d, HD = G.W, G.L, G.DOOR, 212
T = 12

def door(k):      # درفة الباب مفتوحة للخارج وقوس فتحها؛ المفصلة من اليسار في a ومن جهة الكرسي في b
    s = 1 if G.HINGE[k] == 'L' else -1; h = d['x'] if s > 0 else d['x'] + d['w']; y = L + T; r = d['w']
    p = {f'leaf{i}{n}': [h + s * a, y + b, z] for n, z in (('t', 5), ('b', -10)) for i, (a, b) in enumerate(((0, 0), (4, 0), (4, r), (0, r)))}
    for i in range(13):
        t = math.radians(90 * i / 12); p[f'arc{i:02}'] = [h + s * r * math.cos(t), y + r * math.sin(t), -10]
    return p

tub, wc = dict(U0=[1, 0, 82], U1=[G.TUB_W, 0, 82]), G.WC
r, b = G.RDOOR, G.BASINS['c']
win = {'win': [G.WINDOW['x'], 0, G.WINDOW['z']]}
P = dict(
    a={'W0': [0, -T - 13, HD], 'W1': [W, -T - 13, HD], 'L0': [W + T + 13, 0, HD], 'L1': [W + T + 13, L, HD], 'T0': [0, 3, 30], 'T1': [0, 146, 30], **tub,
       'R0': [8, 150, 0], 'R1': [8, L, 0], 'dev': [121, 124, 30], 'shat': [144, G.SHAT_Y, 70], 'wc': [105, wc['c'], 44.5], 'door': [d['x'] + 35, L + 6, 0], **win, **door('a')},
    b={'W0': [0, -T - 13, HD], 'W1': [W, -T - 13, HD], 'L0': [-T - 13, 0, HD], 'L1': [-T - 13, L, HD], 'T0': [0, 0, 70], 'T1': [0, G.TUB_L, 70], **tub,
       'R0': [7, 150, 0], 'R1': [7, L, 0], 'Q0': [G.BASINS['b']['d'], L - 9, 0], 'Q1': [d['x'] + d['w'], L - 9, 0], 'dev': [W, 62, 30], 'shat': [W - 4, G.SHAT_Y, 45], 'wc': [112, wc['c'], 44.5],
       'door': [d['x'] + 35, L + 6, 0], **win, **door('b')},
    c={'W0': [0, -T - 13, HD], 'W1': [W, -T - 13, HD], 'L0': [-T - 13, 0, HD], 'L1': [-T - 13, L, HD], 'T0': [0, 0, 70], 'T1': [0, G.TUB_L, 70], **tub,
       'D0': [-6, r['y'], 0], 'D1': [-6, r['y'] + r['w'], 0], 'dev': [W, 62, 30], 'bas': [b['c'], L, 78], 'room': [-50, L - 12, 0], **win})
J, only = os.path.join(D, 'anchors.json'), sys.argv[2] if len(sys.argv) > 2 else ''.join(P)      # الثاني (اختياري): حروف النماذج التي تُحسب من جديد
out = json.load(open(J)) if os.path.exists(J) else {}
for k, pts in P.items():
    if k not in only: continue
    f = os.path.join(sys.argv[1] if len(sys.argv) > 1 else '/tmp', f'anchors_{k}.json')
    subprocess.run([sys.executable, os.path.join(D, 'scene.py'), f'hero:{k}', f, '1800', '1'], input=json.dumps(pts), text=True, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    out[k] = json.load(open(f))
json.dump(out, open(J, 'w'), separators=(',', ':'))
for k in out: xs, ys = zip(*out[k].values()); print(k, 'x', round(min(xs), 3), round(max(xs), 3), 'y', round(min(ys), 3), round(max(ys), 3))
