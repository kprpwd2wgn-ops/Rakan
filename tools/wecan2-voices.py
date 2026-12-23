#!/usr/bin/env python3
"""Voices of «روبو يشرح We Can! 3 — الجزء الثاني» (we-can-3-explain-2.html): lists every line the page can say, records the
missing ones with Azure, and packs every clip into we-can-3-explain-2/voices/ (pack-<name>.mp3 and packs.json).

The voices are those of the first part, as she asked («الاصوات التي اخترتها في الجزء السابق من روبو يشرح»): Brian
(en-US-BrianMultilingualNeural in Saudi Arabic) for Robo's Arabic and Sara (en-US-SaraNeural) for the English.
What is said (src/wecan2/book.py, spoken(), without the lesson titles, which are only shown; and PRAISE, True and False):
  e  English lines and every English word of every lesson    Sara    as SAY and ALONE below say, else as written
  r  Arabic lines and every word's meaning                   Brian   as tools/brian_sounds.py says (LINES, STEMS)
  p  the names of the 26 letters                             sara/spell/<sha1('spell:' + letter)[:12]>.mp3
  x  single sounds and letter teams: ‹/sh/›, ‹/t/› ...       sara/sounds/<key>.mp3
The letters and sounds were made on 22 Dec 2026 and are kept in git: 38 of the sounds are Sara given their IPA; «d», «dh» and «w» with
a short vowel after them (də, ðə, wə), since alone they can hardly be heard; «sh» is her «Shhh!»; «f» and «th» are cut from the
ends of «laugh» and «bath» and made half a second long, since Azure gives silence for a lone f or th.

A line of the first part keeps that part's clip (sara/voices, brian/voices). New clips live in .voice-cache/wecan2/, not in git: only the
packs are (the site is near GitHub Pages' 1 GB). In a new session the tool first takes each clip back out of the packs, so only
new or changed lines are recorded. Clips are 40 kbps, English at -16 LUFS and Arabic at -14.5, with 50 ms of silence at each end.

The packs: core (praise, letters, sounds), all (clips two lessons or more use: common words and their meanings) and one per lesson.
packs.json: {packs: {name: file?v=hash}, c: {kind + FNV-1a of the text (fnv() in app.js): [pack, start, length]},
t: {key: tag} for an Arabic line sent in a special way, done: nothing is missing}.

After recording, listen: tools/arabic-ear/ checks every Arabic clip's sounds, and --hear here lists the clips for it.

usage: python3 tools/wecan2-voices.py                     (report what is missing, pack what exists)
       AZURE_SPEECH_KEY=dummy python3 tools/wecan2-voices.py --record [e|r] [--limit characters] [--back]
                                                            (--back: from the last line up, beside another run from the first)
       python3 tools/wecan2-voices.py --hear r out.json   ([[text, clip], ...] of every Arabic (or e: English) clip)
"""
import hashlib
import importlib.util
import json
import re
import sys
import time
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import brian_sounds as bs  # noqa: E402
import voice_batch as vb  # noqa: E402

spec = importlib.util.spec_from_file_location('book', ROOT / 'src/wecan2/book.py')
bk = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bk)

OUT = ROOT / 'we-can-3-explain-2/voices'
CACHE = ROOT / '.voice-cache/wecan2'
KBPS = 40
LUFS = {'e': -16.0, 'r': -14.5}
LINES, CHARS = {'e': 40, 'r': 20}, {'e': 1000, 'r': 900}   # one request (longer Arabic ones stalled on 19 Dec 2026)
WORDS = {'0': 'zero', '05:45': 'five forty-five', '06:30': 'six thirty', '09:45': 'nine forty-five', '11:00': "eleven o'clock",
         '12:30': 'twelve thirty', '14:30': 'fourteen thirty', '16:00': 'sixteen hundred', '21:15': 'twenty-one fifteen',
         'earache': 'ear ache',   # as one word it was heard as «a rake»
         '23:00': 'twenty-three hundred', '7:00': "seven o'clock", '7:30': 'seven thirty', '8:00': "eight o'clock", '8:30': 'eight thirty'}
