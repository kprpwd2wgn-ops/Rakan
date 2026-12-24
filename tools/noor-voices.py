#!/usr/bin/env python3
"""أصوات «قافلة النور — الغزوات والصحابة» (light-caravan.html): يجمع كل سطر يُقال، ويسجّل الناقص من أزور، ثم يحزم المقاطع
في light-caravan/voices/ (pack-<الحزمة>.mp3 و packs.json).

ما يُقال يأتي من src/noor/content.py (lines()): أسطر الراوي في الرحلات والبطاقات، وكلام هُدى الهدهدة، وسبب كل سؤال.
لا يُقال شيء غيرها: لا تعليمات ولا مديح ولا عناوين (قاعدة الأم)، ولا آية: الآيات تُعرض فقط.
الراوي حامد (ar-SA-HamedNeural)، وهُدى زارية (ar-SA-ZariyahNeural).

الترتيب ترتيب أهمية: قصص الرحلات، ثم بطاقات الصحابة، ثم أسباب الأسئلة. فإذا انتهت حصة أزور المجانية (٥٠٠ ألف حرف في الشهر)
بقي الأقل أهمية، ويُكمَل أول الشهر التالي بالأمر نفسه: لا يُسجَّل إلا الناقص. والسطر الذي لا مقطع له يظهر مكتوبًا بلا صوت.

الحزم وحدها في git. المقاطع المفردة في .voice-cache/noor/ (غير مرفوعة)، وفي جلسة جديدة تُستخرج من الحزم.
packs.json: ‏{packs: {اسم: 'pack-اسم.mp3?v=بصمة'}، c: {مفتاح: [الحزمة، البداية، الطول]}، done}، والمفتاح: 'n' أو 'h' ثم fnv للنص كما هو في
المحتوى (VO.key في src/noor/js/sound.js). و src/noor/voices.json يحفظ بصمة ما أُرسل فعلًا لكل مقطع، فإذا تغيّر النطق وحده أُعيد التسجيل.

FIX: سطر يخطئ الصوت في كلمة منه: نبدّل الكلمة في المُرسَل وحده، ويبقى المكتوب على الشاشة كما هو.

الاستعمال: python3 tools/noor-voices.py                                  (يقول ما بقي، ويحزم الموجود)
           AZURE_SPEECH_KEY=dummy python3 tools/noor-voices.py --record  (يسجّل الناقص ثم يحزم)
           python3 tools/noor-voices.py --hear out.json                  ([[النص المُرسَل، المقطع]، ...] لأدوات tools/arabic-ear/)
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


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


content = load('noor_content', ROOT / 'src/noor/content.py')
vb = load('vb', ROOT / 'tools/voice_batch.py')
VOICE = {'n': 'ar-SA-HamedNeural', 'h': 'ar-SA-ZariyahNeural'}
OUT, CACHE, SENT = ROOT / 'light-caravan/voices', ROOT / '.voice-cache/noor', ROOT / 'src/noor/voices.json'
LUFS, KBPS = -14.5, 40
LINES, CHARS = 12, 1000   # أكثر من هذا في الطلب الواحد قد يتوقف
FIX = [   # (نمط، بديله) في المُرسَل. كل واحد جُرّب وسُمع بأداة tools/arabic-ear/
    (r'(?<![\u0621-\u0652])بْن([َُِ])', r'ابْن\1'),          # «سعدُ بْنُ معاذ» كان يقولها «بُونُ»
    (r'عَدُوًّا(?=[،.!؟:]|$)', 'عَدُوَّا'), (r'عَدُوًّا', 'عَدُوَّنْ'),   # كان يقولها «عدويّا»
]


def fnv36(text):
    h = 2166136261
    for ch in text:
        h = ((h ^ ord(ch)) * 16777619) & 0xFFFFFFFF
    digits, out = '0123456789abcdefghijklmnopqrstuvwxyz', ''
    while True:
        h, r = divmod(h, 36)
        out = digits[r] + out
        if not h:
            return out


def said(text):
    t = content.speech(text)
    for a, b in FIX:
        t = re.sub(a, b, t)
    return t


def mark(who, text):
    return hashlib.sha1((VOICE[who] + '|' + said(text)).encode()).hexdigest()[:10]


def clip(who, text):
    return CACHE / f'{who}-{mark(who, text)}.mp3'


def request(body, voice, key_region, head=''):
    ssml = ("<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xmlns:mstts='http://www.w3.org/2001/mstts' "
            f"xml:lang='ar-SA'><voice name='{voice}'>{head}{body}</voice></speak>")
    for attempt in range(4):
        try:
            pcm = vb.gv.azure(*key_region, 'v1', ssml.encode())
            vb.billed[0] += len(head + body)
            return pcm
        except (TimeoutError, ConnectionError, OSError) as e:
            print(f'  توقف أزور ({e.__class__.__name__})، نطلب مرة أخرى', flush=True)
            time.sleep(8 * (attempt + 1))
    return None


vb.request = request


def collect():
    """[(الحزمة، المتكلم، النص، المرحلة)] بلا تكرار."""
    seen, out = set(), []
    for pack, who, text, stage in content.lines(content.load(), True):
        k = who + fnv36(text)
        if k not in seen:
            seen.add(k)
            out.append((pack, who, text, stage))
    return out


def unpack(L):
    """المقاطع التي ليست في المجلد المؤقت تُؤخذ من الحزم المرفوعة."""
    try:
        idx, sent = json.loads((OUT / 'packs.json').read_text(encoding='utf-8')), json.loads(SENT.read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return 0
    data, got = {}, 0
    for _, who, text, _ in L:
        k, dest = who + fnv36(text), clip(who, text)
        e = idx['c'].get(k)
        if dest.exists() or not e or sent.get(k) != mark(who, text):
            continue
        if e[0] not in data:
            p = OUT / f'pack-{e[0]}.mp3'
            data[e[0]] = p.read_bytes() if p.exists() else b''
        piece = data[e[0]][e[1]:e[1] + e[2]]
        if len(piece) == e[2]:
            CACHE.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(piece)
            got += 1
    return got


def record(L):
    todo = [(p, w, t, s) for p, w, t, s in L if not clip(w, t).exists()]
    total, done, t0 = len(todo), 0, time.time()
    for stage in (0, 1, 2):
        for who in 'hn':
            items = [((w, t), escape(said(t))) for _, w, t, s in todo if s == stage and w == who]
            for batch in vb.batches(items, LINES, CHARS):
                vb.record(batch, VOICE[who], lambda i, pcm: vb.level(pcm, clip(*i), LUFS, KBPS))
                done += len(batch)
                print(f'{done}/{total}  مرحلة {stage}{who}  {vb.usage()} حرفًا  {time.time() - t0:.0f} ث', flush=True)


def pack(L):
    OUT.mkdir(parents=True, exist_ok=True)
    data, c, sent, missing = {}, {}, {}, 0
    for name, who, text, _ in L:
        f = clip(who, text)
        if not f.exists():
            missing += 1
            continue
        b, k = f.read_bytes(), who + fnv36(text)
        buf = data.setdefault(name, bytearray())
        c[k] = [name, len(buf), len(b)]
        buf += b
        sent[k] = mark(who, text)
    packs = {}
    for name, buf in data.items():
        (OUT / f'pack-{name}.mp3').write_bytes(buf)
        packs[name] = f'pack-{name}.mp3?v={hashlib.sha1(buf).hexdigest()[:8]}'
    for f in OUT.glob('pack-*.mp3'):
        if f.stem[5:] not in data:
            f.unlink()
    (OUT / 'packs.json').write_text(json.dumps({'packs': packs, 'c': c, 'done': not missing}, separators=(',', ':')), encoding='utf-8')
    SENT.write_text(json.dumps(sent, indent=0, sort_keys=True) + '\n', encoding='utf-8')
    size = sum(map(len, data.values()))
    print(f'{len(c)} مقطعًا في {len(packs)} حزمة، {size / 1e6:.1f} ميغابايت؛ الناقص {missing} سطرًا')
    return missing


if __name__ == '__main__':
    L = collect()
    got = unpack(L)
    if got:
        print(f'استُخرج {got} مقطعًا من الحزم')
    if '--hear' in sys.argv:
        out = Path(sys.argv[sys.argv.index('--hear') + 1])
        out.write_text(json.dumps([[said(t), str(clip(w, t))] for _, w, t, _ in L if clip(w, t).exists()], ensure_ascii=False, indent=0), encoding='utf-8')
        sys.exit()
    if '--record' in sys.argv:
        try:
            record(L)
        finally:
            pack(L)
    else:
        for s, n in enumerate(['قصص الرحلات', 'بطاقات الصحابة', 'أسباب الأسئلة']):
            A = [(w, t) for _, w, t, x in L if x == s]
            B = [(w, t) for w, t in A if not clip(w, t).exists()]
            print(f'{n}: {len(A)} سطرًا ({sum(len(said(t)) for _, t in A)} حرفًا)، الناقص {len(B)} ({sum(len(said(t)) for _, t in B)} حرفًا)')
        pack(L)
