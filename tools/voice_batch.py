#!/usr/bin/env python3
"""Many short lines from Azure in one request, cheaply: used by the voice tools of the second part of «روبو يشرح We Can! 3» and by
tools/arabic-ear/fix.py.

Azure bills every character inside <voice>, markup too (only <speak> and <voice> are free), and the month has 500,000. The older
tools put a <break time="1800ms"/> between lines: 24 characters a line, more than most lines hold. Here each line ends in a
sentence mark (one is added when it has none) and one <mstts:silence type="Sentenceboundary-exact" value="1500ms"/> at the top makes
Azure wait a second and a half after every sentence (checked on 22 Dec 2026 with Brian and Sara), so a line costs 2 characters more.
A line of several sentences is asked for as several and put together again with JOIN seconds between them.

The answer is cut at its long silences. When the number of pieces is not the number of sentences, the batch is halved and asked again;
a single line that still does not fit is asked for with nothing around it and kept whole.

every item is (id, SSML of the line, already escaped); save(id, pcm) is called for each. usage(): characters billed so far in this run.
"""
import importlib.util
import math
import re
import sys
import time
from array import array
from pathlib import Path

spec = importlib.util.spec_from_file_location('ev', Path(__file__).with_name('english-voices.py'))
ev = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ev)
gv = ev.gv

BRIAN, SARA = 'en-US-BrianMultilingualNeural', 'en-US-SaraNeural'
GAP_MS, CUT_S = 1500, 0.95     # the silence after a sentence, and the shortest silence that is a cut
JOIN = 0.45                    # seconds between the sentences of one line
EDGE = 0.05                    # seconds of silence kept at each end of a clip
RATE = ev.RATE
MARK = re.compile(r'[.!?؟…](?:["”’»]|</[a-z]+>)*$')
# a sentence ends at . ! ? ؟ before a space, but not after Mr. and the like
SPLIT = re.compile(r'(?<!\bMr\.)(?<!\bMrs\.)(?<!\bDr\.)(?<!\bSt\.)(?<=[.!?؟])(["”]?)\s+(?=\S)')
billed = [0]
# names Sara reads wrongly from plain text (found on 23 Dec 2026): «Abha» came out as «Abba», and from IPA as «Apa». With a hyphen its h is
# there, after a fifth of a second of silence that closed() takes out.
NAMES = {'Abha': 'Ab-ha'}


def named(text):
    """An English line with those names written the way Sara says them right."""
    for name, way in NAMES.items():
        text = re.sub(rf'\b{name}\b', way, text)
    return text