# a word said alone the way the lessons mean it (Azure has to guess from no context), and what the word is given as
ALONE = {'live': 'ˈlɪv', 'lives': 'ˈlɪvz', 'does': 'ˈdʌz', 'bow': 'ˈboʊ', 'close': 'ˈkloʊz', 'use': 'ˈjuːz', 'read': 'ˈriːd', 'house': 'ˈhaʊs',
         'excuse': 'ɪkˈskjuːz', 'present': 'ˈprɛzənt', 'minute': 'ˈmɪnɪt', 'subject': 'ˈsʌbdʒɛkt', 'desert': 'ˈdɛzɚt', 'dessert': 'dɪˈzɝt',
         'a': 'ˈeɪ', 'entrance': 'ˈɛntrəns', 'august': 'ˈɔɡəst', 'second': 'ˈsɛkənd'}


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


def sent(kind, text):
    """What Azure is given for a line."""
    if kind == 'r':
        return bs.ssml(text)
    if text.lower() in ALONE:
        return f'<phoneme alphabet="ipa" ph="{ALONE[text.lower()]}">{escape(text)}</phoneme>'
    m = re.match(r'\d\d?:\d\d', text)
    if m and m.group() in WORDS:
        return vb.named(WORDS[m.group()] + escape(',' * (m.end() < len(text)) + text[m.end():]))
    return WORDS.get(text) or vb.named(escape(re.sub(r'\d\d?:\d\d', lambda m: WORDS.get(m.group(), m.group()), text)))


def tag(kind, text):
    """'' for a line sent as it is written; its clip is remade when this changes."""
    if kind == 'r':
        return bs.tag(text)
    s = sent(kind, text)
    return '' if s == escape(text) else 's' + sha(s)[:8] + ':'


def clip(kind, text):
    if kind == 'p':
        return ROOT / 'sara/spell' / f'{sha("spell:" + text)}.mp3'
    if kind == 'x':
        return ROOT / 'sara/sounds' / f'{text}.mp3'
    name = f'{sha(tag(kind, text) + text)}.mp3'
    if kind == 'r' or not tag(kind, text):
        first = ROOT / ('sara/voices' if kind == 'e' else 'brian/voices') / name
        if first.exists():
            return first
    return CACHE / f'{kind}-{name}'


def page_lines():
    """The PRAISE and EN_UI (English) blocks of app.js; «Unit Challenge» is only shown."""
    src = (ROOT / 'src/wecan/app.js').read_text(encoding='utf-8')
    return [t for n in ('PRAISE', 'EN_UI') for t in json.loads(re.search(rf'const {n} = (\[.*?\]);', src, re.S).group(1)) if t != 'Unit Challenge']


def collect():
    """[(pack, kind, text)], every clip once."""
    book = bk.load()
    use = {}

    def add(kind, text, where):
        text = text.strip()
        if text:
            use.setdefault((kind, text), []).append(where)

    for t in page_lines():
        add('e', t, 'core')
    for c in 'abcdefghijklmnopqrstuvwxyz':
        add('p', c, 'core')
    for u in book['units']:
        for L in u['lessons']:
            one = {'units': [dict(u, a='', lessons=[dict(L, a='')])], 'chants': [c for c in book['chants'] if c['lesson'] == L['id']]}
            said = bk.spoken_lines(one)
            said['e'].discard(L['en'])
            if any(s.get('e') == L['en'] for s in L['scenes']) or L['en'].lower() in L['ws']:
                said['e'].add(L['en'])
            for k in 'erx':
                for t in sorted(said[k]):
                    add(k, t, 'core' if k == 'x' else L['id'])
            for w in L['ws']:
                d = book['lex'][w]
                add('e', d['e'], L['id'])
                for k, t in bk.pieces(L.get('wa', {}).get(w, d.get('a', ''))):
                    if k != 'p':
                        add(k, t, 'core' if k == 'x' else L['id'])
    out = []
    for (k, t), where in use.items():
        names = set(where)
        out.append(('core' if 'core' in names else where[0] if len(names) == 1 else 'all', k, t))
    return out


