#!/usr/bin/env python3
"""حروف «فعلول والأفعال» قطعًا منفصلة: يصنع src/verbs/glyphs.json من خط Scheherazade New (رخصة SIL OFL).

في الصفحة يُرسم كل حرف وكل حركة قطعةً وحدها (js/word.js)، فيلوَّن الحرف أو تتحرك الحركة ولا تتفكك الكلمة. وهذا الملف يعطيها:
  L  لكل حرف أشكاله الأربعة (وحده، أول، وسط، آخر): [الرسم، عرضه، أماكن الحركات عليه]
  M  الحركات: كل حركة رسمها حول وسطها، وعرضها وارتفاعها
  K  تقارب كل حرفين متجاورين حسب حركتيهما، وY نزول الكسرة تحت حرف بعده ذيل (رِع)
الأماكن كلها من HarfBuzz نفسه، فتطابق كتابة المتصفح (يفحصها tools/verbs-check.js مع القائمة التي يكتبها هذا الملف بـ --words).

  <venv>/bin/python3 tools/verbs-glyphs.py <خط.woff2>           يكتب src/verbs/glyphs.json
  <venv>/bin/python3 tools/verbs-glyphs.py <خط.woff2> --words <قائمة.json> <ناتج.json>   أماكن كل كلمة كما يرسمها HarfBuzz
يحتاج: pip install uharfbuzz fonttools brotli
"""
import io, json, os, sys
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = TTFont(sys.argv[1]); FONT.flavor = None
_b = io.BytesIO(); FONT.save(_b); H = hb.Font(hb.Face(_b.getvalue()))
GS, ORD, GLYF = FONT.getGlyphSet(), FONT.getGlyphOrder(), FONT['glyf']
K = 1000 / FONT['head'].unitsPerEm          # كل الأرقام بوحدة: ألف في ارتفاع السطر
Z = '\u200d'
DUAL = 'بتثجحخسشصضطظعغفقكلمنهيئ'; RIGHT = 'اأإآدذرزوؤىة'; ALIF = 'اأإآ'
F, D, KS, S, SH = '\u064e', '\u064f', '\u0650', '\u0652', '\u0651'
MARKS = {'َ': F, 'ُ': D, 'ِ': KS, 'ْ': S}
COMBO = [F, D, KS, S, SH + F, SH + D, SH + KS]
r = lambda v: int(round(v))


def shape(t):
    b = hb.Buffer(); b.add_str(t); b.direction = 'rtl'; b.script = 'Arab'; b.language = 'ar'
    hb.shape(H, b, {'calt': False})
    x, out = 0, []
    for i, q in zip(b.glyph_infos, b.glyph_positions):
        out.append({'g': i.codepoint, 'n': ORD[i.codepoint], 'c': i.cluster, 'x': x + q.x_offset, 'y': q.y_offset, 'a': q.x_advance}); x += q.x_advance
    return out, x


def parts(name, x, y):
    """القطع البسيطة لكل رسم مركّب: (اسم القطعة، مكانها)"""
    g = GLYF[name]
    if not g.isComposite(): return [(name, x, y)]
    return [p for c in g.components for p in parts(c.glyphName, x + c.x, y + c.y)]


def path(names, dx=0, dy=0):
    """رسم SVG (محوره الرأسي إلى أسفل) لقطع في أماكنها"""
    pen = SVGPathPen(GS, lambda v: str(r(v)))
    for n, x, y in names: GS[n].draw(TransformPen(pen, (K, 0, 0, -K, (x + dx) * K, -(y + dy) * K)))
    return pen.getCommands()


def box(name):
    p = BoundsPen(GS); GS[name].draw(p); return p.bounds


# الحركة قطعة واحدة لكل نوع: نعرفها من اسم القطعة بعد التفكيك
PIECE = {}
for k, cp in {'َ': 0x64e, 'ُ': 0x64f, 'ْ': 0x652, 'ّ': 0x651, 'ٔ': 0x654}.items():
    for n, x, y in parts(FONT.getBestCmap()[cp], 0, 0): PIECE[n] = k
MOUT = {}
for n, k in PIECE.items():
    x0, y0, x1, y1 = box(n); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    MOUT[k] = {'n': n, 'cx': cx, 'cy': cy, 'd': path([(n, 0, 0)], -cx, -cy), 'w': r((x1 - x0) * K), 'h': r((y1 - y0) * K)}


