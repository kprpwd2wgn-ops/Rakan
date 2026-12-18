#!/usr/bin/env python3
"""Voices of «اقرأ مع سارا ورايان» (read-with-sara-brian.html): lists every line the page can say, records the missing
ones with Azure, and packs every clip into read-with-sara-brian/voices/ (pack-*.mp3 and packs.json).

The voices are the two she chose from Azure's English sample page on 18 Dec 2026 («الصوت من ازور sara و Ryan»):
  Sara  en-US-SaraNeural               sara/voices/<sha1(text)[:12]>.mp3, shared with the We Can! 3 programs
  Ryan  en-US-RyanMultilingualNeural   ryan/voices/<sha1(text)[:12]>.mp3 (the American Ryan, "Assistant, Gaming")
<id>-slow.mp3 is the same clip at 75% speed, for the page's slow speed. The boy in the page was called Brian until then.
The lines come from src/read/lines.js, which builds them from the page's own content, so they match the page exactly.
A single word is recorded once, in lower case, in Sara's voice. Lines are recorded in batches like
tools/english-voices.py (one request for up to 24 lines, cut at long pauses).

Single English words that the We Can! 3 programs already recorded in Sara's voice are packed too (they cost nothing),
so more of the texts he types from his school book can be read word by word in her voice.

packs.json maps 's' or 'r' (Sara, Ryan), or 'zs' / 'zr' for a slow copy, + the FNV-1a hash of the text (as fnv() in
js/voices.js) to [pack, start, length]; each pack's address carries ?v=<hash of its bytes>. "done" is true once every
line has its clip; the page then shows no voice picker and the platform's sound button only when a line needs Claude's
voice.

usage: python3 tools/read-voices.py            (report what is missing, pack what exists)
       python3 tools/read-voices.py --record   (record the missing lines first; needs the Azure key setup of game-voices.py)
"""
import hashlib
import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('ev', Path(__file__).with_name('english-voices.py'))
ev = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ev)
gv = ev.gv

DIRS = {'sara': ROOT / 'sara/voices', 'ryan': ROOT / 'ryan/voices'}
OUT = ROOT / 'read-with-sara-brian/voices'


def sha(text):
    return hashlib.sha1(text.encode()).hexdigest()[:12]


def fnv36(text):
    h = 2166136261
    for ch in text:
        h ^= ord(ch)
        h = (h * 16777619) & 0xFFFFFFFF
    digits, out = '0123456789abcdefghijklmnopqrstuvwxyz', ''
    while True:
        h, r = divmod(h, 36)
        out = digits[r] + out
        if not h:
            return out


def clip(who, text, slow=False):
    return DIRS[who] / f'{sha(text)}{"-slow" if slow else ""}.mp3'


def collect():
    data = json.loads(subprocess.run(['node', str(ROOT / 'src/read/lines.js')], capture_output=True, check=True, text=True).stdout)
    return data['voices'], data['lines']


def wecan_words(have):
    """Single English words the We Can! 3 programs recorded in Sara's voice: [(lower-case word, clip path)]."""
    try:
        sys.path.insert(0, str(ROOT / 'tools'))
        spec2 = importlib.util.spec_from_file_location('wv', ROOT / 'tools/wecan-voices.py')
        wv = importlib.util.module_from_spec(spec2)
        spec2.loader.exec_module(wv)
        lines = wv.collect()
    except Exception as e:   # the We Can! sources moved or broke: pack without them
        print('  (We Can! 3 words not added:', e, ')')
        return []
    out, seen = [], set()
    for _, kind, text in lines:
        w = text.strip().rstrip('.!?,').strip()
        if kind != 'e' or not re.fullmatch(r"[A-Za-z][A-Za-z'-]*", w):
            continue
        low = w.lower()
        p = ROOT / 'sara/voices' / f'{sha(text)}.mp3'
        if low in have or low in seen or not p.exists():
            continue
        seen.add(low)
        out.append((low, p))
    return out


def speak(key, region, voice, texts):
    body = f'<break time="{ev.GAP_MS}ms"/>'.join(escape(t) for t in texts)
    ssml = (f"<speak version='1.0' xml:lang='en-US'><voice name='{voice}'>"
            f"<break time='300ms'/>{body}</voice></speak>")
    return gv.azure(key, region, 'v1', ssml.encode())


