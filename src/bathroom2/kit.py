"""أدوات المجسّم في Blender: الخامات والأشكال والكاميرا (المقاسات كلها بالسنتيمتر، وP تحوّلها). يستعملها scene.py."""
import math
import bpy, bmesh
import numpy as np
import shapely
from mathutils import Vector
from shapely.geometry import Polygon, box as sbox

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
M = {}                                   # اسم الخامة -> الخامة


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

    def mapping(s, vec, scale=(1, 1, 1), rot=0., loc=(0, 0, 0)):
        nd = s.n('ShaderNodeMapping'); s.set(nd.inputs['Vector'], vec)
        nd.inputs['Scale'].default_value = scale; nd.inputs['Rotation'].default_value = (0, 0, rot); nd.inputs['Location'].default_value = loc
        return nd.outputs[0]

    def pbr(s, **kw):
        nd = s.n('ShaderNodeBsdfPrincipled')
        for k, v in kw.items(): s.set(nd.inputs[k.replace('_', ' ')], v)
        return nd

    def done(s, sh, far=None):
        """far: لون واحد للأشعة المرتدة من الأسطح غير اللامعة، فلا تُحسب العروق لها (أسرع، والصورة نفسها)."""
        if far is not None:
            d = s.n('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = col(far); mx = s.n('ShaderNodeMixShader')
            s.set(mx.inputs[0], s.n('ShaderNodeLightPath').outputs['Is Diffuse Ray']); s.set(mx.inputs[1], sh); s.set(mx.inputs[2], d); sh = mx
        s.t.links.new(sh.outputs[0], s.out.inputs[0]); return s.m


def hexc(h):
    """لون مثل '#C9A46A' إلى قيم خطية."""
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v)


def col(v, a=1.): return (*hexc(v), a) if isinstance(v, str) else (*v, a) if isinstance(v, tuple) else (v, v, v, a)


def between(a, b, k):
    """لون بين لونين."""
    a, b = col(a), col(b); return tuple(x + (y - x) * k for x, y in zip(a[:3], b[:3]))


def plain(name, c, rough=.35, metal=0., **kw):
    t = NT(name)
    return t.done(t.pbr(Base_Color=col(c), Roughness=rough, Metallic=metal, **kw))


def brushed(name, c, rough=.24):
    """معدن مصقول بخطوط دقيقة."""
    t = NT(name); co = t.n('ShaderNodeTexCoord').outputs['Object']
    n = t.noise(t.mapping(co, (40, 40, 900)), 3., 3.)
    return t.done(t.pbr(Base_Color=col(c), Metallic=1., Roughness=t.rng(n, .3, .7, rough - .05, rough + .07)))


def grid(t, uv, tw, th, ox, oy, grout):
    """شبكة البلاط: معامل الفاصل، ورقم البلاطة عشوائيًا."""
    sp = t.n('ShaderNodeSeparateXYZ'); t.set(sp.inputs[0], uv)
    u = t.math('DIVIDE', t.math('SUBTRACT', sp.outputs[0], ox), tw)
    v = t.math('DIVIDE', t.math('SUBTRACT', sp.outputs[1], oy), th)

    def edge(x, w):
        f = t.math('FRACT', x)
        return t.math('MULTIPLY', t.math('MINIMUM', f, t.math('SUBTRACT', 1., f)), w)
    d = t.math('MINIMUM', edge(u, tw), edge(v, th))
    g = t.rng(d, grout * .5, grout * .5 + .0007, 1., 0.)
    cell = t.n('ShaderNodeCombineXYZ')
    t.set(cell.inputs[0], t.math('FLOOR', u)); t.set(cell.inputs[1], t.math('FLOOR', v))
    return g, cell


