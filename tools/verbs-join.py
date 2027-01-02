#!/usr/bin/env python3
"""ما بقي من أفعال «فعلول يحوّل الأفعال» بصوت حامد: الفعل الذي لم يقله حامد كاملًا بحركة آخره يُجمع من قطعتين من كلامه.

مثال: قال «يَشْكُرْ» عند وقفة فسكّن آخرها، وقال «يَدُورُ» في وسط كلام: أول الأولى إلى وسط الراء، ثم من وسط الراء إلى آخر الثانية.
القطعتان تلتقيان داخل حرف واحد موجود فيهما كلتيهما: في سكتة الحرف (ب ت د ط ض ك ق ج ء)، أو في صفيره (س ش ص ف خ ح ث هـ)، أو في وسط
حرف ممدود النطق (ر ل ن م ع …)، وتُختار القطعتان المتقاربتان في الطبقة والعلوّ، ثم يُسمع الناتج مرتين، ولا يؤخذ إلا ما سُمع كما كُتب تمامًا.
القصّ والتمديد وحدهما من tools/verbs-hamed.py، وهذا يزيد عليه الوصل فقط.

الاستعمال (بعد tools/verbs-hamed.py، وقبل --weigh و --pick؛ الترتيب كله في أعلى ذلك الملف):
  .ear/venv/bin/python3 tools/verbs-join.py [--part k/n] [--only 'أفعال']     يكتب .voice-cache/verbs/join-k-n.json
  .ear/venv/bin/python3 tools/verbs-join.py --wide [--part k/n]   أزواج أكثر لما لم تثبت له قصاصة بعد
  .ear/venv/bin/python3 tools/verbs-join.py --steps               جمل الخطوات: «نَزِيدُ حَرْفَ الْيَاءِ.» و«نَحْذِفُ حَرْفَ الْأَلِفِ.»
"""
import collections
import hashlib
import importlib.util
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('verbs_hamed', ROOT / 'tools/verbs-hamed.py')
vh = sys.modules.get('verbs_hamed') or importlib.util.module_from_spec(spec)
if 'verbs_hamed' not in sys.modules:
    sys.modules['verbs_hamed'] = vh
    spec.loader.exec_module(vh)
np, g2p, SR = vh.np, vh.g2p, vh.SR
CLOSED, HISS = set("btdTDkqj'"), set('sS$xfH^h')
VOWEL = set('aiuAIU')


# ---------- أيّ قطعتين ----------
def corpus(L):
    """كل سطر أصواتًا كما قيلت: (النص، الأصوات، أوائل الكلمات، مكان كل صوت: (الكلمة، رقمه فيها)). والوقفة |"""
    S = []
    for t in L:
        W, P, B, A = g2p.phones(t), [], [], []
        for k, w in enumerate(W):
            said = w['pause'] if w['pause'] is not None else w['full']
            fresh = k == 0 or W[k - 1]['pause'] is not None
            for i, p in enumerate(said):
                P.append(p)
                B.append((2 if fresh else 1) if i == 0 else 0)
                A.append((k, i))
            if w['pause'] is not None:
                P.append('|')
                B.append(0)
                A.append((k, -1))
        S.append((t, P, B, A))
    return S


