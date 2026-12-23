"""الحمام الجديد مجسّمًا من مقاسات geom.py، وصوره (Blender / Cycles، والأدوات العامة في kit3d.py).

python scene.py <منظر>[:نموذج] <ملف الصورة> [العرض بالبكسل] [العينات]
النموذجان: a رسمة الأم كما هي (كرسي معلّق قصير على الجدار بجانب المغسلة) · b فكرة ثانية: الباب في الجدار الطويل، مثل hero:b
المناظر: hero من فوق بزاوية والجدار الأيمن مقطوع · door من مكان الباب · plan من فوق تمامًا · pano صورة 360 من الداخل
python scene.py hero:a نقاط.json 1800 1 < points.json    يكتب مواضع النقاط على الصورة بلا تصيير (anchors.py)
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geom as G
from kit3d import *

W, L, H, T = G.W, G.L, G.H, G.BLOCK + G.FIN
VIEW, _, MD = (sys.argv[1] if len(sys.argv) > 1 else 'hero').partition(':')
MD = MD or 'a'; MODEL = G.MODELS[MD]; Q = MODEL['wc']; DR = MODEL['door']
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/out.png'
PX = int(sys.argv[3]) if len(sys.argv) > 3 else 480
SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 32
TOPZ = 238. if VIEW == 'hero' else H
END = L if VIEW + MD == 'doora' else L + T      # في صورة الباب ينتهي الجداران الطويلان عند وجه جدار الباب المرفوع

M.update(
    ceramic=plain('ceramic', .90, .06, Coat_Weight=.5, Coat_Roughness=.03),
    panel=plain('panel', .84, .32),
    paint=plain('paint', .88, .6),
    cut=plain('cut', .36, .8),
    block=plain('block', (.50, .50, .485), .95),
    mortar=plain('mortar', (.66, .655, .64), .95),
    chrome=plain('chrome', (.86, .87, .88), .07, 1.),
    steel=plain('steel', (.62, .63, .65), .28, 1.),
    dark=plain('dark', .05, .5),
    mirror=plain('mirror', (.93, .95, .95), .0, 1.),
    towel=plain('towel', .87, .95, Sheen_Weight=.6),
    paper=plain('paper', .92, .9),
    leaf=plain('leaf', (.10, .27, .10), .45),
    pot=plain('pot', .82, .5),
    bottle=plain('bottle', (.30, .52, .56), .25),
    glass=thin_glass('glass', (.90, .97, .965)),
    edge=plain('edge', (.36, .66, .63), .15, Emission_Color=(.45, .80, .77, 1.), Emission_Strength=.25),
    sill=tile('sill', 9., 9., -4.5, -4.5, base=.86, veins=.4, rough=.2, seed=7.),
    # بلاط كبير 120 × 60 بالعرض: على جدار الشباك بلاطة واحدة بلا فاصل عمودي
    wall_l=tile('wall_l', 1.20, .60, 0., 0., seed=3.),
    wall_r=tile('wall_r', 1.20, .60, 0., 0., seed=2.),
    wall_t=tile('wall_t', 1.20, .60, -.175, 0., seed=1.),
    wall_s=tile('wall_s', 1.20, .60, -.175, 0., seed=4.),
    floor=tile('floor', .30, .30, .125, -G.GY * .01 - .015, grout=.003, base=.80, vein=(.62, .625, .64), veins=.45, rough=.42, groutc=.60, seed=5.),
    wet=tile('wet', .05, .05, 0., 0., grout=.0028, base=(.60, .70, .72), veins=0., rough=.38, groutc=.80, seed=6.),
    led=glow('led', (1., .90, .78), 9. if VIEW in ('hero', 'plan') else 4.),
    lamp=glow('lamp', (1., .95, .88), 6.),
)


def wall_frame(wall, p):
    """إحداثيات محلية على جدار: a البعد عنه، وb على طوله من النقطة p؛ ومعها الاتجاه إلى داخل الحمام."""
    return {'L': (lambda a, b, z: P(a, p + b, z), Vector((1, 0, 0))), 'R': (lambda a, b, z: P(W - a, p + b, z), Vector((-1, 0, 0))),
            'S': (lambda a, b, z: P(p + b, L - a, z), Vector((0, 1, 0))), 'N': (lambda a, b, z: P(p + b, a, z), Vector((0, -1, 0)))}[wall]


# ---------------------------------------------------------------- المروش وحاجز الزجاج
def shower():
    s, y, z, X = G.SH, G.SH['set_y'], G.SH['mixer'], 6.5
    for d in (-7.5, 7.5): lathe('sf', [(3.2, 0), (3.2, .5), (1.6, .9), (1.6, X - 1.5)], P(0, y + d, z), (1, 0, 0), 'chrome')
    rod('mix', P(X, y - 13.5, z), P(X, y + 13.5, z), 2.1, 'chrome')
    for d in (-1, 1): rod('mk', P(X, y + 13.8 * d, z), P(X, y + 18.6 * d, z), 2.45, 'chrome', .4)
    rod('mix2', P(X, y, z + 1.6), P(X, y, z + 5.), 1.5, 'chrome')
    hx, hz = s['head_x'], s['head']; top = hz + 9.
    tube('riser', [P(X, y, z + 4.), P(X, y, z + 40.), P(X, y, top - 12.), P(X, y, top - 5.), P(X + 1.6, y, top - 1.3), P(X + 6., y, top), P(X + 16., y, top), P(hx - 6., y, top), P(hx - 1.6, y, top - 1.2), P(hx, y, top - 5.), P(hx, y, hz + 1.)], 1.05, 'chrome')
    lathe('rain', [(1.6, 2.2), (2.2, 1.1), (11.6, .9), (12., .6), (12., 0.), (11.6, -.15)], P(hx, y, hz), (0, 0, 1), 'chrome', 96)
    lathe('rainf', [(10.9, 0.), (10.9, -.05)], P(hx, y, hz - .15), (0, 0, 1), 'steel', 64)
    lathe('rb', [(2.2, 0), (2.2, .5), (.9, .8), (.9, X)], P(0, y, top - 16.), (1, 0, 0), 'chrome')
    hz2 = z + 42.                    # الدش اليدوي على الماسورة نفسها
    lathe('slide', [(1.9, -2.2), (1.9, 2.2)], P(X, y, hz2), (0, 0, 1), 'chrome', 32); rod('sl2', P(X, y, hz2), P(X + 4.2, y, hz2 + .4), 1.15, 'chrome')
    a, b = P(X + 4.4, y, hz2 - 9.), P(X + 7.6, y, hz2 + 10.5); rod('hs', a, b, 1.15, 'chrome'); ax = Vector((1., 0., -.45)).normalized()
    lathe('hsh', [(1.4, -.6), (4.6, .2), (4.9, .9), (4.9, 1.7), (4.6, 2.)], b - ax * .004, ax, 'chrome'); lathe('hsf', [(4.3, 0), (4.3, .08)], b - ax * .004 + ax * .02, ax, 'steel')
    tube('hose', [a, P(X + 3.6, y + .4, hz2 - 18.), P(X + 4.6, y + 5., z + 4.), P(X + 5.4, y + 7.6, z - 26.), P(X + 4.6, y + 4.4, z - 44.), P(X + 3., y + .6, z - 34.), P(X + .6, y, z - 12.), P(X, y, z - 2.)], .65, 'steel')
    # صفاية طولية تحت الشباك
    zf, x0, x1, y0, y1 = -s['drop'], W / 2 - s['drain_w'] / 2, W / 2 + s['drain_w'] / 2, s['drain_y'] - s['drain_d'] / 2 + 2, s['drain_y'] + s['drain_d'] / 2 + 2
    cube('dr', x0, x1, y0, y1, zf - .05, zf + .28, 'steel', .1)
    n = 22
    for i in range(n): cube('ds', x0 + 1.6 + i * (s['drain_w'] - 3.2) / n + .35, x0 + 1.6 + (i + 1) * (s['drain_w'] - 3.2) / n - .35, y0 + 1.2, y1 - 1.2, zf + .2, zf + .31, 'dark')
    # رف زاوية عليه زجاجتان
    q = Polygon([(0, 0)] + [(17 * math.cos(t), 17 * math.sin(t)) for t in np.linspace(0, math.pi / 2, 24)]); prism('shelf', q, 118., 119.6, 'sill', .25)
    lathe('b1', [(2.7, 0), (2.9, .3), (2.9, 13.), (2.2, 14.2), (1.1, 14.6), (1.1, 16.6)], P(9.4, 4.4, 119.7), (0, 0, 1), 'bottle')
    if MD == 'a': plant(P(4.4, 10.6, 119.7))
    else: lathe('b2', [(2.4, 0), (2.6, .3), (2.6, 10.), (1.9, 11.), (1.2, 11.2), (1.2, 13.)], P(4.2, 9.8, 119.7), (0, 0, 1), 'pot')


def drain():
    (x, y), r = G.DRAIN[MD], G.DRAIN['w'] / 2
    cube('dr2', x - r, x + r, y - r, y + r, .02, .35, 'steel', .12)
    for i in range(5):
        for k in (-1, 1): cube('ds2', x + k * .35 + min(0, k * (r - 1.4)), x + k * .35 + max(0, k * (r - 1.4)), y - r + 1.35 + i * 1.6, y - r + 2.25 + i * 1.6, .3, .38, 'dark')


def screen():
    g, y = G.GLASS, G.GY; x1, z1 = g['w'], g['h']
    cube('pane', .8, x1 - .02, y + .02, y + g['t'] - .02, .6, z1 - .03, 'glass')
    for a in ((x1 - .06, x1, y, y + g['t'], .6, z1), (.8, x1, y, y + g['t'], z1 - .06, z1)): cube('edge', *a, 'edge')
    cube('prof', .0, 1.7, y - .7, y + g['t'] + .7, .1, z1 + .1, 'chrome', .15); cube('prof2', .0, x1, y - .5, y + g['t'] + .5, .05, .95, 'chrome', .15)
    xb, zb = x1 - 9., z1 - 1.2       # ذراع تثبيت إلى الجدار نفسه
    rod('bar', P(xb, y + .4, zb + 1.6), P(1., y - xb + 1.4, zb + 1.6), .75, 'chrome'); cube('clip', xb - 1.6, xb + 1.6, y - 1., y + g['t'] + 1., z1 - 3., z1 + 1.4, 'chrome', .3); lathe('bf', [(2.2, 0), (2.2, .5), (1.2, .9)], P(0, y - xb + .4, zb + 1.6), (1, 0, 0), 'chrome')


# ---------------------------------------------------------------- الكرسي: u البعد عن ظهره، وv يمينًا ويسارًا
def Dshape(u0, u1, hw, a, r=2.5):
    t = np.linspace(-math.pi / 2, math.pi / 2, 60)
    return rnd(Polygon([(u0, -hw)] + [(u1 - a + a * math.cos(k), hw * math.sin(k)) for k in t] + [(u0, hw)]), r)


def slab(name, xf, C, u0, u1, h, a, z0, z1, r, mat='ceramic'):
    """مقعد أو غطاء: لوح بشكل المقعد وحافته مدوّرة."""
    q = Dshape(u0, u1, h, a, 3.)
    lv = [(q.buffer(-r * (1 - math.sin(k))), z0 + r * (1 - math.cos(k))) for k in np.linspace(0, math.pi / 2, 6)] + [(q.buffer(-r * (1 - math.cos(k))), z1 - r * (1 - math.sin(k))) for k in np.linspace(0, math.pi / 2, 8)]
    loft(name, lv, mat, C, 240, xf=xf)


def hung():
    """الكرسي المعلّق القصير على الجدار الأيسر، وزر الدفع فوقه (صندوق الماء داخل الجدار)."""
    g, c = G.HUNG, Q['c']; xf = lambda u, v, z: P(u, c + v, z); C, d, hw, st, lo = (11., 0.), g['d'], g['w'] / 2, g['seat'], g['low']
    lv = [(Dshape(.1, 20.5, 8.6, 9), lo), (Dshape(.1, 21.6, 9.6, 10), lo + .35), (Dshape(.1, 23.6, 10.6, 11), lo + 1.6), (Dshape(.1, 29., 12.6, 14), lo + 6), (Dshape(.1, 36., 14.7, 18), lo + 12), (Dshape(.1, 41.8, 16.3, 21.5), lo + 18.5),
          (Dshape(.1, 45.2, 17.2, 24), lo + 24), (Dshape(.1, 46.8, 17.6, 25), lo + 28), (Dshape(.1, 47., 17.6, 25.2), st - 3.2), (Dshape(.1, 46.7, 17.3, 25.), st - 2.7)]
    loft('hbowl', lv, 'ceramic', C, 240, xf=xf)
    slab('hseat', xf, C, 4.6, d, hw, 26, st - 2.5, st - .1, .7); slab('hlid', xf, C, 4.2, d, hw, 26, st + .1, g['lid'], 1.)
    for v in (-7.5, 7.5): rod('hinge', xf(4.2, v - 1.9, st + .4), xf(4.2, v + 1.9, st + .4), 1.0, 'chrome')
    z = g['plate']; r = lambda e: rnd(sbox(-12.3 + e, -8.2 + e, 12.3 - e, 8.2 - e), 1.6)
    def plate(name, poly, x0, x1, mat):
        pts = [(x, y) for x, y in list(poly.exterior.coords)[:-1]]; n = len(pts); vs = [P(x0, c + u, z + w) for u, w in pts] + [P(x1, c + u, z + w) for u, w in pts]
        return mesh(name, vs, [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat, angle=30)
    plate('plate', r(0), .02, 1.2, 'chrome'); plate('btn1', rnd(sbox(-10.6, -6.5, 1.6, 6.5), 1.), 1.1, 1.75, 'panel'); plate('btn2', rnd(sbox(2.3, -6.5, 10.6, 6.5), 1.), 1.1, 1.75, 'panel')


def toilet():
    """كرسي عادي على الأرض بخزان ظاهر، ظهره إلى الجدار القصير (في b)."""
    y0 = Q['y1']; xf = lambda u, v, z: P(Q['c'] - v, y0 - u, z); at = lambda p: affinity.affine_transform(p, [0, -1, -1, 0, Q['c'], y0])
    C, d, hw, st, td, tz = (27., 0.), G.WC['d'], G.WC['w'] / 2, G.WC['seat'], G.WC['tank_d'], G.WC['tank']
    lv = [(Dshape(3, d - 14, 11.6, 16), 0), (Dshape(3, d - 14, 11.6, 16), 1.), (Dshape(3, d - 13.6, 11.8, 16), 8), (Dshape(3, d - 11, 12.8, 18), 18),
          (Dshape(3, d - 6.5, 15., 22), 27), (Dshape(3, d - 3., 16.8, 25), 33), (Dshape(3, d - 1.4, 17.5, 26.5), 37), (Dshape(3, d - 1.2, 17.6, 26.8), 39.), (Dshape(3, d - 1.6, 17.2, 26.5), 39.6)]
    loft('bowl', lv, 'ceramic', C, 240, xf=xf); slab('seat', xf, C, 18.5, d, hw, 27, 39.8, st, .7); slab('lid', xf, C, 18., d, hw, 27, st + .15, st + 2.5, 1.)
    for v in (-7.5, 7.5): rod('hinge', xf(18.6, v - 1.9, st + .6), xf(18.6, v + 1.9, st + .6), 1.05, 'chrome')
    prism('tank', at(rnd(sbox(.3, -hw + .5, td - .5, hw - .5), 2.6)), 34, tz - 2.6, 'ceramic', .3); prism('tanklid', at(rnd(sbox(.2, -hw, td, hw), 2.8)), tz - 2.4, tz, 'ceramic', .7, seg=5)
    lathe('flush', [(2.5, 0), (2.5, .35), (2.2, .55), (.3, .55)], xf(td / 2, 0, tz), (0, 0, 1), 'chrome')
    prism('fl2', at(sbox(td / 2 - .06, -2.4, td / 2 + .06, 2.4)), tz + .5, tz + .62, 'dark')
    f, out = wall_frame('S', Q['c'] - hw - 7.); z = G.WC['valve']         # محبس ماء الخزان على الجدار، وليّه إلى الخزان
    lathe('wv', [(2.4, 0), (2.4, .5), (1.5, .8), (1.2, 3.4)], f(0, 0, z), out, 'chrome'); lathe('wk', [(1.4, 0), (1.7, .3), (1.7, 1.9), (1.3, 2.2)], f(3.2, 0, z), out, 'chrome')
    end = xf(8.5, hw - 5., 35.); p = f(2.6, 0, z + 1.5)
    tube('wh', [p, p + Vector((0, 0, .05)), (p + end) * .5 + Vector((0, 0, .03)), end + Vector((0, 0, -.05)), end], .55, 'steel')
    plant(xf(td / 2, -11.4, tz))


def plant(at):
    lathe('pot', [(2.5, 0), (3.1, .3), (3.6, 5.8), (3.3, 6.2), (3.0, 6.0), (2.9, 5.3)], at, (0, 0, 1), 'pot'); rs = np.random.RandomState(4)
    for i in range(30):
        a = rs.uniform(0, 2 * math.pi); ln = rs.uniform(5.5, 10.5); el = rs.uniform(.6, 1.4); w = rs.uniform(.9, 1.5)
        base = at + Vector((.01 * math.cos(a), .01 * math.sin(a), .053)); d = Vector((math.cos(a), math.sin(a), 0)); sd = Vector((-d.y, d.x, 0)); vs = []
        for k in range(7):
            s = k / 6; h = math.sin(el) * ln * s - 2.4 * s * s; o = math.cos(el) * ln * s + 1.2 * s * s
            q = base + d * (o * .01) + Vector((0, 0, h * .01)); ww = w * math.sin(math.pi * min(1., s * .92 + .07)) ** .8
            vs += [q - sd * ww * .005, q + Vector((0, 0, -.0012)), q + sd * ww * .005]
        mesh('leaf', vs, [(3 * k + j, 3 * k + j + 1, 3 * k + j + 4, 3 * k + j + 3) for k in range(6) for j in range(2)], 'leaf', angle=180)


# ---------------------------------------------------------------- المغسلة والمرآة على الجدار الأيسر
def basin():
    B, c = G.BASIN, MODEL['basin']['c']; xf = lambda u, v, z: P(u, c + v, z); d, hw, z = B['d'], B['w'] / 2, B['rim']; C = (d / 2 + 3.05, 0.); k = (d - 9.1) / 15.9; b = z - B['h']
    def R(u0, u1, h, r): return rnd(sbox(u0, -h, u1, h), r)
    lv = [(R(1., d - 7, hw - 7, 4.), b), (R(.3, d - 5.6, hw - 5.6, 4.6), b + .5), (R(.1, d - 3.2, hw - 3.4, 5.), b + 2.6), (R(0, d - 1.0, hw - 1.2, 5.2), b + 6.4), (R(0, d - .25, hw - .25, 5.2), z - 3.6), (R(0, d, hw, 5.2), z - .7)]
    lv += [(R(0, d, hw, 5.2).buffer(-.7 * (1 - math.cos(a))), z - .7 * (1 - math.sin(a))) for a in np.linspace(.2, math.pi / 2, 5)]
    q = R(7.6, d - 1.5, hw - 1.6, 5.)
    lv += [(q.buffer(-.8 * math.sin(a)), z - .8 * (1 - math.cos(a))) for a in np.linspace(0, math.radians(80), 5)]
    lv += [(q.buffer(-1.2), z - 3.), (q.buffer(-2. * k), z - 6.), (q.buffer(-3.4 * k), z - 8.2), (q.buffer(-5.4 * k), z - 9.2), (q.buffer(-6.9 * k), z - 9.4)]
    loft('basin', lv, 'ceramic', C, 300, xf=xf); lathe('bdr', [(1.9, 0), (1.9, .3), (1.4, .45), (.2, .45)], xf(C[0], 0, z - 9.4), (0, 0, 1), 'chrome')
    lathe('fb', [(2.4, 0), (2.4, .4), (1.85, .7), (1.85, 10.6), (1.6, 11.)], xf(4., 0, z), (0, 0, 1), 'chrome')
    tube('fs', [xf(4., 0, z + 7.6), xf(8.4, 0, z + 8.5), xf(12.4, 0, z + 8.0), xf(13.8, 0, z + 6.6)], 1.0, 'chrome')
    rod('fl', xf(4., 0, z + 11.6), xf(10.6, 0, z + 13.6), .45, 'chrome'); lathe('fk', [(1.75, 0), (1.75, 1.2), (1.3, 1.6)], xf(4., 0, z + 11.), (0, 0, 1), 'chrome')
    t = C[0]; rod('trap', xf(t, 0, b - 9.), xf(t, 0, b + .5), 1.5, 'chrome')
    lathe('bottle', [(1.4, 0), (2.9, .5), (3.1, 1.4), (3.1, 9.6), (2.7, 10.4), (1.6, 10.8)], xf(t, 0, b - 18.), (0, 0, 1), 'chrome')
    rod('trout', xf(t, 0, b - 10.4), xf(.3, 0, b - 10.4), 1.5, 'chrome'); lathe('trf', [(3.2, 0), (3.2, .4), (2., .7)], xf(0., 0, b - 10.4), (1, 0, 0), 'chrome')
    lathe('soap', [(2.6, 0), (2.8, .3), (2.8, 9.), (2.2, 10.2), (.9, 10.6), (.9, 12.2)], P(5.4, MODEL['basin']['y0'] + 5.7, z), (0, 0, 1), 'pot')
    mr = G.MIRROR; r = mr['w'] / 2; z0, z1 = mr['bottom'], mr['bottom'] + mr['h']
    def pill(k, x0, x1, mat, nm):
        pts = [(c + (r - k) * math.cos(a), z1 - r + (r - k) * math.sin(a)) for a in np.linspace(0, math.pi, 48)] + [(c + (r - k) * math.cos(a), z0 + r + (r - k) * math.sin(a)) for a in np.linspace(math.pi, 2 * math.pi, 48)]
        n = len(pts); vs = [P(x0, y, zz) for y, zz in pts] + [P(x1, y, zz) for y, zz in pts]
        return mesh(nm, vs, [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat, angle=30)
    pill(3.2, 2.2, .3, 'led', 'halo'); pill(0, 3.2, 2.2, 'panel', 'mframe'); pill(.5, 3.35, 3.1, 'mirror', 'mirror')


# ---------------------------------------------------------------- الشطاف وحامل المناديل والمنشفة
def shattaf():
    f, out = wall_frame(MODEL['shat']['wall'], MODEL['shat']['p']); z, v = G.SHAT['h'], G.SHAT['valve']; tilt = (out + Vector((0, 0, -.35))).normalized()
    lathe('shp', [(2.5, 0), (2.5, .5), (1.9, .8)], f(0, 0, z), out, 'chrome'); rod('sha', f(.5, 0, z), f(4.4, 0, z), .9, 'chrome'); lathe('shc', [(1.7, 0), (1.95, .2), (1.95, 2.6), (1.7, 2.8)], f(5.4, 0, z - 1.4), (0, 0, 1), 'chrome')
    rod('shb', f(5.4, 0, z - 3.6), f(6.4, 0, z + 8.4), 1.15, 'chrome'); lathe('shh', [(1.3, 0), (2.0, .8), (2.1, 3.2), (1.8, 3.6)], f(5.0, 0, z + 9.6), tilt, 'chrome'); lathe('shf', [(1.7, 0), (1.7, .25)], f(5.0, 0, z + 9.6) + tilt * .036, tilt, 'steel')
    tube('trig', [f(6.6, 0, z + 7.6), f(8.3, 0, z + 5.8), f(8.0, 0, z + 2.2)], .33, 'chrome')
    lathe('vp', [(2.5, 0), (2.5, .5), (1.6, .8), (1.3, 3.2)], f(0, 2.6, v), out, 'chrome'); lathe('vk', [(1.5, 0), (1.8, .3), (1.8, 2.), (1.4, 2.4)], f(3.2, 2.6, v), out, 'chrome'); rod('vo', f(2.6, 2.6, v), f(2.6, 2.6, v - 3.2), .85, 'chrome')
    tube('hose', [f(5.4, 0, z - 3.4), f(5.3, -.6, z - 14), f(5.0, -2.4, z - 30), f(4.8, -3.6, z - 44), f(4.6, -2.4, z - 53), f(4.0, .4, z - 55.5), f(3.2, 2.4, z - 51), f(2.6, 2.6, v - 3.0)], .62, 'steel')


def paper():
    f, out = wall_frame(MODEL['paper']['wall'], MODEL['paper']['p']); z = 72.; al = (f(0, 1, 0) - f(0, 0, 0)).normalized()
    lathe('tpb', [(2.1, 0), (2.1, .5), (.8, .8), (.8, 6.4)], f(0, -8.4, z), out, 'chrome'); rod('tpr', f(6.4, -9., z), f(6.4, 6.4, z), .7, 'chrome')
    lathe('tp', [(4.9, 0), (5.1, .2), (5.1, 9.6), (4.9, 9.8), (2., 9.8), (2., 0)], f(6.4, -5.4, z - 1.2), al, 'paper')
    mesh('tps', [f(11.5, -5.3, z - 1.2), f(11.5, 4.3, z - 1.2), f(11.5, 4.3, z - 13), f(11.5, -5.3, z - 13)], [(0, 1, 2, 3)], 'paper')


def towel(objs):
    f, out = wall_frame('R', 0.); y0, y1, z = (163., 201., 152.) if MD == 'a' else (166., 204., 152.)
    objs.append(rod('tr', f(6.2, y0, z), f(6.2, y1, z), .8, 'chrome')); objs.extend(lathe('trb', [(2., 0), (2., .5), (.8, .8), (.8, 6.2)], f(0, y, z), out, 'chrome') for y in (y0 + 1.5, y1 - 1.5))
    path = [(4.6, z - 42), (4.7, z - 26), (4.9, z - 8), (5.2, z + .2), (6.2, z + 1.4), (7.3, z + .2), (7.8, z - 8), (8.2, z - 28), (8.4, z - 50)]; n = 60; vs = []
    pp = [tuple(np.interp(s, range(len(path)), [q[k] for q in path]) for k in (0, 1)) for s in np.linspace(0, len(path) - 1, 60)]
    for i in range(n + 1):
        yy = y0 + 5 + (y1 - y0 - 10) * i / n
        for a, pz in pp: vs.append(f(a + .42 * math.sin(i * .55) * min(1., abs(pz - z) / 30) + .2 * math.sin(i * .23 + 1.), yy, pz))
    m = len(pp); t = mesh('towel', vs, [(i * m + k, i * m + k + 1, (i + 1) * m + k + 1, (i + 1) * m + k) for i in range(n) for k in range(m - 1)], 'towel', angle=180)
    sm = t.modifiers.new('s', 'SOLIDIFY'); sm.thickness = .006; objs.append(t)


# ---------------------------------------------------------------- الغرفة: الجدران والشباك والباب والسقف
LEFTW, RIGHTW, TOPW, SOUTHW, CEIL = [], [], [], [], []


def window():
    g = G.WINDOW; x0, x1, z0, z1 = g['x'] - g['w'] / 2, g['x'] + g['w'] / 2, g['z'], g['z'] + g['h']
    def frame(e, w, y0, y1, mat='panel', bv=.25):      # إطار مستطيل: e إلى الداخل، وw عرض القطاع
        for a in ((x0 + e, x1 - e, z0 + e, z0 + e + w), (x0 + e, x1 - e, z1 - e - w, z1 - e), (x0 + e, x0 + e + w, z0 + e + w, z1 - e - w), (x1 - e - w, x1 - e, z0 + e + w, z1 - e - w)):
            cube('wf', a[0], a[1], y0, y1, a[2], a[3], mat, bv)
    frame(-3., 3.4, -1.2, 1.1); frame(.4, 2.2, -7., -1.); frame(2.6, 3.4, -5.6, -2.2)
    cube('pane_w', x0 + 6., x1 - 6., -4.4, -4.2, z0 + 6., z1 - 6., glow('frost', (.84, .93, 1.), {'hero': 1.5, 'door': 1.7}.get(VIEW, 2.2)))
    rod('wh1', P(g['x'] - 5., .4, z0 + 4.4), P(g['x'] + 5., .4, z0 + 4.4), .75, 'chrome'); rod('wh2', P(g['x'], -2.4, z0 + 4.4), P(g['x'], .6, z0 + 4.4), .8, 'chrome')
    if VIEW not in ('hero', 'plan'):      # ضوء النهار الداخل من الزجاج المصنفر
        o = area('day', P(g['x'], 2., g['z'] + g['h'] / 2), P(g['x'], 90, 60), .40, .40, 5., (.88, .95, 1.)); o.visible_glossy = False


def door(objs, wall, p0, p1):
    """إطار الباب ودرفته في سماكة الجدار، تُفتح للخارج. المقبض بعيد عن المغسلة في a، وقريب من المروش في b."""
    f, out = wall_frame(wall, 0.); h, e = G.DOOR['h'], G.DOOR['frame']
    def box_(name, a0, a1, b0, b1, z0, z1, mat, bv=.2):
        p, q = f(a0, b0, 0), f(a1, b1, 0); xs, ys = sorted((p.x * 100, q.x * 100)), sorted((-p.y * 100, -q.y * 100)); return cube(name, *xs, *ys, z0, z1, mat, bv)
    objs += [box_('fr1', -T - 1., 1.2, p0 - e, p0 + 1.4, 0, h + e, 'paint'), box_('fr2', -T - 1., 1.2, p1 - 1.4, p1 + e, 0, h + e, 'paint'), box_('fr3', -T - 1., 1.2, p0 + 1.4, p1 - 1.4, h - 1.4, h + e, 'paint'), box_('leaf_', -T, -T + 4., p0 + 1.6, p1 - 1.6, .8, h - 1.7, 'paint')]
    for z0, z1 in ((18, 92), (104, 192)): objs.append(box_('dp', -T + 3.9, -T + 4.4, p0 + 12, p1 - 12, z0, z1, 'paint', .3))
    hb, s = (p1 - 7.5, -1) if wall == 'S' else (p0 + 7.5, 1)
    objs += [lathe('hr', [(2.6, 0), (2.6, .7), (1.1, 1.), (1.1, 4.6)], f(-T + 4., hb, 100), out, 'chrome'), rod('hh', f(-T + 8.2, hb - .6 * s, 100), f(-T + 8.2, hb + 11.5 * s, 100), .95, 'chrome')]


def room():
    g = G.WINDOW; h, e = G.DOOR['h'], G.DOOR['frame']; wx0, wx1, wz0, wz1 = g['x'] - g['w'] / 2, g['x'] + g['w'] / 2, g['z'], min(TOPZ - .01, g['z'] + g['h'])
    cube('floor', 0, W, G.GY - 1.5, L, -10, 0, 'floor'); cube('wet', 0, W, 0, G.GY - 1.5, -12, -G.SH['drop'], 'wet'); cube('step', 0, W, G.GY - 1.5, G.GY + 1.6, -5, .06, 'sill', .05)
    LEFTW.append(cube('left', -T, 0, -T, END, -12, TOPZ, 'wall_l'))
    TOPW.extend([cube('t1', 0, W, -T, 0, -12, wz0, 'wall_t'), cube('t2', 0, wx0, -T, 0, wz0, wz1, 'wall_t'), cube('t3', wx1, W, -T, 0, wz0, wz1, 'wall_t')])
    if TOPZ > wz1 + .1: TOPW.append(cube('t4', 0, W, -T, 0, wz1, TOPZ, 'wall_t'))
    window()
    def holed(objs, box4, mat, on):      # جدار فيه فتحة باب إذا كان الباب عليه
        lo, hi, mk = box4
        if not on: objs.append(mk(lo, hi, -10, TOPZ)); return
        a, b = DR['p0'] - e + .01, DR['p1'] + e - .01
        for u, v, z0, z1 in ((lo, a, -10, TOPZ), (b, hi, -10, TOPZ), (a, b, h + e - .01, TOPZ), (a, b, -10, 0)):
            if v - u > .2: o = mk(u, v, z0, z1); objs.append(o)
        door(objs, DR['wall'], DR['p0'], DR['p1'])
    holed(RIGHTW, (-T, END, lambda u, v, z0, z1: cube('right', W, W + T, u, v, z0, z1, 'wall_r')), 'wall_r', DR['wall'] == 'R')
    holed(SOUTHW, (0, W, lambda u, v, z0, z1: cube('south', u, v, L, L + T, z0, z1, 'wall_s')), 'wall_s', DR['wall'] == 'S')
    towel(RIGHTW)
    CEIL.append(cube('ceil', -T, W + T, -T, L + T, H, H + 6, 'paint'))
    for y in LAMPS: CEIL.extend([lathe('dl', [(4.6, 0), (4.6, .3), (3.8, .5)], P(W / 2, y, H), (0, 0, -1), 'paint'), lathe('dle', [(3.5, 0), (3.5, .56)], P(W / 2, y, H), (0, 0, -1), 'lamp')])


LAMPS = (38., 108., 178.)
shower(); drain(); screen(); (hung if MD == 'a' else toilet)(); basin(); shattaf(); paper(); room()


def kerbs():
    """الجدران المقطوعة في صورة hero: الجدار الأيمن بلك مجوّف كما يُبنى، ووجهه الداخلي لياسة وبلاط، وجدار الباب رمادي."""
    k, e, web = 5., G.DOOR['frame'], 2.6; x0, x1 = W + G.FIN, W + G.FIN + G.BLOCK; on = DR['wall'] == 'R'; gap = (DR['p0'] - e, DR['p1'] + e)
    for a, b in ([(-T, gap[0]), (gap[1], L + T)] if on else [(-T, L + T)]):
        cube('fin', W + .02, x0 - .02, max(a, 0), min(b, L), -10, k, 'paint'); y = a
        while y < b - 1:
            y2 = min(y + 39., b); n = max(1, round((y2 - y) / 13)); cell = (y2 - y - web) / n
            for u in (x0, x1 - 2.4): cube('blk', u, u + 2.4, y, y2, -10, k, 'block')
            for i in range(n + 1): cube('web', x0 + 2.41, x1 - 2.41, y + i * cell, y + i * cell + web, -10, k, 'block')
            cube('cell', x0 + 2.42, x1 - 2.42, y + .1, y2 - .1, -9.9, -3., 'dark')
            if y2 < b - 1: cube('mor', x0 + .3, x1 - .3, y2 + .01, y2 + .99, -9.9, k - .3, 'mortar')
            y = y2 + 1.
    if on: cube('still', W + .02, W + T, gap[0], gap[1], -10, 0, 'sill'); cube('k2', .02, W + G.FIN - .04, L + .02, L + T, -10, k, 'cut')
    else: cube('k2', .02, gap[0], L + .02, L + T, -10, k, 'cut'); cube('k4', gap[0], min(gap[1], W + G.FIN) - .04, L + .02, L + T, -10, 0, 'sill')


def light_inside(k=1.):
    for y in LAMPS:
        ld = bpy.data.lights.new('sp', 'AREA'); ld.shape = 'DISK'; ld.size = .16; ld.energy = 2.0 * k; ld.color = (1., .95, .89)
        o = bpy.data.objects.new('sp', ld); S.collection.objects.link(o); o.location = P(W / 2, y, H - 1.5); o.visible_camera = False
    area('soft', P(W / 2, L / 2, H - 2), P(W / 2, L / 2, 0), .6, 1.7, 6.5 * k, (1., .975, .95))


asp, film, ev = 1., False, -.25
if VIEW == 'hero':
    ghost(RIGHTW + SOUTHW); hide(CEIL); kerbs(); film, ev = True, -.45
    for o in LEFTW + TOPW:           # رأس الجدار المقطوع وطرفه بلون غامق
        ci = len(o.data.materials); o.data.materials.append(M['cut'])
        for f in o.data.polygons:
            n, q = f.normal, f.center
            inside = (n.x > .9 and abs(q.x) < .002) if o in LEFTW else (n.y < -.9 and abs(q.y) < .002) or abs(q.x * 100 - W / 2) < g_w if (g_w := G.WINDOW['w'] / 2 + .1) else False
            if not inside: f.material_index = ci
    world((1., 1., 1.), .50); area('key', (3.2, -3.6, 4.8), (.4, -1.0, .5), 1.6, 1.6, 190., (1., .985, .96)); area('fill', (1.2, -6., 2.8), (.4, -1., .6), 3., 2., 26., (.96, .98, 1.))
    az, el, r = math.radians(float(os.environ.get('AZ', 34))), math.radians(float(os.environ.get('EL', 36))), 7.2; c = Vector((.40, -1.10, .80))
    camera(c + Vector((r * math.cos(el) * math.cos(az), -r * math.cos(el) * math.sin(az), r * math.sin(el))), c, 66.)
elif VIEW == 'door':
    if MD == 'a': hid, cam, look, lens = SOUTHW, P(48, L + 74, 168), P(40, 70, 62), 17.; faces = ((-T, 0, L), (W, W + T, L)); axis = 'S'
    else: hid, cam, look, lens = RIGHTW, P(W + 96, 128, 160), P(0, 116, 92), 15.; axis = 'R'
    for o in hid: o.visible_camera = False
    ghost([o for o in hid if o.name.startswith(('fr1', 'fr2', 'fr3', 'leaf_', 'dp', 'hr', 'hh'))])
    sec = [(-T, 0, L + .02, L + .6, -10, H), (W, W + T, L + .02, L + .6, -10, H), (0, W, L + .02, L + .6, -10, 0)] if axis == 'S' else [(W + .02, W + .6, -T, 0, -12, H), (W + .02, W + .6, L, L + T, -12, H), (W + .02, W + .6, 0, L, -12, 0)]
    for a in sec:                    # مقطع الجدران والأرضية بلون واحد
        o = cube('sec', *a, glow('cutface', (.17, .18, .185), 1.)); o.visible_diffuse = o.visible_glossy = o.visible_shadow = o.visible_transmission = False
    world((1., 1., 1.), .25); light_inside(1.); film = True; asp = 1.28 if MD == 'a' else .92; camera(cam, look, lens)
elif VIEW == 'plan':
    hide(CEIL + SOUTHW + RIGHTW + LEFTW); world((1., 1., 1.), .75); asp, ev = L / W, -.35; area('key', (-1.3, .9, 4.2), (.42, -1.1, .3), 1.6, 1.6, 140.)
    camera((W * .005, -L * .005, 6.), (W * .005, -L * .005, 0), ortho=max(W, L) * .01); S.camera.rotation_euler = (0, 0, 0)
elif VIEW == 'pano':
    world((1., 1., 1.), .3); light_inside(1.2); asp = .5; e = G.EYE[MD]
    o = camera(P(*e), P(e[0], 0, e[2]), 20.); o.data.type = 'PANO'; o.data.panorama_type = 'EQUIRECTANGULAR'

if OUT.endswith('.json'):
    S.render.resolution_x = PX; S.render.resolution_y = round(PX * asp); json.dump(project(json.load(sys.stdin)), open(OUT, 'w'), indent=0); sys.exit()
render(OUT, PX, asp, SPP, ev, film)
