"""نموذج الحمام ثلاثي الأبعاد من مقاسات geom.py، وصوره (Blender / Cycles).

python scene.py <منظر>[:نموذج] <ملف الصورة> [العرض بالبكسل] [العينات]      (نحو ٢٥ دقيقة للصور الخمس النهائية لكل نموذج على ٤ أنوية)
النماذج (geom.py): a المغسلة فوق خزانة الجهاز · b المغسلة خلف الباب · c الباب من الغرفة والمغسلة مكان الباب القديم، مثل hero:b
المناظر: hero من فوق بزاوية · door من الباب (في c من باب الغرفة) · tub من الجاكوزي إلى الباب · plan من فوق تمامًا · pano صورة 360
يحتاج بيئة فيها: bpy==5.2.6 shapely numpy pillow
"""
import json, math, os, sys
import bpy, bmesh
import numpy as np
import shapely
from mathutils import Vector
from shapely.geometry import Polygon, box as sbox
from shapely import affinity

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geom as G

W, L, H = G.W, G.L, G.H
VIEW, _, MD = (sys.argv[1] if len(sys.argv) > 1 else 'hero').partition(':')
MD = MD or 'a'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/out.png'
PX = int(sys.argv[3]) if len(sys.argv) > 3 else 480
SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 32

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene


def P(x, y, z): return Vector((x * .01, -y * .01, z * .01))


# ---------------------------------------------------------------- خامات
class NT:
    """اختصار لبناء خامة بالعقد."""
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True
        s.t = s.m.node_tree; s.t.nodes.clear()
        s.out = s.n('ShaderNodeOutputMaterial')

    def n(s, kind, **kw):
        nd = s.t.nodes.new(kind)
        for k, v in kw.items():
            if hasattr(nd, k): setattr(nd, k, v)
        return nd

    def set(s, sock, v):
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, sock)
        elif isinstance(v, bpy.types.Node): s.t.links.new(v.outputs[0], sock)
        else: sock.default_value = v

    def math(s, op, a, b=None, c=None, clamp=False):
        nd = s.n('ShaderNodeMath', operation=op, use_clamp=clamp)
        s.set(nd.inputs[0], a)
        if b is not None: s.set(nd.inputs[1], b)
        if c is not None: s.set(nd.inputs[2], c)
        return nd.outputs[0]

    def rng(s, v, a, b, c=0., d=1., smooth=True):
        nd = s.n('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP' if smooth else 'LINEAR')
        for i, x in enumerate((v, a, b, c, d)): s.set(nd.inputs[i], x)
        return nd.outputs[0]

    def mix(s, f, a, b):
        nd = s.n('ShaderNodeMix', data_type='RGBA')
        s.set(nd.inputs[0], f); s.set(nd.inputs[6], a); s.set(nd.inputs[7], b)
        return nd.outputs[2]

    def noise(s, vec, scale, detail=4., rough=.5, dist=0.):
        nd = s.n('ShaderNodeTexNoise')
        s.set(nd.inputs['Vector'], vec); nd.inputs['Scale'].default_value = scale
        nd.inputs['Detail'].default_value = detail; nd.inputs['Roughness'].default_value = rough
        nd.inputs['Distortion'].default_value = dist
        return nd.outputs[0]

    def pbr(s, **kw):
        nd = s.n('ShaderNodeBsdfPrincipled')
        for k, v in kw.items(): s.set(nd.inputs[k.replace('_', ' ')], v)
        return nd

    def done(s, sh):
        s.t.links.new(sh.outputs[0], s.out.inputs[0]); return s.m


def col(v, a=1.): return (*v, a) if isinstance(v, tuple) else (v, v, v, a)


def plain(name, c, rough=.35, metal=0., **kw):
    t = NT(name)
    return t.done(t.pbr(Base_Color=col(c), Roughness=rough, Metallic=metal, **kw))


def tile(name, tw, th, ox=0., oy=0., grout=.002, base=.90, vein=(.60, .615, .64), veins=1., rough=.13, seed=0., groutc=.70):
    """بلاط رخامي أبيض: كل بلاطة بعروق مختلفة، وبينها فاصل رفيع. الإحداثيات بالمتر من UV."""
    t = NT(name)
    uv = t.n('ShaderNodeTexCoord').outputs['UV']
    sp = t.n('ShaderNodeSeparateXYZ'); t.set(sp.inputs[0], uv)
    u = t.math('DIVIDE', t.math('SUBTRACT', sp.outputs[0], ox), tw)
    v = t.math('DIVIDE', t.math('SUBTRACT', sp.outputs[1], oy), th)

    def edge(x, w):
        f = t.math('FRACT', x)
        return t.math('MULTIPLY', t.math('MINIMUM', f, t.math('SUBTRACT', 1., f)), w)
    d = t.math('MINIMUM', edge(u, tw), edge(v, th))
    g = t.rng(d, grout * .5, grout * .5 + .0007, 1., 0.)
    cell = t.n('ShaderNodeCombineXYZ')
    t.set(cell.inputs[0], t.math('FLOOR', u)); t.set(cell.inputs[1], t.math('FLOOR', v)); cell.inputs[2].default_value = seed
    wn = t.n('ShaderNodeTexWhiteNoise', noise_dimensions='3D'); t.set(wn.inputs['Vector'], cell)
    mv = t.n('ShaderNodeVectorMath', operation='SCALE'); t.set(mv.inputs[0], wn.outputs['Color']); mv.inputs['Scale'].default_value = 23.
    ad = t.n('ShaderNodeVectorMath', operation='ADD'); t.set(ad.inputs[0], uv); t.set(ad.inputs[1], mv.outputs[0])
    mp = t.n('ShaderNodeMapping'); t.set(mp.inputs['Vector'], ad.outputs[0])
    mp.inputs['Rotation'].default_value = (0, 0, math.radians(38)); mp.inputs['Scale'].default_value = (1., .38, 1.)
    p = mp.outputs[0]

    def line(scale, width, dist, det=5.):
        n = t.noise(p, scale, det, .55, dist)
        return t.rng(t.math('ABSOLUTE', t.math('SUBTRACT', n, .5)), 0., width, 1., 0.)
    big = t.math('MULTIPLY', line(1.25, .0105, .35, 6.), t.rng(t.noise(p, 1.3, 2.), .40, .60))
    soft = t.math('MULTIPLY', line(1.25, .050, .35, 6.), t.rng(t.noise(p, 1.3, 2.), .42, .64))
    fine = t.math('MULTIPLY', line(3.1, .0085, .8, 7.), t.rng(t.noise(p, 2.1, 2.), .46, .66))
    haze = t.rng(t.noise(p, 1.4, 5., .6, .5), .42, .78)
    k = t.math('ADD', t.math('ADD', t.math('MULTIPLY', big, .46 * veins), t.math('MULTIPLY', soft, .20 * veins)),
               t.math('ADD', t.math('MULTIPLY', fine, .26 * veins), t.math('MULTIPLY', haze, .10 * veins)), clamp=True)
    c = t.mix(k, col(base), col(vein))
    bump = t.n('ShaderNodeBump'); bump.inputs['Strength'].default_value = .5; bump.inputs['Distance'].default_value = .0012
    t.set(bump.inputs['Height'], t.math('SUBTRACT', 1., g))
    b = t.pbr(Base_Color=t.mix(g, c, col(groutc)), Roughness=t.rng(g, 0., 1., rough, .75), Normal=bump.outputs[0])
    return t.done(b)