def pairs(V, S, few=6, per=12, most=3):
    """{الفعل: [(الكلفة، (السطر، أول القطعة، آخرها)، (السطر، أولها، آخرها)، عدد أصوات الأولى، طول الحرف المشترك)]}"""
    idx = collections.defaultdict(list)
    for n, (_, P, *_) in enumerate(S):
        for i in range(len(P) - 1):
            idx[tuple(P[i:i + 2])].append((n, i))
    find = lambda q: [(n, i) for n, i in idx.get(tuple(q[:2]), ()) if S[n][1][i:i + len(q)] == q] if len(q) > 1 else []
    out = {}
    for v in V:
        q, C = list(g2p.phones(v)[0]['full']), []
        for j in range(1, len(q)):
            if q[j] in VOWEL or q[j] == ':':
                continue
            e = j + 2 if q[j + 1:j + 2] == [':'] else j + 1
            if e >= len(q):
                continue
            kind = 0 if q[j] in CLOSED else .5 if q[j] in HISS else 1.2
            A, Z = [], []
            for n, i in find(q[:e]):
                P, B = S[n][1], S[n][2]
                if not B[i] and q[0] == "'" or v[0] in 'اٱ' and B[i] != 2 or P[i + e:i + e + 1] == [':']:
                    continue
                nxt = P[i + e] if i + e < len(P) else '|'
                A.append(((0 if B[i] == 2 else .3 if B[i] else .8) + (0 if nxt == q[e] else .5 if nxt == '|' else .35), n, i))
            for n, i in find(q[j:]):
                P = S[n][1]
                k = i + len(q) - j
                nxt = P[k] if k < len(P) else '|'
                if nxt == ':' or nxt == q[-1] or (q[-1] in 'aiu' and nxt == q[-1].upper()):
                    continue
                before = P[i - 1] if i else '|'
                # الحرف نفسه قبله في القطعة الثانية: يأتي من الحركة نفسها، والأطول اشتراكًا أصحّ
                same = sum(P[i - m:i] == q[j - m:j] for m in (1, 2, 3) if i >= m and j >= m)
                Z.append((.6 - .2 * same + (.2 if before == '|' else 0) + (0 if nxt == '|' else vh.PRIOR.get(nxt, .5)), n, i))
            A, Z = sorted(A)[:few], sorted(Z)[:few * 3]
            C += [(round(kind + a[0] + z[0], 2), a[1:], z[1:], j, e - j) for a in A for z in Z if a[1] != z[1]]
        # أفضل الأزواج، ولا تتكرر الأولى أكثر من most مرة: قد تكون الثواني كلها من آخر جملة بطبقة منخفضة لا تصلح (لَعِبَ)
        C.sort()
        seen, keep = collections.Counter(), []
        for c in C:
            if seen[('a', c[1], c[3])] < most and seen[('z', c[2], c[3])] < 2:
                seen[('a', c[1], c[3])] += 1
                seen[('z', c[2], c[3])] += 1
                keep.append(c)
            if len(keep) == per:
                break
        if keep:
            out[v] = keep
    return out


