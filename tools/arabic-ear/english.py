#!/usr/bin/env python3
"""Listens to Sara's (or any English voice's) clips and lists the ones that do not say their own text.

Why: English lines are recorded many to a request and cut apart at the pauses, so a wrong cut would put another word in a
clip; and a word said alone can come out the other way («lives» as in «nine lives», found this way on 23 Dec 2026).
Whisper writes down each clip, a few of them to a window with silence between; what it wrote and the text are compared by
their sounds (a pronouncing dictionary), so «flour» for «flower» or «2» for «two» is no mistake. The clips that sound far from
their text are heard twice more, among other neighbours, and only those wrong every time are printed. It cannot tell the two
sounds of a word such as «read», «wind» or «live»: record each sound in IPA and compare (HETERO below lists such words).

Setup (once a session): bash tools/arabic-ear/setup.sh
usage: .ear/venv/bin/python3 tools/arabic-ear/english.py list.json heard.json [processes]      list.json: [[text, clip], ...]
       (tools/wecan2-voices.py --hear e list.json and tools/wecan-voices.py --hear-en list.json write one)
"""
import json
import os
import random
import re
import subprocess
import sys
import time
from concurrent.futures import ProcessPoolExecutor, as_completed

os.environ.setdefault('OMP_NUM_THREADS', '1')
import numpy as np  # noqa: E402

MODEL = os.environ.get('EAR_MODEL') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../.ear/whisper-small')
RATE, GAP, SLACK, FAR = 16000, 0.9, 0.45, 0.25
HETERO = set('live lives read wind house close use does bow row tear minute desert present subject object record lead excuse '
             'entrance second learned blessed august content perfect a the'.split())
ALIKE = {'AO': 'AA', 'AH': 'AX', 'IH': 'AX', 'UH': 'UW', 'Z': 'S', 'D': 'T', 'B': 'P', 'G': 'K', 'V': 'F', 'DH': 'TH', 'JH': 'CH', 'EH': 'AE'}
_model = None


def load(path):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(RATE), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(out, 'float32')


def listen(paths):
    """{clip: what Whisper wrote}, the clips laid out in windows of up to 29 seconds."""
    global _model
    from faster_whisper import WhisperModel
    if _model is None:
        _model = WhisperModel(MODEL, device='cpu', compute_type='int8', cpu_threads=1)
    wins, win, at, out, gap = [], [], RATE // 2, {}, int(RATE * GAP)
    for p in paths:
        a = load(p)
        if win and at + len(a) + gap > RATE * 29:
            wins.append(win)
            win, at = [], RATE // 2
        win.append((p, a, at))
        at += len(a) + gap
    if win:
        wins.append(win)
    for win in wins:
        x = np.zeros(max(o + len(a) for _, a, o in win) + RATE // 2, 'float32')
        for _, a, o in win:
            x[o:o + len(a)] = a
        segs, _ = _model.transcribe(x, language='en', beam_size=1, word_timestamps=True, condition_on_previous_text=False, temperature=0)
        ws = [(w.word.strip(), (w.start + w.end) / 2) for s in segs for w in s.words]
        for p, a, o in win:
            out[p] = ' '.join(w for w, t in ws if o / RATE - SLACK <= t < (o + len(a)) / RATE + SLACK)
    return out


def sounds(text, dic):
    from num2words import num2words
    s = text.lower().replace('’', "'").replace('-', ' ')
    s = re.sub(r'(\d+):(\d\d)', lambda m: f'{num2words(int(m[1]))} {num2words(int(m[2])) if m[2] != "00" else ""}', s)
    s = re.sub(r'(\d+)(?:st|nd|rd|th)\b', lambda m: num2words(int(m[1]), to='ordinal'), s.replace(',', ''))
    s = re.sub(r'\d+', lambda m: f' {num2words(int(m[0]))} ', s).replace('-', ' ')
    out = []
    for w in re.sub("[^a-z' ]", ' ', s).split():
        w = w.strip("'")
        r = dic.get(w) or dic.get(w.replace("'", ''))
        out += [re.sub(r'\d', '', p) for p in r[0]] if r else list(w.upper())
    return [ALIKE.get(p, p) for p in out]


def far(text, heard, dic):
    """How far the sounds heard are from the text's, 0 (the same) to 1 and more; extra words around it cost nothing."""
    a, b = sounds(text, dic), sounds(heard, dic)
    if not b:
        return 1.0
    row = [0] * (len(b) + 1)
    for i, x in enumerate(a, 1):
        new = [i]
        for j, y in enumerate(b, 1):
            new.append(min(new[-1] + 1, row[j] + 1, row[j - 1] + (x != y)))
        row = new
    return min(row) / max(1, len(a))


def main():
    import cmudict
    dic = cmudict.dict()
    items = json.load(open(sys.argv[1], encoding='utf-8'))
    procs = int(sys.argv[3]) if len(sys.argv) > 3 else 4
    done = json.load(open(sys.argv[2], encoding='utf-8')) if os.path.exists(sys.argv[2]) else {}
    text = {c: t for t, c in items}
    t0 = time.time()

    def hear(paths, size):
        parts = [paths[k:k + size] for k in range(0, len(paths), size)]
        got = {}
        with ProcessPoolExecutor(procs) as ex:
            for f in as_completed([ex.submit(listen, p) for p in parts]):
                got.update(f.result())
                print(len(got), 'of', len(paths), f'{time.time() - t0:.0f}s', flush=True)
        return got

    first = [c for c in text if c not in done]
    done.update(hear(first, 45))
    json.dump(done, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False)
    doubt = [c for c in text if far(text[c], done[c], dic) > FAR]
    tries = {c: [done[c]] for c in doubt}
    rest = [c for c in text if c not in tries]
    for seed in (1, 2):   # again, each between two clips that were heard right
        rnd = random.Random(seed)
        rnd.shuffle(doubt)
        order = [p for c in doubt for p in (c, *rnd.sample(rest, min(1, len(rest))))]
        got = hear(list(dict.fromkeys(order)), 30)
        for c in doubt:
            tries[c].append(got.get(c, ''))
    wrong = sorted(((min(far(text[c], h, dic) for h in hs), c) for c, hs in tries.items()), reverse=True)
    wrong = [(d, c) for d, c in wrong if d > FAR]
    print(f'{len(text)} clips heard, {len(doubt)} doubted once, {len(wrong)} every time')
    for d, c in wrong:
        print(f'  {d:.2f} {text[c]!r} heard as {tries[c]} ({c})')
    lone = sorted({t for t in text.values() if t.lower() in HETERO})
    if lone:
        print('words with two sounds, not judged here:', ', '.join(lone))


if __name__ == '__main__':
    main()
