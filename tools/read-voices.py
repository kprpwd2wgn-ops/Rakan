#!/usr/bin/env python3
"""Voices of «اقرأ مع سارا ورايان» (read-with-sara-brian.html): lists every line the page can say, records the missing
ones with Azure, and packs every clip into read-with-sara-brian/voices/ (pack-*.mp3 and packs.json).

The voices are the two she chose from Azure's English sample page on 18 Dec 2026 («الصوت من ازور sara و Ryan»):
  Sara  en-US-SaraNeural               sara/voices/<id>.mp3 (the folder the We Can! 3 programs use too)
  Ryan  en-US-RyanMultilingualNeural   ryan/voices/<id>.mp3 (the American Ryan, "Assistant, Gaming")
<id>-slow.mp3 is the same clip at 75% speed, for the page's slow speed. The boy in the page was called Brian until then.
The lines come from src/read/lines.js, which builds them from the page's own content, so they match the page exactly.
A single word is recorded once, in lower case, in Sara's voice. Lines are recorded in batches like
tools/english-voices.py (one request for up to 24 lines, cut at long pauses).
Single English words of the We Can! 3 programs are recorded too, so more of the texts he types from his school book
can be read word by word in her voice.

How Azure is asked (checked when the voices were first recorded, on 18 Dec 2026, with an offline speech recognizer
(pocketsphinx) that compared each clip with the right sounds and the likely wrong ones):
- Ryan is a multilingual voice, so his lines are wrapped in <lang xml:lang='en-US'>: a short line is never taken for
  another language. For English text this gives exactly the audio of the sample she chose.
- CHUNK: the sound spellings of chunks (con · fih · dent, add · ven · cher) are said from IPA. As plain text Azure read
  «cher» as «share», spelled out «tas», «erd» and «rih», said «oo» as «oh oh», «ull» as «yule», «mem» as «meem», «nee»
  as «nay» and «treh» as «tray». A sound spelling added to the page that Azure says wrongly goes in CHUNK. The
  recognizer still hears «zhur» as «jur», «wun» as «wine», «tull» as «tall», «row» as «rough» and «vih» as spelled
  out, but each of those clips is nearest to Azure saying the right sound (MFCC + DTW against Azure saying each
  choice), and the recognizer hears the real words «one», «roe» and «call» the same way: they are its mistakes.
- ALONE: words Azure says the other way when they stand alone (a single word, or one item of a list such as
  «give. live. could.»): «live» as in «live show», «bow» as in «take a bow». In a sentence it gets them right.
- A batch is cut at its long pauses only when every piece is there (no piece dropped as a click); otherwise it is halved
  and asked again, so a clip can never hold its neighbour's words. Each clip is trimmed to 50 ms of silence at each end
  (the first and last line of a batch used to keep 0.4 s and 0.8 s of it, which made reading word by word stumble), and
  a clip too short for the loudness meter (under 0.4 s, such as «the») is measured on a looped copy. As in the other
  voice tools, a limiter at -2 dBFS keeps the peaks clean, so a clip with sharp consonants (tap. tape., architect,
  cup) ends up to 2 LU under the rest, which measure about -16.5 LUFS once encoded: pushing it up would take up to 9 dB
  of limiting.
- Clips are named sha1('read\\n' + what Azure was asked)[:12]: this program's own, made the way above, never one of the
  We Can! 3 clips cut the old way, and a line said from IPA never takes the name of the plain one.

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
import math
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
TARGET_LUFS = -16.0
EDGE = 0.05   # seconds of silence kept at each end of a clip

# the sound spellings of chunks, said from IPA wherever they stand (none of them is a real word)
CHUNK = {
    'cher': 'ˈtʃɚ', 'zhur': 'ʒɚ', 'treh': 'trɛh', 'fih': 'ˈfɪh', 'vih': 'ˈvɪh', 'rih': 'ˈrɪh', 'nur': 'ˈnɝ', 'nurz': 'ˈnɝz',
    'wun': 'ˈwʌn', 'ull': 'ˈʌl', 'ul': 'ˈʌl', 'tull': 'ˈtəl', 'oo': 'ˈu', 'erd': 'ˈɝd', 'ist': 'ˈɪst', 'tas': 'ˈtæs',
    'tass': 'ˈtæs', 'vus': 'ˈvʌs', 'cuv': 'ˈkʌv', 'mem': 'ˈmɛm', 'nee': 'ˈni', 'tid': 'tɪd',
}
# words said from IPA when they stand alone: a single word, or one item of a list («give. live. could.», «rain. bow.»)
ALONE = {'live': 'ˈlɪv', 'does': 'ˈdʌz', 'bow': 'ˈboʊ', 'row': 'ˈroʊ', 'august': 'ˈɔɡəst'}

TOKEN = re.compile(r"[A-Za-z]+(?:'[A-Za-z]+)*")
CHAIN = re.compile(r"\b[A-Za-z]{1,4}(?:-[A-Za-z]{1,4}){2,}\b")   # chunks written with hyphens: fan-tas-tic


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


def phoneme(word, ipa):
    return f'<phoneme alphabet="ipa" ph="{ipa}">{escape(word)}</phoneme>'


def body(text):
    """What Azure is asked to say for one line (SSML inside <voice>): the text, with chunk sound spellings and lone
    words given their sounds, and chunks written with hyphens (fan-tas-tic) said one by one."""
    hyphens = {m.start() + i for m in CHAIN.finditer(text) for i, c in enumerate(m.group(0)) if c == '-'}
    out, pos = [], 0
    for m in TOKEN.finditer(text):
        gap = text[pos:m.start()]
        out.append('<break time="150ms"/>' if gap == '-' and pos in hyphens else escape(gap))
        w, low = m.group(0), m.group(0).lower()
        alone = text.strip() == w or (re.search(r'(^|[.!?:]\s+)$', text[:m.start()]) and re.match(r'[.!?](\s|$)', text[m.end():]))
        if w == low and w in CHUNK:
            out.append(phoneme(w, CHUNK[w]))
        elif low in ALONE and alone:
            out.append(phoneme(w, ALONE[low]))
        else:
            out.append(escape(w))
        pos = m.end()
    out.append(escape(text[pos:]))
    return ''.join(out)


def clip(who, text, slow=False):
    b = body(text)
    asked = text if b == escape(text) else text + '\n' + b
    return DIRS[who] / f'{sha("read" + chr(10) + asked)}{"-slow" if slow else ""}.mp3'


def collect():
    data = json.loads(subprocess.run(['node', str(ROOT / 'src/read/lines.js')], capture_output=True, check=True, text=True).stdout)
    voices, lines = data['voices'], data['lines']
    have = {l['text'] for l in lines if l['who'] == 'sara' and l['pack'].startswith('w-')}
    extra = wecan_words(have)
    for low in extra:
        lines.append({'who': 'sara', 'text': low, 'pack': 'w-' + (low[0] if 'a' <= low[0] <= 'z' else 'x'), 'slow': True})
    return voices, lines, len(extra)


def wecan_words(have):
    """Single English words the We Can! 3 programs say (in lower case) that the page's own list does not have."""
    try:
        sys.path.insert(0, str(ROOT / 'tools'))
        spec2 = importlib.util.spec_from_file_location('wv', ROOT / 'tools/wecan-voices.py')
        wv = importlib.util.module_from_spec(spec2)
        spec2.loader.exec_module(wv)
        lines = wv.collect()
    except Exception as e:   # the We Can! sources moved or broke: go on without them
        print('  (We Can! 3 words not added:', e, ')')
        return []
    out = []
    for _, kind, text in lines:
        w = text.strip().rstrip('.!?,').strip()
        if kind == 'e' and re.fullmatch(r"[A-Za-z][A-Za-z'-]*", w):
            low = w.lower()
            if low not in have and low not in out:
                out.append(low)
    return sorted(out)


