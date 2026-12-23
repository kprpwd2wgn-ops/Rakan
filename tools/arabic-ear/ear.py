#!/usr/bin/env python3
"""Listens to recorded Arabic clips and says which words do not sound as they are written. Made on 22 Dec 2026, when she said that Robo
(Azure's Brian speaking Arabic) gets many Arabic words wrong and asked that every word be checked.

How: the encoder of Whisper small (a speech recognizer) turns a clip into 50 frames a second, and two small nets read the sounds off
the frames. They were trained on about 3,500 clips of Hamed (Azure's Saudi voice) from this repo, whose vowelled text gives every sound
(g2p.py): net 'n' never saw the We Can! 3 lines, net 'm' did. On Hamed's lines kept aside, 1.7% of the sounds are read wrongly. A
word counts as wrong only when both nets hear it differently from its spelling; 'cost' says how sure they are (1 is a doubt, 10 is plain).
What it cannot tell: a wrong haraka in the text itself (it checks the sound against the text), and an accent that keeps the right sounds.

  python3 ear.py list.json out.json      list.json: [[vowelled text, clip.mp3], ...]
out.json: one entry a clip: {text, clip, score, words: [{i, w, say, m, n, cost, bad}]}; score 0 = every word right.
Setup (once a session): bash tools/arabic-ear/setup.sh, then run with .ear/venv/bin/python3.
"""
import json
import os
import subprocess
import sys
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

for v in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS'):   # one thread each: the clips are shared out among processes
    os.environ.setdefault(v, '1')
import numpy as np  # noqa: E402

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import g2p  # noqa: E402

MODEL = os.environ.get('EAR_MODEL', str(HERE.parents[1] / '.ear/whisper-small'))
TOK = ['_'] + list("'bt^jHxd*rzs$SDTZEgfqklmnhwyG:aiuAIU")
ID = {t: i for i, t in enumerate(TOK)}
GAP, WIN = 6400, 16000 * 30
G_WORD = ('نجليز', 'جولف', 'جرام', 'جريب', 'برجر', 'مانجو')   # said with a g on purpose (tools/brian_sounds.py)


# ---------- sound -> frames ----------
def load_audio(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, 'float32')


