"""مقاسات الحمام الجديد كلها في مكان واحد (بالسنتيمتر): منها الرسوم والصور والجداول وملف الطباعة، فلا يختلف رقم عن رقم.

طلب الأم (٢٣ ديسمبر ٢٠٢٦): «اريد ان ابني حمام / عرضه مع البلك متر / وطوله بدون البلك 2.179» ومعه رسمتها: من الشباك إلى الباب
على الجدار الأيسر: مروش، ثم حاجز شفاف، ثم كرسي، ثم مغسلة، والباب في الجدار القصير المقابل للشباك.
ثم قالت لما رأت الكرسي ملفوفًا وظهره إلى الحاجز: «ضع الكرسي على الجدار بجانب المغسلة وليس على الحاجز».

  a  رسمتها كما هي: الكرسي على الجدار الأيسر بجانب المغسلة. العرض الصافي 85، فالكرسي معلّق قصير (48) وصندوق مائه داخل الجدار
  b  فكرة ثانية إذا احتاجت مكانًا أوسع أمام الكرسي: الباب في الجدار الطويل، والكرسي في آخر الحمام

الأصل (0,0) زاوية المروش (أعلى يسار رسمتها) على وجه البلاط، وx إلى اليمين، وy إلى جهة الباب في رسمتها، وz الارتفاع.
python geom.py [ملف json]   يفحص أن كل قطعة تدخل، ويكتب المقاسات للصفحة (يحتاج shapely).
"""
import json, math, sys

# ---- أرقام الأم ----
OUT_W = 100.0                    # العرض مع البلك
IN_L = 217.9                     # الطول بدون البلك

# ---- مفترض، ويُكتب في الصفحة على أنه مفترض ----
BLOCK, SIDES = 10.0, 1           # سماكة البلك، وعدد جدران البلك الداخلة في المتر
FIN = 2.5                        # لياسة وبلاط على كل وجه
H = 250.0                        # ارتفاع السقف


def net(block=BLOCK, sides=SIDES, out=OUT_W): return out - block * sides - 2 * FIN


W, L = net(), IN_L - 2 * FIN     # المقاس الصافي بعد البلاط

# ---- القطع ----
SH = dict(l=80.0, drop=2.0, set_y=40.0, mixer=110.0, head=205.0, head_x=42.0, drain_w=60.0, drain_d=7.0, drain_y=6.0)      # المروش: على الجدار الأيسر، وصفايته الطولية تحت الشباك
GLASS = dict(w=35.0, t=0.8, h=200.0)
HUNG = dict(w=36.0, d=48.0, seat=42.0, lid=44.4, low=9.0, plate=100.0, outlet=23.0, niche_w=50.0, niche_h=115.0, niche_d=12.0)      # كرسي معلّق قصير؛ niche تجويف صندوق الماء المخفي في الجدار (الرفيع منه عمقه 8)
WC = dict(w=36.0, d=60.0, seat=42.0, tank=80.0, tank_d=16.5, valve=20.0, setout=25.0)      # كرسي عادي بخزان، على الأرض (في b، وللمقارنة في a)؛ setout من ظهره إلى مركز صرفه
BASIN = dict(w=40.0, d=22.0, h=13.0, rim=85.0, water=60.0, waste=52.0)
MIRROR = dict(w=40.0, h=80.0, bottom=108.0)
WINDOW = dict(w=50.0, h=50.0, z=175.0, x=W / 2)      # z حافته السفلى
DOOR = dict(w=70.0, h=205.0, frame=5.0)
SHAT = dict(h=65.0, valve=28.0)
MIN = dict(side=38.1, front=53.3)                    # كود السباكة الدولي IPC 405.3.1
KNEE = 67.0                                          # من الجدار إلى ركبتي بالغ جالس على الكرسي المعلّق: 6 خلفه و61 من ظهره إلى ركبته، بالتقريب

