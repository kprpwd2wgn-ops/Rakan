"""مجسّم الحمام الثاني من مقاسات geom.py، وصوره (Blender / Cycles).

python scene.py <منظر>[:لون] <ملف الصورة> [العرض بالبكسل] [العينات]
الألوان: w أبيض رخامي · b بيج دافئ · g رمادي هادئ
المناظر: door من الباب · in من المروش إلى الباب · hero من فوق بزاوية · long المقطع الطولي (جدار الشباكين كله) · plan من فوق تمامًا · pano صورة 360 · wall وfloor وwood وmetal صور قريبة للخامات
يحتاج بيئة فيها: bpy==5.2.6 shapely numpy pillow
"""
import json, math, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geom as G
from kit import *                        # أولًا: يحمّل bpy ومعه mathutils

W, L, H = G.W, G.L, G.H
VIEW, _, PAL = (sys.argv[1] if len(sys.argv) > 1 else 'door').partition(':')
PAL = PAL or 'w'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/out.png'
PX = int(sys.argv[3]) if len(sys.argv) > 3 else 480
SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 32
OPEN = VIEW in ('hero', 'plan')          # بلا سقف: إضاءة من فوق
T = 15.                                  # سماكة الجدران في الرسم

# ---------------------------------------------------------------- الألوان
C = dict(
    w=dict(wall=dict(base=.90, vein=(.58, .595, .62), veins=1., rough=.12, groutc=.70), floor=dict(base=(.66, .66, .665), vein=(.50, .505, .52), veins=.8, rough=.34, groutc=.42),
           shower=dict(base=(.62, .62, .625), vein=(.48, .485, .50), veins=.9, rough=.42, groutc=.44), slab=dict(base=.90, veins=.5),
           metal=('chrome', (.86, .87, .88), .07), wood=('#CDA678', '#A67C50'), towel='#E9ECEC', mat='#D5DBDC', bottle='#6E7F80'),
    b=dict(wall=dict(base='#EAE2D6', vein='#D2C3AE', veins=1.1, rough=.30, groutc='#CFC4B3', kind='stone', vary=.03), floor=dict(base='#D8CCBA', vein='#BBA88E', veins=1.05, rough=.42, groutc='#A99C89', kind='stone', vary=.04),
           shower=dict(base='#D0C2AE', vein='#B29F86', veins=1.05, rough=.5, groutc='#9F907B', kind='stone', vary=.06), slab=dict(base='#F0E8DB', vein='#D8C8AE', veins=.8, kind='stone'),
           metal=('brushed', '#C9A163', .25), wood=('#A47C57', '#704D33'), towel='#F1EADF', mat='#CDBB9F', bottle='#7A4A2A'),
    g=dict(wall=dict(base='#D9D8D4', vein='#B7B6B2', veins=.95, rough=.38, groutc='#B4B3AF', kind='stone', vary=.03), floor=dict(base='#A6A5A1', vein='#84837F', veins=1.05, rough=.46, groutc='#7A7975', kind='stone', vary=.05),
           shower=dict(base='#9C9B97', vein='#7B7A76', veins=1.05, rough=.52, groutc='#73726E', kind='stone', vary=.07), slab=dict(base='#F2F1EE', vein='#D6D5D1', veins=.5, kind='stone'),
           metal=('black', '#1A1A1B', .38), wood=('#C79C6B', '#9B6F43'), towel='#F0EFEC', mat='#8B8A86', bottle='#30302F'),
)[PAL]
mt = C['metal']
M.update(
    ceramic=plain('ceramic', .88, .06, Coat_Weight=.5, Coat_Roughness=.03),
    paint=plain('paint', .86, .6), door=plain('door', .84, .38), frame=plain('frame', .86, .32),
    cut=plain('cut', .30, .8),
    metal=plain('metal', mt[1], mt[2], 1.) if mt[0] == 'chrome' else brushed('metal', mt[1], mt[2]) if mt[0] == 'brushed' else plain('metal', mt[1], mt[2], .0, Coat_Weight=.15),
    steel=plain('steel', (.62, .63, .65), .28, 1.), dark=plain('dark', .03, .5),
    mirror=plain('mirror', (.92, .94, .94), .0, 1.), rubber=plain('rubber', .55, .5),
    towel=plain('towel', C['towel'], .95, Sheen_Weight=.6), mat=plain('mat', C['mat'], .97, Sheen_Weight=.7), paper=plain('paper', .90, .9),
    leaf=plain('leaf', (.09, .24, .08), .45), pot=plain('pot', .82, .5), bottle=plain('bottle', C['bottle'], .22), bottle2=plain('bottle2', .80, .3),
    wood=wood('wood', *C['wood']), gap=plain('gap', .04, .7),
    glass=pane_glass('glass'), rim=plain('rim', (.36, .66, .58), .12, Transmission_Weight=.35),
    slab=tile('slab', 9., 9., -4.5, -4.5, rough=.12, seed=7., **C['slab']),
    wall_r=tile('wall_r', .60, 1.20, 0., 0., seed=2., **C['wall']), wall_l=tile('wall_l', .60, 1.20, 0., 0., seed=3., **C['wall']),
    wall_t=tile('wall_t', .60, 1.20, G.TILE['x0'] * .01, 0., seed=1., **C['wall']), wall_f=tile('wall_f', .60, 1.20, G.TILE['x0'] * .01, 0., seed=4., **C['wall']),
    floor=tile('floor', .60, .60, G.TILE['x0'] * .01, G.GLASS['y'] * .01, grout=.0025, seed=5., **C['floor']),
    sfloor=tile('sfloor', .10, .10, G.TILE['x0'] * .01, 0., grout=.003, seed=6., **C['shower']),
    led=glow('led', (1., .87, .70), 5.), lamp=glow('lamp', (1., .94, .86), 6.),
    frost=glow('frost', (.86, .94, 1.), {'hero': 1.5, 'long': 2.4, 'door': 2.4}.get(VIEW, 2.4)),
)
FRONT, LEFT, RIGHT, FAR, CEIL, FLOOR = [], [], [], [], [], []


