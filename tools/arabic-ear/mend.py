#!/usr/bin/env python3
"""Mends the wrong words of long lines: records again only the part between two pauses that holds the wrong word, and sets it into the
old clip at those pauses. Made on 23 Dec 2026 for «روبو يشرح العلوم», whose lines are long: a whole line asked for again costs three
times as much, and a word that was right may come out wrong this time.

  AZURE_SPEECH_KEY=dummy .ear/venv/bin/python3 tools/arabic-ear/mend.py judged.json out.json [--ways ipa,again] [--min 2] [--limit 20000] [--dry]
  .ear/venv/bin/python3 tools/arabic-ear/fix.py --apply out.json        puts the mended clips in place (out.json is fix.py's kind of file)

judged.json is what ear.py wrote. The worst lines come first; --limit stops before that many characters were billed. Run again with the same
out.json it goes on: only parts that are still wrong are asked for, and only in ways not tried yet (the ways are the names in fix.py's forms:
ipa, again, spell, bang, strong, compact, sukun, ipa3, whole, stress, firm, gap, beat).
A line with no pause inside is one part, and is asked for whole.
--hand hand.json tries what is written there and nothing else: {the text of a part: [SSML, ...]} (it prints what was heard each time).
--want want.json names the words to mend, {line: [word numbers]}; judged.json is then heard.json of twice.py, and both listeners judge every try.
"""
import argparse
import json
import re
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
import ear  # noqa: E402  (sets one thread for numpy before it is loaded)
import numpy as np  # noqa: E402
import brian_sounds as bs  # noqa: E402
import fix  # noqa: E402
import g2p  # noqa: E402
import voice_batch as vb  # noqa: E402

RATE, STEP = vb.RATE, vb.RATE // 200           # the pauses are looked for in steps of 5 ms
SHORTEST = 0.09                                # seconds of silence between two parts
EDGE = vb.EDGE                                 # silence at each end of a take (voice_batch trims to it)
CLAUSE = re.compile(r'(?<=[،؛:.؟!])\s+(?=[\u0621-\u064a])')


def clauses(text):
    """[(from, to)] of the parts of a line, each with the mark that ends it."""
    out, at = [], 0
    for m in CLAUSE.finditer(text):
        out.append((at, m.start()))
        at = m.end()
    return out + [(at, len(text))]


def sound(path, rate=RATE):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 's16le', '-ac', '1', '-ar', str(rate), '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, 'int16').astype('float32') / 32768


def places(job):
    """Where each part of the lines is heard: [(line, [(first word, last word, from s, to s)])]; parts with no pause between them are one."""
    P = ear.nets()['m']
    texts = {i: (t, c) for i, t, c in job}
    out = []
    for i, x in ear.frames([(i, c) for i, _, c in job]):
        text, clip = texts[i]
        words, cl, au = g2p.phones(text), clauses(text), sound(clip)
        n = len(au) // STEP
        loud = np.sqrt((au[:n * STEP].reshape(n, STEP) ** 2).mean(1) + 1e-12)
        quiet = loud < max(10 ** (-46 / 20), .012 * loud.max())
        lab, own = [], []
        for k, w in enumerate(words):
            for p in (w['pause'] if w['pause'] is not None else w['full']):
                if p in ear.ID:
                    lab.append(ear.ID[p])
                    own.append(k)
        lp = ear.posteriors(P, x)
        if len(lp) < len(lab) + 2:
            continue
        sp = ear.align(lp, lab)
        group = [next(c for c, (a, b) in enumerate(cl) if a <= w['at'] < b) for w in words]
        parts, start = [], 0
        for k in range(1, len(words) + 1):
            if k < len(words) and group[k] == group[k - 1]:
                continue
            if k == len(words):
                parts.append([start, k - 1, None, None])
                break
            a = max(sp[u][1] for u in range(len(own)) if own[u] == k - 1) - 4     # ear.frames() keeps 4 frames before the clip
            b = min(sp[u][0] for u in range(len(own)) if own[u] == k) - 4
            lo, hi = max(0, int((a * .02 - .10) * 200)), min(n, int((b * .02 + .14) * 200))
            best, s = None, None
            for j in range(lo, hi + 1):
                if j < hi and quiet[j]:
                    s = j if s is None else s
                elif s is not None:
                    if best is None or j - s > best[1] - best[0]:
                        best = (s, j)
                    s = None
            if best is None or (best[1] - best[0]) / 200 < SHORTEST:
                continue                      # no pause here: the next part belongs to this one
            parts.append([start, k - 1, None, best[0] / 200])
            start = k
            parts[-1].append(best[1] / 200)   # where the next part begins
        out.append((i, tidy(parts, quiet)))
    return out