GY = SH['l']                                         # وجه الزجاج من جهة المروش
A = dict(wc=dict(face='E', c=119.0), basin=dict(y0=157.5), door=dict(wall='S', p0=W - DOOR['frame'] - DOOR['w']), shat=dict(wall='L', p=147.0), paper=dict(wall='L', p=91.0))
B = dict(wc=dict(face='N', c=W / 2, y0=L - WC['d'], y1=L), basin=dict(y0=99.0), door=dict(wall='R', p0=92.0), shat=dict(wall='S', p=W / 2 + WC['w'] / 2 + 9.0), paper=dict(wall='L', p=163.0))
A['wc'].update(y0=A['wc']['c'] - HUNG['w'] / 2, y1=A['wc']['c'] + HUNG['w'] / 2)
MODELS = dict(a=A, b=B)
for _m in MODELS.values(): _m['basin'].update(y1=_m['basin']['y0'] + BASIN['w'], c=_m['basin']['y0'] + BASIN['w'] / 2); _m['door']['p1'] = _m['door']['p0'] + DOOR['w']
DRAIN = dict(a=(60.0, 150.0), b=(11.0, 151.0), w=10.0)            # صفاية ثانية لباقي الأرضية
EYE = dict(a=(52.0, 172.0, 150.0), b=(50.0, 128.0, 150.0))        # مكان النظر في صورة 360


def wc_outline(m, n=60):
    """الكرسي من فوق: ظهر مستقيم ومقدمة نصف بيضاوية."""
    q = MODELS[m]['wc']; w, d, a = (HUNG['w'], HUNG['d'], 26.0) if m == 'a' else (WC['w'], WC['d'], 27.0); hw = w / 2
    p = [(-hw, 0), (hw, 0)] + [(hw * math.cos(math.pi * i / n), d - a + a * math.sin(math.pi * i / n)) for i in range(n + 1)]
    return [(v, q['c'] + u) if m == 'a' else (q['c'] + u, q['y1'] - v) for u, v in p]


def basin_box(m):
    from shapely.geometry import box
    b = MODELS[m]['basin']; return box(0, b['y0'], BASIN['d'], b['y1'])


def use(m):
    """ما يحدد راحة النموذج: ما أمام الكرسي وعلى جانبيه، وما أمام المغسلة وبجانبها، والمدخل."""
    M = MODELS[m]; q, b, d = M['wc'], M['basin'], M['door']; glass = GY + GLASS['t']; elbow = min(b['c'] - glass, L - b['c'])
    if m == 'a': return dict(front=W - HUNG['d'], side=min(q['c'] - glass, b['y0'] - q['c']), knee=W - KNEE, sink=W - BASIN['d'], elbow=elbow, entry=d['p1'] - max(d['p0'], BASIN['d']))
    return dict(front=q['y0'] - glass, side=min(q['c'], W - q['c']), sink=W - BASIN['d'], elbow=elbow, entry=q['y0'] - d['p0'])


def points(m):
    """نقاط السباك: الاسم، وبُعدها عن الجدار الأيسر (x) وعن جدار الشباك (y) من وجه البلاط، وارتفاعها (None = في الأرض)، وملاحظة."""
    M = MODELS[m]; q, b = M['wc'], M['basin']; h = HUNG
    return [dict(n='خلاط المروش', x=0.0, y=SH['set_y'], z=SH['mixer'], t='حار وبارد، بينهما 15'), dict(n='صفاية المروش', x=W / 2, y=SH['drain_y'] + 2, z=None, t=f"طولها {SH['drain_w']:.0f}"),
            dict(n='صرف الكرسي', x=0.0, y=q['c'], z=h['outlet'], t='ماسورة 11 داخل الجدار'), dict(n='صندوق ماء الكرسي', x=0.0, y=q['c'], z=h['plate'], t=f"زر الدفع؛ التجويف {h['niche_w']:.0f} × {h['niche_h']:.0f}، وعمقه {h['niche_d']:.0f}"),
            dict(n='الشطاف', x=0.0, y=M['shat']['p'] + 2.6, z=SHAT['valve'], t=f"بارد، ومقبضه على {SHAT['h']:.0f}"), dict(n='الصفاية الثانية', x=DRAIN[m][0], y=DRAIN[m][1], z=None, t='لباقي الأرضية'),
            dict(n='ماء المغسلة', x=0.0, y=b['c'], z=BASIN['water'], t='حار وبارد، بينهما 15'), dict(n='صرف المغسلة', x=0.0, y=b['c'], z=BASIN['waste'], t='')]


FITS = dict(wc=[38.0, 50.0], basin=[45.0, 25.0])      # أكبر كرسي ومغسلة في a: يبقى أمام الكرسي 35 على الأقل، وبجانب المغسلة 55 للدخول