# ---------------------------------------------------------------- الجدران والأرضية
def holes(name, axis, a0, a1, d0, d1, z0, z1, cuts, mat):
    """جدار من قطع متلاصقة حول فتحات مستطيلة cuts = [(من، إلى، أسفل، أعلى)…]. axis: 'y' جدار على امتداد y، و'x' على امتداد x."""
    def put(a, b, z, zz):
        if b - a > .01 and zz - z > .01: out.append(cube(name, *((d0, d1, a, b) if axis == 'y' else (a, b, d0, d1)), z, zz, mat))
    out = []; cuts = sorted(cuts)
    if not cuts: put(a0, a1, z0, z1); return out
    lo, hi = cuts[0][2], cuts[0][3]; put(a0, a1, z0, lo); put(a0, a1, hi, z1); p = a0
    for a, b, _, _ in cuts: put(p, a, lo, hi); p = b
    put(p, a1, lo, hi); return out


def windows():
    for w in G.WINDOWS:
        a, b, z0, z1 = w['y0'], w['y1'], w['z'], w['z'] + w['h']; o = []
        def bar(y0, y1, z, zz, x0, x1, m='frame', bv=.25): o.append(cube('win', W + x0, W + x1, y0, y1, z, zz, m, bv))
        for f, x0, x1, k in ((4.2, 7., 12.5, 0), (4.0, 5.6, 9.6, 3.4)):      # الحلق ثم الدرفة
            bar(a + k, a + k + f, z0 + k, z1 - k, x0, x1); bar(b - k - f, b - k, z0 + k, z1 - k, x0, x1)
            bar(a + k + f - .3, b - k - f + .3, z0 + k, z0 + k + f, x0 + .02, x1 - .02); bar(a + k + f - .3, b - k - f + .3, z1 - k - f, z1 - k, x0 + .02, x1 - .02)
        bar(a + 7, b - 7, z0 + 7, z1 - 7, 8., 8.6, 'frost', 0)
        o.append(cube('sill', W - 2.4, W + 8., a - 1.6, b + 1.6, z0 - 2.2, z0 + .02, 'slab', .3))
        y = b - 5.4; zc = (z0 + z1) / 2
        o += [cube('wh', W + 4.4, W + 5.7, y - 1.3, y + 1.3, zc - 3.2, zc + 3.2, 'frame', .4), rod('wh', P(W + 5., y, zc), P(W + 2.6, y, zc), .75, 'metal'), rod('wh', P(W + 2.8, y, zc + .8), P(W + 2.8, y, zc - 10.5), .72, 'metal')]
        RIGHT.extend(o)
        if not OPEN:                     # ضوء النهار الداخل من الزجاج المصنفر
            area('day', P(W + 5., w['c'], zc), P(W - 100, w['c'], zc - 70), .48, .42, 9., (.88, .95, 1.), gloss=False)


