#!/usr/bin/env python3
"""Voices of «روبو يشرح We Can! 3» (we-can-3-explain.html): lists every line the page can say, records the missing
ones with Azure, and packs every clip into we-can-3-explain/voices/ (pack-*.mp3 and packs.json).

What the page says (src/wecan/content.py, plus the PRAISE and EN_UI blocks of src/wecan/app.js; CORE there holds texts
only shown on screen, since on 17 Dec 2026 she asked that Robo say only translations and explanations).
The voices are the ones she chose from every Azure voice on 18 Dec 2026: Brian for Robo's Arabic (a multilingual
voice, told to speak Saudi Arabic with <lang xml:lang="ar-SA">) and, for Ollie's English, Ana that morning, then Sara:
  English (Ollie, en-US-SaraNeural)         sara/voices/<sha1(text)[:12]>.mp3, shared with the We Can! 3 test;
                                            <id>-slow.mp3 is the same clip at 75% speed, for 🐢 and lines of 2+ words
  spelled (Sara, letter by letter)          sara/spell/<sha1('spell:'+text)[:12]>.mp3
  one sound, ‹/sh/› (Sara)                  sara/sounds/<key>.mp3, made by hand on 22 Dec 2026 (see tools/wecan2-voices.py).
                                            Before that Robo said such sounds from Arabic letters («أُويْ», «نْغْ»), mostly garbled
  Arabic (Robo, en-US-BrianMultilingualNeural in ar-SA)   brian/voices/<sha1(text)[:12]>.mp3, or <sha1('g:'+text)[:12]>.mp3
                                            for a line with a word of tools/brian_sounds.py (الإنجليزية, الجولف ...),
                                            which Azure is given with its sound, since Brian reads ج as in «جمل»; a line
                                            that came out wrong is in tools/brian-lines.json with the way it is sent instead
Before that they were Ava (ollie/voices/, we-can-3-explain/sp/) and Hamed (we-can-3-explain/ar/, word-falcon/arw/).
Clips nothing else uses were removed at each change (we-can-3-explain/ar/ and sp/, then Ana's ana/; all are in the git
history), while ollie/voices/ and word-falcon/arw/ stay for the other games. To change a voice: set it below with a
new folder, record with --record (only the missing lines, so the whole book in the new voice), then point the test's
clipUrl and tools/wecan-test-check.js at the new English folder.
Missing lines are recorded in cheap batches by tools/voice_batch.py; spelled words as before (one request for up to 24, cut at
long pauses). Then tools/arabic-ear/ listens to every new Arabic clip.

The packs: pack-core (Ollie's praise, True and False), pack-u<N>l<M> (clips first heard in lesson M of unit N), pack-u<N>q (the
words the unit challenge may spell), pack-z<N> (slow copies of unit N).
packs.json maps 'e'|'r'|'p'|'z'|'x' + FNV-1a hash of the text (as fnv() in app.js) to [pack, start, length]; each pack's
address carries ?v=<hash of its bytes>, so a phone never mixes a new packs.json with an old pack it kept.

usage: python3 tools/wecan-voices.py            (report what is missing, pack what exists)
       python3 tools/wecan-voices.py --record   (record the missing lines first; needs the Azure key setup of game-voices.py)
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
sys.path.insert(0, str(ROOT / 'src' / 'wecan'))
import content  # noqa: E402

sys.path.insert(0, str(ROOT / 'tools'))
import brian_sounds as bs  # noqa: E402
import voice_batch as vb  # noqa: E402

spec = importlib.util.spec_from_file_location('ev', Path(__file__).with_name('english-voices.py'))
ev = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ev)
gv = ev.gv

EN_DIR, SP_DIR, AR_DIR = ROOT / 'sara/voices', ROOT / 'sara/spell', ROOT / 'brian/voices'
OUT = ROOT / 'we-can-3-explain/voices'
EN_VOICE, AR_VOICE, AR_LANG = 'en-US-SaraNeural', 'en-US-BrianMultilingualNeural', 'ar-SA'
# a word said alone the way the lessons mean it: as plain text «lives» came out as in «nine lives» (found on 23 Dec 2026)
ALONE = {'live': 'ˈlɪv', 'lives': 'ˈlɪvz'}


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


def page_lines():
    """The PRAISE and EN_UI (English) blocks of app.js."""
    src = (ROOT / 'src/wecan/app.js').read_text(encoding='utf-8')
    block = src[src.index('/*CORE-START*/'):src.index('/*CORE-END*/')]
    en = []
    for name in ('PRAISE', 'EN_UI'):
        en += json.loads(re.search(rf'const {name} = (\[.*?\]);', block, re.S).group(1))
    return en


def clip_path(kind, text):
    if kind == 'e':
        return EN_DIR / f'{sha(text)}.mp3'
    if kind == 'z':
        return EN_DIR / f'{sha(text)}-slow.mp3'
    if kind == 'p':
        return SP_DIR / f'{sha("spell:" + text)}.mp3'
    if kind == 'x':
        return ROOT / 'sara/sounds' / f'{text}.mp3'
    return AR_DIR / f'{sha(bs.tag(text) + text)}.mp3'


def alone(text):
    return f'<phoneme alphabet="ipa" ph="{ALONE[text]}">{text}</phoneme>' if text in ALONE else vb.named(escape(text))


def collect():
    """[(pack, kind, text)] in the order the page first meets them; a line is in the pack of its first unit."""
    book = content.load()
    en_ui = page_lines()
    out, seen = [], set()

    def add(pack, kind, text):
        text = text.strip()
        if not text or (kind, text) in seen:
            return
        seen.add((kind, text))
        out.append((pack, kind, text))

    def ar(pack, text):
        for k, v in content.pieces(text):
            add(pack, k, v)

    for t in en_ui:
        add('core', 'e', t)
    for u in book['units']:
        # unit and lesson titles are no longer said (17 Dec 2026), but they stay in the packs so these keep their clips
        ar(u['lessons'][0]['id'] if u['lessons'] else 'core', u['a'])
        for L in u['lessons']:
            pk = L['id']   # each lesson's pack holds the clips first heard in it, so a lesson starts after one small download
            one = {'units': [dict(u, a='', lessons=[L])], 'chants': [c for c in book['chants'] if c['lesson'] == L['id']], 'words': {}}
            sp = content.spoken(one)
            # keep the order of the scenes, then add whatever spoken() found
            add(pk, 'e', L['en'])
            ar(pk, L['a'])
            for s in L['scenes']:
                if s.get('k') in ('t', 'w', 's', 'adv', 'act', 'you') and s.get('e'):
                    add(pk, 'e', s['e'])
                for key in ('a', 'x'):
                    if s.get('k') != 'q' and isinstance(s.get(key), str):
                        ar(pk, s[key])
            for k in ('e', 'p', 'r', 'x'):
                for t in sorted(sp[k]):
                    add('core' if k == 'x' else pk, k, t)
            for s in L['scenes']:
                if s.get('k') == 'q' and s['t'] == 'k':
                    add(pk, 'p', re.sub('[^A-Za-z]', '', s['e']))
        # every word the unit challenge may ask to spell (the book key, unit 0, has no challenge)
        for w in book['words'].values():
            if u['n'] > 0 and w['u'] == u['n'] and re.fullmatch('[A-Za-z]{3,8}', w['e']):
                add(f'u{u["n"]}q', 'p', w['e'])
    # slow copies of English lines of two words or more
    for pack, kind, text in list(out):
        if kind == 'e' and re.search(r'\s', text):
            add('z' + re.match(r'u(\d+)', pack).group(1) if pack.startswith('u') else 'zcore', 'z', text)
    # the book key's words, in no pack (see BOOK_KEY_WORDS)
    for w in BOOK_KEY_WORDS:
        add(None, 'e', w)
    return out


# The book key (مفتاح الكتاب, unit 0) was taken out of the page on 19 Dec 2026 at her request («احذف منه مفتاح الكتاب ليس له
# داعي»). The page no longer says its words, but tools/read-voices.py takes the single words of We Can! 3 from collect() so
# that «اقرأ مع سارا ورايان» can read his book's lines word by word in «My text», and these 13 were found only in the book
# key. They stay listed, with no pack: never recorded, packed or counted here.
BOOK_KEY_WORDS = ['chant', 'check', 'complete', 'copy', 'exercise', 'match', 'mime', 'partner', 'quiz', 'repeat', 'unit',
                  'unscramble', 'workbook']


def speak(key, region, voice, items):
    """One Azure request for several lines; items are (kind, text), 'p' spelled letter by letter."""
    lang = AR_LANG if voice == AR_VOICE else '-'.join(voice.split('-')[:2])
    say = lambda k, t: (f'<say-as interpret-as="characters">{escape(t)}</say-as>' if k == 'p'
                        else bs.ssml(t) if voice == AR_VOICE else alone(t))
    body = f'<break time="{ev.GAP_MS}ms"/>'.join(say(k, t) for k, t in items)
    if voice == AR_VOICE:   # a multilingual voice: say which language, or it guesses from the text
        body = f"<lang xml:lang='{AR_LANG}'>{body}</lang>"
    ssml = (f"<speak version='1.0' xml:lang='{lang}'><voice name='{voice}'>"
            f"<break time='300ms'/>{body}</voice></speak>")
    return gv.azure(key, region, 'v1', ssml.encode())


def record(key, region, voice, items, log):
    pcm = speak(key, region, voice, items)
    parts = ev.pieces(pcm)
    if len(parts) == len(items):
        for (k, t), p in zip(items, parts):
            ev.save(p, clip_path(k, t))
        log(len(items))
        return
    if len(items) == 1:
        ev.save(pcm, clip_path(*items[0]))
        log(1)
        return
    mid = len(items) // 2
    record(key, region, voice, items[:mid], log)
    record(key, region, voice, items[mid:], log)


def record_missing(lines):
    bad = sorted({w for pack, kind, text in lines if pack and kind == 'r' for w in bs.unknown(text)})
    if bad:   # Brian would say these with ج: give tools/brian_sounds.py their prefix or ending first
        sys.exit('words tools/brian_sounds.py cannot read: ' + ' '.join(bad))
    todo = {'en': [], 'ar': []}
    for pack, kind, text in lines:
        if pack is None:
            continue
        if kind in ('e', 'p') and not clip_path(kind, text).exists():
            todo['en'].append((kind, text))
        elif kind == 'r' and not clip_path(kind, text).exists():
            todo['ar'].append((kind, text))
    for d in (SP_DIR, AR_DIR, EN_DIR):
        d.mkdir(parents=True, exist_ok=True)
    key, region = gv.credentials()
    spelled = [i for i in todo['en'] if i[0] == 'p']
    for i in range(0, len(spelled), ev.BATCH):
        record(key, region, EN_VOICE, spelled[i:i + ev.BATCH], lambda n: None)
    for group, kind, voice, lufs in (('en', 'e', EN_VOICE, -16.0), ('ar', 'r', AR_VOICE, -14.5)):
        items = [(t, bs.ssml(t) if kind == 'r' else alone(t)) for k, t in todo[group] if k == kind]
        if not items:
            continue
        print(f'recording {len(items)} {group} lines ({sum(len(x) for _, x in items)} characters) with {voice}', flush=True)
        for batch in vb.batches(items, 20, 900):
            vb.record(batch, voice, lambda t, pcm: vb.level(pcm, clip_path(kind, t), lufs, 48), (key, region))
        print(f'  done, {vb.usage()} characters billed', flush=True)
    # slow copies, made from the recorded clips
    made = 0
    for pack, kind, text in lines:
        if kind == 'z' and pack:
            src, dest = clip_path('e', text), clip_path('z', text)
            if src.exists() and not dest.exists():
                ev.run(['-y', '-i', str(src), '-af', 'atempo=0.75', '-codec:a', 'libmp3lame', '-b:a', '48k', str(dest)])
                made += 1
    print(f'{made} slow copies made')


def pack(lines):
    packs, index, missing = {}, {}, []
    for name, kind, text in lines:
        if name is None:
            continue
        path = clip_path(kind, text)
        if not path.exists():
            missing.append((kind, text))
            continue
        data = path.read_bytes()
        buf = packs.setdefault(name, bytearray())
        index[kind + fnv36(text)] = [name, len(buf), len(data)]
        buf.extend(data)
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('pack-*.mp3'):
        if old.stem[5:] not in packs:
            old.unlink()
    for name, buf in packs.items():
        (OUT / f'pack-{name}.mp3').write_bytes(bytes(buf))
    ver = {n: hashlib.sha1(bytes(packs[n])).hexdigest()[:8] for n in packs}
    (OUT / 'packs.json').write_text(json.dumps({'packs': {n: f'pack-{n}.mp3?v={ver[n]}' for n in sorted(packs)}, 'c': index, 'done': not missing},
                                               ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    return packs, missing


def main():
    lines = collect()
    if '--hear' in sys.argv:   # for tools/arabic-ear/ear.py
        out = [[t, str(clip_path(k, t))] for pk, k, t in lines if k == 'r' and clip_path(k, t).exists()]
        Path(sys.argv[sys.argv.index('--hear') + 1]).write_text(json.dumps(out, ensure_ascii=False), encoding='utf-8')
        print(len(out), 'Arabic clips listed')
        return
    if '--hear-en' in sys.argv:   # for tools/arabic-ear/english.py
        out = [[t, str(clip_path(k, t))] for pk, k, t in lines if k == 'e' and clip_path(k, t).exists()]
        Path(sys.argv[sys.argv.index('--hear-en') + 1]).write_text(json.dumps(out, ensure_ascii=False), encoding='utf-8')
        print(len(out), 'English clips listed')
        return
    kinds = {}
    for pk, k, t in lines:
        if pk is None:
            continue
        kinds.setdefault(k, [0, 0])
        kinds[k][0] += 1
        kinds[k][1] += 0 if clip_path(k, t).exists() else 1
    print('lines:', ', '.join(f'{k} {n} ({m} missing)' for k, (n, m) in sorted(kinds.items())))
    if '--record' in sys.argv:
        record_missing(lines)
    packs, missing = pack(lines)
    size = sum(len(b) for b in packs.values())
    print(f'{len(packs)} packs, {size / 1e6:.1f} MB; {len(missing)} lines still without a clip')
    if missing:
        chars = sum(len(t) for k, t in missing if k != 'z')
        print(f'  to record: {chars} characters, e.g.', missing[:3])


if __name__ == '__main__':
    main()
