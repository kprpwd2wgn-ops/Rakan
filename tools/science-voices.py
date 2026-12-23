#!/usr/bin/env python3
"""Voices of «روبو يشرح العلوم» (science-3-explain.html): lists every line the page can say, records the missing ones
with Azure, and packs every clip into science-3-explain/voices/ (pack-<lesson>.mp3 and packs.json).

What the page says comes from src/science/content.py (spoken(): Robo's explanations, terms and their meanings, facts,
table rows, steps, experiments, the answers of think cards and the reason after each question). Nothing else is said:
no instructions, praise or headings (her rule since 17 Dec 2026), and no Quran verse (shown only).
One voice, the Arabic one she chose on 18 Dec 2026 for روبو يشرح We Can! 3 and asked for here too («بنفس كل شيء /
الطريقه والصوت العربي وكل شيء»): Brian (en-US-BrianMultilingualNeural) speaking Saudi Arabic inside <lang xml:lang='ar-SA'>,
asked exactly as tools/wecan-voices.py asks him, levelled to -14.5 LUFS. A word of tools/brian_sounds.py (كيلوجرام ...)
is sent with its sound, since Brian reads ج as in «جمل»; such a line's clip is named sha1('g:' + text). A line that came out
wrong is sent in the way found by tools/arabic-ear/ (tools/brian-lines.json), its clip named sha1('l<hash>:' + text). packs.json
keeps those tags under 'g' ({key: tag}), so a clip packed before such a fix is not taken back out of the packs but recorded again.

Only the packs are kept in git (the site is near GitHub Pages' 1 GB). Single clips live in .voice-cache/science/ (not in
git); in a new session the tool first takes each clip back out of the packs (packs.json says where), so only lines whose
text changed are recorded again. Lines are recorded in batches like tools/english-voices.py (one request for up to
BATCH lines and BATCH_CHARS characters, cut at long pauses; a batch that does not cut into the right number of pieces is halved), each clip trimmed
to EDGE seconds of silence at each end (the We Can! 3 clips kept up to 0.8 s at the ends of a batch). Afterwards every
clip's length is compared with its text: a clip much longer or shorter than its words need (two lines run together, a
line cut short) is recorded again on its own.

packs.json maps 'r' + FNV-1a hash of the text (as fnv() in src/science/app.js) to [pack, start, length]; each pack's
address carries ?v=<hash of its bytes>, so a phone never mixes a new packs.json with an old pack it kept.

usage: python3 tools/science-voices.py            (report what is missing, pack what exists)
       AZURE_SPEECH_KEY=dummy python3 tools/science-voices.py --record
                                                  (record the missing lines first; "dummy" where the session's proxy
                                                   adds the key, see CLAUDE.md)
       python3 tools/science-voices.py --hear out.json   ([[text, clip], ...] of every line, for tools/arabic-ear/)
"""
import hashlib
import importlib.util
import json
import math
import re
import statistics
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('science_content', ROOT / 'src/science/content.py')
content = importlib.util.module_from_spec(spec)
spec.loader.exec_module(content)
spec = importlib.util.spec_from_file_location('ev', Path(__file__).with_name('english-voices.py'))
ev = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ev)
gv = ev.gv
sys.path.insert(0, str(ROOT / 'tools'))
import brian_sounds as bs  # noqa: E402

VOICE, LANG = 'en-US-BrianMultilingualNeural', 'ar-SA'
OUT = ROOT / 'science-3-explain/voices'
CACHE = ROOT / '.voice-cache/science'
TARGET_LUFS = -14.5
EDGE = 0.05          # seconds of silence kept at each end of a clip
KBPS = 48
BATCH, BATCH_CHARS = 10, 900   # the lines are long: a request of 24 (2,300 characters) stalled for over a minute on 19 Dec 2026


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


def clip(text):
    return CACHE / f'{sha(bs.tag(text) + text)}.mp3'


def collect():
    """[(pack, text)]: each line in the pack of the lesson where the page first says it."""
    return [(lid, t) for lid, t in content.spoken(content.load())]