def room():
    HH = 215. if VIEW == 'hero' else H
    z0 = -12.
    RIGHT.extend(holes('right', 'y', -T, L + (0 if VIEW in ('hero', 'door') else T), W, W + T, z0, HH, [(w['y0'], w['y1'], w['z'], w['z'] + w['h']) for w in G.WINDOWS], 'wall_r')); windows()
    n = G.NICHE
    FAR.extend(holes('far', 'x', 0 if VIEW in ('hero', 'long') else -T, W, -T, 0, z0, HH, [(n['x0'], n['x1'], n['z0'], n['z1'])], 'wall_t'))
    FAR.append(cube('nback', n['x0'] - 1, n['x1'] + 1, -n['d'] - 1, -n['d'], n['z0'] - 1, n['z1'] + 1, 'wall_t'))
    FAR.append(cube('nsill', n['x0'] + .02, n['x1'] - .02, -n['d'], .3, n['z0'] - .02, n['z0'] + .9, 'slab', .15))
    FAR.append(cube('nled', n['x0'] + 1.5, n['x1'] - 1.5, -n['d'] + .4, -n['d'] + 1.2, n['z1'] - 1., n['z1'] - .1, 'led'))
    LEFT.extend(holes('left', 'y', 0 if VIEW != 'pano' else -T, L, -T, 0, z0, HH, [], 'wall_l'))
    d = G.DOOR; a, b = d['x'], d['x'] + d['w']
    FRONT.extend([cube('f1', 0 if VIEW == 'long' else -T, a, L, L + T, z0, HH, 'wall_f'), cube('f2', b, W, L, L + T, z0, HH, 'wall_f'), cube('f3', a, b, L, L + T, d['h'], HH, 'wall_f'), cube('sill', a, b, L, L + T, z0, 0, 'slab')])
    # الباب يفتح للداخل ومفصلاته عند الجدار الأيسر: الدرفة على وجه الجدار الداخلي
    FRONT.extend([cube('fr', a - 4.6, a + 2, L - 1.4, L + T + 1, 0, d['h'] + 5, 'door', .2), cube('fr', b - 2, b + 5, L - 1.4, L + T + 1, 0, d['h'] + 5, 'door', .2), cube('fr', a + 2, b - 2, L - 1.4, L + T + 1, d['h'] - 2, d['h'] + 5, 'door', .2),
                  cube('leaf_', a + 2.2, b - 2.2, L + .6, L + 4.6, .8, d['h'] - 2.3, 'door', .2)])
    for zz in (30., 72., 114., 156.): FRONT.append(cube('line', a + 11, b - 11, L + .5, L + .8, zz, zz + .5, 'gap'))
    hx = b - 8.5
    FRONT.extend([lathe('hr', [(2.6, 0), (2.6, .7), (1.1, 1.), (1.1, 4.6)], P(hx, L + .6, 100), (0, 1, 0), 'metal'), rod('hh', P(hx + .6, L - 3.6, 100), P(hx - 11.5, L - 3.6, 100), .95, 'metal'),
                  lathe('hk', [(2.4, 0), (2.4, .6), (1.2, .8), (1.2, 1.6)], P(hx, L + .6, 88), (0, 1, 0), 'metal')])
    # الأرضية، وأرضية المروش تميل إلى الصفاية
    gy, dp, dy = G.GLASS['y'], G.GLASS['y'] * G.SLOPE / 100, G.DRAIN['y']
    FLOOR.append(cube('floor', 0, W, gy, L, z0, 0, 'floor'))
    def z(y): return -dp * min(1., (gy - y) / (gy - dy - 4))
    FLOOR.append(extrude('sfloor', [(gy, 0.), (dy + 4, -dp), (0., -dp), (0., z0), (gy, z0)], lambda y, zz: P(0, y, zz), lambda y, zz: P(W, y, zz), 'sfloor'))
    FLOOR.append(cube('strip', 0, W, gy - .1, gy + 1.1, -1, .25, 'metal' if PAL != 'w' else 'steel', .1))
    g = G.DRAIN
    FLOOR.append(cube('drain', g['x0'], g['x1'], dy - g['w'] / 2, dy + g['w'] / 2, -dp - 1, -dp + .3, 'metal' if PAL != 'w' else 'steel', .12))
    for i in range(2): FLOOR.append(cube('slot', g['x0'] + 1, g['x1'] - 1, dy - 2.4 + i * 3.9, dy - 1.5 + i * 3.9, -dp + .28, -dp + .34, 'dark'))
    f = G.FLOOR_DRAIN; x, y, s = f['x'], f['y'], f['s'] / 2
    FLOOR.append(cube('gr', x - s, x + s, y - s, y + s, 0, .22, 'steel', .1))
    for i in range(6): FLOOR.append(cube('gs', x - 3.6, x + 3.6, y - 3.7 + i * 1.4, y - 3.1 + i * 1.4, .2, .26, 'dark'))
    # السقف: إنارة غائرة ومروحة شفط
    CEIL.append(cube('ceil', 0 if VIEW == 'long' else -T, W + T, -T, L + T, H, H + 6, 'paint'))
    for x, y in LAMPS: CEIL.extend([lathe('dl', [(4.6, 0), (4.6, .3), (3.8, .5)], P(x, y, H), (0, 0, -1), 'paint'), lathe('dle', [(3.5, 0), (3.5, .56)], P(x, y, H), (0, 0, -1), 'lamp')])
    CEIL.append(cube('fan', 68, 92, 208, 232, H - 1.4, H, 'paint', .4))
    for i in range(7): CEIL.append(cube('fs', 71, 89, 212 + i * 2.6, 213.1 + i * 2.6, H - 1.5, H - 1.35, 'dark'))


LAMPS = ((52, 62), (110, 62), (52, 168), (110, 168), (52, 262), (110, 262), (52, 345), (110, 345))


