"""مقاسات الحمام الثاني كلها في مكان واحد (بالسنتيمتر): منها المجسّم والرسوم والجدول، فلا يختلف رقم عن رقم.

حمام كان فيه جاكوزي على منصة بدرج، ويصير فيه مروش بحاجز زجاجي شفاف، ومغسلة وكرسي على جدار الشباكين، كما في رسمة الأم الثانية.

الأصل (0,0) هو الزاوية العلوية اليسرى في رسمتها (زاوية المروش)، وx إلى اليمين (جدار الشباكين)، وy إلى جهة الباب، وz الارتفاع.
python3 src/bathroom2/geom.py [ملف json]   يفحص أن كل قطعة تدخل، ويكتب المقاسات للصفحة.
"""
import json, math, sys

# ---- من الأم: جهاز القياس (3.793 م و1.596 م؛ الرقم العلوي شطبته) ----
W, L = 159.6, 379.3                 # عرض الحمام وطوله

# ---- من رسمتيها بالتقريب (الرسمتان ليستا بمقياس؛ حُوّلت النقاط إلى سنتيمترات من زوايا الغرفة المرسومة) ----
#   الشباك الأول: مركزه بين 51 و98 سم من الجدار البعيد، وعرضه بين 46 و66 · الشباك الثاني: مركزه بين 225 و263، وعرضه بين 51 و82
#   الباب: من الزاوية اليسرى، وعرضه بين 63 و82 · الكرسي: مركزه بين 292 و310 في الرسمتين معًا، أي أنه في مكانه
WINDOWS = [dict(c=80.0, w=60.0), dict(c=255.0, w=60.0)]
DOOR = dict(x=5.0, w=75.0, h=205.0)
WC = dict(c=L - 80.0, w=36.0, d=65.0, seat=42.0, tank=80.0, tank_d=17.0)

# ---- مقترح ولم يُذكر ----
H = 240.0                           # السقف: سقف جبس مستعار على ارتفاع بلاطتين كاملتين (120 + 120)
WIN_Z, WIN_H = 145.0, 55.0          # أسفل الشباك عن الأرض، وارتفاعه
for _w in WINDOWS: _w.update(y0=_w['c'] - _w['w'] / 2, y1=_w['c'] + _w['w'] / 2, z=WIN_Z, h=WIN_H)
WC.update(y0=WC['c'] - WC['w'] / 2, y1=WC['c'] + WC['w'] / 2)

GLASS = dict(y=120.0, w=100.0, h=205.0, t=1.0)          # الحاجز الزجاجي: مثبت في جدار الشباكين، والمدخل بينه وبين الجدار الأيسر
GLASS.update(x=W - GLASS['w'])
HEAD = dict(x=W - 50.0, arm=42.0, z=210.0, d=28.0)      # رأس المروش في وسط الحاجز
MIXER_Z, HAND_Z = 108.0, 150.0
DRAIN = dict(x0=W - 50.0 - 45.0, x1=W - 50.0 + 45.0, y=6.0, w=7.0)      # صفاية طولية عند الجدار البعيد
SLOPE = 2.0                                             # الميل من الحاجز إلى الصفاية، بالمئة
TILE = dict(w=60.0, h=120.0, x0=W - 50.0 - 30.0 - 60.0)       # بلاط الجدران 60 في 120: خطوطه على جدار الشباكين من الجدار البعيد (فيقع خط على الحاجز)، وعلى الجدار البعيد حول المروش
NICHE = dict(x0=TILE['x0'] + 5, x1=TILE['x0'] + 55, z0=120.0, z1=150.0, d=9.0)      # رف داخل الجدار: في وسط بلاطة، وأسفله على خط البلاط