def choice(block, sides):
    """ما الذي يبقى إذا تغيّرت سماكة البلك: العرض الصافي، وما أمام الكرسي، وما أمام ركبتي البالغ، ودرفة الباب، والعرض مع البلك الذي يبقي 85 صافيًا."""
    w = net(block, sides); knee = w - KNEE; ok = 'good' if knee >= 17 else 'tight' if knee >= 12 else 'edge' if knee >= 7 else 'no'
    return dict(block=block, sides=sides, w=w, front=w - HUNG['d'], knee=knee, leaf=min(70.0, w - 15), need=W + block * sides + 2 * FIN, ok=ok)


STD_FRONT = W - WC['d']                                          # أمام كرسي عادي على الجدار نفسه
STD_KNEE = W - (WC['tank_d'] + 5 + 61)                           # وما يبقى أمام ركبتي البالغ عليه، بالتقريب
NEEDS = HUNG['d'] + MIN['front'] + 2 * FIN + BLOCK * SIDES       # العرض مع البلك الذي يبقي 53.3 أمام الكرسي المعلّق


def data():
    return dict(OUT_W=OUT_W, IN_L=IN_L, BLOCK=BLOCK, FIN=FIN, W=W, L=L, H=H, shower=SH, glass=GLASS, gy=GY, open=W - GLASS['w'], hung=HUNG, wc=WC, basin=BASIN, mirror=MIRROR, window=WINDOW, door=DOOR, shat=SHAT, min=MIN, drain=DRAIN, eye=EYE,
                models={k: dict(m, use=use(k)) for k, m in MODELS.items()}, points=points('a'), fits=FITS, choices=[choice(t, s) for s in (1, 2) for t in (10.0, 15.0, 20.0)], needs=NEEDS, std=dict(front=STD_FRONT, knee=STD_KNEE), knee=KNEE)


def check():
    from shapely.geometry import Polygon, box
    room = box(0, 0, W, L); bad, r = [], dict(W=W, L=L, needs=NEEDS, std_front=STD_FRONT, std_knee=STD_KNEE)
    for m, M in MODELS.items():
        parts = dict(shower=box(0, 0, W, GY), glass=box(0, GY, GLASS['w'], GY + GLASS['t']), wc=Polygon(wc_outline(m)), basin=basin_box(m)); names = list(parts)
        for n, p in parts.items():
            if p.difference(room.buffer(1e-6)).area > 1e-6: bad.append(f'{m}: {n} خارج الحمام')
        for i, n in enumerate(names):
            for k in names[i + 1:]:
                if parts[n].intersection(parts[k]).area > .01: bad.append(f'{m}: {n} يصطدم بـ {k}')
        d = M['door']; span = W if d['wall'] == 'S' else L
        if d['p0'] - DOOR['frame'] < -.01 or d['p1'] + DOOR['frame'] > span + .01: bad.append(f'{m}: إطار الباب أعرض من الجدار')
        u = use(m); r.update({f'{m}_{k}': v for k, v in u.items()})
        for k, lo in (('sink', MIN['front']), ('side', MIN['side']), ('entry', 55.0), *((('front', MIN['front']), ('elbow', MIN['side'])) if m == 'b' else (('front', 35.0), ('elbow', 35.0)))):
            if u[k] < lo: bad.append(f'{m}: {k} = {u[k]:.1f} أقل من {lo}')
    (ww, wd), (bw, bd) = FITS.values(); r['fits'] = (W - wd, A['door']['p1'] - bd, A['basin']['c'] - bw / 2 - A['wc']['c'])
    if W - wd < 35 or A['door']['p1'] - bd < 55 or A['basin']['c'] - bw / 2 < A['shat']['p'] + 5: bad.append('a: أكبر المقاسات تضيّق المكان')
    if min(GY, W) < 76.2: bad.append('المروش أصغر من 76.2')
    return r, bad


if __name__ == '__main__':
    if len(sys.argv) > 1: json.dump(data(), open(sys.argv[1], 'w'), indent=1)
    r, bad = check()
    for k, v in r.items(): print(f'{k:10}', round(v, 2) if isinstance(v, float) else v)
    for c in data()['choices']: print({k: round(v, 1) if isinstance(v, float) else v for k, v in c.items()})
    print('خطأ: ' + '؛ '.join(bad) if bad else 'كل القطع تدخل بلا تصادم')
    sys.exit(bool(bad))