# ---------------------------------------------------------------- المروش والحاجز الزجاجي
def shower():
    g = G.GLASS; gy = g['y']
    o = cube('glass', g['x'], W - 1.2, gy, gy + g['t'], .9, g['h'], 'glass'); o.data.materials.append(M['rim'])
    for f in o.data.polygons:
        if abs(f.normal.y) < .5: f.material_index = 1
    cube('gch', W - 2.2, W, gy - .9, gy + 1.9, 0, g['h'], 'metal', .15); cube('gfl', g['x'], W - 2., gy - .5, gy + 1.5, 0.2, 1.6, 'metal', .15)
    bz = g['h'] - 2.4                                   # قضيب التثبيت من أعلى الزجاج إلى الجدار الأيسر
    rod('bar', P(.8 if VIEW == 'long' else 0, gy + .5, bz), P(g['x'] + 6, gy + .5, bz), .85, 'metal'); cube('bcl', g['x'] + 1.2, g['x'] + 6.4, gy - 1.3, gy + 2.3, bz - 1.8, bz + 1.8, 'metal', .3)
    LEFT.append(lathe('bfl', [(2.6, 0), (2.6, .8), (1.4, 1.2)], P(0, gy + .5, bz), (1, 0, 0), 'metal'))
    x, k, z = G.HEAD['x'], 6.6, G.MIXER_Z
    for s in (-7.5, 7.5): lathe('ros', [(3.3, 0), (3.3, .5), (2.2, 1.3), (1.5, 1.5), (1.5, k)], P(x + s, 0, z), (0, -1, 0), 'metal')
    rod('mix', P(x - 13.2, k, z), P(x + 13.2, k, z), 2.25, 'metal', .4)
    for s in (-1, 1): lathe('kn', [(2.1, 0), (2.75, .25), (2.75, 4.0), (2.35, 4.5)], P(x + s * 13.5, k, z), (s, 0, 0), 'metal'); rod('knl', P(x + s * 15.6, k, z + 2.6), P(x + s * 15.6, k, z + 4.), .35, 'metal')
    top = G.HEAD['z'] + 6.; ah = G.HEAD['arm']
    tube('riser', [P(x, k, z + 1.5), P(x, k, z + 40), P(x, k, top - 12), P(x, k + .6, top - 5), P(x, k + 3.6, top - .8), P(x, k + 9, top), P(x, ah - 8, top), P(x, ah - 2.6, top - .3), P(x, ah, top - 2.4), P(x, ah, top - 5.)], 1.05, 'metal')
    lathe('brk', [(2.2, 0), (2.2, .6), (.9, .9), (.9, k)], P(x, 0, 188), (0, -1, 0), 'metal'); lathe('brk', [(1.7, 0), (1.7, 3.)], P(x, k, 186.5), (0, 0, 1), 'metal')
    r = G.HEAD['d'] / 2; lathe('head', [(1.6, 2.2), (1.9, 1.1), (r - 1., .8), (r, .5), (r, .1), (r - .3, 0)], P(x, ah, G.HEAD['z']), (0, 0, 1), 'metal', 96)
    lathe('heads', [(r - 1.2, 0), (r - 1.2, .1)], P(x, ah, G.HEAD['z'] - .1), (0, 0, 1), 'rubber', 64)
    hz = G.HAND_Z                                        # الدش اليدوي على الماسورة
    lathe('sl', [(1.8, 0), (1.95, .2), (1.95, 4.6), (1.8, 4.8)], P(x, k, hz - 2.4), (0, 0, 1), 'metal'); rod('slh', P(x, k, hz), P(x, k + 4.6, hz + .4), 1.25, 'metal')
    a, b = Vector(P(x, k + 3.6, hz - 5.)), Vector(P(x, k + 8.6, hz + 13.)); rod('hs', a, b, 1.15, 'metal')
    lathe('hsh', [(1.2, 0), (4.6, .9), (4.9, 1.7), (4.6, 2.2)], b + Vector((0, .008, .012)), (0, -1., -.38), 'metal'); lathe('hsf', [(4.2, 0), (4.2, .12)], b + Vector((0, .008, .012)) + Vector((0, -1., -.38)).normalized() * .0215, (0, -1., -.38), 'rubber')
    tube('hose', [a, P(x + .6, k + 3.0, hz - 14), P(x + 3.4, k + 3.2, hz - 36), P(x + 6.8, k + 3.4, hz - 62), P(x + 7.8, k + 3.2, hz - 80), P(x + 5.6, k + 2.8, hz - 90), P(x + 2.4, k + 1.8, hz - 84), P(x + .6, k + .6, hz - 66), P(x + .2, k, z - 2.2)], .68, 'metal')
    # في الرف: عبوات
    n = G.NICHE; zz = n['z0'] + .9
    for px, rr, hh, m in ((12, 3.1, 15., 'bottle'), (20.5, 3.1, 15., 'bottle'), (30, 2.7, 11.5, 'bottle2')):
        c = P(n['x0'] + px, -4.6, zz); lathe('bt', [(rr - .3, 0), (rr, .3), (rr, hh - 1.6), (rr - .9, hh - .4), (1.1, hh), (1.1, hh + 1.4)], c, (0, 0, 1), m)
        lathe('btc', [(1.25, 0), (1.25, 1.2), (.5, 1.4), (.5, 3.2)], c + Vector((0, 0, (hh + 1.2) * .01)), (0, 0, 1), 'metal'); rod('btp', c + Vector((-.004, 0, (hh + 4.2) * .01)), c + Vector((.034, 0, (hh + 4.) * .01)), .42, 'metal')


