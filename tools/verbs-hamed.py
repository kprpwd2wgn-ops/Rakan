#!/usr/bin/env python3
"""أفعال «فعلول يحوّل الأفعال» بصوت حامد من تسجيلاته الموجودة في المستودع، من غير طلب جديد إلى أزور.

لماذا: طلبت الأم صوت حامد («ضع صوت حامد لا مشكله»، ٣٠ ديسمبر ٢٠٢٦) ومفتاح أزور متوقف. وعندنا نحو ٦٧٠٠ سطر مشكول بصوته في البرامج
الأخرى (صقر الكلمات بأجزائه، ولغتي، والرياضيات، والعلوم، وجدول الضرب …). حين يقف حامد على الفعل يسكّن آخره (سُمع ١١٤ فعلًا قالها وحدها فلم
تُقل حركة الآخر في واحد)، وحين يأتي الفعل في وسط الكلام يقول حركته كاملة: «يَكْتُبُ أَحْمَدُ». فهذه الأداة تجد كل موضع يقول فيه فعلًا من أفعال البرنامج
بأصواته نفسها، وتعرف أين يبدأ وأين ينتهي (tools/arabic-ear/ear.py يضع كل صوت في وقته، ثم يُضبط الحد على تغيّر الصوت نفسه)، فتقصّه، وتمدّ
حركة آخره قليلًا حتى تُسمع، ثم تسمع كل قصّة مرات ولا تأخذ إلا ما سُمع كما كُتب.

لا تأخذ من تسجيل في غير صوت حامد، ولا تصنع صوتًا جديدًا: قصّ ووصل وتمديد يسير فقط. والتسجيل الكامل من أزور أصحّ: حين يعمل المفتاح يحلّ مكان
القصاصات وحده (tools/verbs-voices.py --record).

الاستعمال (قبله مرة في الجلسة: bash tools/arabic-ear/setup.sh):
  .ear/venv/bin/python3 tools/verbs-hamed.py [--part k/n]     يقصّ ويسمع (المجلد .voice-cache/verbs/cuts/)، ويمكن تقسيم العمل على تشغيلات معًا
  .ear/venv/bin/python3 tools/verbs-hamed.py --more [--part k/n]   بعد ‎--pick‎: مواضع وصيغ أكثر لما لم يصحّ بعد
  .ear/venv/bin/python3 tools/verbs-hamed.py --inside [--part k/n] ثم داخل الكلمات أيضًا: «رَتِّبْ» من «يُرَتِّبُ»
  .ear/venv/bin/python3 tools/verbs-join.py [--part k/n]      ما لم يقله حامد كاملًا بحركة آخره: يجمعه من قطعتين من كلامه (ومعه ‎--steps‎ جمل الخطوات)
  .ear/venv/bin/python3 tools/verbs-hamed.py --weigh k/n      يسمع أفضل قصاصات كل فعل عشر مرات بين مقاطع مختلفة: المرة الواحدة لا تكفي لكلمة وحدها
  .ear/venv/bin/python3 tools/verbs-join.py --wide [--part k/n]   أزواج أكثر لما لم تثبت له قصاصة بعد، ثم ‎--weigh‎ مرة أخرى
  .ear/venv/bin/python3 tools/verbs-hamed.py --pick           يختار أصحّ قصّة لكل فعل، ويكتب src/verbs/cuts.json: من أي مقطع، ومن أين إلى أين؛ وما لم
                                                              يُسمع كما كُتب سمعًا ثابتًا يبقى صامتًا
ثم .ear/venv/bin/python3 tools/verbs-voices.py يحزم.
"""
import collections
import glob
import hashlib
import json
import os
import re
import subprocess
import sys
import unicodedata
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(ROOT / 'tools'), str(ROOT / 'tools/arabic-ear')]
for v in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS'):
    os.environ.setdefault(v, '1')
import numpy as np  # noqa: E402
import ear  # noqa: E402
import g2p  # noqa: E402