def tile(name, tw, th, ox=0., oy=0., grout=.002, base=.90, vein=(.60, .615, .64), veins=1., rough=.13, seed=0., groutc=.70, kind='marble', vary=0.):
    """بلاط: marble رخام بعروق، أو stone حجر هادئ بطبقات أفقية (ترافرتين). كل بلاطة مختلفة. الإحداثيات بالمتر من UV."""
    t = NT(name)
    uv = t.n('ShaderNodeTexCoord').outputs['UV']
    g, cell = grid(t, uv, tw, th, ox, oy, grout); cell.inputs[2].default_value = seed
    wn = t.n('ShaderNodeTexWhiteNoise', noise_dimensions='3D'); t.set(wn.inputs['Vector'], cell)
    mv = t.n('ShaderNodeVectorMath', operation='SCALE'); t.set(mv.inputs[0], wn.outputs['Color']); mv.inputs['Scale'].default_value = 23.
    ad = t.n('ShaderNodeVectorMath', operation='ADD'); t.set(ad.inputs[0], uv); t.set(ad.inputs[1], mv.outputs[0])
    if kind == 'marble':
        p = t.mapping(ad.outputs[0], (1., .38, 1.), math.radians(38))

        def line(scale, width, dist, det=5.):
            n = t.noise(p, scale, det, .55, dist)
            return t.rng(t.math('ABSOLUTE', t.math('SUBTRACT', n, .5)), 0., width, 1., 0.)
        big = t.math('MULTIPLY', line(1.25, .0105, .35, 6.), t.rng(t.noise(p, 1.3, 2.), .40, .60))
        soft = t.math('MULTIPLY', line(1.25, .050, .35, 6.), t.rng(t.noise(p, 1.3, 2.), .42, .64))
        fine = t.math('MULTIPLY', line(3.1, .0085, .8, 7.), t.rng(t.noise(p, 2.1, 2.), .46, .66))
        haze = t.rng(t.noise(p, 1.4, 5., .6, .5), .42, .78)
        k = t.math('ADD', t.math('ADD', t.math('MULTIPLY', big, .46 * veins), t.math('MULTIPLY', soft, .20 * veins)),
                   t.math('ADD', t.math('MULTIPLY', fine, .26 * veins), t.math('MULTIPLY', haze, .10 * veins)), clamp=True)
    else:
        p = ad.outputs[0]
        band = t.rng(t.noise(t.mapping(p, (.55, 5.5, 1.)), 2.2, 6., .62, .55), .36, .68)
        thin = t.rng(t.noise(t.mapping(p, (.9, 26., 1.)), 1.8, 5., .6, .3), .52, .72)
        cloud = t.rng(t.noise(p, 1.7, 5., .6, .4), .36, .70)
        pore = t.rng(t.noise(t.mapping(p, (14., 60., 1.)), 2.4, 2., .5), .70, .76)
        k = t.math('ADD', t.math('ADD', t.math('MULTIPLY', band, .42 * veins), t.math('MULTIPLY', thin, .16 * veins)),
                   t.math('ADD', t.math('MULTIPLY', cloud, .28 * veins), t.math('MULTIPLY', pore, .18 * veins)), clamp=True)
    c = t.mix(k, col(base), col(vein))
    if vary:                             # تفاوت خفيف في درجة كل بلاطة
        hs = t.n('ShaderNodeHueSaturation'); t.set(hs.inputs['Color'], c); t.set(hs.inputs['Value'], t.rng(wn.outputs['Value'], 0., 1., 1 - vary, 1 + vary, False)); c = hs.outputs[0]
    bump = t.n('ShaderNodeBump'); bump.inputs['Strength'].default_value = .5; bump.inputs['Distance'].default_value = .0012
    t.set(bump.inputs['Height'], t.math('SUBTRACT', 1., g))
    b = t.pbr(Base_Color=t.mix(g, c, col(groutc)), Roughness=t.rng(g, 0., 1., rough, .75), Normal=bump.outputs[0])
    return t.done(b, between(base, vein, .10 if kind == 'marble' else .30))