# ---------------------------------------------------------------- المغسلة والخزانة والمرآة (u بُعد عن جدار الشباكين، v يمين ويسار من وسط المغسلة)
def vanity():
    B = G.BASIN; c, hw, d, z = B['c'], B['w'] / 2, B['d'], B['rim']; xf = lambda u, v, zz: P(W - u, c + v, zz)
    def R(u0, u1, h, r): return rnd(sbox(u0, -h, u1, h), r)
    b = z - B['h']; CN = (26.5, 0.)
    lv = [(R(0, d - .3, hw - .3, .8), b), (R(0, d, hw, .9), b + .3), (R(0, d, hw, .9), z - .5)]
    lv += [(R(0, d, hw, .9).buffer(-.5 * (1 - math.cos(a))), z - .5 * (1 - math.sin(a))) for a in np.linspace(.3, math.pi / 2, 4)]
    q = R(13., d - 4.6, 29., 5.)
    lv += [(q.buffer(-.9 * math.sin(a)), z - .9 * (1 - math.cos(a))) for a in np.linspace(0, math.radians(82), 6)]
    lv += [(q.buffer(-1.3), z - 4.), (q.buffer(-1.9), z - 8.), (q.buffer(-3.0), z - 10.2), (q.buffer(-5.), z - 11.4), (q.buffer(-7.8), z - 11.8)]
    loft('basin', lv, 'ceramic', CN, 720, xf=xf)
    lathe('bdr', [(2.2, 0), (2.2, .3), (1.7, .5), (.2, .5)], xf(CN[0], 0, z - 11.8), (0, 0, 1), 'metal'); lathe('ovf', [(1.3, 0), (1.3, .25), (.9, .3)], xf(14.6, 0, z - 4.4), (-1, 0, .1), 'metal')
    # الخلاط
    f = xf(7.4, 0, z)
    lathe('fb', [(2.5, 0), (2.5, .4), (2.0, .6), (2.0, 12.4), (1.8, 12.8)], f, (0, 0, 1), 'metal')
    tube('fs', [xf(7.4, 0, z + 8.8), xf(12, 0, z + 9.8), xf(17.5, 0, z + 9.6), xf(20.4, 0, z + 8.2), xf(20.9, 0, z + 7.)], 1.1, 'metal')
    lathe('fk', [(2., 0), (2., 1.7), (1.6, 2.1)], xf(7.4, 0, z + 12.9), (0, 0, 1), 'metal'); rod('fl', xf(7.4, 0, z + 14.), xf(7.4 + 6.6, 0, z + 15.6), .45, 'metal')
    # خزانة معلّقة بدرجين، والمقبض فراغ غاطس فوق كل درج
    k, cz, ct = .4, B['cab'], b; x0, x1, y0, y1 = W - d + 1.2, W - .02, B['y0'] + k, B['y1'] - k; mid = (cz + ct) / 2
    cube('cs1', x0 + 2, x1, y0, y0 + 1.8, cz, ct - .05, 'wood', .08); cube('cs2', x0 + 2, x1, y1 - 1.8, y1, cz, ct - .05, 'wood', .08); cube('cb', x0 + 2, x1, y0 + 1.8, y1 - 1.8, cz, cz + 1.8, 'wood'); cube('ci', x0 + 3.2, x0 + 3.8, y0 + 1.8, y1 - 1.8, cz + 1.8, ct - .1, 'gap')
    for a, e in ((cz, mid - 1.8), (mid, ct - 1.9)): cube('dr', x0, x0 + 2.0, y0, y1, a, e, 'wood', .12)
    # على المغسلة: صابونة ونبتة
    s = xf(9., -36., z); lathe('soap', [(3.0, 0), (3.2, .3), (3.2, 10.5), (2.5, 11.8), (1.1, 12.2), (1.1, 13.4)], s, (0, 0, 1), 'bottle2'); lathe('sop', [(1.2, 0), (1.2, 1.1), (.45, 1.3), (.45, 3.4)], s + Vector((0, 0, .132)), (0, 0, 1), 'metal'); rod('sopn', s + Vector((.004, 0, .163)), s + Vector((-.036, 0, .161)), .42, 'metal')
    plant(xf(9.5, 36.5, z), 13)
    # المرآة: لوح مدوّر الأركان خلفه ضوء
    mr = G.MIRROR; h0, h1 = mr['bottom'], mr['bottom'] + mr['h']
    def board(nm, k, u0, u1, mat, r):
        p = rnd(sbox(c - mr['w'] / 2 + k, h0 + k, c + mr['w'] / 2 - k, h1 - k), r); return extrude(nm, list(p.exterior.coords)[:-1], lambda y, zz: P(W - u0, y, zz), lambda y, zz: P(W - u1, y, zz), mat, angle=30)
    board('halo', 3.4, .3, 2.2, 'led', 6.); board('mframe', 0, 2.2, 3.3, 'metal' if PAL != 'w' else 'frame', 8.); board('mirror', .5, 3.25, 3.45, 'mirror', 7.5)