def record(key, region, voice, who, texts, log):
    pcm = speak(key, region, voice, texts)
    parts = ev.pieces(pcm)
    if len(parts) == len(texts):
        for t, p in zip(texts, parts):
            ev.save(p, clip(who, t))
        log(len(texts))
        return
    if len(texts) == 1:
        ev.save(pcm, clip(who, texts[0]))
        log(1)
        return
    mid = len(texts) // 2
    record(key, region, voice, who, texts[:mid], log)
    record(key, region, voice, who, texts[mid:], log)


def record_missing(voices, lines):
    for d in DIRS.values():
        d.mkdir(parents=True, exist_ok=True)
    key, region = gv.credentials()
    ev.TARGET_LUFS = -16.0
    for who, voice in voices.items():
        todo = [l['text'] for l in lines if l['who'] == who and not clip(who, l['text']).exists()]
        if not todo:
            continue
        print(f'recording {len(todo)} lines ({sum(map(len, todo))} characters) with {voice}', flush=True)
        done = [0]

        def log(n):
            done[0] += n
            if done[0] % 100 < n or done[0] == len(todo):
                print(f'  {done[0]}/{len(todo)}', flush=True)

        for i in range(0, len(todo), ev.BATCH):
            record(key, region, voice, who, todo[i:i + ev.BATCH], log)
    made = 0
    for l in lines:
        if l['slow']:
            src, dest = clip(l['who'], l['text']), clip(l['who'], l['text'], True)
            if src.exists() and not dest.exists():
                ev.run(['-y', '-i', str(src), '-af', 'atempo=0.75', '-codec:a', 'libmp3lame', '-b:a', '48k', str(dest)])
                made += 1
    print(f'{made} slow copies made')


def pack(lines):
    packs, index, missing = {}, {}, []

    def put(name, key, path):
        data = path.read_bytes()
        buf = packs.setdefault(name, bytearray())
        index[key] = [name, len(buf), len(data)]
        buf.extend(data)

    for l in lines:
        who, text = l['who'], l['text']
        p = clip(who, text)
        if not p.exists():
            missing.append(l)
            continue
        put(l['pack'], ('r' if who == 'ryan' else 's') + fnv36(text), p)
        ps = clip(who, text, True)
        if l['slow'] and ps.exists():
            put('z' + l['pack'], ('zr' if who == 'ryan' else 'zs') + fnv36(text), ps)
    have = {l['text'] for l in lines if l['who'] == 'sara' and l['pack'].startswith('w-')}
    extra = wecan_words(have)
    for low, p in extra:
        put('w-' + (low[0] if 'a' <= low[0] <= 'z' else 'x'), 's' + fnv36(low), p)
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('pack-*.mp3'):
        if old.stem[5:] not in packs:
            old.unlink()
    for name, buf in packs.items():
        (OUT / f'pack-{name}.mp3').write_bytes(bytes(buf))
    ver = {n: hashlib.sha1(bytes(packs[n])).hexdigest()[:8] for n in packs}
    if packs:
        (OUT / 'packs.json').write_text(json.dumps({'packs': {n: f'pack-{n}.mp3?v={ver[n]}' for n in sorted(packs)}, 'c': index, 'done': not missing},
                                                   ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    return packs, missing, len(extra)


def main():
    voices, lines = collect()
    for who in voices:
        mine = [l for l in lines if l['who'] == who]
        miss = [l for l in mine if not clip(who, l['text']).exists()]
        print(f'{who}: {len(mine)} lines, {len(miss)} without a clip ({sum(len(l["text"]) for l in miss)} characters)')
    if '--record' in sys.argv:
        record_missing(voices, lines)
    packs, missing, extra = pack(lines)
    size = sum(len(b) for b in packs.values())
    print(f'{len(packs)} packs, {size / 1e6:.1f} MB ({extra} We Can! 3 words added); {len(missing)} lines still without a clip')
    if missing:
        print('  e.g.', [(l['who'], l['text']) for l in missing[:3]])


if __name__ == '__main__':
    main()
