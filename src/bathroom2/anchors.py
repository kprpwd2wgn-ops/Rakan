"""مواضع خطوط القياس على صورتي المجسّم (long وhero)، من الكاميرا نفسها.
python anchors.py [مجلد مؤقت]  ->  anchors.json : نقاط نسبتها من 0 إلى 1 من الصورة كما تخرج من scene.py، قبل القص."""
import json, os, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import geom as G
W, L, b, q, g, T = G.W, G.L, G.BASIN, G.WC, G.GLASS, 15
fr, wx = W - b['d'], W - q['d']                 # وجه الخزانة، ومقدمة الكرسي
P = dict(
    long={'T0': [0, 0, 0], 'T1': [0, L, 0], 'S0': [34, 1, 0], 'S1': [34, g['y'] - 1, 0], 'G0': [g['x'], g['y'], 0], 'G1': [g['x'], g['y'], g['h']],
          'B0': [fr, b['y0'], 30], 'B1': [fr, b['y1'], 30], 'V0': [fr, b['y1'] + 9, 0], 'V1': [fr, b['y1'] + 9, b['rim']], 'Q0': [wx, q['y1'] + 7, 0], 'Q1': [wx, q['y1'] + 7, q['seat']]},
    hero={'L0': [-T - 13, 0, 5], 'L1': [-T - 13, L, 5], 'W0': [0, L + T + 13, 5], 'W1': [W, L + T + 13, 5], 'G0': [g['x'], g['y'] + 1, g['h'] + 8], 'G1': [W, g['y'] + 1, g['h'] + 8],
          'O0': [0, g['y'] + 5, 0], 'O1': [g['x'], g['y'] + 5, 0], 'F0': [0, b['c'] + 22, 0], 'F1': [fr, b['c'] + 22, 0], 'C0': [0, q['c'], 0], 'C1': [wx, q['c'], 0]})
SIZE = dict(long='1800', hero='1300')
out = {}
for k, pts in P.items():
    f = os.path.join(sys.argv[1] if len(sys.argv) > 1 else '/tmp', f'anchors_{k}.json')
    subprocess.run([sys.executable, os.path.join(D, 'scene.py'), k, f, SIZE[k], '1'], input=json.dumps(pts), text=True, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    out[k] = json.load(open(f))
json.dump(out, open(os.path.join(D, 'anchors.json'), 'w'), separators=(',', ':'))
for k in out: xs, ys = zip(*out[k].values()); print(k, 'x', round(min(xs), 3), round(max(xs), 3), 'y', round(min(ys), 3), round(max(ys), 3))