# ---------------------------------------------------------------- الكرسي والشطاف وحامل المناديل
def Dshape(u0, u1, hw, a, r=2.5):
    t = np.linspace(-math.pi / 2, math.pi / 2, 60)
    return rnd(Polygon([(u0, -hw)] + [(u1 - a + a * math.cos(k), hw * math.sin(k)) for k in t] + [(u0, hw)]), r)


def toilet():
    q = G.WC; c = q['c']; xf = lambda u, v, z: P(W - u, c + v, z); CN = (28., 0.); D = q['d']; hw = q['w'] / 2
    lv = [(Dshape(2, D - 13, 12.6, 17), 0), (Dshape(2, D - 13, 12.6, 17), 1.), (Dshape(2, D - 12.4, 12.8, 17), 8), (Dshape(2, D - 9.5, 13.8, 19), 18),
          (Dshape(2, D - 5.8, 15.6, 23), 27), (Dshape(2, D - 2.8, 17., 26), 33), (Dshape(2, D - 1.4, 17.6, 27.5), 37), (Dshape(2, D - 1.2, 17.7, 27.8), 39.), (Dshape(2, D - 1.6, 17.3, 27.5), 39.6)]
    loft('bowl', lv, 'ceramic', CN, 240, xf=xf)
    st = q['seat']
    def slab(name, u0, u1, h, a, z0, z1, r):
        s = Dshape(u0, u1, h, a, 3.)
        loft(name, [(s.buffer(-r * (1 - math.sin(k))), z0 + r * (1 - math.cos(k))) for k in np.linspace(0, math.pi / 2, 6)] + [(s.buffer(-r * (1 - math.cos(k))), z1 - r * (1 - math.sin(k))) for k in np.linspace(0, math.pi / 2, 8)], 'ceramic', CN, 240, xf=xf)
    slab('seat', 19., D, hw, 28, 39.8, st, .7); slab('lid', 18.4, D, hw, 28, st + .15, st + 2.4, 1.)
    td, tz = q['tank_d'], q['tank']
    prism('tank', rnd(sbox(W - td + .5, c - hw + .5, W - .3, c + hw - .5), 2.6), 34, tz - 2.6, 'ceramic', .3); prism('tanklid', rnd(sbox(W - td, c - hw, W - .2, c + hw), 2.8), tz - 2.4, tz, 'ceramic', .7, seg=5)
    lathe('flush', [(2.5, 0), (2.5, .35), (2.2, .55), (.3, .55)], P(W - td / 2, c, tz), (0, 0, 1), 'metal'); cube('fl2', W - td / 2 - 2.4, W - td / 2 + 2.4, c - .06, c + .06, tz + .5, tz + .62, 'dark')
    # الشطاف
    y, z, v = G.SHATTAF['y'], G.SHATTAF['h'], G.SHATTAF['valve']
    lathe('shp', [(2.5, 0), (2.5, .5), (1.9, .8)], P(W, y, z), (-1, 0, 0), 'metal')
    rod('sha', P(W - .5, y, z), P(W - 4.4, y, z), .9, 'metal'); lathe('shc', [(1.7, 0), (1.95, .2), (1.95, 2.6), (1.7, 2.8)], P(W - 5.4, y, z - 1.4), (0, 0, 1), 'metal')
    rod('shb', P(W - 5.4, y, z - 3.6), P(W - 6.4, y, z + 8.4), 1.15, 'metal'); lathe('shh', [(1.3, 0), (2.0, .8), (2.1, 3.2), (1.8, 3.6)], P(W - 5.0, y, z + 9.6), (-1, 0, -.35), 'metal')
    tube('trig', [P(W - 6.6, y, z + 7.6), P(W - 8.3, y, z + 5.8), P(W - 8.0, y, z + 2.2)], .33, 'metal')
    lathe('vp', [(2.5, 0), (2.5, .5), (1.6, .8), (1.3, 3.2)], P(W, y + 2.6, v), (-1, 0, 0), 'metal'); lathe('vk', [(1.5, 0), (1.8, .3), (1.8, 2.), (1.4, 2.4)], P(W - 3.2, y + 2.6, v), (-1, 0, 0), 'metal'); rod('vo', P(W - 2.6, y + 2.6, v), P(W - 2.6, y + 2.6, v - 3.2), .85, 'metal')
    tube('hose2', [P(W - 5.4, y, z - 3.4), P(W - 5.3, y - .6, z - 14), P(W - 5.0, y - 2.4, z - 30), P(W - 4.8, y - 3.6, z - 44), P(W - 4.6, y - 2.4, z - 53), P(W - 4.0, y + .4, z - 55.5), P(W - 3.2, y + 2.4, z - 51), P(W - 2.6, y + 2.6, v - 3.0)], .62, 'steel' if PAL == 'w' else 'metal')
    # حامل المناديل
    y, z = G.PAPER['y'], G.PAPER['h']
    lathe('tpb', [(2.3, 0), (2.3, .5), (.8, .8), (.8, 7.)], P(W, y - 7.6, z), (-1, 0, 0), 'metal'); rod('tpr', P(W - 7., y - 8.2, z), P(W - 7., y + 6.6, z), .7, 'metal')
    lathe('tp', [(5.2, 0), (5.4, .2), (5.4, 9.8), (5.2, 10.), (2., 10.), (2., 0)], P(W - 7., y - 4.6, z - 1.2), (0, -1, 0), 'paper'); cube('tps', W - 12.45, W - 12.35, y - 4.6, y + 5.4, z - 13, z - 1.2, 'paper')