def water_mat():
    t = NT('water')
    co = t.n('ShaderNodeTexCoord').outputs['Object']
    bump = t.n('ShaderNodeBump'); bump.inputs['Strength'].default_value = .35; bump.inputs['Distance'].default_value = .02
    t.set(bump.inputs['Height'], t.math('ADD', t.noise(co, 7., 2., .5, .6), t.math('MULTIPLY', t.noise(co, 21., 2., .5, .4), .25)))
    glass = t.pbr(Base_Color=col((.60, .895, .925)), Roughness=.015, IOR=1.33, Transmission_Weight=1., Normal=bump.outputs[0])
    tr = t.n('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = col((.74, .94, .96))
    lp = t.n('ShaderNodeLightPath')
    mx = t.n('ShaderNodeMixShader')
    t.set(mx.inputs[0], t.math('MAXIMUM', lp.outputs['Is Shadow Ray'], lp.outputs['Is Diffuse Ray']))
    t.set(mx.inputs[1], glass); t.set(mx.inputs[2], tr)
    return t.done(mx)


def wood(name, tw=.14, tl=1.2):
    """أرضية الغرفة خارج الباب: ألواح خشب فاتحة."""
    t = NT(name); sp = t.n('ShaderNodeSeparateXYZ'); t.set(sp.inputs[0], t.n('ShaderNodeTexCoord').outputs['UV'])
    v = t.math('DIVIDE', sp.outputs[1], tw); row = t.math('FLOOR', v); f = t.math('FRACT', v)
    wn = t.n('ShaderNodeTexWhiteNoise', noise_dimensions='1D'); t.set(wn.inputs['W'], row)
    cv = t.n('ShaderNodeCombineXYZ'); t.set(cv.inputs[0], t.math('MULTIPLY', sp.outputs[0], 1.6)); t.set(cv.inputs[1], t.math('MULTIPLY', sp.outputs[1], 26.)); t.set(cv.inputs[2], t.math('MULTIPLY', row, 7.3))
    k = t.math('ADD', t.math('MULTIPLY', t.noise(cv.outputs[0], 2.2, 5., .6, .4), .7), t.math('MULTIPLY', wn.outputs['Value'], .3))
    edge = t.rng(t.math('MINIMUM', f, t.math('SUBTRACT', 1., f)), .006, .016, 1., 0.)
    return t.done(t.pbr(Base_Color=t.mix(edge, t.mix(k, col((.50, .37, .25)), col((.66, .52, .38))), col((.30, .22, .15))), Roughness=.45))


def glow(name, c, power):
    t = NT(name); e = t.n('ShaderNodeEmission'); e.inputs[0].default_value = col(c); e.inputs[1].default_value = power
    return t.done(e)


M = dict(
    acrylic=plain('acrylic', .90, .10, Coat_Weight=.4, Coat_Roughness=.04),
    ceramic=plain('ceramic', .90, .06, Coat_Weight=.5, Coat_Roughness=.03),
    panel=plain('panel', .84, .32),
    slab=tile('slab', 9., 9., -4.5, -4.5, base=.90, veins=.55, rough=.10, seed=7.),
    paint=plain('paint', .88, .6),
    cut=plain('cut', .36, .8),
    chrome=plain('chrome', (.86, .87, .88), .07, 1.),
    steel=plain('steel', (.62, .63, .65), .28, 1.),
    dark=plain('dark', .05, .5),
    shade=plain('shade', .42, .6),
    mirror=plain('mirror', (.93, .95, .95), .0, 1.),
    rubber=plain('rubber', .55, .5),
    towel=plain('towel', .87, .95, Sheen_Weight=.6),
    paper=plain('paper', .92, .9),
    leaf=plain('leaf', (.10, .27, .10), .45),
    pot=plain('pot', .82, .5),
    water=water_mat(),
    wall_t=tile('wall_t', .60, 1.20, W * .005 - .30, 0., seed=1.),
    wall_r=tile('wall_r', .60, 1.20, L * .01 - .60, 0., seed=2.),
    wall_l=tile('wall_l', .60, 1.20, L * .01 - .60, 0., seed=12. if MD == 'c' else 3.),
    wall_f=tile('wall_f', .60, 1.20, .75, 0., seed=9. if MD == 'c' else 4.),
    floor=tile('floor', .30, .30, W * .01 - .30, -L * .01, grout=.003, base=.80, vein=(.62, .625, .64), veins=.45, rough=.42, groutc=.60, seed=5.),
    wood=wood('wood'),
    led=glow('led', (1., .90, .78), 9. if VIEW in ('hero', 'plan') else 4.),
    lamp=glow('lamp', (1., .95, .88), 6.),
)


# ---------------------------------------------------------------- أشكال
def finish(me, mat, angle=38., name='o', smooth=True):
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces: f.smooth = smooth
    lim = math.radians(angle)
    for e in bm.edges:
        if len(e.link_faces) == 2 and e.calc_face_angle(0.) > lim: e.smooth = False
    uv = bm.loops.layers.uv.new('UVMap')          # UV بالمتر حسب اتجاه الوجه
    for f in bm.faces:
        n = f.normal; a = max(range(3), key=lambda i: abs(n[i]))
        for lp in f.loops:
            c = lp.vert.co
            lp[uv].uv = (-c.y, c.z) if a == 0 else (c.x, c.z) if a == 1 else (c.x, c.y)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o)
    me.materials.append(M[mat] if isinstance(mat, str) else mat)
    return o


def mesh(name, vs, fs, mat, **kw):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs], [], fs); me.validate()
    return finish(me, mat, name=name, **kw)


def ring(poly, c, n=360):
    """حدّ الشكل نقاطًا متساوية الزوايا حول المركز (الأشكال هنا كلها نجمية حول مركزها)."""
    e = np.array(shapely.segmentize(poly, .4).exterior.coords)[:-1]
    a = np.arctan2(e[:, 1] - c[1], e[:, 0] - c[0]); r = np.hypot(e[:, 0] - c[0], e[:, 1] - c[1])
    o = np.argsort(a); a, r = a[o], r[o]
    th = np.linspace(-math.pi, math.pi, n, endpoint=False)
    rr = np.interp(th, np.r_[a[-1] - 2 * math.pi, a, a[0] + 2 * math.pi], np.r_[r[-1], r, r[0]])
    return np.c_[c[0] + rr * np.cos(th), c[1] + rr * np.sin(th)]


def rnd(poly, r): return poly.buffer(-r, quad_segs=24).buffer(r, quad_segs=24) if r > 0 else poly


def loft(name, levels, mat, c, n=360, cap0=True, cap1=True, xf=lambda x, y, z: P(x, y, z), **kw):
    """levels = [(الشكل, الارتفاع)…] تُوصل ببعضها."""
    vs, fs = [], []
    for poly, z in levels: vs += [xf(x, y, z) for x, y in ring(poly, c, n)]
    for k in range(len(levels) - 1):
        for i in range(n):
            j = (i + 1) % n
            fs.append((k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i))
    for on, k in ((cap0, 0), (cap1, len(levels) - 1)):
        if on:
            vs.append(xf(c[0], c[1], levels[k][1])); q = len(vs) - 1
            fs += [(q, k * n + i, k * n + (i + 1) % n) for i in range(n)]
    return mesh(name, vs, fs, mat, **kw)


def prism(name, poly, z0, z1, mat, bevel=0., seg=3, **kw):
    """شكل مستوٍ مرفوع (لا يلزم أن يكون نجميًا)، بحواف مدوّرة اختياريًا."""
    pts = list(poly.exterior.coords)[:-1]; n = len(pts)
    vs = [P(x, y, z0) for x, y in pts] + [P(x, y, z1) for x, y in pts]
    fs = [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    if bevel:
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs], [], fs)
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        es = [e for e in bm.edges if e.calc_face_angle(0.) > math.radians(30)]
        bmesh.ops.bevel(bm, geom=es, offset=bevel * .01, segments=seg, profile=.5, affect='EDGES', clamp_overlap=True)
        bm.to_mesh(me); bm.free()
        return finish(me, mat, name=name, **kw)
    return mesh(name, vs, fs, mat, **kw)


def cube(name, x0, x1, y0, y1, z0, z1, mat, bevel=0., **kw): return prism(name, sbox(x0, y0, x1, y1), z0, z1, mat, bevel, **kw)


