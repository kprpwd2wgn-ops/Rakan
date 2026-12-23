#!/usr/bin/env python3
"""Two listeners for every line. ear.py judges the sounds one by one; the second listener is Whisper writing down what it hears, and how much
more likely it finds what it wrote than the right text («أبفنا» and not «أضفنا»: 2.7; «لبس» and not «لا بأس»: 7.2). Lines it is sure about are
asked for again in a few ways, both listeners hear every try, and the best one is kept. Made on 23 Dec 2026.

  .ear/venv/bin/python3 tools/arabic-ear/twice.py --hear list.json heard.json            list.json: [[text, clip], ...] (--hear of the voice tools)
  AZURE_SPEECH_KEY=dummy .ear/venv/bin/python3 tools/arabic-ear/twice.py heard.json state.json [--ways again,stress] [--min 5] [--limit 20000] [--dry]
  .ear/venv/bin/python3 tools/arabic-ear/fix.py --apply state.json                       puts the best tries in place

heard.json holds a line only once: run --hear again after new clips were made and only those are listened to. Numbers written as digits do not count.
A good voice has such lines too (short words said alone, mostly): what matters is which try of a line is heard best.
"""
import argparse
import difflib
import json
import random
import re
import sys
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
import ear  # noqa: E402  (sets one thread for numpy before it is loaded)
import ask  # noqa: E402

LETTERS = '[\u0621-\u0652\u0670]+'


def plain(t):
    return re.sub(r'\s+', ' ', re.sub(r'[^\u0621-\u064a0-9A-Za-z ]', ' ', re.sub('[\u064b-\u0652\u0670ـ]', '', t))).strip()


