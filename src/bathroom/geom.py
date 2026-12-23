"""مقاسات الحمام كلها في مكان واحد (بالسنتيمتر): منها الرسمة والصور والجدول، فلا يختلف رقم عن رقم.

ثلاثة نماذج يختلف فيها الباب والمغسلة، والباقي في مكانه:
  a  نموذج كلود: المغسلة على الجدار الأيمن فوق خزانة الجهاز
  b  فكرة الأم: المغسلة خلف الباب (على الجدار الأيسر بين الجاكوزي والباب)، والباب يفتح جهة الكرسي
  c  فكرة الأم الثانية (رسمتها الرابعة): يُغلق الباب الحالي، ويُفتح باب من الغرفة في أسفل الجدار الأيسر، والمغسلة على جدار الباب القديم

الأصل (0,0) هو الزاوية العلوية اليسرى في رسمة الأم (زاوية الجاكوزي)، وx إلى اليمين، وy إلى جهة الباب، وz الارتفاع.
python3 src/bathroom/geom.py [ملف json]   يفحص أن كل قطعة تدخل، ويكتب المقاسات للصفحة.
"""
import json, math, sys

# ---- أرقام الأم ----
W, L = 150.5, 217.9              # عرض الحمام وطوله
TUB_W, TUB_L = 144.1, 149.0      # الجاكوزي: عرضه مع عرض الحمام، وطوله مع طوله

# ---- أرقام مقترحة (لم تُذكر، فتُكتب في الصفحة على أنها تقديرية) ----
H = 250.0                        # ارتفاع السقف
TUB_H = 58.0                     # ارتفاع حافة الجاكوزي
TUB_A = TUB_B = 60.0             # الجزء المستقيم من كل طرف قبل الواجهة المنحنية
TUB_SAG = 15.0                   # بروز الواجهة المنحنية
DOOR = dict(x=5.0, w=70.0, h=205.0)               # الباب الحالي (في a وb)
RDOOR = dict(y=TUB_L + 4.4, w=60.0, h=205.0)      # باب الغرفة (في c): كل ما بقي من الجدار الأيسر بعد الجاكوزي، بعد إطار 4.4 و4.5
LEDGE_D, LEDGE_END, LEDGE_H = 30.0, 141.5, 58.0      # الدكّة التي تخفي الجهاز
WC = dict(w=36.0, d=60.0, seat=42.0, tank=80.0, tank_d=16.5)
MIRROR = dict(w=40.0, h=80.0, bottom=108.0)
SHAT_H, VALVE_H = 65.0, 28.0

# المغسلة: side جدارها (R الأيمن، L الأيسر، F جدار الباب الحالي)، وy0 وy1 وc طرفاها ومركزها على امتداد جدارها (في F تُقاس من الجدار الأيسر)
BASINS = dict(a=dict(side='R', w=40.0, d=25.0, y1=LEDGE_END), b=dict(side='L', w=45.0, d=22.0, y1=TUB_L + 3 + 45.0), c=dict(side='F', w=40.0, d=20.0, y1=92.0))
for _b in BASINS.values(): _b.update(h=13.0, rim=85.0, y0=_b['y1'] - _b['w'], c=_b['y1'] - _b['w'] / 2)
HINGE = dict(a='L', b='R', c='T')      # مفصلة الباب من الداخل (T من جهة الجاكوزي)؛ في النماذج كلها يفتح للخارج
WC['c'] = (LEDGE_END + L) / 2     # في منتصف المسافة بين الدكّة وجدار الباب
WC['y0'], WC['y1'] = WC['c'] - WC['w'] / 2, WC['c'] + WC['w'] / 2
SHAT_Y = (LEDGE_END + WC['y0']) / 2

# شباك دائري في جدار الجاكوزي، كما في رسمة الأم الثالثة: مركز الدائرة على 0.446 من عرض الجدار وقطرها 0.255 منه؛ الارتفاع مقترح
WINDOW = dict(x=67.0, d=40.0, z=172.0)

# ---- الحمام الآن: المواضع مقروءة من رسمة الأم الثانية (تقريبية، والرسمة ليست بمقياس) ----
#   في رسمتها عرض الحمام 607 نقطة وطوله 774؛ الكرسي بين 177 و339 نقطة من جدار الجاكوزي، والمغسلة بين 484 و640
NOW = dict(shower=dict(w=75.0, l=75.0),
           wc=dict(c=round((177 + 339) / 2 / 774 * L), w=36.0, d=60.0),
           basin=dict(c=round((484 + 640) / 2 / 774 * L), w=45.0, d=38.0))