def closed(pcm, keep=0.015):
    """The sound without the silence at a hyphen: its last inner silence of a tenth of a second or more, cut down to keep seconds."""
    pcm = trim(pcm)   # or the silence after the last word, with a click in it, would be taken for the one inside
    x, n = array('h', pcm[:len(pcm) // 2 * 2]), RATE // 200
    quiet = [max(map(abs, x[i:i + n])) < 260 for i in range(0, len(x) - n, n)]   # 5 ms each, under -42 dB: the b dying away too
    runs, at = [], 0
    while at < len(quiet):
        end = at
        while end < len(quiet) and quiet[end]:
            end += 1
        if end - at >= 20 and at and end < len(quiet):
            runs.append((at * n, end * n))
        at = max(end, at + 1)
    if not runs:
        return pcm
    a, b = runs[-1]
    return x[:a + int(keep * RATE)].tobytes() + x[b:].tobytes()


def sentences(ssml):
    """The sentences of a line, each ending in a mark. Tags are never cut: a line that holds <break> stays one. A line that is the
    rest of a sentence (after an English word) may begin with a mark: that mark has no sound and would be a sentence of its own."""
    text = re.sub(r'^[\s.،,:؛;!؟?…]+', '', ssml.strip())
    parts, at = [], 0
    if '<break' not in text:
        for m in SPLIT.finditer(text):
            if text.count('<', at, m.start()) == text.count('>', at, m.start()):
                parts.append(text[at:m.end(1)].strip())
                at = m.end()
    parts.append(text[at:].strip())
    return [p if MARK.search(p) else re.sub(r'[\s،,:؛;]+$', '', p) + '.' for p in parts if p]


def request(body, voice, key_region, head=''):
    lang = 'ar-SA' if voice == BRIAN or voice.startswith('ar-') else 'en-US'
    if voice == BRIAN:   # a multilingual voice: say which language, or it guesses
        body = f"<lang xml:lang='ar-SA'>{body}</lang>"
    inner = head + body
    ssml = (f"<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xmlns:mstts='http://www.w3.org/2001/mstts' "
            f"xml:lang='{lang}'><voice name='{voice}'>{inner}</voice></speak>")
    for attempt in range(4):
        try:
            pcm = gv.azure(*key_region, 'v1', ssml.encode())
            billed[0] += len(inner)
            return pcm
        except (TimeoutError, ConnectionError, OSError) as e:
            print(f'  Azure stopped answering ({e.__class__.__name__}), asking again', flush=True)
            time.sleep(8 * (attempt + 1))
    return None


def cut(pcm):
    old, ev.CUT_S = ev.CUT_S, CUT_S
    try:
        return ev.pieces(pcm)
    finally:
        ev.CUT_S = old


def trim(pcm):
    c = f'silenceremove=start_periods=1:start_threshold=-50dB:start_silence={EDGE}'
    args = ['-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', 'pipe:0']
    return ev.run([*args, '-af', f'{c},areverse,{c},areverse', '-f', 's16le', 'pipe:1'], pcm).stdout or pcm


def join(parts):
    gap = b'\0' * (int(max(0, JOIN - 2 * EDGE) * RATE) * 2)
    return gap.join(trim(p) for p in parts) if len(parts) > 1 else parts[0]


def level(pcm, dest, lufs, kbps):
    """Trim to EDGE of silence at each end, bring to lufs (a short clip is measured on a looped copy), and write the MP3."""
    args = ['-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', 'pipe:0']
    pcm = trim(pcm)
    probe = pcm * max(1, math.ceil(1.2 / max(len(pcm) / 2 / RATE, 0.05)))   # the meter needs 0.4 s blocks
    found = re.findall(r'I:\s+(-?[\d.]+) LUFS', ev.run([*args, '-af', 'ebur128', '-f', 'null', '-'], probe).stderr.decode())
    gain = lufs - float(found[-1]) if found and float(found[-1]) > -70 else 0
    dest.parent.mkdir(parents=True, exist_ok=True)
    ev.run(['-y', *args, '-af', f'volume={gain:.1f}dB,alimiter=limit=0.794:level=0', '-codec:a', 'libmp3lame', '-b:a', f'{kbps}k', str(dest)], pcm)


def record(items, voice, save, key_region=None):
    """items: [(id, ssml)] of one request."""
    key_region = key_region or gv.credentials()
    asked = [sentences(s) for _, s in items]
    body = '\n'.join(p for a in asked for p in a)
    pcm = request(body, voice, key_region, f"<mstts:silence type='Sentenceboundary-exact' value='{GAP_MS}ms'/>")
    got = cut(pcm) if pcm else []
    if len(got) == sum(map(len, asked)):
        at = 0
        for (i, ssml), a in zip(items, asked):
            whole = join(got[at:at + len(a)])
            save(i, closed(whole) if any(w in ssml for w in NAMES.values()) else whole)
            at += len(a)
        return
    if len(items) > 1:
        mid = len(items) // 2
        record(items[:mid], voice, save, key_region)
        record(items[mid:], voice, save, key_region)
        return
    pcm = request(items[0][1], voice, key_region)
    if pcm is None:
        sys.exit('Azure does not answer. Finished clips are kept; run again later.')
    save(items[0][0], pcm)


def batches(items, lines, chars):
    """The items cut into requests of at most so many lines and about so many characters."""
    out, cur, n = [], [], 0
    for it in items:
        if cur and (len(cur) == lines or n + len(it[1]) > chars):
            out.append(cur)
            cur, n = [], 0
        cur.append(it)
        n += len(it[1])
    return out + ([cur] if cur else [])


def usage():
    return billed[0]