CACHE, CUTS = ROOT / '.voice-cache/verbs', ROOT / 'src/verbs/cuts.json'
SR, HOP = 24000, 48                    # حدود القصّ تُقاس كل جزأين من الألف من الثانية
BEST, MORE = 5, 7                      # مواضع لكل فعل، ولما لم يصحّ بعد (‎--more‎)
GOOD = .3                              # ما سُمع كما كُتب تمامًا عند المستمعَين
STOPS = set("btdTDkqj'")
# كم يُمدّ آخر الفعل إذا قُطع من وسط الكلام: (أقل طول، كم ضعفًا، كم يخفت)؛ وبعده صيغ أخرى تُجرَّب لما لم يصحّ
TAILS = {'short': [(.125, 1.25, .07), (.105, 1.05, .055), (.15, 1.5, .08)], 'long': [(.2, 1.25, .08), (.17, 1.05, .06), (.24, 1.45, .09)],
         'on': [(.115, 1.3, .06), (.09, 1.05, .045), (.14, 1.55, .07)]}
PRIOR = {None: 0, "'": .1, **dict.fromkeys('btdTDkqj', .3), **dict.fromkeys('s$S^*zZfxHhEg', .5), **dict.fromkeys('lrmnwy', .8)}
nfc = lambda t: unicodedata.normalize('NFC', t)


# ---------- أين يقول كل فعل ----------
def lines():
    """{السطر المشكول: مقطعه} لكل ما سجّله حامد في المستودع."""
    L = {}

    def add(t, f):
        t = ' '.join(nfc(t).split())
        if t and f.exists():
            L.setdefault(t, f)
    for f in sorted([*ROOT.glob('*/voices/manifest.json'), *ROOT.glob('*/ar/manifest.json')]):
        J = json.loads(f.read_text(encoding='utf-8'))
        if J.get('voice') == 'ar-SA-HamedNeural':
            for l in J['lines']:
                add(l['text'], f.parent / l['file'])
    for f in sorted([*ROOT.glob('src/falcon/arvoice*.js'), *ROOT.glob('src/falcon/parts/p*/arvoice.js')]):
        for block in re.findall(r'`([^`]*)`', f.read_text(encoding='utf-8')):
            for p in re.split(r'[|\n]', block):
                p = ' '.join(p.split())
                add(p, ROOT / 'word-falcon/arw' / f'{hashlib.sha1(p.encode()).hexdigest()[:12]}.mp3')
    return L


def verbs(kind='w'):
    return [nfc(l['text']) for l in json.loads((ROOT / 'verbs-lines.json').read_text(encoding='utf-8'))['lines'] if l['kind'] == kind]


def places(L, V, best=BEST, inside=False):
    """{الفعل: [(كم يصعب القصّ، السطر، رقم الكلمة، كم صوتًا قبله في الكلمة، كم صوتًا فيه)]}، الأسهل أولًا. الفعل في أول كلمة (أو بعد و، فـ)؛
    و inside: في داخلها («رَتِّبْ» من «يُرَتِّبُ»، و«رَاجَعَ» من «مُرَاجَعَةٌ»)."""
    full = {v: tuple(g2p.phones(v)[0]['full']) for v in V}
    by, C = collections.defaultdict(list), collections.defaultdict(list)
    for v, p in full.items():
        by[p].append(v)
    for t in L:
        W = g2p.phones(t)
        for k, w in enumerate(W):
            p, stop = w['full'], w['pause'] is not None
            start = k == 0 or W[k - 1]['pause'] is not None
            after = None if stop else W[k + 1]['full'][0] if k + 1 < len(W) and W[k + 1]['full'] else None
            offs = (0, 2) if w['w'][0] in 'وف' and len(p) > 5 and p[1] == 'a' else (0,)
            for off in [q for q in range(1, len(p) - 2) if q not in offs and p[q] != ':'] if inside else offs:
                for n in range(off + 3, len(p) + 1):
                    for v in by.get(tuple(p[off:n]), ()):
                        rest = p[n:]
                        if rest[:1] == [':'] or (v[0] == 'ا' and (off or not start)) or (stop and not rest and p[-1] in 'aiu'):
                            continue           # مشدّد، أو همزة وصل في وسط الكلام، أو وقفة حذفت حركة الآخر
                        if not rest and not stop and p[-1] not in 'aiuAIU' and after == p[-1]:
                            continue           # آخره يلتقي بمثله في أول الكلمة التالية
                        cost = (0 if start and not off else 1) + PRIOR.get(rest[0] if rest else after, .5) + (.4 if rest else 0) + (.4 if off else 0) + (.6 if inside else 0)
                        C[v].append((round(cost, 2), t, k, off, n - off))
    return {v: sorted(c)[:best] for v, c in C.items()}


