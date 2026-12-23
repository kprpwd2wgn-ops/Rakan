"""أدوات الرسم ثلاثي الأبعاد (Blender مكتبة بايثون): خامات، وأشكال من مقاسات بالسنتيمتر، وكاميرا وإضاءة.
مأخوذة من src/bathroom/scene.py (الحمام الأول، وله نسخته داخل ملفه)، ويستعملها scene.py في هذا المجلد وأي غرفة أخرى.
الإحداثيات: x إلى اليمين، وy إلى أسفل المخطط، وz الارتفاع، كلها بالسنتيمتر عبر P(). الخامات في M يملؤها ملف المشهد.
يحتاج: bpy==5.2.6 shapely numpy"""
import json, math, os, sys
import bpy, bmesh
import numpy as np
import shapely
from mathutils import Vector
from shapely.geometry import Polygon, box as sbox
from shapely import affinity

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
M = {}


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


def hoop(name, prof, at, axis, mat, seg=128):
    """حلقة: مقطع مغلق prof = [(نصف القطر، البعد على المحور)…] يدور حول المحور."""
    ax = Vector(axis).normalized(); t = ax.orthogonal().normalized(); b = ax.cross(t); m = len(prof)
    vs = [at + (t * math.cos(2 * math.pi * i / seg) + b * math.sin(2 * math.pi * i / seg)) * (r * .01) + ax * (h * .01) for r, h in prof for i in range(seg)]
    fs = [(k * seg + i, k * seg + (i + 1) % seg, (k + 1) % m * seg + (i + 1) % seg, (k + 1) % m * seg + i) for k in range(m) for i in range(seg)]
    return mesh(name, vs, fs, mat, angle=30)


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


def thin_glass(name, tint=(.93, .975, .965), rough=.0, refl=1.):
    """زجاج رقيق بلا انكسار: يمرّ الضوء من خلاله، ويعكس عند الزوايا المائلة (من وجهه الأمامي فقط، وإلا انحبس الضوء بين الوجهين وظهر أسود)."""
    t = NT(name); tr = t.n('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = col(tint)
    gl = t.n('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = rough; gl.inputs[0].default_value = col(1.)
    fr = t.n('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.5; lp = t.n('ShaderNodeLightPath'); ge = t.n('ShaderNodeNewGeometry'); mx = t.n('ShaderNodeMixShader')
    see = t.math('SUBTRACT', 1., t.math('MAXIMUM', ge.outputs['Backfacing'], t.math('MAXIMUM', lp.outputs['Is Shadow Ray'], lp.outputs['Is Diffuse Ray'])))
    t.set(mx.inputs[0], t.math('MULTIPLY', t.math('MULTIPLY', fr.outputs[0], refl), see))
    t.set(mx.inputs[1], tr); t.set(mx.inputs[2], gl); return t.done(mx)


def project(pts):
    """مواضع نقاط (بالسنتيمتر) على الصورة، نسبة من 0 إلى 1."""
    from bpy_extras.object_utils import world_to_camera_view as w2c
    bpy.context.view_layer.update()
    return {k: [round(c.x, 5), round(1 - c.y, 5)] for k, p in pts.items() for c in [w2c(S, S.camera, P(*p))]}


def render(out, px, asp, spp, ev=0., film=False):
    R = S.render; R.engine = 'CYCLES'; C = S.cycles
    R.resolution_x = px; R.resolution_y = round(px * asp); R.resolution_percentage = 100; R.film_transparent = film
    C.device = 'CPU'; C.samples = spp; C.use_adaptive_sampling = True; C.adaptive_threshold = .02 if spp > 100 else .05
    C.max_bounces = 8; C.diffuse_bounces = 4; C.glossy_bounces = 4; C.transmission_bounces = 5; C.transparent_max_bounces = 12
    C.caustics_reflective = C.caustics_refractive = False; C.sample_clamp_indirect = 6.; C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'
    S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.exposure = float(os.environ.get('EV', ev)); S.view_settings.look = 'None'
    R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA' if film else 'RGB'; R.image_settings.color_depth = '8'; R.filepath = out
    if os.environ.get('CROP'):       # لفحص جزء من الصورة: يسار,أسفل,يمين,أعلى (من 0 إلى 1)
        R.use_border = R.use_crop_to_border = True
        R.border_min_x, R.border_min_y, R.border_max_x, R.border_max_y = map(float, os.environ['CROP'].split(','))
    bpy.ops.render.render(write_still=True); print('OK', out)