def second(rows):
    """[(text, clip)] -> [(what is written, how much likelier that is than the text)]"""
    import ctranslate2
    import numpy as np
    out = []
    for (t, c), p in zip(rows, ask.pen([c for _, c in rows])):
        w, tok = ask.PEN
        a, b = plain(t), plain(p)
        if ask.bare(a) == ask.bare(b) or re.search('[0-9]', b):
            out.append((p, 0.0))
            continue
        x = ear.load_audio(str(c))[:480000]
        n = min(3000, max(500, (len(x) // 160 + 299) // 200 * 200))
        f = w.feature_extractor(np.pad(x, (0, n * 160 - len(x))) if n * 160 > len(x) else x[:n * 160], padding=0)[:, :n].astype('float32')
        E = [tok.encode(' ' + s)[:200] for s in (a, b)]
        enc = w.model.encode(ctranslate2.StorageView.from_array(np.ascontiguousarray(np.stack([f, f]))))
        r = w.model.align(enc, list(tok.sot_sequence), E, [n // 2, n // 2])
        s = [float(np.log(np.maximum(1e-12, np.array(q.text_token_probs[:len(e)]))).sum()) for q, e in zip(r, E)]
        out.append((p, round(s[1] - s[0], 1)))
    return out


def first(rows):
    """ear.py's judgement, twice: its ear hears a clip a little differently beside other clips, so every clip is heard in two companies, and only a
    word that sounds wrong both times is wrong. The score is the mean of the two."""
    order = list(range(len(rows)))
    random.Random(7).shuffle(order)
    A, B = ear.listen(rows), [None] * len(rows)
    for k, e in zip(order, ear.listen([rows[k] for k in order])):
        B[k] = e
    for a, b in zip(A, B):
        for w, v in zip(a['words'], b['words']):
            w['bad'] = w['bad'] and v['bad']
            w['one'] = min(w['one'], v['one'])
        a['score'] = round((a['score'] + b['score']) / 2 if any(w['bad'] for w in a['words']) else min(a['score'], b['score']), 1)
    return A


def listen(rows, workers=4):
    """[(text, clip)] -> ear.py's entries with pen (what the second listener wrote) and sure (how sure it is that the text is something else)"""
    K = first(rows)
    parts = [[(t, str(c)) for t, c in rows[k:k + 8]] for k in range(0, len(rows), 8)]
    with ProcessPoolExecutor(workers) as ex:
        for e, (p, s) in zip(K, [x for g in ex.map(second, parts) for x in g]):
            e.update(pen=p, sure=s)
    return K


def total(e):
    """one number for a try: what the first listener found wrong, and what the second one is sure of"""
    return round((e['score'] if any(w['bad'] for w in e['words']) else min(e['score'], 1)) + max(0, e['sure']) / 2, 2)


def differs(text, pen):
    """the numbers of the words that the second listener wrote differently"""
    W = [ask.bare(w) for w in re.findall(LETTERS, text)]
    own = [k for k, w in enumerate(W) for _ in w]
    a, b = ''.join(W), ask.bare(pen)
    bad = set()
    for op, i, j, _, _ in difflib.SequenceMatcher(None, a, b, False).get_opcodes():
        if op == 'insert':
            bad |= {own[k] for k in (i - 1, i) if 0 <= k < len(own)} if not (0 < i < len(own) and own[i - 1] == own[i]) else {own[i]}
        elif op != 'equal':
            bad |= {own[k] for k in range(i, j)}
    return bad


def hear(a):
    t0 = time.time()
    out = Path(a.out)
    H = json.loads(out.read_text(encoding='utf-8')) if out.exists() else {}
    L = [(t, c) for t, c in json.loads(Path(a.hear).read_text(encoding='utf-8'))]
    need = [(t, c) for t, c in L if H.get(t, {}).get('clip') != str(c)]
    for k in range(0, len(need), 200):
        for (t, c), e in zip(need[k:k + 200], listen(need[k:k + 200])):
            H[t] = {**e, 'clip': str(c)}
        out.write_text(json.dumps(H, ensure_ascii=False), encoding='utf-8')
        print(f'{min(k + 200, len(need))} of {len(need)}  {time.time() - t0:.0f}s', flush=True)
    H = {t: H[t] for t, _ in L}
    out.write_text(json.dumps(H, ensure_ascii=False), encoding='utf-8')
    n = len(H) or 1
    print(f'{n} lines; the second listener is sure of something else by more than', ', '.join(f'{k}: {sum(e["sure"] > k for e in H.values()) / n * 100:.1f}%' for k in (2, 3, 4, 5, 6, 8, 10)))


def run(a):
    import fix
    import voice_batch as vb
    out = Path(a.out)
    S = json.loads(out.read_text(encoding='utf-8')) if out.exists() else {}
    skip = re.compile(a.skip) if a.skip else None
    for t, e in json.loads(Path(a.heard).read_text(encoding='utf-8')).items():
        if t in S or skip and skip.search(plain(t)):
            continue
        bad = {w['i'] for w in e['words'] if w['bad']}
        if e['sure'] >= a.min or bad and e['score'] + max(0, e['sure']) >= a.min:
            S[t] = dict(old=e['clip'], was=total(e), best=total(e), sure=e['sure'], ear=e['score'], pen=e['pen'], was_pen=e['pen'], ssml=None, take=None,
                        form='old', tried=[], wrong=sorted(bad | differs(t, e['pen'])), words=e['words'])
    order = sorted(S, key=lambda t: -S[t]['was'])
    for way in a.ways.split(','):
        jobs, need, spent = [], [], 0
        for t in order:
            st = S[t]
            if st['best'] < a.good or way in st['tried']:
                continue
            s = {n: f for r in (7, 6, 5, 4, 3, 2, 1) for n, f in fix.forms(t, set(st['wrong']), r)}.get(way)
            if not s:
                continue
            if not fix.take_file(s, way).exists():
                spent += len(s) + 3
                if a.limit and vb.usage() + spent > a.limit:
                    break
                need.append((len(jobs), s))
            jobs.append((t, s))
        print(f'{way}: {len(jobs)} lines, {len(need)} to record ({sum(len(s) for _, s in need)} characters)', flush=True)
        if a.dry or not jobs:
            continue
        for batch in vb.batches(need, 20, 900):
            vb.record(batch, vb.BRIAN, lambda i, pcm: vb.level(pcm, fix.take_file(jobs[i][1], way), fix.LUFS, fix.KBPS))
        print(f'  recorded, {vb.usage()} characters billed so far', flush=True)
        for (t, s), e in zip(jobs, listen([(t, fix.take_file(s, way)) for t, s in jobs])):
            st = S[t]
            st['tried'].append(way)
            if total(e) < st['best'] - .8:
                st.update(best=total(e), sure=e['sure'], ear=e['score'], pen=e['pen'], ssml=s, take=e['clip'], form=way, words=e['words'])
        out.write_text(json.dumps(S, ensure_ascii=False, indent=1), encoding='utf-8')
        print(f'  good now: {sum(st["best"] < a.good for st in S.values())} of {len(S)}; better than before: {sum(bool(st["take"]) for st in S.values())}', flush=True)
    for t in order:
        st = S[t]
        print('✔' if st['best'] < a.good else '+' if st['take'] else ' ', f'{st["was"]:5} → {st["best"]:5} {st["form"]:7}', t[:80], '|', st['was_pen'][:60], '→', st['pen'][:60] if st['take'] else '')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('heard')
    p.add_argument('out', nargs='?')
    p.add_argument('--hear', action='store_true')
    p.add_argument('--ways', default='again,stress')
    p.add_argument('--min', type=float, default=5)
    p.add_argument('--good', type=float, default=1.5)
    p.add_argument('--limit', type=int, default=0)
    p.add_argument('--skip', default='')
    p.add_argument('--dry', action='store_true')
    a = p.parse_args()
    if a.hear:
        a.hear = a.heard
        hear(a)
    else:
        run(a)