# ---------------------------------------------------------------- المناشف والسجادة
def linen():
    t = G.TOWEL; y0, y1, z = t['y0'], t['y1'], t['h']; o = [rod('tr', P(6.6, y0, z), P(6.6, y1, z), .8, 'metal')]
    o += [lathe('trb', [(2., 0), (2., .5), (.8, .8), (.8, 6.6)], P(0, y, z), (1, 0, 0), 'metal') for y in (y0 + 1.5, y1 - 1.5)]
    path = lambda dz: [(5.0, z - 40 + dz), (5.1, z - 26), (5.3, z - 8), (5.5, z + .2), (6.6, z + 1.4), (7.7, z + .2), (8.2, z - 8), (8.6, z - 30), (8.8, z - 58 + dz)]
    o += [cloth('towel', path(0), y0 + 6, y0 + 40, 'towel'), cloth('towel2', [(a, b if i < 7 else b + 22) for i, (a, b) in enumerate(path(0))], y0 + 43, y1 - 5, 'mat', .3)]
    LEFT.extend(o)
    if VIEW != 'floor': prism('rug', rnd(sbox(7, 127, 53, 192), 3), 0, 1.5, 'mat', .6, seg=4)


room(); shower(); vanity(); toilet(); linen()


# ---------------------------------------------------------------- الإضاءة والمناظر
def light_inside(k=1.):
    for x, y in LAMPS: area('sp', P(x, y, H - 1.5), P(x, y, 0), .13, 0, 2.0 * k, (1., .93, .85), disk=True)
    area('soft', P(W / 2, L / 2, H - 2), P(W / 2, L / 2, 0), 1.1, 3.2, 13. * k, (1., .97, .93), gloss=False)


def section(name, x0, x1, y0, y1, z0, z1):
    """وجه مقطوع بلون واحد، لا يؤثر في الإضاءة."""
    o = cube(name, x0, x1, y0, y1, z0, z1, 'cutface'); o.visible_diffuse = o.visible_glossy = o.visible_shadow = o.visible_transmission = False


M['cutface'] = glow('cutface', (.17, .18, .185), 1.)
if VIEW == 'long':                       # طرف قضيب الزجاج المقطوع بلون القضيب، وإلا عكس الجدار الخفي وظهر نقطة سوداء
    M['barcap'] = glow('barcap', dict(w=(.50, .52, .53), b=(.42, .24, .085), g=(.055, .055, .057))[PAL], 1.); b_ = P(0, G.GLASS['y'] + .5, G.GLASS['h'] - 2.4)
    o = rod('barcap', b_ + Vector((.007, 0, 0)), b_ + Vector((.0079, 0, 0)), .87, 'barcap'); o.visible_diffuse = o.visible_glossy = o.visible_shadow = o.visible_transmission = False
R = S.render; R.engine = 'CYCLES'; CY = S.cycles; asp = 1.
if os.environ.get('THREADS'): R.threads_mode = 'FIXED'; R.threads = int(os.environ['THREADS'])
if VIEW == 'door':                       # من جهة الباب، وجدار الباب لا تراه الكاميرا
    for o in FRONT: o.visible_camera = False
    hide([o for o in FRONT if o.name.startswith('fr')])
    section('sec', -T, 0, L + .02, L + .6, -12, H); section('sec', W, W + T, L + .02, L + .6, -12, H); section('sec', 0, W, L + .02, L + .6, -12, 0)
    world((1., 1., 1.), .15); light_inside(1.); asp = 1.25; R.film_transparent = True
    camera(P(50, 494, 152), P(101, 150, 90), 25.7)
elif VIEW == 'in':                       # من المروش إلى الباب
    world((1., 1., 1.), .0); light_inside(1.); asp = 1.25
    camera(P(20, 12, 168), P(98, 250, 72), 19.)
elif VIEW == 'long':                     # المقطع الطولي: الجدار الأيسر لا تراه الكاميرا
    for o in LEFT: o.visible_camera = False
    section('sec', -.6, -.02, -T, 0, -12, H + 6); section('sec', -.6, -.02, L, L + T, -12, H + 6); section('sec', -.6, -.02, 0, L, -12, 0); section('sec', -.6, -.02, 0, L, H, H + 6)
    world((1., 1., 1.), .15); light_inside(1.); asp = .70; R.film_transparent = True
    camera(P(-430, L / 2, 128), P(100, L / 2, 122), 36.)