BASIN = dict(w=90.0, d=45.0, y0=135.0, h=5.0, rim=85.0, cab=38.0)       # خزانة معلّقة فوقها مغسلة؛ cab أسفل الخزانة عن الأرض
BASIN.update(y1=BASIN['y0'] + BASIN['w'], c=BASIN['y0'] + BASIN['w'] / 2)
MIRROR = dict(w=70.0, h=95.0, bottom=105.0)
SHATTAF = dict(y=WC['y0'] - 11.0, h=65.0, valve=28.0)
PAPER = dict(y=WC['y1'] + 12.0, h=70.0)
TOWEL = dict(y0=132.0, y1=192.0, h=140.0)               # على الجدار الأيسر، قريبة من مدخل المروش
FLOOR_DRAIN = dict(x=146.0, y=L - 30.0, s=10.0)
LAMPS = [(x, y) for y in (62, 168, 262, 345) for x in (52, 110)]       # إنارة السقف الغائرة
FAN = dict(x0=68, x1=92, y0=208, y1=232)                # مروحة الشفط

# ---- الحمام الآن، من رسمتها الأولى بالتقريب ----
NOW = dict(deck=170.0,                                  # نهاية منصة الجاكوزي
           tub=[150.0, 166.0],                          # الجاكوزي ربع دائرة (بيضاوي)، زاويته عند جدار الشباكين ونهاية المنصة
           steps=dict(x0=0.0, x1=82.0, n=3, l=72.0),
           basin=dict(x0=90.0, x1=152.0, d=36.0))       # ظهرها إلى المنصة ووجهها إلى الباب

# أكبر ما يدخل من كل قطعة تُشترى
MAXI = dict(glass=math.floor((W - 55.9) / 5) * 5, basin=[120, 50], wc_d=75, mirror=[80, 95])
CODE = dict(front=53.3, side=38.1, opening=55.9)        # كود السباكة الدولي: أمام المغسلة والكرسي، ومن مركز الكرسي، وفتحة المروش


def tiles():
    """كمية البلاط بالمتر المربع: الأرضية، والجدران حتى السقف بعد طرح الباب والشباكين (بلا هالك)."""
    floor, shower, up = W * L / 1e4, W * GLASS['y'] / 1e4, lambda v: math.ceil(v * 1.1 * 2) / 2      # up: مع 10٪ للقص، إلى أقرب نصف متر أعلى
    walls = (2 * (W + L) * H - DOOR['w'] * DOOR['h'] - sum(w['w'] * w['h'] for w in WINDOWS)) / 1e4
    return dict(floor=floor, shower=shower, dry=floor - shower, walls=walls, dry10=up(floor - shower), shower10=up(shower), walls10=math.ceil(walls * 1.1))


def data():
    return dict(W=W, L=L, H=H, windows=WINDOWS, door=DOOR, wc=WC, glass=GLASS, head=HEAD, mixer=MIXER_Z, hand=HAND_Z, drain=DRAIN, niche=NICHE, tile=TILE, basin=BASIN,
                mirror=MIRROR, shattaf=SHATTAF, paper=PAPER, towel=TOWEL, fdrain=FLOOR_DRAIN, now=NOW, max=MAXI, code=CODE, tiles=tiles(), slope=SLOPE,
                lamps=len(LAMPS), lamps_wet=sum(y < GLASS['y'] for _, y in LAMPS), fan=FAN['x1'] - FAN['x0'], air=math.ceil(W * L * H / 1e6 * 8 / 10) * 10,      # المروحة: تبدّل هواء الحمام 8 مرات في الساعة
                drop=GLASS['y'] * SLOPE / 100,
                opening=W - GLASS['w'],                 # مدخل المروش
                basin_front=W - BASIN['d'],             # أمام المغسلة حتى الجدار الأيسر
                wc_front=W - WC['d'],
                wc_door=L - WC['c'], wc_basin=WC['c'] - BASIN['y1'],
                glass_basin=BASIN['y0'] - GLASS['y'],
                win_glass=GLASS['y'] - WINDOWS[0]['y1'],
                niche_w=NICHE['x1'] - NICHE['x0'], niche_h=NICHE['z1'] - NICHE['z0'], drain_w=DRAIN['x1'] - DRAIN['x0'], head_side=W - HEAD['x'],
                towel_w=TOWEL['y1'] - TOWEL['y0'], dry=L - GLASS['y'])