def arc():
    """الواجهة المنحنية: مركز القوس ونصف قطره وزاويتا طرفيه."""
    x1, y1, x2, y2 = TUB_W, TUB_A, TUB_B, TUB_L
    c = math.hypot(x2 - x1, y2 - y1)
    r = ((c / 2) ** 2 + TUB_SAG ** 2) / (2 * TUB_SAG)
    nx, ny = (y2 - y1) / c, (x1 - x2) / c
    cx, cy = (x1 + x2) / 2 + nx * (TUB_SAG - r), (y1 + y2) / 2 + ny * (TUB_SAG - r)
    return cx, cy, r, math.atan2(y1 - cy, x1 - cx), math.atan2(y2 - cy, x2 - cx)


def tub_outline(n=120):
    cx, cy, r, a1, a2 = arc()
    pts = [(0, 0), (TUB_W, 0)]
    pts += [(cx + r * math.cos(a1 + (a2 - a1) * i / n), cy + r * math.sin(a1 + (a2 - a1) * i / n)) for i in range(n + 1)]
    return pts + [(0, TUB_L)]


def arc_x(y):
    cx, cy, r, *_ = arc()
    return cx + math.sqrt(r * r - (y - cy) ** 2)


def arc_y(x):
    cx, cy, r, *_ = arc()
    return cy + math.sqrt(r * r - (x - cx) ** 2)


LEDGE_X = W - LEDGE_D
LEDGE_Y0 = arc_y(LEDGE_X)         # حيث تلتقي الدكّة بواجهة الجاكوزي


def ledge_outline(n=40):
    pts = [(TUB_W, 0), (W, 0), (W, LEDGE_END), (LEDGE_X, LEDGE_END)]
    ys = [LEDGE_Y0 + (TUB_A - LEDGE_Y0) * i / n for i in range(n + 1)]
    return pts + [(arc_x(y), y) for y in ys]


def wc_outline(n=60):
    """الكرسي من فوق: خزان ثم مقعد مقدمته نصف بيضاوي."""
    c, hw = WC['c'], WC['w'] / 2
    a = 27.0
    ex = W - WC['d'] + a
    pts = [(W, c - hw), (W, c + hw)]
    pts += [(ex - a * math.sin(math.pi * i / n), c + hw * math.cos(math.pi * i / n)) for i in range(n + 1)]
    return pts


# مكان الجهاز داخل الخزانة، وأكبر مقاس يدخل من كل قطعة تُشترى
DEVICE = dict(d=25.0, w=40.0, h=50.0, x=W - 25.0, y=LEDGE_END - 2 - 40.0)
MAXI = dict(a=[40, math.floor(W - arc_x(BASINS['a']['y0']))], b=[50, 25], c=[45, 20], wc_d=math.floor((W - DOOR['x'] - DOOR['w'] - 5) / 5) * 5)


# خيار باب أوسع في c: الجاكوزي نفسه يُدار ربع دورة إلى الزاوية اليمنى، فيصير طوله مع عرض الحمام، والجهاز على الجدار الأيسر بينه وبين الباب
ALT = dict(end=143.6, door=65.0, basin=dict(w=45.0, d=22.0, c=45.0), gap=W - TUB_L, wc=(TUB_W + L) / 2, wc_side=(L - TUB_W) / 2, d=LEDGE_D, ly=arc_x(W - LEDGE_D))
ALT.update(y=ALT['end'] + 4.4, front=L - ALT['basin']['d'] - arc_x(W - ALT['basin']['c']))


def basin_box(k):
    from shapely.geometry import box
    b = BASINS[k]; return dict(R=lambda: box(W - b['d'], b['y0'], W, b['y1']), L=lambda: box(0, b['y0'], b['d'], b['y1']), F=lambda: box(b['y0'], L - b['d'], b['y1'], L))[b['side']]()