def wood(name, light, dark, rough=.42, seed=0.):
    """خشب عروقه أفقية."""
    t = NT(name); uv = t.n('ShaderNodeTexCoord').outputs['UV']
    a = t.noise(t.mapping(uv, (.9, 13., 1.), loc=(seed, seed * 1.7, 0)), 2.1, 7., .62, .8)
    b = t.noise(t.mapping(uv, (4., 230., 1.), loc=(seed, 0, 0)), 2.6, 3., .6)
    k = t.math('ADD', t.math('MULTIPLY', t.rng(a, .34, .66), .72), t.math('MULTIPLY', t.rng(b, .3, .75), .28), clamp=True)
    bump = t.n('ShaderNodeBump'); bump.inputs['Strength'].default_value = .22; bump.inputs['Distance'].default_value = .0006; t.set(bump.inputs['Height'], b)
    return t.done(t.pbr(Base_Color=t.mix(k, col(light), col(dark)), Roughness=rough, Normal=bump.outputs[0]), between(light, dark, .5))


def pane_glass(name, tint=(.955, .985, .975)):
    """زجاج شفاف رفيع: انعكاس حسب زاوية النظر، ولا يحجب الضوء."""
    t = NT(name)
    tr = t.n('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = col(tint)
    gl = t.n('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = 0.; gl.inputs[0].default_value = col(1.)
    fr = t.n('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.5
    lp = t.n('ShaderNodeLightPath'); mx = t.n('ShaderNodeMixShader'); ge = t.n('ShaderNodeNewGeometry')
    f = t.math('MULTIPLY', fr.outputs[0], t.math('SUBTRACT', 1., t.math('MAXIMUM', lp.outputs['Is Shadow Ray'], lp.outputs['Is Diffuse Ray'])))
    f = t.math('MULTIPLY', f, t.math('SUBTRACT', 1., ge.outputs['Backfacing']))      # من الداخل لا انعكاس، وإلا اسودّ الزجاج من الزوايا المائلة
    t.set(mx.inputs[0], f); t.set(mx.inputs[1], tr); t.set(mx.inputs[2], gl)
    return t.done(mx)


def glow(name, c, power):
    t = NT(name); e = t.n('ShaderNodeEmission'); e.inputs[0].default_value = col(c); e.inputs[1].default_value = power
    return t.done(e)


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
            lp[uv].uv = (-c.y, c.z) if a == 0 else (c.x, c.z) if a == 1 else (c.x, -c.y)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o)
    me.materials.append(M[mat] if isinstance(mat, str) else mat)
    return o


def mesh(name, vs, fs, mat, **kw):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs], [], fs); me.validate()
    return finish(me, mat, name=name, **kw)


def ring(poly, c, n=360):
    """حدّ الشكل نقاطًا متساوية الزوايا حول المركز (الأشكال هنا كلها نجمية حول مركزها)، ومعها زوايا المستطيل نفسها."""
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


def extrude(name, pts, f0, f1, mat, bevel=0., seg=3, **kw):
    """مضلع pts=[(أ، ب)…] يُرفع بين f0(أ، ب) وf1(أ، ب)، بحواف مدوّرة اختياريًا."""
    n = len(pts); vs = [f0(*p) for p in pts] + [f1(*p) for p in pts]
    fs = [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    if not bevel: return mesh(name, vs, fs, mat, **kw)
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs], [], fs)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    es = [e for e in bm.edges if e.calc_face_angle(0.) > math.radians(30)]
    bmesh.ops.bevel(bm, geom=es, offset=bevel * .01, segments=seg, profile=.5, affect='EDGES', clamp_overlap=True)
    bm.to_mesh(me); bm.free()
    return finish(me, mat, name=name, **kw)


def prism(name, poly, z0, z1, mat, bevel=0., seg=3, **kw):
    return extrude(name, list(poly.exterior.coords)[:-1], lambda x, y: P(x, y, z0), lambda x, y: P(x, y, z1), mat, bevel, seg, **kw)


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