def check():
    from shapely.geometry import box, Point, Polygon
    room = box(0, 0, W, L); bad = []
    glass = box(GLASS['x'], GLASS['y'], W, GLASS['y'] + GLASS['t'])
    basin = box(W - BASIN['d'], BASIN['y0'], W, BASIN['y1']); wc = box(W - WC['d'], WC['y0'], W, WC['y1'])
    shat = box(W - 9, SHATTAF['y'] - 5, W, SHATTAF['y'] + 6)
    hx, hy, r = DOOR['x'], L, DOOR['w']                  # الباب يفتح للداخل ومفصلاته عند الجدار الأيسر
    swing = Polygon([(hx, hy)] + [(hx + r * math.cos(math.radians(a)), hy - r * math.sin(math.radians(a))) for a in range(0, 91, 3)])
    P = dict(glass=glass, basin=basin, wc=wc, shattaf=shat, swing=swing)
    for n, p in P.items():
        if p.difference(room.buffer(1e-6)).area > 1e-6: bad.append(n + ' خارج الحمام')
    ns = list(P)
    for i, n in enumerate(ns):
        for m in ns[i + 1:]:
            if P[n].intersection(P[m]).area > .1: bad.append(f'{n} يصطدم بـ {m}')
    for w in WINDOWS:
        if w['y0'] - 3 < GLASS['y'] + GLASS['t'] < w['y1'] + 3 and w['z'] < GLASS['h']: bad.append('الحاجز يقطع الشباك')
        m0, m1 = BASIN['c'] - MIRROR['w'] / 2, BASIN['c'] + MIRROR['w'] / 2
        if m0 < w['y1'] + 4 and m1 > w['y0'] - 4: bad.append('المرآة تدخل في الشباك')
        if w['z'] < WC['tank'] and w['y0'] < WC['y1'] and w['y1'] > WC['y0']: bad.append('خزان الكرسي أعلى من أسفل الشباك')
    d = data()
    if d['opening'] < CODE['opening']: bad.append('مدخل المروش أضيق من 55.9')
    if min(d['basin_front'], d['wc_front']) < CODE['front']: bad.append('أمام المغسلة أو الكرسي أقل من 53.3')
    if min(d['wc_door'], d['wc_basin']) < CODE['side']: bad.append('مركز الكرسي أقرب من 38.1')
    if BASIN['rim'] + 17 > MIRROR['bottom']: bad.append('الخلاط يصل إلى المرآة')
    if HEAD['arm'] + HEAD['d'] / 2 > GLASS['y'] - 30: bad.append('رأس المروش قريب من الحاجز')
    # سلسلة المقاسات على جدار الشباكين
    ch = [0, GLASS['y'], BASIN['y0'], BASIN['y1'], SHATTAF['y'], WC['c'], L]
    free = room.difference(glass).difference(basin).difference(wc)
    r = dict(opening=d['opening'], basin_front=d['basin_front'], wc_front=d['wc_front'], wc_door=d['wc_door'], wc_basin=d['wc_basin'], win_glass=d['win_glass'],
             chain=[round(b - a, 1) for a, b in zip(ch, ch[1:])], chain_sum=round(sum(b - a for a, b in zip(ch, ch[1:])), 1), floor_free_m2=round(free.area / 1e4, 2), **{'tiles_' + k: round(v, 2) for k, v in tiles().items()})
    return r, bad


if __name__ == '__main__':
    if len(sys.argv) > 1: json.dump(data(), open(sys.argv[1], 'w'), indent=1)
    r, bad = check()
    for k, v in r.items(): print(f'{k:16}', v if not isinstance(v, float) else round(v, 2))
    print('خطأ: ' + '؛ '.join(bad) if bad else 'كل القطع تدخل بلا تصادم')
    sys.exit(bool(bad))