def tube(name, pts, r, mat, smooth=True, cyclic=False):
    """أنبوب يمرّ بالنقاط (Catmull-Rom)."""
    pts = [Vector(p) for p in pts]
    if smooth and len(pts) > 2:
        q = ([pts[-1]] + pts + pts[:2]) if cyclic else [2 * pts[0] - pts[1]] + pts + [2 * pts[-1] - pts[-2]]
        res = []
        for i in range(1, len(q) - 2):
            a, b, c, d = q[i - 1:i + 3]
            for k in range(14):
                s = k / 14
                res.append(.5 * ((2 * b) + (c - a) * s + (2 * a - 5 * b + 4 * c - d) * s * s + (3 * b - a - 3 * c + d) * s ** 3))
        pts = res + ([] if cyclic else [q[-2]])
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r * .01; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = cyclic
    for a, b in zip(sp.points, pts): a.co = (*b, 1.)
    sp.use_smooth = True
    o = bpy.data.objects.new(name, cu); S.collection.objects.link(o); cu.materials.append(M[mat]); return o


def lathe(name, prof, at, axis, mat, seg=64):
    """جسم دوراني: prof = [(نصف القطر، البعد على المحور)…] بالسنتيمتر."""
    ax = Vector(axis).normalized(); t = ax.orthogonal().normalized(); b = ax.cross(t)
    vs, fs, at = [], [], Vector(at)
    for r, h in prof:
        for i in range(seg):
            a = 2 * math.pi * i / seg
            vs.append(at + (t * math.cos(a) + b * math.sin(a)) * (r * .01) + ax * (h * .01))
    for k in range(len(prof) - 1):
        for i in range(seg):
            j = (i + 1) % seg
            fs.append((k * seg + i, k * seg + j, (k + 1) * seg + j, (k + 1) * seg + i))
    fs += [tuple(range(seg)), tuple(range((len(prof) - 1) * seg, len(prof) * seg))]
    return mesh(name, vs, fs, mat, angle=35)


def rod(name, a, b, r, mat, soft=.15):
    a, b = Vector(a), Vector(b); h = (b - a).length * 100
    s = min(soft, r * .6, h * .4)
    return lathe(name, [(r - s, 0), (r, s), (r, h - s), (r - s, h)], a, b - a, mat, 48)


# ---------------------------------------------------------------- الجاكوزي
TC = (62., 64.)
OUTL = rnd(Polygon(G.tub_outline(200)), 2.2)
def tub():
    z = G.TUB_H
    lv = [(OUTL.buffer(-3.2), 0.), (OUTL.buffer(-3.2), 6.), (OUTL.buffer(-2.2), 6.6), (OUTL.buffer(-2.2), z - 4.6), (OUTL.buffer(-.2), z - 4.3)]
    lv += [(OUTL.buffer(-1.4 * (1 - math.cos(a)) - .2), z - 1.4 * (1 - math.sin(a))) for a in np.linspace(0, math.pi / 2, 7)]
    op = rnd(Polygon(G.tub_outline(200)).buffer(-8.5), 27.)
    def inn(d, r=0): return rnd(op.buffer(-d), r) if r else op.buffer(-d)
    rr = 2.6
    lv += [(inn(rr * math.sin(a)), z - rr * (1 - math.cos(a))) for a in np.linspace(0, math.radians(78), 8)]
    lv += [(inn(3.2), z - 5.), (inn(5.5), 40.), (inn(8.), 26.)]
    for a in np.linspace(0.15, math.pi / 2, 9): lv.append((inn(8. + 11. * (1 - math.cos(a))), 26. - 12.5 * math.sin(a)))
    lv.append((inn(32.), 13.))
    loft('tub', lv, 'acrylic', TC, 540, cap0=False)
    # الماء
    zw = 45.
    wp = ring(inn(4.6), TC, 180)
    vs, fs, n = [P(*TC, zw)], [], 180
    K = 26
    for k in range(1, K + 1):
        for i in range(n):
            x = TC[0] + (wp[i][0] - TC[0]) * k / K; y = TC[1] + (wp[i][1] - TC[1]) * k / K
            w = 0.
            for jx, jy, amp in ((22, 60, 1.), (62, 22, 1.), (100, 92, .8)):
                r = math.hypot(x - jx, y - jy); w += amp * .38 * math.cos(r * .55) * math.exp(-r / 24)
            vs.append(P(x, y, zw + w))
    fs += [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    for k in range(K - 1):
        for i in range(n):
            j = (i + 1) % n; a, b = 1 + k * n, 1 + (k + 1) * n
            fs.append((a + i, b + i, b + j, a + j))
    mesh('water', vs, fs, 'water', angle=180)
    # فوهات الماء
    wall = ring(inn(6.6), TC, 720)
    def jet(ang, zj, r=2.7):
        i = int((math.radians(ang) + math.pi) / (2 * math.pi) * 720) % 720
        p, q0, q1 = wall[i], wall[i - 6], wall[(i + 6) % 720]
        t = np.array([q1[0] - q0[0], q1[1] - q0[1]]); nn = np.array([t[1], -t[0]]) / np.hypot(*t)
        if np.dot(nn, np.array(TC) - p) < 0: nn = -nn
        ax = (nn[0], -nn[1], .12); at = P(p[0] - nn[0] * .3, p[1] - nn[1] * .3, zj)
        lathe('jet', [(r, 0), (r, .5), (r - .5, .95), (r - 1., .8), (r - 1.1, .3)], at, ax, 'chrome', 40)
        lathe('jeth', [(r - 1.25, .2), (r - 1.25, .55)], at, ax, 'dark', 24)
    for ang in (-172, -156, -118, -102, -20, 22, 68, 112): jet(ang, 33.)
    lathe('drain', [(3.4, 0), (3.4, .35), (2.6, .5), (.6, .5)], P(66, 70, 13.0), (0, 0, 1), 'chrome')
    # خلاط الجاكوزي على الحافة العلوية
    y = 5.0; zt = z + .05
    for x in (92., 116.):
        lathe('knob', [(2.5, 0), (2.5, .5), (1.7, .8), (1.7, 4.2), (1.5, 4.5)], P(x, y, zt), (0, 0, 1), 'chrome')
        rod('lever', P(x, y, zt + 3.6), P(x, y + 5.2, zt + 4.4), .42, 'chrome')
    lathe('spb', [(2.7, 0), (2.7, .5), (1.5, .9)], P(104, y, zt), (0, 0, 1), 'chrome')
    tube('spout', [P(104, y, zt), P(104, y, zt + 9), P(104, y + 2.6, zt + 13.4), P(104, y + 8, zt + 14.4), P(104, y + 13, zt + 11.8), P(104, y + 14.4, zt + 9.6)], 1.25, 'chrome')
    lathe('hsb', [(2.3, 0), (2.3, .5), (1.6, .9), (1.6, 2.6)], P(127, y, zt), (0, 0, 1), 'chrome')
    rod('hs', P(127, y, zt + 1.5), P(127, y + 2.2, zt + 15.5), 1.05, 'chrome')
    lathe('hsh', [(1.2, 0), (2.9, .6), (3.0, 1.6), (2.7, 1.9)], P(127, y + 1.3, zt + 17.2), (0, -1., -.35), 'chrome')
    # سيليكون أبيض بين الحافة والجدران، ومكان الركن المدوّر
    cube('sil', 2.9, G.TUB_W + .2, .01, .55, z - 3., z - .15, 'acrylic'); cube('sil', .01, .55, 2.9, G.TUB_L - .5, z - 3., z - .15, 'acrylic')
    cube('sil', .02, 3., .02, 3., z - 2.9, z - .3, 'acrylic'); cube('end', 0, 6., 136, G.TUB_L - 2.2, 6.6, z - 4.6, 'acrylic'); cube('end', 0, 6., 136, G.TUB_L - 3.2, 0, 6., 'acrylic')
    # لوحة التحكم
    lathe('ctl', [(2.9, 0), (2.9, .35), (2.3, .6), (.4, .6)], P(16.5, 137., zt), (0, 0, 1), 'chrome')


# ---------------------------------------------------------------- الدكّة التي تخفي الجهاز
def ledge():
    full = Polygon(G.ledge_outline(60)); zt = G.LEDGE_H
    front = full.buffer(-.01)
    body = full.intersection(sbox(0, 0, W, G.LEDGE_END - 1.)).intersection(sbox(G.LEDGE_X + 1., 0, W, L)).union(
        full.intersection(sbox(0, 0, W, G.LEDGE_Y0 - 3)))
    body = max(getattr(body, 'geoms', [body]), key=lambda g: g.area)
    prism('ledge', body, 0, zt - 2.2, 'panel')
    prism('ledge_top', shapely.simplify(front, .02), zt - 2.2, zt, 'slab', bevel=.25)
    # باب الجهاز بشرائح تهوية على الوجه المفتوح للأرضية، ولوح سادة على الوجه المقابل للكرسي
    y0, y1, x = G.LEDGE_Y0 + 5.2, G.LEDGE_END - 3.6, G.LEDGE_X + 1.
    cube('dk', x - .06, x + .4, y0, y1, 10, zt - 8, 'shade')
    n = 13; hh = (zt - 18) / n
    for i in range(n):
        z = 10 + hh * i
        vs = [P(x + .1, y0, z + hh * .95), P(x + .1, y1, z + hh * .95), P(x - 1., y1, z + .2), P(x - 1., y0, z + .2),
              P(x + .1, y0, z + hh * .72), P(x + .1, y1, z + hh * .72), P(x - .7, y1, z), P(x - .7, y0, z)]
        mesh('slat', vs, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 5), (0, 3, 7, 4)], 'panel')
    for a in (y0 - .9, y1): cube('fr', x - 1.1, x + .1, a, a + .9, 9.1, zt - 7.1, 'panel', .12)
    for a in (9.1, zt - 8.): cube('fr', x - 1.05, x + .08, y0 + .01, y1 - .01, a, a + .9, 'panel', .12)
    cube('pan', G.LEDGE_X + 3.6, W - 2.6, G.LEDGE_END - 1.02, G.LEDGE_END - .55, 9.1, zt - 7.1, 'panel', .2)
    if G.BASINS[MD]['side'] != 'R':
        for i, (a, b) in enumerate(((0, 0), (.7, -.5), (-.4, .6))):
            for j in (0, 1): cube('fold', 123.6 + a, 148.4 + a, 109.6 + b, 137.4 + b - .5 * j, zt + i * 5. + j * 2.45, zt + i * 5. + (j + 1) * 2.45 - .05, 'towel', 1.1, seg=5)
    # نبتة صغيرة
    px, py = W - 7.2, 88.
    lathe('pot', [(2.9, 0), (3.6, .3), (4.2, 6.8), (3.9, 7.2), (3.5, 7.0), (3.4, 6.2)], P(px, py, zt), (0, 0, 1), 'pot')
    rs = np.random.RandomState(4)
    for i in range(34):
        a = rs.uniform(0, 2 * math.pi); ln = rs.uniform(7, 13); el = rs.uniform(.55, 1.35); w = rs.uniform(1.0, 1.7)
        base = P(px + 1.2 * math.cos(a), py + 1.2 * math.sin(a), zt + 6.2)
        d = Vector((math.cos(a), math.sin(a), 0)); sd = Vector((-d.y, d.x, 0)); vs = []
        for k in range(7):
            s = k / 6; h = math.sin(el) * ln * s - 2.6 * s * s; o = math.cos(el) * ln * s + 1.4 * s * s
            q = base + d * (o * .01) + Vector((0, 0, h * .01)); ww = w * math.sin(math.pi * min(1., s * .92 + .07)) ** .8
            vs += [q - sd * ww * .005, q + Vector((0, 0, -.0012)), q + sd * ww * .005]
        fs = [(3 * k + j, 3 * k + j + 1, 3 * k + j + 4, 3 * k + j + 3) for k in range(6) for j in range(2)]
        mesh('leaf', vs, fs, 'leaf', angle=180)