def tidy(parts, quiet):
    """the parts as (first word, last word, from s, to s): from and to are where its sound begins and ends"""
    talk = np.flatnonzero(~quiet)
    first, last = talk[0] / 200, (talk[-1] + 1) / 200
    out, begin = [], first
    for p in parts:
        end = p[3] if p[3] is not None else last
        out.append((p[0], p[1], round(begin, 3), round(end, 3)))
        begin = p[4] if len(p) > 4 else None
    return out


def find(entries):
    items = [(i, e['text'], e['clip']) for i, e in enumerate(entries)]
    with ProcessPoolExecutor(4) as ex:
        got = dict(r for part in ex.map(places, [items[k::12] for k in range(12) if items[k::12]]) for r in part)
    return [got.get(i) for i in range(len(entries))]


def part_text(text, a, b):
    """the text of the words a..b of a line, with the mark after it"""
    W = g2p.phones(text)
    end = W[b + 1]['at'] if b + 1 < len(W) else len(text)
    return text[W[a]['at'] if a else 0:end].strip()


def cut(clip, s0, s1):
    """a part of a clip as a clip of its own"""
    f = fix.take_file(f'{clip}|{s0}|{s1}', 'part')
    if not f.exists():
        x, edge = sound(clip), int(EDGE * RATE)
        x = x[max(0, int(s0 * RATE) - edge):int(s1 * RATE) + edge]
        vb.level((np.clip(fade(x), -1, 1) * 32767).astype('int16').tobytes(), f, fix.LUFS, fix.KBPS)
    return f


def both(rows):
    """both listeners' judgement in one score (twice.py)"""
    import twice
    K = twice.listen(rows)
    for e in K:
        e['score'] = twice.total(e)
    return K


def named(a, state, judge):
    """the lines of --want, their parts, and how the parts with the named words sound now"""
    want, heard = (json.loads(Path(f).read_text(encoding='utf-8')) for f in (a.want, a.judged))
    import twice
    fresh = [heard[t] for t in want if t not in state and t in heard]
    rows = []
    for e, parts in zip(fresh, find(fresh)):
        if not parts:
            print('not placed: ' + e['text'][:80])
            continue
        ps = [dict(words=[w0, w1], at=[s0, s1], text=part_text(e['text'], w0, w1), wrong=[k - w0 for k in want[e['text']] if w0 <= k <= w1],
                   best=0, ssml=None, take=None, form='old', tried=[]) for w0, w1, s0, s1 in parts]
        state[e['text']] = dict(old=e['clip'], was=twice.total(e), best=twice.total(e), ssml=None, take=None, form='old', words=e['words'], wrong=[], parts=ps)
        rows += [(p, e['clip'] if len(ps) == 1 else cut(e['clip'], *p['at'])) for p in ps if p['wrong']]
    for (p, _), e in zip(rows, judge([(p['text'], f) for p, f in rows])):
        p.update(best=e['score'], was=e['score'], pen=e['pen'])


def forms(text, wrong):
    return {name: s for r in (7, 6, 5, 4, 3, 2, 1) for name, s in fix.forms(text, wrong, r)}