def split(gl, base_letters):
    """يفصل الناتج إلى رسم الحروف وقطع الحركات: (قطع كل حرف حسب رقمه، قائمة الحركات لكل حرف بوسطها)"""
    body, marks = {}, {}
    for g in gl:
        for n, x, y in parts(g['n'], g['x'], g['y']):
            if n in PIECE:
                m = MOUT[PIECE[n]]; marks.setdefault(g['c'], []).append([PIECE[n], x + m['cx'], y + m['cy']])
            elif box(n): body.setdefault(g['c'], []).append((n, x, y))
    return body, marks


def letter(pre, ch, post):
    """شكل واحد لحرف: رسمه (ومعه همزته)، وعرضه، ومكان كل حركة عليه"""
    gl, _ = shape(pre + ch + post); at = len(pre)
    b = [g for g in gl if g['c'] == at]; base = [g for g in b if g['a']]
    assert len(base) == 1, (pre, ch, post, b)
    ox, adv = base[0]['x'], base[0]['a']
    body, mk = split(gl, 1)
    P = body[at] + [(MOUT['ٔ']['n'], x - MOUT['ٔ']['cx'], y - MOUT['ٔ']['cy']) for k, x, y in mk.get(at, []) if k == 'ٔ']
    if ch == 'إ' and len(P) < 2: assert False, 'إ بلا همزة'
    out = [path(P, -ox, 0), r(adv * K), {}]
    for c in COMBO:
        gl, _ = shape(pre + ch + c + post); base = [g for g in gl if g['c'] == at and g['a']][0]
        _, mk = split(gl, 1); L = [m for m in mk[at] if m[0] != 'ٔ']
        out[2][c] = [[m[0], r((m[1] - base['x']) * K), r(-m[2] * K)] for m in L]
        # الكسرة رسمها رسم الفتحة: تُعرف بمكانها أو بطلبها
        for m in out[2][c]:
            if m[0] == 'َ' and KS in c: m[0] = 'ِ'
        assert len(out[2][c]) == len(c), (ch, c, out[2][c])
    return out