def unpack_old(lines):
    """Take back out of the packs the clips this session does not have (single clips are not kept in git)."""
    try:
        idx = json.loads((OUT / 'packs.json').read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return 0
    data, got = {}, 0
    tags = idx.get('g', {})
    if isinstance(tags, list):   # until 23 Dec 2026: only the keys of the lines with a word said with g
        tags = {k: 'g:' for k in tags}
    for _, text in lines:
        dest = clip(text)
        e = idx['c'].get('r' + fnv36(text))
        if dest.exists() or not e or bs.tag(text) != tags.get('r' + fnv36(text), ''):
            continue
        name = e[0]
        if name not in data:
            p = OUT / f'pack-{name}.mp3'
            data[name] = p.read_bytes() if p.exists() else b''
        piece = data[name][e[1]:e[1] + e[2]]
        if len(piece) == e[2] and (piece[:3] == b'ID3' or (piece[0] == 0xFF and piece[1] & 0xE0 == 0xE0)):
            CACHE.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(piece)
            got += 1
    return got


def ssml(texts):
    body = f'<break time="{ev.GAP_MS}ms"/>'.join(bs.ssml(t) for t in texts)
    body = f"<lang xml:lang='{LANG}'>{body}</lang>"   # a multilingual voice: say which language, or it guesses
    return (f"<speak version='1.0' xml:lang='{LANG}'><voice name='{VOICE}'>"
            f"<break time='300ms'/>{body}</voice></speak>")


def split(pcm, n):
    """Cut a batch at its long pauses: the n pieces, or None when there are not exactly n or one is only a click."""
    err = ev.run(['-f', 's16le', '-ar', str(ev.RATE), '-ac', '1', '-i', 'pipe:0',
                  '-af', f'silencedetect=noise=-45dB:d={ev.CUT_S}', '-f', 'null', '-'], pcm).stderr.decode()
    starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', err)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
    total = len(pcm) / 2 / ev.RATE
    bounds, t = [], 0.0
    for s, e in zip(starts, ends):
        if s > t + 0.05:
            bounds.append((t, s))
        t = e
    if total > t + 0.05:
        bounds.append((t, total))
    if len(bounds) != n:
        return None
    out = []
    for a, b in bounds:
        seg = pcm[int(max(0, a - 0.05) * ev.RATE) * 2:int(min(total, b + 0.05) * ev.RATE) * 2]
        if len(seg) < ev.RATE * 2 * 0.25:
            return None
        out.append(seg)
    return out


def save(pcm, dest):
    """Trim to EDGE of silence at each end, level to TARGET_LUFS (a short clip is measured on a looped copy), 48 kbps."""
    pcm_args = ['-f', 's16le', '-ar', str(ev.RATE), '-ac', '1', '-i', 'pipe:0']
    cut = f'silenceremove=start_periods=1:start_threshold=-50dB:start_silence={EDGE}'
    trimmed = ev.run([*pcm_args, '-af', f'{cut},areverse,{cut},areverse', '-f', 's16le', 'pipe:1'], pcm).stdout or pcm
    seconds = len(trimmed) / 2 / ev.RATE
    probe = trimmed * max(1, math.ceil(1.2 / max(seconds, 0.05)))   # the meter needs 0.4 s blocks
    measured = ev.run([*pcm_args, '-af', 'ebur128', '-f', 'null', '-'], probe).stderr.decode()
    found = re.findall(r'I:\s+(-?[\d.]+) LUFS', measured)
    gain = TARGET_LUFS - float(found[-1]) if found and float(found[-1]) > -70 else 0
    ev.run(['-y', *pcm_args, '-af', f'volume={gain:.1f}dB,alimiter=limit=0.794:level=0', '-codec:a', 'libmp3lame',
            '-b:a', f'{KBPS}k', str(dest)], trimmed)


def ask(key, region, texts):
    """Azure's audio for these lines, or None when it stops answering three times (a stalled stream)."""
    for attempt in range(3):
        try:
            return gv.azure(key, region, 'v1', ssml(texts).encode())
        except (TimeoutError, ConnectionError, OSError) as e:
            print(f'  Azure stopped answering ({e.__class__.__name__}), asking again', flush=True)
            time.sleep(10 * (attempt + 1))
    return None


def record(key, region, texts, log):
    pcm = ask(key, region, texts)
    if pcm is None:
        if len(texts) == 1:
            sys.exit('Azure does not answer for: ' + content.plain(texts[0])[:80] + '\nFinished clips are kept; run again later.')
        mid = len(texts) // 2
        record(key, region, texts[:mid], log)
        record(key, region, texts[mid:], log)
        return
    parts = split(pcm, len(texts))
    if parts:
        for t, p in zip(texts, parts):
            save(p, clip(t))
        log(len(texts))
        return
    if len(texts) == 1:   # one line with a long pause inside: keep it whole
        save(pcm, clip(texts[0]))
        log(1)
        return
    mid = len(texts) // 2
    record(key, region, texts[:mid], log)
    record(key, region, texts[mid:], log)


def letters(text):
    return len(re.findall('[\u0621-\u064a\u0660-\u0669\\d]', text))


def seconds(path):
    return path.stat().st_size * 8 / (KBPS * 1000)


def odd_clips(texts):
    """Clips far longer or shorter than their text needs, measured against the others."""
    have = [t for t in texts if clip(t).exists() and letters(t) >= 8]
    if len(have) < 20:
        return []
    rates = {t: seconds(clip(t)) / letters(t) for t in have}
    mid = statistics.median(rates.values())
    return [t for t, r in rates.items() if r > mid * 2.1 or r < mid * 0.45]


def record_missing(lines):
    texts = list(dict.fromkeys(t for _, t in lines))
    bad = sorted({w for t in texts for w in bs.unknown(t)})
    if bad:   # Brian would say these with ج: give tools/brian_sounds.py their prefix or ending first
        sys.exit('words tools/brian_sounds.py cannot read: ' + ' '.join(bad))
    todo = [t for t in texts if not clip(t).exists()]
    if not todo:
        return
    CACHE.mkdir(parents=True, exist_ok=True)
    key, region = gv.credentials()
    print(f'recording {len(todo)} lines ({sum(map(len, todo))} characters) with {VOICE}', flush=True)
    done = [0]

    def log(n):
        done[0] += n
        if done[0] % 50 < n or done[0] == len(todo):
            print(f'  {done[0]}/{len(todo)}', flush=True)

    batch = []
    for t in todo:   # at most BATCH lines and about BATCH_CHARS characters a request
        if batch and (len(batch) == BATCH or sum(map(len, batch)) + len(t) > BATCH_CHARS):
            record(key, region, batch, log)
            batch = []
        batch.append(t)
    if batch:
        record(key, region, batch, log)
    # a clip far too long or too short for its words is recorded again, alone
    odd = [t for t in odd_clips(texts) if t in set(todo)]
    if odd:
        print(f'{len(odd)} clips of an odd length, recorded again one by one', flush=True)
        for t in odd:
            record(key, region, [t], lambda n: None)
        still = [t for t in odd_clips(texts) if t in set(odd)]
        for t in still:
            print(f'  still odd ({seconds(clip(t)):.1f} s): {content.plain(t)[:70]}')


def pack(lines):
    packs, index, missing = {}, {}, []
    for name, text in lines:
        path = clip(text)
        if not path.exists():
            missing.append(text)
            continue
        data = path.read_bytes()
        buf = packs.setdefault(name, bytearray())
        index['r' + fnv36(text)] = [name, len(buf), len(data)]
        buf.extend(data)
    if not packs:
        return packs, missing
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('pack-*.mp3'):
        if old.stem[5:] not in packs:
            old.unlink()
    for name, buf in packs.items():
        (OUT / f'pack-{name}.mp3').write_bytes(bytes(buf))
    ver = {n: hashlib.sha1(bytes(packs[n])).hexdigest()[:8] for n in packs}
    (OUT / 'packs.json').write_text(json.dumps({'packs': {n: f'pack-{n}.mp3?v={ver[n]}' for n in sorted(packs)}, 'c': index,
                                                'g': {'r' + fnv36(t): bs.tag(t) for _, t in sorted(lines) if bs.tag(t) and clip(t).exists()},
                                                'done': not missing}, ensure_ascii=False, separators=(',', ':')) + '\n',
                                    encoding='utf-8')
    return packs, missing


def main():
    if not gv.FFMPEG:
        sys.exit('needs ffmpeg')
    lines = collect()
    keys = {}
    for _, t in lines:
        k = fnv36(t)
        if keys.setdefault(k, t) != t:
            sys.exit(f'two lines share the key {k}; change one of them a little:\n  {t}\n  {keys[k]}')
    got = unpack_old(lines)
    if got:
        print(f'{got} clips taken back out of the packs')
    if '--hear' in sys.argv:
        have = [[t, str(clip(t))] for t in dict.fromkeys(t for _, t in lines) if clip(t).exists()]
        Path(sys.argv[sys.argv.index('--hear') + 1]).write_text(json.dumps(have, ensure_ascii=False), encoding='utf-8')
        print(f'{len(have)} clips listed')
        return
    missing = [t for _, t in lines if not clip(t).exists()]
    print(f'lines: {len(lines)}, {len(missing)} without a clip ({sum(map(len, missing))} characters)')
    if '--record' in sys.argv:
        record_missing(lines)
    packs, missing = pack(lines)
    size = sum(len(b) for b in packs.values())
    print(f'{len(packs)} packs, {size / 1e6:.1f} MB; {len(missing)} lines still without a clip')
    if missing:
        print('  e.g.', [content.plain(t)[:50] for t in missing[:3]])


if __name__ == '__main__':
    main()