# ---------------------------------------------------------------- الكرسي (u بُعد عن الجدار الأيمن، v يمين ويسار)
def Dshape(u0, u1, hw, a, r=2.5):
    t = np.linspace(-math.pi / 2, math.pi / 2, 60)
    pts = [(u0, -hw)] + [(u1 - a + a * math.cos(k), hw * math.sin(k)) for k in t] + [(u0, hw)]
    p = Polygon(pts); return rnd(p, r)


def toilet():
    c = G.WC['c']; xf = lambda u, v, z: P(W - u, c + v, z); C = (27., 0.); D = G.WC['d']; hw = G.WC['w'] / 2
    lv = [(Dshape(3, D - 14, 11.6, 16), 0), (Dshape(3, D - 14, 11.6, 16), 1.), (Dshape(3, D - 13.6, 11.8, 16), 8), (Dshape(3, D - 11, 12.8, 18), 18),
          (Dshape(3, D - 6.5, 15., 22), 27), (Dshape(3, D - 3., 16.8, 25), 33), (Dshape(3, D - 1.4, 17.5, 26.5), 37),
          (Dshape(3, D - 1.2, 17.6, 26.8), 39.), (Dshape(3, D - 1.6, 17.2, 26.5), 39.6)]
    loft('bowl', lv, 'ceramic', C, 240, xf=xf)
    st = G.WC['seat']
    def slab(name, u0, u1, h, a, z0, z1, r):
        q = Dshape(u0, u1, h, a, 3.); lv = []
        for k in np.linspace(0, math.pi / 2, 6): lv.append((q.buffer(-r * (1 - math.sin(k))), z0 + r * (1 - math.cos(k))))
        for k in np.linspace(0, math.pi / 2, 8): lv.append((q.buffer(-r * (1 - math.cos(k))), z1 - r * (1 - math.sin(k))))
        loft(name, lv, 'ceramic', C, 240, xf=xf)
    slab('seat', 18.5, D, hw, 27, 39.8, st, .7)
    slab('lid', 18., D, hw, 27, st + .15, st + 2.5, 1.)
    for v in (-7.5, 7.5): rod('hinge', xf(18.6, v - 1.9, st + .6), xf(18.6, v + 1.9, st + .6), 1.05, 'chrome')
    td = G.WC['tank_d']; tz = G.WC['tank']
    cube('tank', W - td + .4, W - .4, c - hw + .5, c + hw - .5, 34, tz - 2.4, 'ceramic', 1.6, seg=5) if False else prism(
        'tank', rnd(sbox(W - td + .5, c - hw + .5, W - .3, c + hw - .5), 2.6), 34, tz - 2.6, 'ceramic', .3)
    prism('tanklid', rnd(sbox(W - td, c - hw, W - .2, c + hw), 2.8), tz - 2.4, tz, 'ceramic', .7, seg=5)
    lathe('flush', [(2.5, 0), (2.5, .35), (2.2, .55), (.3, .55)], P(W - td / 2, c, tz), (0, 0, 1), 'chrome')
    cube('fl2', W - td / 2 - 2.4, W - td / 2 + 2.4, c - .06, c + .06, tz + .5, tz + .62, 'dark')