def use(k):
    """كيف تُستعمل المغسلة: ما أمامها، وأقرب مكان للوقوف، وعرض المدخل بجانبها، وأوسع دائرة للوقوف."""
    from shapely.geometry import Polygon, box, Point
    b, bb = BASINS[k], basin_box(k)
    free = box(0, 0, W, L).difference(Polygon(tub_outline())).difference(Polygon(ledge_outline())).difference(Polygon(wc_outline()))
    if b['side'] != 'R': free = free.difference(bb)
    grid = [Point(x / 2, y / 2) for x in range(0, 302, 2) for y in range(180, 436, 2)]
    grid = [(p, free.boundary.distance(p)) for p in grid if free.contains(p)]
    right = DOOR['x'] + DOOR['w']
    if k == 'c':      # من باب الغرفة: المدخل بعرض الباب، ولا شيء بجانبه حتى طرف المغسلة
        return dict(front=L - b['d'] - arc_y(b['c']), front_to='الجاكوزي', stand=20, passage=RDOOR['w'], clear=b['y0'], circle=2 * max(r for _, r in grid))
    return dict(front=W - WC['d'] - b['d'] if b['side'] == 'L' else W - b['d'] - arc_x(b['c']), front_to='الكرسي' if b['side'] == 'L' else 'الجاكوزي',
                stand=round(min(p.distance(bb) for p, r in grid if r >= 20)), passage=right - max(DOOR['x'], b['d'] if b['side'] == 'L' else 0),
                circle=2 * max(r for _, r in grid))


def data():
    from shapely.geometry import Polygon
    cx, cy, r, a1, a2 = arc()
    return dict(W=W, L=L, H=H, tub=dict(w=TUB_W, l=TUB_L, h=TUB_H, a=TUB_A, b=TUB_B, arc=[cx, cy, r, a1, a2]),
                door=DOOR, rdoor=RDOOR, alt=ALT, diag=math.hypot(TUB_L, TUB_H), ledge=dict(x=LEDGE_X, y0=LEDGE_Y0, end=LEDGE_END, d=LEDGE_D, h=LEDGE_H),
                models={k: dict(basin=BASINS[k], hinge=HINGE[k], max=MAXI[k], to_wc=basin_box(k).distance(Polygon(wc_outline())), **use(k)) for k in 'abc'}, wc=WC, window=WINDOW, mirror=MIRROR, shattaf=dict(y=SHAT_Y, h=SHAT_H, valve=VALVE_H), now=NOW,
                tilt=int(W),            # الخط المائل من حافة الجاكوزي إلى طرف قاعدته المقابل: لا يزيد عن عرض الحمام، وإلا لم يُنزَّل مكانه (انظر README)
                device=DEVICE, wc_max=MAXI['wc_d'], wc_moves=int(WC['c'] - NOW['wc']['c'] + .5), basin_moves=int(NOW['basin']['c'] - BASINS['a']['c'] + .5),
                gap=W - TUB_W, front=L - TUB_L, wc_side=WC['c'] - LEDGE_END, wc_front=W - WC['d'])