def unpack_old(lines):
    """Take back out of the packs the clips this session does not have (single clips are not kept in git)."""
    try:
        idx = json.loads((OUT / 'packs.json').read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return 0
    data, got = {}, 0
    for _, kind, text in lines:
        dest, key = clip(kind, text), kind + fnv36(text)
        e = idx['c'].get(key)
        if kind not in 'er' or dest.exists() or not e or idx.get('t', {}).get(key, '') != tag(kind, text):
            continue
        if e[0] not in data:
            p = OUT / f'pack-{e[0]}.mp3'
            data[e[0]] = p.read_bytes() if p.exists() else b''
        piece = data[e[0]][e[1]:e[1] + e[2]]
        if len(piece) == e[2] and (piece[:3] == b'ID3' or (piece[0] == 0xFF and piece[1] & 0xE0 == 0xE0)):
            CACHE.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(piece)
            got += 1
    return got


def record_missing(lines, kinds, limit, back=False):
    bad = sorted({w for _, k, t in lines if k == 'r' for w in bs.unknown(t)})
    if bad:
        sys.exit('words tools/brian_sounds.py cannot read: ' + ' '.join(bad))
    for kind in kinds:
        todo = [t for _, k, t in lines if k == kind and not clip(k, t).exists()]
        if not todo:
            continue
        voice, done, t0 = vb.SARA if kind == 'e' else vb.BRIAN, [0], time.time()
        print(f'recording {len(todo)} {kind} lines ({sum(len(sent(kind, t)) for t in todo)} characters) with {voice}', flush=True)
        all_batches = vb.batches([(t, sent(kind, t)) for t in todo], LINES[kind], CHARS[kind])
        for batch in reversed(all_batches) if back else all_batches:
            batch = [x for x in batch if not clip(kind, x[0]).exists()]   # another run of this tool, coming from the other end
            if not batch:
                continue
            if limit and vb.usage() > limit:
                print('stopped at the limit')
                break
            vb.record(batch, voice, lambda t, pcm: vb.level(pcm, clip(kind, t), LUFS[kind], KBPS))
            done[0] += len(batch)
            print(f'  {done[0]}/{len(todo)}  {vb.usage()} characters  {time.time() - t0:.0f}s', flush=True)


def pack(lines):
    packs, index, tags, missing = {}, {}, {}, []
    for name, kind, text in lines:
        path = clip(kind, text)
        if not path.exists():
            missing.append((kind, text))
            continue
        data, key = path.read_bytes(), kind + fnv36(text)
        if key in index:
            sys.exit(f'two lines share the key {key}; change one of them a little: {text}')
        buf = packs.setdefault(name, bytearray())
        index[key] = [name, len(buf), len(data)]
        buf.extend(data)
        if kind in 'er' and tag(kind, text):
            tags[key] = tag(kind, text)
    if not packs:
        return packs, missing
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('pack-*.mp3'):
        if old.stem[5:] not in packs:
            old.unlink()
    for name, buf in packs.items():
        (OUT / f'pack-{name}.mp3').write_bytes(bytes(buf))
    ver = {n: hashlib.sha1(bytes(packs[n])).hexdigest()[:8] for n in packs}
    (OUT / 'packs.json').write_text(json.dumps({'packs': {n: f'pack-{n}.mp3?v={ver[n]}' for n in sorted(packs)}, 'c': index, 't': tags,
                                                'done': not missing}, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    return packs, missing


def main():
    lines = collect()
    got = unpack_old(lines)
    if got:
        print(f'{got} clips taken back out of the packs')
    if '--hear' in sys.argv:
        kind, out = sys.argv[sys.argv.index('--hear') + 1:][:2]
        have = [[t, str(clip(k, t))] for _, k, t in lines if k == kind and clip(k, t).exists()]
        Path(out).write_text(json.dumps(have, ensure_ascii=False), encoding='utf-8')
        print(f'{len(have)} clips listed in {out}')
        return
    if '--record' in sys.argv:
        after = sys.argv[sys.argv.index('--record') + 1:]
        limit = int(sys.argv[sys.argv.index('--limit') + 1]) if '--limit' in sys.argv else 0
        record_missing(lines, after[0] if after and after[0] in ('e', 'r') else 'er', limit, '--back' in sys.argv)
    packs, missing = pack(lines)
    n = {}
    for _, k, _ in lines:
        n[k] = n.get(k, 0) + 1
    print('lines:', n)
    print({k: round(len(b) / 1e6, 2) for k, b in packs.items()})
    print(f'{len(packs)} packs, {sum(map(len, packs.values())) / 1e6:.1f} MB; {len(missing)} lines without a clip '
          f'({sum(len(t) for _, t in missing)} characters)', missing[:4])


if __name__ == '__main__':
    main()