# ---------- القصّ ----------
def pcm(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, 'float32')


def times(text, lp):
    """[أوقات أصوات كل كلمة: [(أول، آخر) بالثانية]] في السطر كما قيل."""
    W, opts = ear.readings(text)
    say = {k: w['full'] for k, w in enumerate(W)}
    for o in opts:
        say.update(o[0])
    seq = lambda c: [c[k] for k in range(len(W))]
    best = ear.ctc(lp, ear.flat(seq(say)))
    for o in opts:
        for alt in o[1:]:
            c = {**say, **alt}
            s = ear.ctc(lp, ear.flat(seq(c)))
            if s < best:
                best, say = s, c
    q = seq(say)
    sp, out, u = ear.align(lp, ear.flat(q)), [], 0
    for w in q:
        row = []
        for p in w:
            if p in ear.ID:
                row.append((p, (sp[u][0] - 4) * .02, (sp[u][1] - 3) * .02))
                u += 1
        out.append(row)
    return out


def change(x):
    """مقدار تغيّر الصوت عند كل جزأين من الألف من الثانية، وقوّته."""
    n, w = 256, np.hanning(256)
    pad = np.pad(x, (n, n))
    k = np.arange(0, len(x), HOP)
    F = np.abs(np.fft.rfft(pad[(k + n - n // 2)[:, None] + np.arange(n)] * w, 512))
    edges = np.unique(np.geomspace(2, 250, 26).astype(int))
    B = np.log(np.add.reduceat(F ** 2, edges, 1)[:, :-1] + 1e-6)
    c = np.cumsum(np.pad(B, ((6, 5), (0, 0)), mode='edge'), 0)
    m = (c[5:] - np.pad(c, ((1, 0), (0, 0)))[:-6]) / 5            # متوسط خمس نقاط
    m = m[:len(B)] if len(m) >= len(B) else np.pad(m, ((0, len(B) - len(m)), (0, 0)), mode='edge')
    nov = np.zeros(len(B))
    nov[4:-4] = np.sqrt(((m[8:] - m[:-8]) ** 2).mean(1))
    return nov, 10 * np.log10(np.convolve((pad ** 2), np.ones(240) / 240, 'same')[n:n + len(x)][::HOP] + 1e-9)


def peaks(nov, a, b, few=3):
    """أوضح مواضع التغيّر بين وقتين، من الأقدم."""
    i, j = max(1, int(a * SR / HOP)), min(len(nov) - 1, int(b * SR / HOP) + 1)
    P = [k for k in range(i, j) if nov[k] >= nov[k - 1] and nov[k] > nov[k + 1]]
    P = sorted(P, key=lambda k: -nov[k])
    keep = []
    for k in P:
        if all(abs(k - q) > 7 for q in keep) and nov[k] > .35 * nov[P[0]]:
            keep.append(k)
    return sorted(k * HOP / SR for k in keep[:few])


def wsola(x, ins, outs):
    """يمدّ الصوت من غير أن تتغيّر نبرته: ما كان عند ins يصير عند outs (بالثواني)."""
    N, tol = int(.022 * SR) // 2 * 2, int(.006 * SR)
    H, win, total = N // 2, np.hanning(N + 1)[:N], int(outs[-1] * SR)
    x = np.pad(x, (N, 2 * N))
    y, w, prev = np.zeros(total + 2 * N), np.zeros(total + 2 * N), None
    for k in range(0, total + H, H):
        t = int(np.interp(k / SR, outs, ins) * SR) + N - H
        p = t
        if prev is not None:
            goal, lo = x[prev + H:prev + H + N], max(0, t - tol)
            hi = min(len(x) - N, t + tol)
            if len(goal) == N and hi > lo:
                S = np.lib.stride_tricks.sliding_window_view(x[lo:hi + N - 1], N)
                p = lo + int(np.argmax(S @ goal / (np.sqrt((S ** 2).sum(1)) + 1e-4)))
        seg = x[p:p + N]
        if len(seg) < N:
            break
        y[k:k + N] += seg * win
        w[k:k + N] += win
        prev = p
    return (y / np.maximum(w, .3))[H:H + total]


def piece(x, a, b, tail, how, alone):
    """المقطع من a إلى b؛ tail أول الصوت الأخير: يُمدّ ويخفت برفق حتى يُسمع (how من TAILS). alone: (أوله بعد سكتة، آخره قبل سكتة)؛ وما كان في
    وسط الكلام يُبطأ قليلًا."""
    a, b = max(0, a), min(len(x) / SR, b)
    y = x[int(a * SR):int(b * SR)].astype('float64')
    L = len(y) / SR
    k = 1 if all(alone) else 1.1
    if tail is not None and tail - a < L - .03:
        s = tail - a + .012
        ins, outs = [0, s, L], [0, s * k, s * k + max(how[0], (L - s) * how[1])]
    else:
        ins, outs = [0, L], [0, L * k]
    if outs[-1] > L * 1.01:
        y = wsola(y, ins, outs)
    n = int((.003 if alone[0] else .008) * SR)
    y[:n] *= np.linspace(0, 1, n)
    n = min(len(y), int((how[2] if tail is not None else .012 if alone[1] else .03) * SR))
    y[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 1.3
    return np.pad(y, (int(.05 * SR), int(.07 * SR)))


def clean(x, vowel):
    """القصاصة بلا بقايا من الكلمة التي قبلها أو بعدها: نقرة خافتة قصيرة يفصلها عن الفعل صمت. وما آخره حرف ساكن يُترك صوت خروجه."""
    n = SR // 200
    m = len(x) // n
    r = 20 * np.log10(np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1)) + 1e-6)
    r -= r.max()
    runs = []
    for i in np.where(r > -55)[0]:
        if runs and i - runs[-1][1] <= 6:
            runs[-1][1] = i
        else:
            runs.append([i, i])
    stray = lambda q, floor: q[1] - q[0] <= 8 and r[q[0]:q[1] + 1].max() < floor
    x = x.copy()
    while len(runs) > 1 and stray(runs[-1], -25 if vowel else -40):
        x[(runs[-2][1] + 1) * n:] = 0
        runs.pop()
    while len(runs) > 1 and stray(runs[0], -30):
        x[:(runs[1][0] - 1) * n] = 0
        runs.pop(0)
    return x


def make(x, path, a, b, tail, how, alone, name=None):
    """يحفظ القصاصة ويرجع باسمها."""
    name = name or hashlib.sha1(f'{path}|{a:.3f}|{b:.3f}|{tail}|{how}|4'.encode()).hexdigest()[:14]
    f = CACHE / 'cuts' / f'{name}.wav'
    if not f.exists():
        y = piece(x, a, b, tail, how, alone)
        f.parent.mkdir(parents=True, exist_ok=True)
        raw = (np.clip(y / max(.05, np.abs(y).max()) * .7, -1, 1) * 32767).astype('<i2').tobytes()
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', str(f)], input=raw, check=True)
    return name


def cuts(job):
    """[(الفعل، الكلمة، ما قبله، طوله)] من سطر واحد ← قصاصاتها. steps: النهايات على خطوات بين الصوت الأخير وما بعده، لا عند تغيّر الصوت."""
    text, path, lp, rows, steps = job
    T, x = times(text, lp), pcm(path)
    nov, db = change(x)
    loud, out, W = db.max(), [], g2p.phones(text)
    mid = lambda s: (s[1] + s[2]) / 2
    for v, k, off, n in rows:
        w = T[k]
        if len(w) < off + n:
            continue
        first, final = w[off], w[off + n - 1]
        before = w[off - 1] if off else T[k - 1][-1] if k and T[k - 1] else None
        after = w[off + n] if len(w) > off + n else T[k + 1][0] if k + 1 < len(T) and T[k + 1] else None
        stopped = k + 1 == len(T) and len(w) == off + n or (len(w) == off + n and W[k]['pause'] is not None)
        fresh = not off and (k == 0 or W[k - 1]['pause'] is not None)
        # البداية
        if fresh:
            i = int(max(0, mid(first) if before is None else mid(before)) * SR / HOP) if before else 0
            j = max(i + 1, int((mid(first) + .02) * SR / HOP))
            quiet = [q for q in range(i, j) if db[q] < loud - 38]
            A = [(quiet[-1] if quiet else i) * HOP / SR - .012]
        else:
            A = peaks(nov, mid(before), mid(first), 2) or [(mid(before) + mid(first)) / 2]
        # النهاية
        if stopped or after is None:
            i, m = int(mid(final) * SR / HOP), len(db)
            lim = int(mid(after) * SR / HOP) if after else m
            quiet = [q for q in range(i, lim) if db[q] < loud - 40]
            B = [(quiet[0] if quiet else lim - 1) * HOP / SR + .02]
        elif steps:
            B = [mid(final) + (mid(after) - mid(final)) * q for q in (.2, .35, .5, .65, .8)]
        else:
            B = peaks(nov, mid(final) + .008, mid(after) + .012, 3) or [(mid(final) + mid(after)) / 2]
        tail, kind = None, ''
        if not stopped and final[0] not in STOPS and n > 1:
            q = peaks(nov, mid(w[off + n - 2]), mid(final), 2)
            tail = q[-1] if q else (mid(w[off + n - 2]) + mid(final)) / 2
            kind = 'short' if final[0] in 'aiu' else 'long' if final[0] in 'AIU' else 'on'
        how, alone = TAILS[kind][0] if kind else (0, 1, .03), (fresh, stopped)
        for a, b in [(a, b) for a in A for b in B if b - a >= .16]:
            out.append(dict(v=v, text=text, file=path, a=a, b=b, tail=tail, kind=kind, how=how, alone=alone, name=make(x, path, a, b, tail, how, alone)))
    return out


def reshape(rows):
    """قصاصات من ملف واحد بأطوال أخرى لآخرها."""
    x, out = pcm(rows[0]['file']), []
    for o in rows:
        for how in TAILS[o['kind']][1:]:
            out.append({**o, 'how': how, 'name': make(x, o['file'], o['a'], o['b'], o['tail'], how, o['alone'])})
    return out


def shard(items):
    """[(النص، المقطع)] ← احتمال كل صوت في كل لحظة."""
    N = ear.nets()
    return {items[i][0]: (ear.posteriors(N['n'], x) + ear.posteriors(N['m'], x)) / 2 for i, x in ear.frames([(i, p) for i, (_, p) in enumerate(items)])}


def last(h, want):
    h = h.rstrip('-')[-1:]
    return 0 if h == want else 1 if h == want.upper() else 2


def far(v, e):
    """كم يبعد ما سُمع عن الفعل المكتوب: ٠ كما هو تمامًا."""
    w, want = e['words'][0], g2p.phones(v)[0]['full']
    s = w['cost'] + 1 if w['bad'] else .25 * w['one']
    if want[-1] in 'aiu':
        s += sum(last(h, want[-1]) for h in (w['m'], w['n']))
    return round(s + .3 * sum(h.replace('-', '') != ''.join(want) for h in (w['m'], w['n'])), 2)


def cut_all(jobs, steps=False):
    """{السطر: (مقطعه، [(الفعل، رقم الكلمة، ما قبله، طوله)])} ← القصاصات كلها"""
    T = sorted(jobs)
    parts = [[(t, jobs[t][0]) for t in T[q::4]] for q in range(4)]
    with ProcessPoolExecutor(3) as ex:
        lp = {t: p for d in ex.map(shard, [p for p in parts if p]) for t, p in d.items()}
        return [o for got in ex.map(cuts, [(t, jobs[t][0], lp[t], jobs[t][1], steps) for t in T]) for o in got]


def hear(made):
    """يسمع كل قصاصة مرتين، ويزيد عليها كم تبعد عن الفعل المكتوب."""
    import twice
    for o, e in zip(made, twice.first([(o['v'], str(CACHE / 'cuts' / f"{o['name']}.wav")) for o in made])):
        w = e['words'][0]
        o.update(far=far(o['v'], e), cost=round(w['cost'], 1), m=w['m'], n=w['n'])
    return made


# ---------- السمع الثابت ----------
def rivals(want):
    """ما يُخلط به آخر الفعل: بلا حركته، أو ممدودًا، أو بعده حركة ليست منه."""
    z = want[-1]
    if z in 'aiu':
        return [want[:-1], want[:-1] + [z.upper()]]
    if z in 'AIU':
        return [want[:-1], want[:-1] + [z.lower()]]
    return [want + [q] for q in 'aiu'] + ([want[:-1]] if len(want) > 3 and z != ':' else [])


def sit(items):
    """[(رقم، الأصوات، المقطع)] معًا في نوافذ واحدة ← لكل مقطع ولكل مستمع: كم يفضّل قراءة أخرى، وهل سمع المكتوب نفسه، وكم يبعد أقرب خلط في الآخر، وماذا سمع"""
    N, out, want = ear.nets(), [], {i: list(w) for i, w, _ in items}
    ids = lambda s: [ear.ID[p] for p in s]
    for i, x in ear.frames([(i, c) for i, _, c in items]):
        w = want[i]
        for k in 'nm':
            lp = ear.posteriors(N[k], x)
            if len(lp) < len(w) + 2:
                out.append((i, 30., 0, -30., '?'))
                continue
            t, h = ear.ctc(lp, ids(w)), [c for c, _ in ear.greedy(lp)]
            r = [ear.ctc(lp, ids(q)) for q in rivals(w)]
            g = ear.ctc(lp, h) if h else 30.
            out.append((i, max(0., t - min([g] + r)), int(h == ids(w)), min(r) - t, ''.join(ear.TOK[c] for c in h)))
    return out


def steady(rows, rounds=4, workers=4, seed=0):
    """[(الأصوات المكتوبة، المقطع)] ← لكل مقطع بعد سمعه مرات بجوار مقاطع مختلفة: (متوسط ميل المستمعَين إلى قراءة أخرى، كم مرة سمعا المكتوب نفسه من ١،
    متوسط بُعد أقرب خلط في الآخر، ماذا سُمع). مرة واحدة لا تكفي لكلمة وحدها: يتغيّر السمع بتغيّر ما حولها."""
    import random
    G, jobs = collections.defaultdict(list), []
    for r in range(rounds):
        q = [(i, w, str(c)) for i, (w, c) in enumerate(rows)]
        random.Random(seed + r).shuffle(q)
        n = max(1, min(workers, len(q) // 8))
        jobs += [q[k::n] for k in range(n)]
    with ProcessPoolExecutor(workers) as ex:
        for part in ex.map(sit, jobs):
            for i, *m in part:
                G[i].append(m)
    return [(round(float(np.mean([m[0] for m in G[i]])), 2), round(float(np.mean([m[1] for m in G[i]])), 2), round(float(np.mean([m[2] for m in G[i]])), 2),
             ' '.join(f'{h}×{c}' for h, c in collections.Counter(m[3] for m in G[i]).most_common(3))) for i in range(len(rows))]


def heard(joined=False):
    R = []
    for f in glob.glob(str(CACHE / 'cuts-*.json')) + (glob.glob(str(CACHE / 'join-*.json')) if joined else []):
        R += json.loads(Path(f).read_text(encoding='utf-8'))
    return R


def rank(o):
    """ترتيب القصاصات قبل السمع الثابت: ما سُمع، ثم موضعها، ثم سرعتها (السريع جدًّا آخرًا)، ثم الوصلة بعد القصاصة الكاملة."""
    dur = o['cut'] - o['a'] + o['b'] - o['cut2'] if o.get('join') else o['b'] - o['a']
    s = o['far'] + .25 * o['prior'] + .05 * o['cost'] + 8 * max(0, .068 - dur / len(g2p.phones(o['v'])[0]['full']))
    return s + (abs(float(np.log2(o['r']))) + .2 if o.get('join') else 0)


def sure(s):
    """هل يُقبل؟ (ميل المستمعَين إلى قراءة أخرى، كم مرة سمعا المكتوب نفسه، بُعد أقرب خلط في الآخر): تُقاس بكلمات قالها حامد وحدها، فيقبل أكثرها."""
    return s[0] <= 1.2 and s[1] >= .35 and s[2] >= .8


def weigh(part, top=5, only=()):
    """أفضل قصاصات كل فعل تُسمع أربع مرات، ثم أصحّ اثنتين ست مرات أخرى (steady). وما سُمع من قبل لا يُعاد. يكتب steady-k-n-….json"""
    k, n = part
    old, want = weighed(), lambda o: g2p.phones(o['v'])[0]['full']
    by = collections.defaultdict(list)
    for o in heard(True):
        if o['far'] < 3 and (not only or o['v'] in only) and int(hashlib.sha1(o['v'].encode()).hexdigest(), 16) % n == k:
            by[o['v']].append(o)
    todo = []
    for v, O in by.items():
        seen, L = collections.Counter(), []
        for o in sorted(O, key=rank):
            key = (o['file'], o.get('file2'))
            if seen[key] < 2 and o['name'] not in [q['name'] for q in L]:
                seen[key] += 1
                L.append(o)
            if len(L) == top:
                break
        if not any(old.get(o['name']) and sure(old[o['name']]) and old[o['name']][0] < .3 and not o.get('join') for o in L):
            todo += [o for o in L if o['name'] not in old]
    S = steady([(want(o), CACHE / 'cuts' / f"{o['name']}.wav") for o in todo], 2, 2) if todo else []
    near = collections.defaultdict(list)
    for i, o in sorted(enumerate(todo), key=lambda q: S[q[0]][0] + .6 * (1 - S[q[0]][1])):
        if len(near[o['v']]) < 2 and S[i][0] < 3:
            near[o['v']].append(i)
    again = [i for q in near.values() for i in q]
    for i, s in zip(again, steady([(want(todo[i]), CACHE / 'cuts' / f"{todo[i]['name']}.wav") for i in again], 3, 2, 10) if again else []):
        S[i] = (*(round((2 * a + 3 * b) / 5, 2) for a, b in zip(S[i][:3], s[:3])), s[3])
    (CACHE / f"steady-{k}-{n}-{len(old)}{'-only' if only else ''}.json").write_text(json.dumps({o['name']: [o['v'], *s] for o, s in zip(todo, S)}, ensure_ascii=False), encoding='utf-8')
    print(f"{len(by)} فعلًا، وسُمعت {len(todo)} قصاصة مرات، وقُبل منها {sum(map(sure, S))} لـ {len({o['v'] for o, s in zip(todo, S) if sure(s)})} فعلًا")


def settled():
    """الأفعال التي لها قصاصة أكيدة."""
    return {q[0] for f in glob.glob(str(CACHE / 'steady-*.json')) for q in json.loads(Path(f).read_text(encoding='utf-8')).values() if sure(q[1:])}


def weighed():
    R = {}
    for f in glob.glob(str(CACHE / 'steady-*.json')):
        R.update({k: q[1:] for k, q in json.loads(Path(f).read_text(encoding='utf-8')).items()})
    return R


def main(part, more, inside=False):
    L, V, old = lines(), verbs(), heard() if more else []
    done = {o['v'] for o in old if o['far'] < GOOD}
    C = places(L, [v for v in V if v not in done], MORE if more else BEST, inside)
    k, n = part
    mine, jobs = [v for v in sorted(C) if int(hashlib.sha1(v.encode()).hexdigest(), 16) % n == k], {}      # القسمة ثابتة، ولو صحّ بعضها في تشغيل آخر
    prior = {(v, t): c for v in mine for c, t, *_ in C[v]}
    for v in mine:
        for _, t, i, off, m in C[v]:
            jobs.setdefault(t, (str(L[t]), []))[1].append((v, i, off, m))
    out = hear(cut_all(jobs, more))
    if more:         # أقرب أربع قصاصات لكل فعل لم يصحّ بعد: بأطوال أخرى لآخرها
        good, near = {o['v'] for o in out if o['far'] < GOOD}, collections.defaultdict(list)
        for o in sorted([o for o in old + out if o.get('kind')], key=lambda o: o['far']):
            if o['v'] in mine and o['v'] not in good and len(near[o['v']]) < 4 and (o['file'], o['b']) not in [(q['file'], q['b']) for q in near[o['v']]]:
                near[o['v']].append(o)
        files = collections.defaultdict(list)
        for o in [o for q in near.values() for o in q]:
            files[o['file']].append(o)
        if files:
            with ProcessPoolExecutor(3) as ex:
                out += hear([o for got in ex.map(reshape, files.values()) for o in got])
    for o in out:
        o['prior'] = prior.get((o['v'], o['text']), 1)
    (CACHE / f"cuts-{'in-' if inside else 'more-' * more}{k}-{n}.json").write_text(json.dumps(out, ensure_ascii=False), encoding='utf-8')
    print(f"{len(mine)} فعلًا لها موضع، {len(out)} قصّة، وسُمع كما كُتب {len({o['v'] for o in out if o['far'] < GOOD})}")


def names():
    """الأسماء في سؤال «فعل أم اسم؟» كما قالها حامد وحدها (يقف على آخرها، وهذا هو الصحيح فيها): المقطع كله."""
    bare = lambda t: t.rstrip('.!؟ ')
    N, W = {}, set(verbs('n'))
    for t, f in lines().items():
        if bare(t) in W:
            N.setdefault(bare(t), (0, dict(name=hashlib.sha1(str(f.relative_to(ROOT)).encode()).hexdigest()[:14], text=t, file=str(f))))
    return N


def told():
    """الجمل الكاملة في content/heard.txt، كل واحدة بملفها كما سُجّلت."""
    L, N = lines(), {}
    for ln in (ROOT / 'src/verbs/content/heard.txt').read_text(encoding='utf-8').splitlines():
        t = nfc(ln.partition('|')[2].strip()) if ln[:1] != '#' else ''
        if t and t not in L:
            print('لا تسجيل لهذه الجملة: ' + t)
        elif t:
            N[t] = (0, dict(name=hashlib.sha1(str(L[t].relative_to(ROOT)).encode()).hexdigest()[:14], text=t, file=str(L[t])))
    return N


def moves():
    """جمل الخطوات («نَزِيدُ حَرْفَ الْيَاءِ.») من tools/verbs-join.py --steps: أوضحها لكل جملة."""
    N = {}
    for f in sorted(CACHE.glob('steps-*.json')):
        for o in json.loads(f.read_text(encoding='utf-8')):
            s = o['heard'][0] + .6 * (1 - o['heard'][1]) + abs(float(np.log2(o['r'])))
            if sure(o['heard']) and (o['v'] not in N or s < N[o['v']][0]):
                N[o['v']] = (s, o)
    return N


def pick():
    """أوضح قصاصة لكل فعل، بعد السمع الثابت؛ والفعل الذي لا قصاصة أكيدة له يبقى صامتًا."""
    S, V, best = weighed(), verbs(), {}
    for o in heard(True):
        q = S.get(o['name'])
        if q and sure(q):
            s = q[0] + .6 * (1 - q[1]) + rank({**o, 'far': 0, 'cost': 0})
            if o['v'] not in best or s < best[o['v']][0]:
                best[o['v']] = (s, o)
    keys = ('name', 'text', 'file', 'file2', 'a', 'cut', 'cut2', 'b', 'c', 'r', 'tail', 'how', 'alone')
    path = lambda q: str(Path(q).relative_to(ROOT))
    rows = [json.dumps(v, ensure_ascii=False) + ': ' + json.dumps({k: path(o[k]) if k in ('file', 'file2') else round(o[k], 3) if type(o[k]) is float else o[k]
                                                                   for k in keys if k in o}, ensure_ascii=False) for v, (_, o) in sorted({**best, **names(), **moves(), **told()}.items())]
    CUTS.write_text('{\n' + ',\n'.join(rows) + '\n}\n', encoding='utf-8')
    print(f"{len(best)} من {len(V)} فعلًا له قصاصة أكيدة، منها {sum(1 for _, o in best.values() if o.get('join'))} من قطعتين؛ و{len(moves())} من جمل الخطوات")


if __name__ == '__main__':
    if '--pick' in sys.argv:
        pick()
    elif '--weigh' in sys.argv:
        opt = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
        weigh(tuple(map(int, opt('--weigh', '0/1').split('/'))), int(opt('--top', 5)), set(opt('--only', '').split()) or (set(verbs()) - set(settled()) if '--left' in sys.argv else ()))
    else:
        p = sys.argv[sys.argv.index('--part') + 1] if '--part' in sys.argv else '0/1'
        main(tuple(map(int, p.split('/'))), '--more' in sys.argv or '--inside' in sys.argv, '--inside' in sys.argv)