def check():
    from shapely import affinity
    from shapely.geometry import Polygon, box, Point
    room, tub, ledge, wc = box(0, 0, W, L), Polygon(tub_outline()), Polygon(ledge_outline()), Polygon(wc_outline())
    basin, basin2, basin3 = basin_box('a'), basin_box('b'), basin_box('c')
    way = box(0, RDOOR['y'], basin3.bounds[0], RDOOR['y'] + RDOOR['w'])      # ما يمشي فيه الداخل من باب الغرفة
    bad = []
    for n, p in dict(tub=tub, ledge=ledge, wc=wc, basin=basin, basin2=basin2, basin3=basin3).items():
        if p.difference(room.buffer(1e-6)).area > 1e-6: bad.append(n + ' خارج الحمام')
    for (n, p), (m, q) in [(('tub', tub), ('ledge', ledge)), (('tub', tub), ('basin', basin)), (('tub', tub), ('wc', wc)),
                           (('wc', wc), ('ledge', ledge)), (('wc', wc), ('basin', basin)), (('tub', tub), ('basin2', basin2)), (('wc', wc), ('basin2', basin2)), (('tub', tub), ('basin3', basin3)), (('wc', wc), ('basin3', basin3)),
                           (('way', way), ('tub', tub)), (('way', way), ('wc', wc)), (('way', way), ('basin3', basin3))]:
        if p.intersection(q).area > .5: bad.append(f'{n} يصطدم بـ {m}: {p.intersection(q).area:.1f} سم²')
    # أكبر جهاز مستطيل يدخل تحت الدكّة، لكل عمق (٢ سم لسماكة الغطاء)
    fits = {}
    for d in (20, 22, 25, 28):
        y = TUB_A
        while arc_x(y) > W - d and y < LEDGE_END: y += .1
        fits[d] = round(LEDGE_END - 2 - y, 1)
    free = room.difference(tub).difference(ledge).difference(wc)
    # أكبر دائرة يقف فيها شخص، وأقرب مكان للمغسلة
    best = max(((free.boundary.distance(Point(x / 2, y / 2)), x / 2, y / 2) for x in range(0, 301, 4) for y in range(0, 436, 4)
                if free.contains(Point(x / 2, y / 2))))
    r = dict(gap_side=W - TUB_W, front_of_door=L - TUB_L, wc_side=WC['c'] - LEDGE_END, wc_side2=L - WC['c'], wc_front=W - WC['d'],
             tub_to_wc=tub.distance(wc), basin_to_tub=basin.distance(tub), device_len_by_depth=fits, stand_circle_diam=2 * best[0], stand_at=best[1:],
             floor_free_m2=free.area / 1e4, tub_m2=tub.area / 1e4, room_m2=room.area / 1e4, ledge_y0=LEDGE_Y0,
             tub_diag=math.hypot(*[arc()[i] + arc()[2] * f(sum(arc()[3:]) / 2) for i, f in ((0, math.cos), (1, math.sin))]))
    n = NOW['wc']; old = box(W - n['d'], n['c'] - n['w'] / 2, W, n['c'] + n['w'] / 2)
    r.update(now_wc=n['c'], now_basin=NOW['basin']['c'], now_wc_under_tub_pct=100 * tub.intersection(old).area / old.area,
             wc_moves=WC['c'] - n['c'], basin_moves=BASINS['a']['c'] - NOW['basin']['c'])
    # أقرب مكان للكرسي من مكانه الحالي: بُعد 38.1 سم من مركزه إلى الجاكوزي عند الركبتين (x بين 70 و125)
    y = n['c']
    while min(y - arc_y(x) for x in range(70, 126)) < 38.1: y += .1
    r['wc_nearest_possible'] = y
    dv = box(DEVICE['x'], DEVICE['y'], W, DEVICE['y'] + DEVICE['w'])
    if dv.intersection(tub).area > .2 or dv.difference(ledge.buffer(.01)).area > .2: bad.append('الجهاز لا يدخل في الخزانة')
    r.update(MAXI)
    for k in 'abc':
        for n, v in use(k).items(): r[f'{k}_{n}'] = v
    for k in 'bc':
        if r[k + '_front'] < 53.3: bad.append(f'أمام المغسلة في النموذج {k} أقل من 53.3 سم')
    if RDOOR['y'] + RDOOR['w'] > L - 4.4: bad.append('باب الغرفة لا يتسع له الجدار')
    # الخيار الأوسع: كل القطع بعد إدارة الجاكوزي (x, y) -> (W - y, x)
    t2, q, e = Polygon([(W - y, x) for x, y in tub_outline()]), ALT['basin'], ALT['end']
    dv2, b2, w2 = box(0, e - 2 - DEVICE['w'], DEVICE['d'], e - 2), box(q['c'] - q['w'] / 2, L - q['d'], q['c'] + q['w'] / 2, L), affinity.translate(wc, 0, ALT['wc'] - WC['c'])
    if t2.difference(room.buffer(1e-6)).area > 1e-6 or ALT['y'] + ALT['door'] > L - 4.4: bad.append('الخيار الأوسع خارج الحمام')
    for n, p in dict(dv2=dv2, b2=b2, w2=w2).items():
        if p.intersection(t2).area > .5 or (n != 'b2' and p.intersection(b2).area > .5): bad.append('الخيار الأوسع: ' + n)
    r.update({'alt_' + k: v for k, v in ALT.items() if k != 'basin'}, alt_wc_to_tub=w2.distance(t2))
    if r['wc_side'] < 38.1: bad.append('مركز الكرسي أقرب من 38.1 سم')
    if r['wc_front'] < 53.3: bad.append('أمام الكرسي أقل من 53.3 سم')
    return r, bad


if __name__ == '__main__':
    if len(sys.argv) > 1: json.dump(data(), open(sys.argv[1], 'w'), indent=1)
    r, bad = check()
    for k, v in r.items(): print(f'{k:22}', v if not isinstance(v, float) else round(v, 2))
    print('خطأ: ' + '؛ '.join(bad) if bad else 'كل القطع تدخل بلا تصادم')
    sys.exit(bool(bad))