def ssml(voice, who, texts):
    inner = f'<break time="{ev.GAP_MS}ms"/>'.join(body(t) for t in texts)
    if who == 'ryan':   # a multilingual voice: keep him in English
        inner = f"<lang xml:lang='en-US'>{inner}</lang>"
    return (f"<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='{voice}'>"
            f"<break time='300ms'/>{inner}</voice></speak>")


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
        if len(seg) < ev.RATE * 2 * 0.12:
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
    ev.run(['-y', *pcm_args, '-af', f'volume={gain:.1f}dB,alimiter=limit=0.794:level=0', '-codec:a', 'libmp3lame', '-b:a', '48k', str(dest)], trimmed)


def record(key, region, voice, who, texts, log):
    pcm = gv.azure(key, region, 'v1', ssml(voice, who, texts).encode())
    parts = split(pcm, len(texts))
    if parts:
        for t, p in zip(texts, parts):
            save(p, clip(who, t))
        log(len(texts))
        return
    if len(texts) == 1:   # one line with a long pause inside: keep it whole
        save(pcm, clip(who, texts[0]))
        log(1)
        return
    mid = len(texts) // 2
    record(key, region, voice, who, texts[:mid], log)
    record(key, region, voice, who, texts[mid:], log)


def record_missing(voices, lines):
    for d in DIRS.values():
        d.mkdir(parents=True, exist_ok=True)
    key, region = gv.credentials()
    for who, voice in voices.items():
        todo = list(dict.fromkeys(l['text'] for l in lines if l['who'] == who and not clip(who, l['text']).exists()))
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
    return packs, missing


def main():
    voices, lines, extra = collect()
    for who in voices:
        mine = [l for l in lines if l['who'] == who]
        miss = [l for l in mine if not clip(who, l['text']).exists()]
        print(f'{who}: {len(mine)} lines, {len(miss)} without a clip ({sum(len(l["text"]) for l in miss)} characters)')
    if '--record' in sys.argv:
        record_missing(voices, lines)
    packs, missing = pack(lines)
    size = sum(len(b) for b in packs.values())
    print(f'{len(packs)} packs, {size / 1e6:.1f} MB ({extra} We Can! 3 words included); {len(missing)} lines still without a clip')
    if missing:
        print('  e.g.', [(l['who'], l['text']) for l in missing[:3]])


if __name__ == '__main__':
    main()