def build():
    L = {}
    for ch in RIGHT: L[ch] = [letter('', ch, ''), None, None, letter(Z, ch, '')]
    for ch in DUAL: L[ch] = [letter('', ch, ''), letter('', ch, Z), letter(Z, ch, Z), letter(Z, ch, '')]
    L['ء'] = [letter('', 'ء', ''), None, None, None]
    # اللام ألف: قطعتان في رسم واحد. LA[ألف][0 وحده / 1 بعد حرف] = [رسم اللام، رسم الألف، العرض، حركات اللام، حركات الألف]
    LA = {}
    for a in ALIF:
        LA[a] = []
        for pre in ('', Z):
            gl, w = shape(pre + 'ل' + a); base = [g for g in gl if g['a'] and g['n'] != ORD[1]][0]
            P = parts(base['n'], 0, 0); assert len(P) >= 2, P
            P.sort(key=lambda p: -box(p[0])[2] - p[1])          # اللام يمينًا والألف يسارًا
            lam, alf = [P[0]], P[1:]
            _, mk = split(gl, 2); alf += [(MOUT['ٔ']['n'], x - base['x'] - MOUT['ٔ']['cx'], y - MOUT['ٔ']['cy']) for v in mk.values() for k, x, y in v if k == 'ٔ']
            ml, ma = {}, {}
            for c in COMBO:
                for who, t, dst in ((0, 'ل' + c + a, ml), (1, 'ل' + a + c, ma)):
                    gl, _ = shape(pre + t); base = [g for g in gl if g['a'] and g['n'] != ORD[1]][0]; _, mk = split(gl, 2)
                    M = [m for v in mk.values() for m in v if m[0] != 'ٔ']
                    dst[c] = [['ِ' if m[0] == 'َ' and KS in c else m[0], r((m[1] - base['x']) * K), r(-m[2] * K)] for m in M]
            LA[a].append([path(lam), path(alf), r(base['a'] * K), ml, ma])
    # التقارب بين كل حرفين متجاورين. والخط يقرّبهما أو يبعدهما حسب حركتيهما أيضًا، فلكل حرف نوع: A حركته فوقه، K كسرة تحته، N بلا حركة.
    # K[حرف][شكله 0-3] = {x: [[المقدار، الحروف التي تليه وليس بعدها حرف متصل، والتي تليه وبعدها متصل]، ...] في الغالب، AK وغيرها: ما يختلف لهذين النوعين}
    CLS = {'A': (F, D, S, SH + F, SH + D, SH + KS), 'K': (KS,), 'N': ('',)}
    KN = {}; Y = {}
    for a in DUAL + 'اأإآدذرزوؤةء':
        for pre in ('', Z):
            if a == 'ء' and pre: continue
            T = {}
            for b in DUAL + RIGHT + 'ء':
                for post in ('', Z):
                    if post and b not in DUAL or a == 'ل' and b in ALIF: continue
                    ja = a in DUAL and b != 'ء'; J = Z if ja else ''; base = shape(pre + a + J)[1] + shape(J + b + post)[1]
                    for ca in CLS:
                        for cb in CLS:
                            vs = {shape(pre + a + ma + b + mb + post)[1] - base for ma in CLS[ca] for mb in CLS[cb]}
                            assert len(vs) == 1, ('الحركات من نوع واحد تختلف', a, b, ca, cb, vs)
                            T[(b, post, ca + cb)] = r(vs.pop() * K)
                    # الكسرة قد تنزل قليلًا إذا كان بعد حرفها ذيل (رِع)
                    gl, _ = shape(pre + a + KS + b + post); g2, _ = shape(pre + a + KS + J); at = len(pre)
                    def off(q):
                        bs = [g for g in q if g['c'] == at and g['a']][0]; m = [z for z in split(q, 1)[1].get(at, []) if z[0] != 'ٔ']
                        return m and (r((m[0][1] - bs['x']) * K), r(-m[0][2] * K))
                    u, w = off(gl), off(g2)
                    if u and w and (abs(u[0] - w[0]) > 4 or abs(u[1] - w[1]) > 4): Y.setdefault(a, {}).setdefault('%d,%d' % (u[0] - w[0], u[1] - w[1]), [set(), set()])[1 if post else 0].add(b)
            combos = [x + y for x in 'AKN' for y in 'AKN']; D0 = {}
            for (b, post, c), v in T.items(): D0.setdefault((b, post), {})[c] = v
            out = {}
            for (b, post), q in D0.items():
                x = max(set(q.values()), key=list(q.values()).count)
                if x: out.setdefault('x', {}).setdefault(x, ['', ''])[1 if post else 0] += b
                for c in combos:
                    if q[c] != x: out.setdefault(c, {}).setdefault(q[c], ['', ''])[1 if post else 0] += b
            f = (2 if pre else 1) if a in DUAL else (3 if pre else 0)
            if out: KN.setdefault(a, {})[f] = {c: [[v, *z] for v, z in d.items()] for c, d in out.items()}
    Y = {a: [[*map(int, k.split(',')), ''.join(sorted(v[0])), ''.join(sorted(v[1]))] for k, v in d.items()] for a, d in Y.items()}
    M = {k: [m['d'], m['w'], m['h']] for k, m in MOUT.items() if k != 'ٔ'}; M['ِ'] = M['َ']
    return {'L': L, 'LA': LA, 'K': KN, 'Y': Y, 'M': M}


if __name__ == '__main__':
    if '--words' in sys.argv:
        i = sys.argv.index('--words'); W = json.load(open(sys.argv[i + 1], encoding='utf-8')); out = {}
        for w in W:
            gl, wd = shape(w); body, mk = split(gl, 0)
            out[w] = [r(wd * K), sorted([['ِ' if k == 'َ' and y < 0 else k, r(x * K), r(-y * K)] for v in mk.values() for k, x, y in v if k != 'ٔ'])]
        json.dump(out, open(sys.argv[i + 2], 'w', encoding='utf-8'), ensure_ascii=False)
        print(len(out), 'words')
    else:
        g = build(); f = os.path.join(ROOT, 'src', 'verbs', 'glyphs.json')
        json.dump(g, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        print('wrote', f, os.path.getsize(f) // 1024, 'KB', len(g['L']), 'letters', 'kern after', ''.join(g['K']))