def frames(clips):
    """[(index, frames)] of the clips, packed into 30 s windows."""
    import ctranslate2
    from faster_whisper.feature_extractor import FeatureExtractor
    model = ctranslate2.models.Whisper(MODEL, device='cpu', compute_type='int8', intra_threads=1, inter_threads=1)
    fe, out = FeatureExtractor(), []

    def flush(win):
        x = np.zeros(WIN, 'float32')
        for _, a, off in win:
            x[off:off + len(a)] = a
        mel = fe(x)[:, :3000]
        if mel.shape[1] < 3000:
            mel = np.pad(mel, ((0, 0), (0, 3000 - mel.shape[1])), constant_values=mel.min())
        enc = np.array(model.encode(ctranslate2.StorageView.from_array(np.ascontiguousarray(mel[None].astype('float32'))), to_cpu=True))[0]
        for i, a, off in win:
            out.append((i, enc[max(0, off // 320 - 4):min(1500, (off + len(a)) // 320 + 6)].astype('float32')))
    win, at = [], 3200
    for i, path in clips:
        a = load_audio(path)[:16000 * 27]
        if win and at + len(a) + GAP > WIN:
            flush(win)
            win, at = [], 3200
        win.append((i, a, at))
        at += len(a) + GAP
    if win:
        flush(win)
    return out


# ---------- frames -> sounds ----------
def nets():
    z = np.load(HERE / 'nets.npz')
    return {n: {k[2:]: z[k].astype('float32') for k in z.files if k[0] == n} for n in 'mn'}


def norm(x):
    return (x - x.mean(-1, keepdims=True)) / (x.std(-1, keepdims=True) + 1e-5)


def gelu(x):   # the tanh form, as in training
    return 0.5 * x * (1 + np.tanh(np.sqrt(2 / np.pi) * (x + 0.044715 * x ** 3)))


def posteriors(P, x):
    h = gelu((x - P['mu']) / P['sd'] @ P['in'] + P['inb'])
    for i in range(3):
        y = np.pad(norm(h), ((2, 2), (0, 0)))
        y = np.concatenate([y[k:k + len(h)] for k in range(5)], 1) @ P[f'c{i}'].reshape(-1, h.shape[1]) + P[f'b{i}']
        h = h + gelu(y) @ P[f'o{i}']
    z = norm(h) @ P['out'] + P['outb']
    z = z - z.max(-1, keepdims=True)
    return z - np.log(np.exp(z).sum(-1, keepdims=True))


def greedy(lp):
    out, prev = [], 0
    for t, c in enumerate(lp.argmax(-1)):
        if c != prev and c:
            out.append((int(c), t))
        prev = c
    return out


def ctc(lp, lab):
    """-log P(sounds | clip)"""
    ext = np.zeros(2 * len(lab) + 1, int)
    ext[1::2] = lab
    n = len(ext)
    a = np.full(n, -np.inf)
    a[:2] = lp[0, ext[:2]]
    noskip = ext == 0
    noskip[2:] |= ext[2:] == ext[:-2]
    for t in range(1, len(lp)):
        b = a.copy()
        b[1:] = np.logaddexp(b[1:], a[:-1])
        s = np.full(n, -np.inf)
        s[2:] = a[:-2]
        s[noskip] = -np.inf
        a = np.logaddexp(b, s) + lp[t, ext]
    return -np.logaddexp(a[-1], a[-2] if n > 1 else -np.inf)


def align(lp, lab):
    """for each sound its first and last frame"""
    ext = np.zeros(2 * len(lab) + 1, int)
    ext[1::2] = lab
    n, T = len(ext), len(lp)
    a = np.full(n, -np.inf)
    a[:2] = lp[0, ext[:2]]
    bp = np.zeros((T, n), 'int8')
    noskip = ext == 0
    noskip[2:] |= ext[2:] == ext[:-2]
    for t in range(1, T):
        c1, c2 = np.full(n, -np.inf), np.full(n, -np.inf)
        c1[1:], c2[2:] = a[:-1], a[:-2]
        c2[noskip] = -np.inf
        st = np.stack([a, c1, c2])
        k = st.argmax(0)
        a = st[k, np.arange(n)] + lp[t, ext]
        bp[t] = k
    j = n - 1 if n == 1 or a[-1] >= a[-2] else n - 2
    span = [[None, None] for _ in lab]
    for t in range(T - 1, -1, -1):
        if j % 2:
            u = j // 2
            span[u][0] = t
            if span[u][1] is None:
                span[u][1] = t
        j -= int(bp[t, j])
    return span


def edits(ref, hyp):
    n, m = len(ref), len(hyp)
    D = np.zeros((n + 1, m + 1))
    D[:, 0], D[0] = range(n + 1), range(m + 1)
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            D[i, j] = min(D[i - 1, j] + 1, D[i, j - 1] + 1, D[i - 1, j - 1] + (ref[i - 1] != hyp[j - 1]) * 1.2)
    out, i, j = [], n, m
    while i or j:
        if i and j and abs(D[i, j] - D[i - 1, j - 1] - (ref[i - 1] != hyp[j - 1]) * 1.2) < 1e-9:
            out.append((i - 1, j - 1))
            i, j = i - 1, j - 1
        elif i and abs(D[i, j] - D[i - 1, j] - 1) < 1e-9:
            out.append((i - 1, None))
            i -= 1
        else:
            out.append((None, j - 1))
            j -= 1
    return out[::-1]


# ---------- a line and its clip ----------
def flat(seq):
    return [ID[p] for w in seq for p in w if p in ID]


def readings(text):
    """The words, and for each place where a reader may choose, the choices: a stop drops the word's ending; before a word that starts
    with hamzat al-wasl («مَا اسْمُكَ») a small stop keeps the long vowel and says the hamza; a tanween there may link with an i; the end
    of a word may run into the next one (g2p.meet()); and the other right ways of g2p.also()."""
    W = g2p.phones(text)
    opts = []
    for k, w in enumerate(W):
        if w['pause'] is not None and w['pause'] != w['full']:
            opts.append([{k: w['pause']}, {k: w['full']}])
        elif w.get('open') and k + 1 < len(W):
            opts.append([{}, {k: w['open'][0], k + 1: w['open'][1]}, {k: w['long']}] + ([{k: w['full'] + ['i']}] if w['full'][-1:] == ['n'] else []))
        paused = w['pause'] is not None
        more = g2p.also(w['w'], w['pause'] if paused else w['full'], paused)
        if more:
            opts.append([{}] + [{k: p} for p in more])
        if not paused and k + 1 < len(W):
            q = W[k + 1]
            met = g2p.meet(w['full'], q['pause'] if q['pause'] is not None else q['full'])
            if met:
                opts.append([{}, {k: met[0], k + 1: met[1]}])
    return W, opts


def judge(text, lp):
    W, opts = readings(text)
    say = {k: w['full'] for k, w in enumerate(W)}
    for o in opts:
        say.update(o[0])
    seq = lambda c: [c[k] for k in range(len(W))]
    if not W or len(lp) < len(flat(seq(say))) + 2:
        return [dict(w=w['w'], say='', got='?', d=1, cost=99.0) for w in W]
    best = ctc(lp, flat(seq(say)))
    for o in opts:
        for alt in o[1:]:
            c = dict(say)
            c.update(alt)
            s = ctc(lp, flat(seq(c)))
            if s < best:
                best, say = s, c
    q = seq(say)
    lab = flat(q)
    hyp = greedy(lp)
    H = [c for c, _ in hyp]
    own = [k for k, w in enumerate(q) for p in w if p in ID]
    ed, sp = edits(lab, H), align(lp, lab)
    along = np.zeros(len(lp), int)
    for u, (a, b) in enumerate(sp):
        along[a:b + 1] = lab[u]
    path = lp.max(-1) - lp[np.arange(len(lp)), along]
    out = []
    for k, w in enumerate(W):
        us = [u for u, o in enumerate(own) if o == k]
        if not us:
            out.append(dict(w=w['w'], say='', got='', d=0, cost=0.0))
            continue
        lo, hi = us[0], us[-1]
        a0 = 0 if k == 0 else (sp[lo - 1][1] + sp[lo][0]) // 2
        b0 = len(lp) - 1 if hi == len(lab) - 1 else (sp[hi][1] + sp[hi + 1][0]) // 2
        got, d, seen = [], 0, False
        gw = any(g in g2p.bare(w['w']) for g in G_WORD)
        loan = g2p.LOAN.search(g2p.bare(w['w']))
        for r, h in ed:
            if r is not None and r > hi:
                break
            if r is not None and r < lo:
                continue
            if r is None and not (seen or hyp[h][1] >= a0) or r is None and hyp[h][1] > b0:
                continue
            seen = seen or r is not None
            got.append(TOK[H[h]] if h is not None else '-')
            if loan and r is not None and h is not None and TOK[lab[r]] in 'aiuAIU' and TOK[lab[r]].lower() == TOK[H[h]].lower():
                continue
            if (r is None or h is None or lab[r] != H[h]) and not (gw and r is not None and TOK[lab[r]] == 'j'):
                d += 1
        out.append(dict(w=w['w'], say=''.join(q[k]), got=''.join(got), d=d, cost=round(float(path[a0:b0 + 1].sum()), 1)))
    return out


def merge(text, clip, M, N):
    words, score = [], 0.0
    for i, (a, b) in enumerate(zip(M, N)):
        cost = min(a['cost'], b['cost'])
        bad = bool(a['d'] and b['d'] and cost >= 1)
        score += cost + 1 if bad else .25 * max(a['cost'] if a['d'] else 0, b['cost'] if b['d'] else 0) if a['d'] or b['d'] else 0
        words.append(dict(i=i, w=a['w'], say=a['say'], m=a['got'], n=b['got'], cost=cost, one=max(a['cost'], b['cost']) if a['d'] or b['d'] else 0, bad=bad))
    return dict(text=text, clip=clip, score=round(score, 1), words=words)


def shard(items):
    P, out = nets(), []
    for i, x in frames([(i, c) for i, (_, c) in items]):
        text, clip = dict(items)[i]
        out.append((i, merge(text, clip, *(judge(text, posteriors(P[k], x)) for k in 'mn'))))
    return out


def listen(items, workers=4):
    """items: [(text, clip)] -> one entry each, in the same order."""
    todo = sorted(enumerate((t, str(c)) for t, c in items), key=lambda x: x[0])
    parts = [todo[k::workers * 3] for k in range(workers * 3)]
    with ProcessPoolExecutor(workers) as ex:
        got = [r for part in ex.map(shard, [p for p in parts if p]) for r in part]
    return [r for _, r in sorted(got, key=lambda x: x[0])]


if __name__ == '__main__':
    t0 = time.time()
    res = listen(json.load(open(sys.argv[1])))
    json.dump(res, open(sys.argv[2], 'w'), ensure_ascii=False)
    bad = [w for r in res for w in r['words'] if w['bad']]
    print(f'{len(res)} clips, {sum(len(r["words"]) for r in res)} words, {len(bad)} sound wrong, in {len({r["text"] for r in res if any(w["bad"] for w in r["words"])})} lines; {time.time() - t0:.0f}s')