# ---------- الوصل ----------
def track(x):
    """طبقة الصوت كل ٥ أجزاء من الألف من الثانية (هرتز)، وصفر حيث لا نغم."""
    n, h = int(.04 * SR), int(.005 * SR)
    S = np.lib.stride_tricks.sliding_window_view(np.pad(x, (n // 2, n // 2 + h)), n)[::h]
    e, w = (S ** 2).mean(1), np.hanning(n)
    acf = lambda s: np.fft.irfft(np.abs(np.fft.rfft(s, 4096)) ** 2)[..., :SR // 70]
    r = acf((S - S.mean(1, keepdims=True)) * w)
    r = r / np.maximum(r[:, :1], 1e-9) / np.maximum(acf(w) / (w ** 2).sum(), .2)
    lo, F = SR // 260, np.zeros(len(S))
    for i, q in enumerate(r):
        top = q[lo:].max()
        if top > .5 and e[i] > max(1e-6, e.max() * 1e-3):
            k = lo + int(np.argmax(q[lo:] > .88 * top))      # أول قمة قوية، لا ضعفها
            while k + 1 < len(q) and q[k + 1] > q[k]:
                k += 1
            F[i] = SR / k
    return F


def pitch(F, a, b, last):
    """الطبقة عند طرف القطعة: آخر ما فيه نغم بين الوقتين (last) أو أوله."""
    q = [f for f in F[max(0, int(a / .005)):int(b / .005) + 1] if f]
    return float(np.median(q[-4:] if last else q[1:5] if len(q) > 3 else q)) if len(q) > 1 else 0.


def rms(x, a, b):
    s = x[max(0, int(a * SR)):int(b * SR)]
    return float(np.sqrt((s ** 2).mean())) if len(s) else 0.


def still(db, a, b, last=False):
    """أهدأ نقطة بين وقتين: سكتة الحرف."""
    i, j = max(0, int(a * SR / vh.HOP)), max(int(a * SR / vh.HOP) + 1, int(b * SR / vh.HOP))
    s = db[i:j]
    low = np.where(s < s.min() + 3)[0]
    return (i + (low[-1] if last else low[len(low) // 2])) * vh.HOP / SR


def shift(x, r):
    """يغيّر الطبقة بنسبة r، والطول ولون الصوت كما هما (PSOLA): تُقرَّب نبضات الصوت أو تُبعد، وما لا نغم فيه يبقى في مكانه."""
    h, n, F = int(.005 * SR), len(x), track(x)
    per = lambda t: int(round(SR / F[min(len(F) - 1, int(t) // h)])) if F[min(len(F) - 1, int(t) // h)] else 0
    M, t = [], 0                                     # النبضات: (مكانها، المسافة إلى ما بعدها، فيها نغم؟)
    while t < n:
        p = per(t)
        if not p:
            M.append((t, h, 0))
            t += h
            continue
        if M and M[-1][2]:
            m, w, lo, hi = M[-1][0], p // 2, M[-1][0] + int(.8 * p), M[-1][0] + int(1.2 * p) + 1
            if m >= w and hi + w < n:
                C = np.lib.stride_tricks.sliding_window_view(x[lo - w:hi + w - 1], 2 * w)
                t = lo + int(np.argmax(C @ x[m - w:m + w] / (np.sqrt((C ** 2).sum(1)) + 1e-6)))
        else:
            t += int(np.argmax(np.abs(x[t:t + p])))
        M.append((t, p, 1))
        t += p
    y, W = np.zeros(n + 2 * h + 800), np.zeros(n + 2 * h + 800)

    def put(m, at, p):
        a, b = min(m, p, at), min(n - m, p)
        g = np.hanning(2 * p + 1)[p - a:p + b]
        y[at - a:at + b] += x[m - a:m + b] * g
        W[at - a:at + b] += g
    i = 0
    while i < len(M):
        if not M[i][2]:
            put(M[i][0], M[i][0], h)
            i += 1
            continue
        j = i
        while j + 1 < len(M) and M[j + 1][2]:
            j += 1
        at, k = float(M[i][0]), i
        while at <= M[j][0] + M[j][1] * .5:
            while k < j and abs(M[k + 1][0] - at) <= abs(M[k][0] - at):
                k += 1
            put(M[k][0], int(round(at)), M[k][1])
            at += M[k][1] / r
        i = j + 1
    return (y / np.maximum(W, .25))[:n]


def side(job):
    """قطعة من سطر: أوقات أصواتها، وأين تُقطع داخل الحرف المشترك. job: (النص، المقطع، الاحتمالات، [(مفتاح، أول، آخر، الحرف المشترك، طوله، أولى؟)])"""
    text, path, lp, asks = job
    T, x = vh.times(text, lp), vh.pcm(path)
    nov, db = vh.change(x)
    F = track(x)
    W, mid, out = g2p.phones(text), (lambda s: (s[1] + s[2]) / 2), {}
    loud = db.max()
    flat = [(k, i, s) for k, w in enumerate(T) for i, s in enumerate(w)]
    at = {(k, i): n for n, (k, i, _) in enumerate(flat)}
    for key, first, last, j, size, lead in asks:
        if first not in at or last not in at or at[last] - at[first] != key[3] - 1:
            continue
        U = [s for _, _, s in flat[at[first]:at[last] + 1]]
        prev = flat[at[first] - 1][2] if at[first] else None
        nxt = flat[at[last] + 1][2] if at[last] + 1 < len(flat) else None
        k0, k1 = first[0], last[0]
        fresh = first[1] == 0 and (k0 == 0 or W[k0 - 1]['pause'] is not None)
        stopped = nxt is None or (last[1] == len(T[k1]) - 1 and W[k1]['pause'] is not None)
        c = U[j]
        cend = U[j + size - 1]
        if lead:       # القطعة الأولى: أولها، ثم أين تنتهي داخل الحرف
            if fresh:
                i = int((mid(prev) if prev else 0) * SR / vh.HOP)
                m = max(i + 1, int((mid(U[0]) + .02) * SR / vh.HOP))
                quiet = [q for q in range(i, min(m, len(db))) if db[q] < loud - 38]
                a = max(0, (quiet[-1] if quiet else i) * vh.HOP / SR - .012)
            else:
                P = vh.peaks(nov, mid(prev), mid(U[0]), 2)
                a = P[0] if P else (mid(prev) + mid(U[0])) / 2
            lo, hi = mid(U[j - 1]), mid(nxt) if nxt and not stopped else cend[2] + .05
            cut = still(db, lo, min(hi, len(x) / SR - .01)) if c[0] in CLOSED else (c[1] + cend[2]) / 2
            P = vh.peaks(nov, mid(U[j - 1]), mid(c) + .01, 2)
            edge = P[-1] if P else c[1]                     # نهاية الحركة التي قبل الحرف
            cut = min(cut, edge + .05) if c[0] in CLOSED else cut
            out[key] = dict(a=a, cut=cut, edge=edge, fresh=fresh, f0=pitch(F, max(a, edge - .16), edge + .01, True), v=rms(x, mid(U[j - 1]) - .02, mid(U[j - 1]) + .02), c=rms(x, cut - .012, cut + .012))
        else:          # الثانية: من أين تبدأ داخل الحرف، وأين تنتهي
            final = U[-1]
            lo, hi = mid(prev) if prev else max(0, c[1] - .05), mid(U[j + size])
            cut = still(db, lo, hi) if c[0] in CLOSED else (c[1] + cend[2]) / 2
            P = vh.peaks(nov, mid(cend), mid(U[j + size]), 3)
            edge = P[0] if P else U[j + size][1]            # خروج الحرف
            cut = max(cut, edge - .055) if c[0] in CLOSED else cut
            if stopped:
                i, lim = int(mid(final) * SR / vh.HOP), int(mid(nxt) * SR / vh.HOP) if nxt else len(db)
                quiet = [q for q in range(i, lim) if db[q] < loud - 40]
                ends = [(quiet[0] if quiet else lim - 1) * vh.HOP / SR + .02]
            else:
                ends = [mid(final) + (mid(nxt) - mid(final)) * q for q in (.35, .6)]
                P = vh.peaks(nov, mid(final) + .008, mid(nxt) + .012, 1)
                ends = sorted(set(P[:1] + ends))
            q = vh.peaks(nov, mid(U[-2]), mid(final), 2) if len(U) > 1 else []
            tail = q[-1] if q else (mid(U[-2]) + mid(final)) / 2
            kind = None if stopped or final[0] in vh.STOPS else 'short' if final[0] in 'aiu' else 'long' if final[0] in 'AIU' else 'on'
            vs, ve = mid(U[j + size]) - .03, mid(U[j + size]) + .04
            out[key] = dict(cut=cut, ends=ends, tail=tail if kind else None, kind=kind, stopped=stopped, f0=pitch(F, edge - .01, edge + .13, False), v=rms(x, vs + .01, ve - .02), c=rms(x, cut - .012, cut + .012))
    return path, out


def weld(xa, A, xz, Z, end, c, how, alone, low=.8):
    """القطعتان في مقطع واحد، ثم يُعامل كما تُعامل القصاصة. low: إلى أي حد تُخفض طبقة الثانية."""
    r = min(1.25, max(low, A['f0'] * .985 / Z['f0'])) if A['f0'] and Z['f0'] else 1
    g = A['v'] * .9 / max(Z['v'], 1e-4) if c in CLOSED else A['c'] / max(Z['c'], 1e-4)
    g = min(2, max(.5, g))
    z0 = max(0, Z['cut'] - .03)
    z = xz[int(z0 * SR):int((end + .03) * SR)].astype('float64')
    z = (shift(z, r) if abs(r - 1) > .015 else z) * g
    a = xa[int(A['a'] * SR):int((A['cut'] + .02) * SR)].astype('float64')
    na, nz = int((A['cut'] - A['a']) * SR), int((Z['cut'] - z0) * SR)
    if c not in CLOSED and c not in HISS:      # حرف فيه نغم: يلتقيان والموجة في مكانها
        w, lag = int(.008 * SR), int(.006 * SR)
        ref = a[max(0, na - w):na + w]
        best, off = -2, 0
        for d in range(-lag, lag + 1, 2):
            s = z[nz + d - w:nz + d + w]
            if nz + d - w >= 0 and len(s) == len(ref):
                k = float(s @ ref / (np.sqrt((s ** 2).sum() * (ref ** 2).sum()) + 1e-6))
                if k > best:
                    best, off = k, d
        nz += off
    h = int((.004 if c in CLOSED else .007) * SR)
    fade = np.linspace(0, 1, 2 * h)
    y = np.concatenate([a[:na - h], a[na - h:na + h] * (1 - fade) + z[nz - h:nz + h] * fade, z[nz + h:]])
    base = (na - nz) / SR                                # وقت في الثانية − z0 + base = وقته في الجديد
    stop = end - z0 + base
    tail = Z['tail'] - z0 + base if Z['tail'] is not None else None
    return vh.piece(y, 0, stop, tail, how, alone), r


def build(job):
    """كل وصلات فعل واحد. fresh: ما لم يُصنع من قبل فقط."""
    v, rows, paths, fresh = job
    X, out = {p: vh.pcm(p) for p in paths}, []
    for o in rows:
        A, Z = o['A'], o['Z']
        for end in Z['ends']:
            how, alone = vh.TAILS[Z['kind']][0] if Z['kind'] else (0, 1, .03), (A['fresh'], Z['stopped'])
            y, r = weld(X[o['pa']], A, X[o['pz']], Z, end, o['c'], how, alone)
            if len(y) < .2 * SR:
                continue
            name = 'j' + hashlib.sha1(f"{o['pa']}|{o['pz']}|{A['a']:.3f}|{A['cut']:.3f}|{Z['cut']:.3f}|{end:.3f}|{how}|3".encode()).hexdigest()[:13]
            f = vh.CACHE / 'cuts' / f'{name}.wav'
            if fresh and f.exists():
                continue
            f.parent.mkdir(parents=True, exist_ok=True)
            raw = (np.clip(y / max(.05, np.abs(y).max()) * .7, -1, 1) * 32767).astype('<i2').tobytes()
            vh.subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', str(f)], input=raw, check=True)
            out.append(dict(v=v, name=name, text=o['ta'] + ' + ' + o['tz'], file=o['pa'], file2=o['pz'], a=round(A['a'], 3), cut=round(A['cut'], 3), cut2=round(Z['cut'], 3), b=round(end, 3),
                            c=o['c'], r=round(r, 3), prior=round(o['cost'] + o['gap'], 2), join=1))
    return out


def main(k, n, only=(), wide=False):
    """wide: بعد ‎--weigh‎، أزواج أكثر لكل فعل ليست له قصاصة أكيدة بعد."""
    L, V = vh.lines(), vh.verbs()
    done = vh.settled() if wide else {o['v'] for o in vh.heard() if o['far'] < vh.GOOD and not o.get('join')}
    S = corpus(L)
    V = [v for v in V if (v in only if only else v not in done and int(hashlib.sha1(v.encode()).hexdigest(), 16) % n == k)]
    C, asks = pairs(V, S, 18, 60, 30) if wide else pairs(V, S), collections.defaultdict(dict)
    for v, rows in C.items():
        for cost, a, z, j, size in rows:
            q = len(g2p.phones(v)[0]['full'])
            for (m, i), count, jj, lead in ((a, j + size, j, True), (z, q - j, 0, False)):
                A = S[m][3]
                asks[S[m][0]][(m, i, lead, count)] = ((m, i, lead, count), A[i], A[i + count - 1], jj, size, lead)
    texts = sorted(asks)
    parts = [[(t, str(L[t])) for t in texts[q::4]] for q in range(4)]
    made = []
    with ProcessPoolExecutor(2) as ex:
        lp = {t: p for d in ex.map(vh.shard, [p for p in parts if p]) for t, p in d.items()}
        got = {}
        for path, out in ex.map(side, [(t, str(L[t]), lp[t], list(asks[t].values())) for t in texts], chunksize=8):
            got.update({key: (path, o) for key, o in out.items()})
        jobs = []
        for v, rows in C.items():
            q, R = list(g2p.phones(v)[0]['full']), []
            for cost, a, z, j, size in rows:
                A, Z = got.get((*a, True, j + size)), got.get((*z, False, len(q) - j))
                if not A or not Z:
                    continue
                fa, fz = A[1]['f0'], Z[1]['f0']
                leap = abs(np.log2(fz / fa)) if fa and fz else .3
                if leap > .5:
                    continue
                db = abs(20 * np.log10(max(A[1]['v'], 1e-4) / max(Z[1]['v'], 1e-4)))
                R.append(dict(cost=cost, gap=max(0, leap - .12) * 4 + max(0, db - 4) * .05, A=A[1], Z=Z[1], pa=A[0], pz=Z[0], c=q[j], ta=S[a[0]][0], tz=S[z[0]][0]))
            R = sorted(R, key=lambda o: o['cost'] + o['gap'])[:5 + 9 * wide]
            if R:
                jobs.append((v, R, sorted({o[p] for o in R for p in ('pa', 'pz')}), wide))
        for o in ex.map(build, jobs, chunksize=4):
            made += o
    vh.hear(made)
    (vh.CACHE / f"join-{'w' * wide}{k}-{n}.json").write_text(json.dumps(made, ensure_ascii=False), encoding='utf-8')
    good = {o['v'] for o in made if o['far'] < vh.GOOD}
    print(f'{len(V)} فعلًا ناقصًا، منها {len(jobs)} لها قطعتان، {len(made)} وصلة، وسُمع كما كُتب {len(good)}')


# ---------- جمل الخطوات: «نَزِيدُ حَرْفَ الْيَاءِ» ----------
STEPS = [f'{do} حَرْفَ {c}.' for c in ('الْيَاءِ', 'الْأَلِفِ', 'الْوَاوِ', 'الْهَمْزَةِ') for do in ('نَزِيدُ', 'نَحْذِفُ')]


def steps(few=8, only=''):
    """حامد يقولها في ألغاز الصور والحروف: «ثُمَّ نَزِيدُ حَرْفَ الْيَاءِ، فَتَصِيرُ الْكَلِمَةُ …». ما قاله كاملًا يُقصّ كما هو، وما لم يقله يُجمع من جملتين
    متشابهتين تلتقيان في فاء «حَرْفَ» أو هاء «الْهَمْزَةِ». يكتب steps-*.json، وأوضحها بعد السمع مرات هو المختار (verbs-hamed.py --pick)."""
    L = {t: f for t, f in vh.lines().items() if 'undefined' not in t}
    S, asks, want, made = corpus(L), collections.defaultdict(dict), {}, []
    full = lambda t: [p for w in g2p.phones(t) for p in (w['pause'] if w['pause'] is not None else w['full'])]
    where = lambda q: [(n, i) for n, (_, P, B, _) in enumerate(S) for i in range(len(P) - len(q) + 1) if P[i] == q[0] and P[i:i + len(q)] == q]
    for t in [t for t in STEPS if only in t]:
        q, R = full(t), []
        for n, i in where(q + ['|'])[:few]:
            R.append(((n, i), (n, i + 1), 1))                         # كاملة: القطعتان من مكان واحد
        for j in [k for k, c in enumerate(q) if not R and k > 6 and (c == 'f' or q[k:k + 2] == ['l', 'h'])]:
            # لم يقل «حَرْفَ الْهَمْزَةِ»: آخرها من أول «الْهَمْزَةُ فِي كَلِمَةِ …» إلى ما قبل التاء
            A, Z = [x for x in where(q[:j + 1]) if S[x[0]][2][x[1]]], where(q[j:] + ['|']) + where(q[j:] + ['t'])
            same = lambda x: -sum(S[x[0]][1][x[1] - m:x[1]] == q[j - m:j] for m in range(1, 8) if x[1] >= m)
            R += [(a, z, j) for a in A for z in sorted(Z, key=same)[:4] if a[0] != z[0]]
        want[t] = (q, R)
        for a, z, j in R:
            for (m, i), count, jj, lead in ((a, j + 1, j, True), (z, len(q) - j, 0, False)):
                P = S[m][3]
                asks[S[m][0]][(m, i, lead, count)] = ((m, i, lead, count), P[i], P[i + count - 1], jj, 1, lead)
    T, got = sorted(asks), {}
    lp = vh.shard([(t, str(L[t])) for t in T])
    for t in T:
        path, out = side((t, str(L[t]), lp[t], list(asks[t].values())))
        got.update({key: (path, o) for key, o in out.items()})
    for t, (q, R) in want.items():
        near = lambda x: abs(np.log2(got[(*x[0], True, x[2] + 1)][1]['f0'] * .985 / got[(*x[1], False, len(q) - x[2])][1]['f0']))
        ready = [x for x in R if got.get((*x[0], True, x[2] + 1), (0, {'f0': 0}))[1]['f0'] and got.get((*x[1], False, len(q) - x[2]), (0, {'f0': 0}))[1]['f0']]
        for a, z, j in sorted(ready, key=lambda x: x[0][0] != x[1][0] and near(x))[:few]:      # الأقرب طبقةً أولًا
            A, Z = got[(*a, True, j + 1)], got[(*z, False, len(q) - j)]
            xa, xz, end, kind = vh.pcm(A[0]), vh.pcm(Z[0]), Z[1]['ends'][0], Z[1]['kind']
            if a[0] == z[0]:
                y, r = vh.piece(xa, A[1]['a'], end, None, (0, 1, .03), (False, True)), 1
            else:
                y, r = weld(xa, A[1], xz, Z[1], end, q[j], vh.TAILS[kind][1] if kind else (0, 1, .03), (True, True), .7)
            name = 's' + hashlib.sha1(f'{t}|{a}|{z}|{j}|{r}|4'.encode()).hexdigest()[:13]
            raw = (np.clip(y / max(.05, np.abs(y).max()) * .7, -1, 1) * 32767).astype('<i2').tobytes()
            vh.subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', str(vh.CACHE / 'cuts' / f'{name}.wav')], input=raw, check=True)
            made.append(dict(v=t, name=name, text=S[a[0]][0] + (' + ' + S[z[0]][0] if a[0] != z[0] else ''), file=A[0], a=round(A[1]['a'], 3), b=round(end, 3), c=q[j], r=round(r, 3), dur=round(len(y) / SR, 2),
                             **(dict(file2=Z[0], cut=round(A[1]['cut'], 3), cut2=round(Z[1]['cut'], 3)) if a[0] != z[0] else dict(tail=None, how=(0, 1, .03), alone=(False, True)))))
    for o, h in zip(made, vh.steady([(want[o['v']][0], vh.CACHE / 'cuts' / f"{o['name']}.wav") for o in made], workers=2)):
        o['heard'] = h
    (vh.CACHE / f'steps-{len(want)}.json').write_text(json.dumps(made, ensure_ascii=False, indent=0), encoding='utf-8')
    for t in want:
        print(t, len([o for o in made if o['v'] == t]), *[(o['heard'], o['r'], o['dur'], o['name']) for o in sorted([o for o in made if o['v'] == t], key=lambda o: o['heard'][0])[:3]], sep='\n    ')


if __name__ == '__main__':
    if '--steps' in sys.argv:
        steps(only=sys.argv[sys.argv.index('--steps') + 1] if len(sys.argv) > 2 else '')
        sys.exit()
    p = sys.argv[sys.argv.index('--part') + 1] if '--part' in sys.argv else '0/1'
    main(*map(int, p.split('/')), sys.argv[sys.argv.index('--only') + 1].split() if '--only' in sys.argv else (), '--wide' in sys.argv)