# ---------------------------------------------------------------- المغسلة والمرآة
def basin():
    B = G.BASINS[MD]; c = B['c']
    at = dict(L=lambda u, q, z: P(u, q, z), R=lambda u, q, z: P(W - u, q, z), F=lambda u, q, z: P(q, L - u, z))[B['side']]      # u: البعد عن جدار المغسلة، q: على امتداده
    xf = lambda u, v, z: at(u, c + v, z); d, hw, z = B['d'], B['w'] / 2, B['rim']; C = (d / 2 + 3.05, 0.); k = (d - 9.1) / 15.9
    def R(u0, u1, h, r): return rnd(sbox(u0, -h, u1, h), r)
    b = z - B['h']
    lv = [(R(1., d - 7, hw - 7, 4.), b), (R(.3, d - 5.6, hw - 5.6, 4.6), b + .5), (R(.1, d - 3.2, hw - 3.4, 5.), b + 2.6), (R(0, d - 1.0, hw - 1.2, 5.2), b + 6.4), (R(0, d - .25, hw - .25, 5.2), z - 3.6), (R(0, d, hw, 5.2), z - .7)]
    lv += [(R(0, d, hw, 5.2).buffer(-.7 * (1 - math.cos(a))), z - .7 * (1 - math.sin(a))) for a in np.linspace(.2, math.pi / 2, 5)]
    q = R(7.6, d - 1.5, hw - 1.6, 5.)
    lv += [(q.buffer(-.8 * math.sin(a)), z - .8 * (1 - math.cos(a))) for a in np.linspace(0, math.radians(80), 5)]
    lv += [(q.buffer(-1.2), z - 3.), (q.buffer(-2. * k), z - 6.), (q.buffer(-3.4 * k), z - 8.2), (q.buffer(-5.4 * k), z - 9.2), (q.buffer(-6.9 * k), z - 9.4)]
    loft('basin', lv, 'ceramic', C, 300, xf=xf)
    lathe('bdr', [(1.9, 0), (1.9, .3), (1.4, .45), (.2, .45)], xf(C[0], 0, z - 9.4), (0, 0, 1), 'chrome')
    # الخلاط
    f = xf(4., 0, z)
    lathe('fb', [(2.4, 0), (2.4, .4), (1.85, .7), (1.85, 10.6), (1.6, 11.)], f, (0, 0, 1), 'chrome')
    tube('fs', [xf(4., 0, z + 7.6), xf(8.4, 0, z + 8.5), xf(12.4, 0, z + 8.0), xf(13.8, 0, z + 6.6)], 1.0, 'chrome')
    rod('fl', xf(4., 0, z + 11.6), xf(10.6, 0, z + 13.6), .45, 'chrome'); lathe('fk', [(1.75, 0), (1.75, 1.2), (1.3, 1.6)], xf(4., 0, z + 11.), (0, 0, 1), 'chrome')
    if B['side'] == 'R':      # الصرف ينزل في سطح الخزانة
        rod('trap', xf(13., 0, G.LEDGE_H), xf(13., 0, b + .5), 1.6, 'chrome'); lathe('trf', [(3.2, 0), (3.2, .4), (2., .7)], xf(13., 0, G.LEDGE_H), (0, 0, 1), 'chrome')
    else:                     # سيفون ظاهر يدخل في الجدار
        t = C[0]; rod('trap', xf(t, 0, b - 9.), xf(t, 0, b + .5), 1.5, 'chrome')
        lathe('bottle', [(1.4, 0), (2.9, .5), (3.1, 1.4), (3.1, 9.6), (2.7, 10.4), (1.6, 10.8)], xf(t, 0, b - 18.), (0, 0, 1), 'chrome')
        rod('trout', xf(t, 0, b - 10.4), xf(.3, 0, b - 10.4), 1.5, 'chrome'); lathe('trf', [(3.2, 0), (3.2, .4), (2., .7)], xf(0., 0, b - 10.4), (0, 1, 0) if B['side'] == 'F' else (1, 0, 0), 'chrome')
    # صابونة
    lathe('soap', [(2.6, 0), (2.8, .3), (2.8, 9.), (2.2, 10.2), (.9, 10.6), (.9, 12.2)], at(5.4, B['y0'] + 5.7, z), (0, 0, 1), 'pot')
    # المرآة: لوح مدوّر الطرفين خلفه ضوء
    mr = G.MIRROR; r = mr['w'] / 2; z0, z1 = mr['bottom'], mr['bottom'] + mr['h']
    def pill(k, x0, x1, mat, nm):
        pts = [(c + (r - k) * math.cos(a), z1 - r + (r - k) * math.sin(a)) for a in np.linspace(0, math.pi, 48)] + [(c + (r - k) * math.cos(a), z0 + r + (r - k) * math.sin(a)) for a in np.linspace(math.pi, 2 * math.pi, 48)]
        n = len(pts); vs = [at(x0, y, zz) for y, zz in pts] + [at(x1, y, zz) for y, zz in pts]
        return mesh(nm, vs, [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat, angle=30)
    pill(3.2, 2.2, .3, 'led', 'halo'); pill(0, 3.2, 2.2, 'panel', 'mframe'); pill(.5, 3.35, 3.1, 'mirror', 'mirror')


# ---------------------------------------------------------------- الشطاف
def shattaf():
    y, z, v = G.SHAT_Y, G.SHAT_H, G.VALVE_H
    lathe('shp', [(2.5, 0), (2.5, .5), (1.9, .8)], P(W, y, z), (-1, 0, 0), 'chrome')
    rod('sha', P(W - .5, y, z), P(W - 4.4, y, z), .9, 'chrome'); lathe('shc', [(1.7, 0), (1.95, .2), (1.95, 2.6), (1.7, 2.8)], P(W - 5.4, y, z - 1.4), (0, 0, 1), 'chrome')
    a, b = P(W - 5.4, y, z - 3.6), P(W - 6.4, y, z + 8.4)
    rod('shb', a, b, 1.15, 'chrome'); lathe('shh', [(1.3, 0), (2.0, .8), (2.1, 3.2), (1.8, 3.6)], P(W - 5.0, y, z + 9.6), (-1, 0, -.35), 'chrome')
    lathe('shf', [(1.7, 0), (1.7, .25)], P(W - 5.0, y, z + 9.6) + Vector((-1, 0, -.35)).normalized() * .036, (-1, 0, -.35), 'steel')
    tube('trig', [P(W - 6.6, y, z + 7.6), P(W - 8.3, y, z + 5.8), P(W - 8.0, y, z + 2.2)], .33, 'chrome')
    lathe('vp', [(2.5, 0), (2.5, .5), (1.6, .8), (1.3, 3.2)], P(W, y + 2.6, v), (-1, 0, 0), 'chrome'); lathe('vk', [(1.5, 0), (1.8, .3), (1.8, 2.), (1.4, 2.4)], P(W - 3.2, y + 2.6, v), (-1, 0, 0), 'chrome')
    rod('vo', P(W - 2.6, y + 2.6, v), P(W - 2.6, y + 2.6, v - 3.2), .85, 'chrome')
    tube('hose', [P(W - 5.4, y, z - 3.4), P(W - 5.3, y - .6, z - 14), P(W - 5.0, y - 2.4, z - 30), P(W - 4.8, y - 3.6, z - 44), P(W - 4.6, y - 2.4, z - 53), P(W - 4.0, y + .4, z - 55.5), P(W - 3.2, y + 2.4, z - 51), P(W - 2.6, y + 2.6, v - 3.0)], .62, 'steel')


# ---------------------------------------------------------------- الشباك الدائري فوق الجاكوزي
def hoop(name, prof, at, axis, mat, seg=128):
    """حلقة: مقطع مغلق prof = [(نصف القطر، البعد على المحور)…] يدور حول المحور."""
    ax = Vector(axis).normalized(); t = ax.orthogonal().normalized(); b = ax.cross(t); m = len(prof)
    vs = [at + (t * math.cos(2 * math.pi * i / seg) + b * math.sin(2 * math.pi * i / seg)) * (r * .01) + ax * (h * .01) for r, h in prof for i in range(seg)]
    fs = [(k * seg + i, k * seg + (i + 1) % seg, (k + 1) % m * seg + (i + 1) % seg, (k + 1) % m * seg + i) for k in range(m) for i in range(seg)]
    return mesh(name, vs, fs, mat, angle=30)


def wall_hole(name, x0, x1, y0, y1, z0, z1, cx, cz, r, mat, n=128):
    """جدار عمودي على y فيه فتحة دائرية، وباطن الفتحة أبيض."""
    from mathutils.geometry import tessellate_polygon
    out = [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]; hole = [(cx + r * math.cos(2 * math.pi * i / n), cz + r * math.sin(2 * math.pi * i / n)) for i in range(n)]
    pts = out + hole; m = len(pts); tr = tessellate_polygon([[Vector((x, z, 0)) for x, z in q] for q in (out, hole)])
    vs = [P(x, y1, z) for x, z in pts] + [P(x, y0, z) for x, z in pts]
    fs = [tuple(t) for t in tr] + [tuple(m + i for i in t) for t in tr] + [(i, (i + 1) % 4, m + (i + 1) % 4, m + i) for i in range(4)]
    fs += [(4 + i, 4 + (i + 1) % n, m + 4 + (i + 1) % n, m + 4 + i) for i in range(n)]
    o = mesh(name, vs, fs, mat); o.data.materials.append(M['paint'])
    for f in o.data.polygons:
        c = f.center
        if abs(f.normal.y) < .1 and math.hypot(c.x * 100 - cx, c.z * 100 - cz) < r + 1: f.material_index = 1
    return o


def window():
    g = G.WINDOW; r = g['d'] / 2; at = P(g['x'], 0, g['z']); ax = (0, -1, 0)      # المحور إلى داخل الحمام
    hoop('trim', [(r - .4, -1.), (r - .4, .9), (r - .1, 1.2), (r + 3.1, 1.2), (r + 3.5, .8), (r + 3.5, .02), (r + .02, .02), (r + .02, -1.)], at, ax, 'panel')
    hoop('sash', [(r - 3.5, -5.6), (r - 3.5, -3.), (r - 3.1, -2.6), (r - .5, -2.6), (r - .05, -3.), (r - .05, -5.6)], at, ax, 'panel')
    k = {'hero': 1.5, 'door': 1.7}.get(VIEW, 2.2)
    lathe('pane', [(r - 3.2, -4.6), (r - 3.2, -4.4)], at, ax, glow('frost', (.84, .93, 1.), k), 96)
    rod('wh1', P(g['x'] + r - 2., 2.8, g['z'] - 1.), P(g['x'] + r - 2., 2.8, g['z'] + 7.5), .75, 'chrome')
    rod('wh2', P(g['x'] + r - 2., -2.7, g['z']), P(g['x'] + r - 2., 3.1, g['z']), .8, 'chrome')
    if VIEW not in ('hero', 'plan'):      # ضوء النهار الداخل من الزجاج المصنفر
        ld = bpy.data.lights.new('day', 'AREA'); ld.shape = 'DISK'; ld.size = (r - 4) * .02; ld.energy = 7.; ld.color = (.88, .95, 1.)
        o = bpy.data.objects.new('day', ld); S.collection.objects.link(o); o.location = P(g['x'], -2., g['z'])
        o.rotation_euler = (P(g['x'], 100, 60) - P(g['x'], -2., g['z'])).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = o.visible_glossy = False


# ---------------------------------------------------------------- الغرفة
FRONT, LEFT, RIGHT, TOPW, CEIL = [], [], [], [], []
def wall_door(T, H):
    """الباب الحالي في الجدار السفلي (a وb)."""
    LEFT.append(cube('left', -T, 0, 0, L, -10, H, 'wall_l'))
    d = G.DOOR; a, b = d['x'], d['x'] + d['w']
    FRONT.extend([cube('f1', -T, a, L, L + T, -10, H, 'wall_f'), cube('f2', b, W, L, L + T, -10, H, 'wall_f'), cube('f3', a, b, L, L + T, d['h'], H, 'wall_f'),
                  cube('sill', a, b, L, L + T, -10, 0, 'slab')])
    fr = 'paint'   # إطار الباب ودرفته (تُفتح للخارج، فهي على الوجه الخارجي)
    FRONT.extend([cube('fr1', a - 5, a + 2, L - 1.2, L + T + 1, 0, d['h'] + 5, fr, .2), cube('fr2', b - 2, b + 5, L - 1.2, L + T + 1, 0, d['h'] + 5, fr, .2), cube('fr3', a + 2, b - 2, L - 1.2, L + T + 1, d['h'] - 2, d['h'] + 5, fr, .2),
                  cube('leaf_', a + 2.2, b - 2.2, L + 6.5, L + 10.5, .8, d['h'] - 2.3, fr, .2)])
    for z0, z1 in ((18, 92), (104, 192)): FRONT.append(cube('dp', a + 12, b - 12, L + 6.1, L + 6.6, z0, z1, fr, .3))
    hx, hs = (a + 9, 1) if MD == 'b' else (b - 9, -1)      # المقبض على الجهة المقابلة للمفصلات: في b المفصلات جهة الكرسي
    FRONT.extend([lathe('hr', [(2.6, 0), (2.6, .7), (1.1, 1.), (1.1, 4.6)], P(hx, L + 6.5, 100), (0, 1, 0), 'chrome'), rod('hh', P(hx - .6 * hs, L + 2.4, 100), P(hx + 11.5 * hs, L + 2.4, 100), .95, 'chrome')])


def room_door(T, H):
    """باب الغرفة في أسفل الجدار الأيسر (c)، ومكان الباب القديم جدار كامل. يُفتح على الغرفة."""
    d = G.RDOOR; a, b, h, j, fr = d['y'], d['y'] + d['w'], d['h'], G.TUB_L, 'paint'
    FRONT.append(cube('f1', 0 if VIEW == 'door' else -T, W, L, L + T, -10, H, 'wall_f'))
    LEFT.extend([cube('left', -T, 0, 0, j, -10, H, 'wall_l'), cube('left', -T, 0, j, L, h + 4.4, H, 'wall_l'), cube('lsill', -T, 0, j, L, -10, 0, 'slab'),
                 cube('jam1', -T - 1, 1.2, j + .02, a, 0, h + 4.4, fr, .2), cube('jam2', -T - 1, 1.2, b, L - .02, 0, h + 4.4, fr, .2), cube('jam3', -T - 1, 1.2, a, b, h, h + 4.4, fr, .2),
                 ])
    if VIEW in ('hero', 'door'): cube('room', -T - (66 if VIEW == 'hero' else 30), -T, j, L + (T if VIEW == 'hero' else 0), -10, -.6, 'wood')      # أول أرضية الغرفة
    x0 = -T + 1.5; w = d['w'] - .4; hy = b - 7      # المفصلات جهة الجاكوزي، والمقبض على الجهة المقابلة
    if VIEW == 'hero':
        y = a + .2; LEFT.append(cube('leaf_', x0 - w, x0, y, y + 4., .8, h - .3, fr, .2)); hx = x0 - w + 7
        for z0, z1 in ((18, 92), (104, 192)): LEFT.append(cube('dp', x0 - w + 10, x0 - 10, y + 3.9, y + 4.4, z0, z1, fr, .3))
        LEFT.extend([lathe('hr', [(2.6, 0), (2.6, .7), (1.1, 1.), (1.1, 4.6)], P(hx, y + 4., 100), (0, -1, 0), 'chrome'), rod('hh', P(hx - .6, y + 8.1, 100), P(hx + 11.5, y + 8.1, 100), .95, 'chrome')])
        return
    LEFT.append(cube('leaf_', x0, x0 + 4, a + .2, b - .2, .8, h - .3, fr, .2))
    for z0, z1 in ((18, 92), (104, 192)): LEFT.append(cube('dp', x0 + 3.9, x0 + 4.4, a + 10, b - 10, z0, z1, fr, .3))
    LEFT.extend([lathe('hr', [(2.6, 0), (2.6, .7), (1.1, 1.), (1.1, 4.6)], P(x0 + 4., hy, 100), (1, 0, 0), 'chrome'), rod('hh', P(x0 + 8.1, hy + .6, 100), P(x0 + 8.1, hy - 11.5, 100), .95, 'chrome')])


def room():
    T = 12.
    H = 212. if VIEW == 'hero' else G.H
    cube('floor', 0, W, 0, L, -10, 0, 'floor')
    RIGHT.append(cube('right', W, W + T, -T, L + (0 if VIEW in ('hero', 'door') else T), -10, H, 'wall_r'))
    g = G.WINDOW; TOPW.append(wall_hole('top', 0 if VIEW == 'door' and MD == 'c' else -T, W, -T, 0, -10, H, g['x'], g['z'], g['d'] / 2, 'wall_t')); window()
    if MD == 'c': room_door(T, H)
    else: wall_door(T, H)
    # حامل المناديل
    x, z = 104., 70.
    FRONT.extend([lathe('tpb', [(2.3, 0), (2.3, .5), (.8, .8), (.8, 6.6)], P(x + 8.4, L, z), (0, 1, 0), 'chrome'), rod('tpr', P(x + 9., L - 6.8, z), P(x - 7.4, L - 6.8, z), .7, 'chrome'),
                  lathe('tp', [(5.2, 0), (5.4, .2), (5.4, 9.8), (5.2, 10.), (2., 10.), (2., 0)], P(x - 5.4, L - 6.8, z - 1.2), (1, 0, 0), 'paper'), cube('tps', x - 5.4, x + 4.6, L - 12.25, L - 12.15, z - 14, z - 1.2, 'paper')])
    # منشفة على جدار الباب، فوق حامل المناديل، حتى يبقى المدخل فارغًا
    x0, x1, z = 97., 135., 152.
    FRONT.extend([rod('tr', P(x0, L - 6.2, z), P(x1, L - 6.2, z), .8, 'chrome')] + [lathe('trb', [(2., 0), (2., .5), (.8, .8), (.8, 6.2)], P(x, L, z), (0, 1, 0), 'chrome') for x in (x0 + 1.5, x1 - 1.5)])
    n = 60; vs = []
    path = [(4.6, z - 46), (4.7, z - 28), (4.9, z - 8), (5.2, z + .2), (6.2, z + 1.4), (7.3, z + .2), (7.8, z - 8), (8.2, z - 30), (8.4, z - 54)]
    pp = [tuple(np.interp(s, range(len(path)), [q[k] for q in path]) for k in (0, 1)) for s in np.linspace(0, len(path) - 1, 60)]
    for i in range(n + 1):
        xx = x0 + 5 + (x1 - x0 - 10) * i / n
        for px, pz in pp: vs.append(P(xx, L - px - (.42 * math.sin(i * .55) * min(1., abs(pz - z) / 30) + .2 * math.sin(i * .23 + 1.)), pz))
    m = len(pp); fs = [(i * m + k, i * m + k + 1, (i + 1) * m + k + 1, (i + 1) * m + k) for i in range(n) for k in range(m - 1)]
    t = mesh('towel', vs, fs, 'towel', angle=180); sm = t.modifiers.new('s', 'SOLIDIFY'); sm.thickness = .006; FRONT.append(t)
    # صفاية الأرض
    x, y = 116., 207.6
    cube('gr', x - 5, x + 5, y - 5, y + 5, 0, .22, 'steel', .1)
    for i in range(6): cube('gs', x - 3.6, x + 3.6, y - 3.7 + i * 1.4, y - 3.1 + i * 1.4, .2, .26, 'dark')
    # السقف: إنارة غائرة ومروحة شفط
    CEIL.append(cube('ceil', -T, W + T, -T, L + T, H, H + 6, 'paint'))
    for x, y in ((38, 45), (112, 45), (38, 172), (112, 172), (75, 108)):
        CEIL.extend([lathe('dl', [(4.6, 0), (4.6, .3), (3.8, .5)], P(x, y, H), (0, 0, -1), 'paint'), lathe('dle', [(3.5, 0), (3.5, .56)], P(x, y, H), (0, 0, -1), 'lamp')])
    cube_ = cube('fan', 118, 140, 92, 114, H - 1.4, H, 'paint', .4); CEIL.append(cube_)
    for i in range(7): CEIL.append(cube('fs', 121, 137, 95.2 + i * 2.4, 96.2 + i * 2.4, H - 1.5, H - 1.35, 'dark'))


def rolled(x, y, z, ln, r, rot):
    """منشفة ملفوفة."""
    d = Vector((math.cos(rot), math.sin(rot), 0)); a = P(x, y, z + r) - d * ln * .005
    lathe('roll', [(r * .2, .4), (r * .55, 0), (r * .8, .1), (r * .97, .8), (r, 2.), (r, ln - 2.), (r * .97, ln - .8), (r * .8, ln - .1), (r * .55, ln), (r * .2, ln - .4)], a, d, 'towel', 48)


tub(); ledge(); toilet(); basin(); shattaf(); room()


# ---------------------------------------------------------------- الإضاءة والكاميرا
def area(name, loc, look, sx, sy, w, c=(1, 1, 1), cam=False):
    ld = bpy.data.lights.new(name, 'AREA'); ld.shape = 'RECTANGLE'; ld.size, ld.size_y = sx, sy; ld.energy = w; ld.color = c
    o = bpy.data.objects.new(name, ld); S.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = cam; return o


def camera(loc, look, lens=None, ortho=None, sensor=36.):
    cd = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', cd); S.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); cd.clip_start = .02
    if ortho: cd.type = 'ORTHO'; cd.ortho_scale = ortho
    else: cd.lens = lens; cd.sensor_width = sensor
    S.camera = o; return o


def world(c, s):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = col(c); bg.inputs[1].default_value = s


def hide(objs):
    for o in objs: o.hide_render = True


def ghost(objs):
    """لا تراها الكاميرا، وتظهر في المرآة فقط."""
    for o in objs: o.visible_camera = o.visible_diffuse = o.visible_shadow = o.visible_transmission = False


def light_inside(k=1.):
    """إنارة الغرفة المغلقة: مصابيح السقف وشريط خافت وضوء تحت الماء."""
    for x, y in ((38, 45), (112, 45), (38, 172), (112, 172), (75, 108)):
        ld = bpy.data.lights.new('sp', 'AREA'); ld.shape = 'DISK'; ld.size = .16; ld.energy = 2.1 * k; ld.color = (1., .95, .89)
        o = bpy.data.objects.new('sp', ld); S.collection.objects.link(o); o.location = P(x, y, H - 1.5); o.visible_camera = False
    area('soft', P(W / 2, L / 2, H - 2), P(W / 2, L / 2, 0), 1.1, 1.7, 9. * k, (1., .975, .95))


R = S.render; R.engine = 'CYCLES'; C = S.cycles
asp = 1.
if VIEW == 'hero' and MD == 'c':      # من مكان الكاميرا في b: يُرى باب الغرفة مفتوحًا والشباك؛ والجدار الأيمن وجدار الباب القديم مقطوعان
    ghost(RIGHT + FRONT); hide(CEIL + [o for o in bpy.data.objects if o.name.startswith(('halo', 'mframe', 'mirror'))])
    for yy, zz in ((G.SHAT_Y, G.SHAT_H), (G.SHAT_Y + 2.6, G.VALVE_H)): lathe('cap', [(2.5, 0), (2.5, .4)], P(W + .5, yy, zz), (-1, 0, 0), 'panel')
    lathe('cap', [(3.2, 0), (3.2, .4)], P(G.BASINS['c']['c'], L + .5, 61.6), (0, 1, 0), 'panel')
    cube('k1', W, W + 12, -12, L + 12, -10, 5., 'cut'); cube('k2', -12, W, L, L + 12, -10, 5., 'cut')
    for o in LEFT + TOPW:         # رأس الجدار المقطوع وظهره بلون غامق، ووجهه الداخلي بلاط
        if not o.name.startswith(('left', 'top')): continue
        ci = len(o.data.materials); o.data.materials.append(M['cut'])
        for f in o.data.polygons:
            n, q = f.normal, f.center
            if (n.z > .9 and q.z > 2.1) or q.y > .11 or (o in LEFT and (n.y < -.9 and q.y < -L * .01 + .01 or q.x < -.11)) or (o in TOPW and n.x > .9 and q.x > W * .01 - .01): f.material_index = ci
    world((1., 1., 1.), .50); az = math.radians(float(os.environ.get('AZ', 33)))
    area('key', (3.4, -3.4, 4.6), (.8, -1., .5), 1.5, 1.5, 200., (1., .985, .96)); area('fill', (1.0, -5.6, 3.0), (.8, -1., .6), 3., 2., 30., (.96, .98, 1.))
    camera((.80 + 5.81 * math.sin(az), -1.10 - 5.81 * math.cos(az), 4.55), (.74, -1.10, .72), 58.); R.film_transparent = True
elif VIEW == 'hero':        # الجداران القريبان من الكاميرا مقطوعان: الأيسر وجدار الباب في a، والأيمن وجدار الباب في b
    mir = MD == 'b'; near = RIGHT if mir else LEFT
    ghost(near + FRONT); hide(CEIL + ([] if mir else [o for o in bpy.data.objects if o.name.startswith('end')]))
    if mir:                 # ظهر قاعدتي الشطاف يُرى من خلف الجدار المقطوع: غطاء أبيض
        for yy, zz in ((G.SHAT_Y, G.SHAT_H), (G.SHAT_Y + 2.6, G.VALVE_H)): lathe('cap', [(2.5, 0), (2.5, .4)], P(W + .5, yy, zz), (-1, 0, 0), 'panel')
    kerb = 5.; d = G.DOOR
    if mir: cube('k1', W, W + 12, -12, L + 12, -10, kerb, 'cut')
    else: cube('k1', -12, 0, 0, L + 12, -10, kerb, 'cut')
    cube('k2', -12 if mir else 0, d['x'], L, L + 12, -10, kerb, 'cut'); cube('k3', d['x'] + d['w'], W + (0 if mir else 12), L, L + 12, -10, kerb, 'cut'); cube('k4', d['x'], d['x'] + d['w'], L, L + 12, -10, 0, 'slab')
    for o in (LEFT if mir else RIGHT) + TOPW:         # رأس الجدار المقطوع بلون غامق
        ci = len(o.data.materials); o.data.materials.append(M['cut']); side = o not in TOPW
        for f in o.data.polygons:
            n, q = f.normal, f.center
            if (n.z > .9 and q.z > 2.1) or q.y > .11 or (side and n.y < -.9) or (side and abs(q.x - W * .005) > W * .005 + .11) or (not side and n.x * (1 if mir else -1) > .9 and abs(q.x - W * .005) > W * .005 - .01): f.material_index = ci
    world((1., 1., 1.), .50); m = (lambda x: 1.5 - x) if mir else (lambda x: x)
    area('key', (m(-1.9), -3.4, 4.6), (.8, -1., .5), 1.5, 1.5, 200., (1., .985, .96)); area('fill', (1.0, -5.6, 3.0), (.8, -1., .6), 3., 2., 30., (.96, .98, 1.))
    az = math.radians(float(os.environ.get('AZ', 33 if mir else -54.8)))
    camera((.80 + 5.81 * math.sin(az), -1.10 - 5.81 * math.cos(az), 4.55), (.80 if not mir else .74, -1.10, .72), 58.); R.film_transparent = True
elif VIEW == 'door' and MD == 'c':      # من باب الغرفة، والجدار الأيسر لا تراه الكاميرا
    j = G.TUB_L
    for o in LEFT: o.visible_camera = o.name.startswith('lsill')
    o = cube('side', -.5, -.03, .3, j - .3, 0, G.TUB_H - .4, glow('side', (.74, .75, .755), 1.))      # جانب الجاكوزي الملاصق للجدار المرفوع
    o.visible_diffuse = o.visible_glossy = o.visible_shadow = o.visible_transmission = False
    hide([o for o in LEFT if o.name.startswith(('jam', 'leaf_', 'dp', 'hr', 'hh'))]); area('room', P(-150, 184, 230), P(-45, 184, 0), 1.2, 1.2, 14.)
    for x0, x1, y0, y1, z0, z1 in ((-.6, -.02, -12, 0, -10, H), (-.6, -.02, L, L + 12, -10, H), (-.6, -.02, 0, j, -10, 0), (-12, -.6, j - .5, j - .02, -10, 0)):
        o = cube('sec', x0, x1, y0, y1, z0, z1, glow('cutface', (.17, .18, .185), 1.)); o.visible_diffuse = o.visible_glossy = o.visible_shadow = o.visible_transmission = False
    world((1., 1., 1.), .25); light_inside(1.); asp = 1.; R.film_transparent = True
    e = [float(v) for v in os.environ.get('EYE', '-96,112,172,90,112,46,17').split(',')]
    camera(P(*e[:3]), P(*e[3:6]), e[6])
elif VIEW == 'door':      # من جهة الباب، وجدار الباب لا تراه الكاميرا: المكان نفسه في النموذجين حتى يُقارنا
    for o in FRONT: o.visible_camera = False
    hide([o for o in FRONT if o.name.startswith(('fr1', 'fr2', 'fr3'))])
    for x0, x1, z0, z1 in ((-12, 0, -10, H), (W, W + 12, -10, H), (0, W, -10, 0)):      # مقطع الجدران والأرضية بلون واحد
        o = cube('sec', x0, x1, L + .02, L + .6, z0, z1, glow('cutface', (.17, .18, .185), 1.))
        o.visible_diffuse = o.visible_glossy = o.visible_shadow = o.visible_transmission = False
    world((1., 1., 1.), .25); light_inside(1.); asp = 1.2; R.film_transparent = True
    camera(P(75, 296, 172), P(75, 96, 44), 16.4)
elif VIEW == 'tub':       # من زاوية الجاكوزي إلى الباب
    world((1., 1., 1.), .0); light_inside(1.); asp = 4 / 3
    if MD == 'a': camera(P(9, 9, 196), P(98, 158, 47), 17.5)
    else: camera(P(142, 9, 196), P(46, 158, 47), 17.5)
elif VIEW == 'plan':
    hide(CEIL + FRONT + LEFT); world((1., 1., 1.), .75); asp = L / W
    area('key', (-1.6, .9, 4.2), (.75, -1.1, .3), 1.6, 1.6, 150.)
    camera((W * .005, -L * .005, 6.), (W * .005, -L * .005, 0), ortho=max(W, L) * .01)
    S.camera.rotation_euler = (0, 0, 0)
elif VIEW == 'pano':
    world((1., 1., 1.), .3); light_inside(1.25); asp = .5
    ex, ey = (46, 178) if MD == 'c' else (60, 180)      # مكان العين: مثله في pano.js
    o = camera(P(ex, ey, 150), P(ex, 0, 150), 20.); o.data.type = 'PANO'; o.data.panorama_type = 'EQUIRECTANGULAR'

R.resolution_x = PX; R.resolution_y = round(PX * asp); R.resolution_percentage = 100
C.device = 'CPU'; C.samples = SPP; C.use_adaptive_sampling = True; C.adaptive_threshold = .02 if SPP > 100 else .05
C.max_bounces = 7; C.diffuse_bounces = 4; C.glossy_bounces = 4; C.transmission_bounces = 5; C.transparent_max_bounces = 8
C.caustics_reflective = False; C.caustics_refractive = False; C.sample_clamp_indirect = 6.
C.use_denoising = True
try: C.denoiser = 'OPENIMAGEDENOISE'
except Exception as e: print('denoiser', e)
S.view_settings.view_transform = os.environ.get('VT', 'Khronos PBR Neutral'); S.view_settings.exposure = float(os.environ.get('EV', dict(hero='-0.5', plan='-0.35', door='-0.25', tub='-0.25', pano='-0.25')[VIEW]))
S.view_settings.look = os.environ.get('LOOK', 'None')
R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA' if R.film_transparent else 'RGB'; R.image_settings.color_depth = '8'
R.filepath = OUT
if os.environ.get('CROP'):       # لفحص جزء من الصورة: يسار,أسفل,يمين,أعلى (من 0 إلى 1)
    R.use_border = R.use_crop_to_border = True
    R.border_min_x, R.border_min_y, R.border_max_x, R.border_max_y = map(float, os.environ['CROP'].split(','))


def project(pts):
    from bpy_extras.object_utils import world_to_camera_view as w2c
    bpy.context.view_layer.update()
    return {k: [round(c.x, 5), round(1 - c.y, 5)] for k, p in pts.items() for c in [w2c(S, S.camera, P(*p))]}


if OUT.endswith('.json'):        # مواضع نقاط القياس على الصورة، بلا تصيير: python scene.py hero anchors.json < points.json
    json.dump(project(json.load(sys.stdin)), open(OUT, 'w'), indent=0); sys.exit()
bpy.ops.render.render(write_still=True)
print('OK', OUT)