def run(a):
    out_file = Path(a.out)
    state = json.loads(out_file.read_text(encoding='utf-8')) if out_file.exists() else {}
    judge = both if a.want else ear.listen
    if a.want:
        named(a, state, judge)
        out_file.write_text(json.dumps(state, ensure_ascii=False, indent=1), encoding='utf-8')
    fresh = [] if a.want else [e for e in json.loads(Path(a.judged).read_text(encoding='utf-8'))
                               if e['text'] not in state and e['score'] >= a.min and any(w['bad'] for w in e['words'])]
    for e, parts in zip(fresh, find(fresh)):
        if not parts:
            print('not placed: ' + e['text'][:80])
            continue
        ps = []
        for w0, w1, s0, s1 in parts:
            ws = e['words'][w0:w1 + 1]
            ps.append(dict(words=[w0, w1], at=[s0, s1], text=part_text(e['text'], w0, w1), wrong=[k for k, w in enumerate(ws) if w['bad']],
                           best=round(sum(w['cost'] + 1 if w['bad'] else .25 * w['one'] for w in ws), 1), ssml=None, take=None, form='old', tried=[]))
        state[e['text']] = dict(old=e['clip'], was=e['score'], best=e['score'], ssml=None, take=None, form='old', words=e['words'], wrong=[], parts=ps)
    order = sorted(state, key=lambda t: -state[t]['was'])
    hand = json.loads(Path(a.hand).read_text(encoding='utf-8')) if a.hand else {}
    for way in ['hand'] if hand else a.ways.split(','):
        jobs = []
        for t in order:
            for k, p in enumerate(state[t]['parts']):
                for s in hand.get(p['text'], []):
                    if s not in p['tried']:
                        jobs.append((t, k, s))
                if hand:
                    continue
                if p['wrong'] and p['best'] >= a.good and way not in p['tried']:
                    s = forms(p['text'], set(p['wrong'])).get(way)
                    if s:
                        jobs.append((t, k, s))
        need, spent = [], 0
        for i, (_, _, s) in enumerate(jobs):
            if not fix.take_file(s, way).exists():
                spent += len(s) + 3
                if a.limit and vb.usage() + spent > a.limit:
                    jobs = jobs[:i]
                    break
                need.append((i, s))
        print(f'{way}: {len({t for t, _, _ in jobs})} lines, {len(jobs)} parts, {len(need)} to record ({sum(len(s) for _, s in need)} characters)', flush=True)
        if a.dry or not jobs:
            continue
        for batch in vb.batches(need, 20, 900):
            vb.record(batch, vb.BRIAN, lambda i, pcm: vb.level(pcm, fix.take_file(jobs[i][2], way), fix.LUFS, fix.KBPS))
        print(f'  recorded, {vb.usage()} characters billed so far', flush=True)
        for (t, k, s), e in zip(jobs, judge([(state[t]['parts'][k]['text'], fix.take_file(s, way)) for t, k, s in jobs])):
            p = state[t]['parts'][k]
            p['tried'].append(s if hand else way)
            if hand:
                print(f'  {e["score"]:5} (best {p["best"]}) {p["text"][:30]} | {s[:120]} | ' + ' '.join(f'{w["say"]}>{w["m"]}~{w["n"]}' for w in e['words'] if w['bad'] or w['one'] >= 1.5))
            if e['score'] < p['best'] - (.05 if hand else .8 if a.want else .3):
                p.update(best=e['score'], ssml=s, take=e['clip'], form=way, **({'pen': e['pen']} if a.want else {}))
        settle(state, {t for t, _, _ in jobs}, judge)
        out_file.write_text(json.dumps(state, ensure_ascii=False, indent=1), encoding='utf-8')
        print(f'  right now: {sum(st["best"] < a.good for st in state.values())} of {len(state)} lines, '
              f'{sum(p["best"] < a.good for st in state.values() for p in st["parts"] if p["wrong"])} of {sum(bool(p["wrong"]) for st in state.values() for p in st["parts"])} parts', flush=True)


def splice(st, dest):
    """The old clip with its mended parts in their places: every pause stays as long as it was."""
    old, out, at = sound(st['old']), [], 0.0
    edge = int(EDGE * RATE)
    for p in st['parts']:
        if not p['take']:
            continue
        s0, s1 = p['at']
        new, was = sound(p['take']), old[int(s0 * RATE):int(s1 * RATE)]
        rms = lambda x: float(np.sqrt((x[np.abs(x) > .01] ** 2).mean())) if (np.abs(x) > .01).any() else 0
        if rms(new) and rms(was):   # as loud as the part it replaces
            new = new * np.clip(rms(was) / rms(new), .7, 1.4)
        head = old[int(at * RATE):max(int(at * RATE), int(s0 * RATE) - edge)]
        out += [head, new]
        at = s1 + EDGE
    out.append(old[int(at * RATE):])
    pcm = b''.join((np.clip(fade(x), -1, 1) * 32767).astype('int16').tobytes() for x in out if len(x))
    vb.level(pcm, Path(dest), fix.LUFS, fix.KBPS)


def fade(x):
    n = min(len(x) // 2, RATE // 200)
    if n < 2:
        return x
    x = x.copy()
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return x


def settle(state, lines, judge):
    """Put the best parts together, listen to each whole line, and keep it when it is better than the line was."""
    todo = []
    for t in lines:
        st = state[t]
        won = [p for p in st['parts'] if p['take']]
        if not won:
            continue
        ssml = ' '.join(p['ssml'] or bs.plain(p['text']) for p in st['parts'])
        f = Path(won[0]['take']) if len(st['parts']) == 1 else fix.take_file('|'.join(p['take'] or '' for p in st['parts']), 'mend')
        if len(st['parts']) > 1 and not f.exists():
            splice(st, f)
        todo.append((t, ssml, f))
    for (t, ssml, f), e in zip(todo, judge([(t, f) for t, _, f in todo])):
        st = state[t]
        if e['score'] < st['best'] - (0 if st['take'] else .3):
            st.update(best=e['score'], ssml=ssml, take=e['clip'], form='+'.join(p['form'] for p in st['parts'] if p['take']), words=e['words'], applied=False)


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('judged')
    p.add_argument('out')
    p.add_argument('--ways', default='ipa,again')
    p.add_argument('--min', type=float, default=2.0)
    p.add_argument('--good', type=float, default=1.0)
    p.add_argument('--limit', type=int, default=0)
    p.add_argument('--hand')
    p.add_argument('--want')
    p.add_argument('--dry', action='store_true')
    run(p.parse_args())