elif VIEW == 'hero':                     # الجدار الأيسر وجدار الباب مقطوعان
    ghost(LEFT + FRONT); hide(CEIL)
    k, d = 5., G.DOOR
    g = .2                               # أبعد بمليمترين عن وجه الجدار الخفي، وإلا ظهر شريط أسود في المرآة
    cube('k1', -T, -g, -T, L + T, -12, k, 'cut'); cube('k2', -g, d['x'], L + g, L + T, -12, k, 'cut'); cube('k3', d['x'] + d['w'], W + T, L + g, L + T, -12, k, 'cut'); cube('k4', d['x'], d['x'] + d['w'], L, L + T, -12, 0, 'slab')
    for o in RIGHT + FAR:                # رأس الجدار المقطوع بلون غامق
        if o.name.split('.')[0] not in ('right', 'far'): continue
        o.data.materials.append(M['cut'])
        for f in o.data.polygons:
            n, q = f.normal, f.center
            if (n.z > .9 and q.z > 2.1) or q.y > T * .01 - .002 or q.x > (W + T) * .01 - .002 or (n.x < -.9 and q.x < .002) or (n.y < -.9 and q.y < -L * .01 + .002): f.material_index = 1
    world((1., 1., 1.), .50); area('key', (-2.2, -4.6, 5.4), (.8, -1.8, .5), 1.7, 1.7, 330., (1., .985, .96)); area('fill', (1.0, -7.6, 3.4), (.8, -1.8, .6), 3., 2., 45., (.96, .98, 1.))
    az, el, ds = math.radians(float(os.environ.get('AZ', -52))), math.radians(float(os.environ.get('EL', 36))), 9.6; tg = Vector((.80, -1.93, .62))
    camera(tg + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * ds, tg, 74.); R.film_transparent = True
elif VIEW == 'plan':
    hide(CEIL + FRONT + LEFT); world((1., 1., 1.), .75); asp = L / W
    area('key', (-1.6, .9, 5.2), (.75, -1.9, .3), 1.8, 1.8, 260.)
    camera((W * .005, -L * .005, 7.), (W * .005, -L * .005, 0), ortho=max(W, L) * .01); S.camera.rotation_euler = (0, 0, 0)
elif VIEW in ('wall', 'floor', 'wood', 'metal'):          # صور قريبة للخامات: من أين، وإلى أين، والعدسة
    world((1., 1., 1.), .0); light_inside(1.); q = G.BASIN
    a, b, f = dict(wall=(P(28, 128, 150), P(47, 0, 141), 53.), floor=(P(30, 190, 86), P(70, 108, 0), 36.), wood=(P(44, 268, 92), P(W - q['d'] + 6, q['y1'] - 16, 62), 42.), metal=(P(W - 74, q['c'] + 34, 122), P(W - 14, q['c'] - 1, 91), 50.))[VIEW]
    camera(a, b, f); S.camera.data.dof.use_dof = True; S.camera.data.dof.focus_distance = (Vector(b) - Vector(a)).length; S.camera.data.dof.aperture_fstop = dict(metal=5.6, wood=6.).get(VIEW, 8.)
elif VIEW == 'pano':
    world((1., 1., 1.), .0); light_inside(1.1); asp = .5
    o = camera(P(55, 232, 150), P(55, 0, 150), 20.); o.data.type = 'PANO'; o.data.panorama_type = 'EQUIRECTANGULAR'

R.resolution_x = PX; R.resolution_y = round(PX * asp); R.resolution_percentage = 100
CY.device = 'CPU'; CY.samples = SPP; CY.use_adaptive_sampling = True; CY.adaptive_threshold = .02 if SPP > 100 else .05
CY.max_bounces = 8; CY.diffuse_bounces = 4; CY.glossy_bounces = 5; CY.transmission_bounces = 5; CY.transparent_max_bounces = 12
CY.caustics_reflective = False; CY.caustics_refractive = False; CY.sample_clamp_indirect = 6.
CY.use_denoising = True; CY.denoiser = 'OPENIMAGEDENOISE'
if os.environ.get('BOUNCE'): CY.max_bounces = int(os.environ['BOUNCE']); CY.diffuse_bounces = min(4, CY.max_bounces)
S.view_settings.view_transform = os.environ.get('VT', 'Khronos PBR Neutral'); S.view_settings.exposure = float(os.environ.get('EV', dict(hero='-0.5', plan='-0.35').get(VIEW, '-0.32' if PAL == 'w' else '-0.1')))
S.view_settings.look = os.environ.get('LOOK', 'None')
R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA' if R.film_transparent else 'RGB'; R.image_settings.color_depth = '8'
R.filepath = OUT
if os.environ.get('CROP'):       # لفحص جزء من الصورة: يسار,أسفل,يمين,أعلى (من 0 إلى 1)
    R.use_border = R.use_crop_to_border = True
    R.border_min_x, R.border_min_y, R.border_max_x, R.border_max_y = map(float, os.environ['CROP'].split(','))
if OUT.endswith('.json'):        # مواضع نقاط القياس على الصورة، بلا تصيير: python scene.py hero anchors.json < points.json
    json.dump(project(json.load(sys.stdin)), open(OUT, 'w'), indent=0); sys.exit()
import time; t0 = time.time(); bpy.ops.render.render(write_still=True)
print('OK', OUT, round(time.time() - t0, 1), 's')