def cloth(name, path, y0, y1, mat, amp=.42, n=60):
    """قماش مدلّى: path = [(البعد عن الجدار، الارتفاع)…] يمتد من y0 إلى y1 على الجدار الأيسر."""
    pp = [tuple(np.interp(s, range(len(path)), [q[k] for q in path]) for k in (0, 1)) for s in np.linspace(0, len(path) - 1, 60)]
    top = max(z for _, z in pp); vs = []
    for i in range(n + 1):
        y = y0 + (y1 - y0) * i / n
        for px, pz in pp: vs.append(P(px + (amp * math.sin(i * .55) * min(1., abs(pz - top) / 30) + .2 * math.sin(i * .23 + 1.)), y, pz))
    m = len(pp); fs = [(i * m + k, i * m + k + 1, (i + 1) * m + k + 1, (i + 1) * m + k) for i in range(n) for k in range(m - 1)]
    t = mesh(name, vs, fs, mat, angle=180); sm = t.modifiers.new('s', 'SOLIDIFY'); sm.thickness = .006; return t


def plant(at, h, seed=4, n=34, pot='pot'):
    """نبتة صغيرة في أصيص."""
    lathe('pot', [(2.9, 0), (3.6, .3), (4.2, 6.8), (3.9, 7.2), (3.5, 7.0), (3.4, 6.2)], at, (0, 0, 1), pot)
    rs = np.random.RandomState(seed); at = Vector(at)
    for i in range(n):
        a = rs.uniform(0, 2 * math.pi); ln = rs.uniform(.55, 1.) * h; el = rs.uniform(.55, 1.35); w = rs.uniform(1.0, 1.7)
        base = at + Vector((.012 * math.cos(a), .012 * math.sin(a), .062))
        d = Vector((math.cos(a), math.sin(a), 0)); sd = Vector((-d.y, d.x, 0)); vs = []
        for k in range(7):
            s = k / 6; hh = math.sin(el) * ln * s - 2.6 * s * s; o = math.cos(el) * ln * s + 1.4 * s * s
            q = base + d * (o * .01) + Vector((0, 0, hh * .01)); ww = w * math.sin(math.pi * min(1., s * .92 + .07)) ** .8
            vs += [q - sd * ww * .005, q + Vector((0, 0, -.0012)), q + sd * ww * .005]
        mesh('leaf', vs, [(3 * k + j, 3 * k + j + 1, 3 * k + j + 4, 3 * k + j + 3) for k in range(6) for j in range(2)], 'leaf', angle=180)


# ---------------------------------------------------------------- الإضاءة والكاميرا
def aim(o, loc, look): o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o


def area(name, loc, look, sx, sy, w, c=(1, 1, 1), cam=False, gloss=True, disk=False):
    ld = bpy.data.lights.new(name, 'AREA'); ld.shape = 'DISK' if disk else 'RECTANGLE'; ld.size = sx; ld.energy = w; ld.color = c
    if not disk: ld.size_y = sy
    o = bpy.data.objects.new(name, ld); S.collection.objects.link(o); o.visible_camera = cam; o.visible_glossy = gloss; return aim(o, loc, look)


def camera(loc, look, lens=None, ortho=None, sensor=36., shift=(0, 0)):
    cd = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', cd); S.collection.objects.link(o); aim(o, loc, look); cd.clip_start = .02
    if ortho: cd.type = 'ORTHO'; cd.ortho_scale = ortho
    else: cd.lens = lens; cd.sensor_width = sensor; cd.shift_x, cd.shift_y = shift
    S.camera = o; return o


def world(c, s):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = col(c); bg.inputs[1].default_value = s


def hide(objs):
    for o in objs: o.hide_render = True


def ghost(objs, glossy=True):
    """لا تراها الكاميرا. glossy: تبقى في المرآة والانعكاسات، ولا تؤثر في الإضاءة."""
    for o in objs:
        o.visible_camera = o.visible_diffuse = o.visible_shadow = o.visible_transmission = False; o.visible_glossy = glossy


def project(pts):
    from bpy_extras.object_utils import world_to_camera_view as w2c
    bpy.context.view_layer.update()
    return {k: [round(c.x, 5), round(1 - c.y, 5)] for k, p in pts.items() for c in [w2c(S, S.camera, P(*p))]}
