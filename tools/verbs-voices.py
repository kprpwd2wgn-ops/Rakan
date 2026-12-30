#!/usr/bin/env python3
"""أصوات «فعلول يحوّل الأفعال» (verbs.html) بصوت حامد (ar-SA-HamedNeural): يسجّل الناقص من أزور، ثم يحزم المقاطع في
verbs/voices/ (pack-<الحزمة>.mp3 و packs.json).

ما يُقال كله في verbs-lines.json، ويكتبه node tools/verbs-lines.js من البرنامج نفسه، فلا يُكتب سطر هنا.
الترتيب ترتيب أهمية: الأفعال وحدها، ثم الشرح وأسباب الأخطاء، ثم جمل فعلول، ثم جمل الأفعال؛ فإذا انتهت حصة أزور المجانية
(٥٠٠ ألف حرف في الشهر) بقي الأقل أهمية، ويُكمَل أول الشهر التالي بالأمر نفسه. والسطر الذي لا مقطع له يظهر مكتوبًا بلا صوت.

الفعل وحده (kind w): آخر حركته هي الدرس كله (كَتَبَ يَكْتُبُ اُكْتُبْ)، والصوت الآلي يسكّن آخر الكلمة حين يقف («كَتَبْ»)، فلا يُرسل
كما هو، بل برموز نطقه (IPA) وفيها الحركة الأخيرة. WAY يقول كيف يُرسل، و‎--try‎ يسجّل عشرة أفعال بكل طريقة ويقول ماذا سُمع في كل
واحدة: يُشغَّل مرة قبل أول تسجيل، ثم تُثبَّت أصح طريقة في WAY.

الحزم وحدها في git. المقاطع المفردة في .voice-cache/verbs/ (غير مرفوعة)، وفي جلسة جديدة تُستخرج من الحزم.
packs.json: ‏{packs: {اسم: 'pack-اسم.mp3?v=بصمة'}، c: {'h' + fnv للنص: [الحزمة، البداية، الطول]}، done}. و src/verbs/voices.json يحفظ
بصمة ما أُرسل فعلًا لكل مقطع، فإذا تغيّر النطق وحده أُعيد التسجيل. HAND: سطر يحتاج صياغة خاصة في المُرسَل، ويبقى المكتوب كما هو.

الاستعمال: python3 tools/verbs-voices.py                                       (يقول ما بقي، ويحزم الموجود)
           AZURE_SPEECH_KEY=dummy .ear/venv/bin/python3 tools/verbs-voices.py --try    (قبلها: bash tools/arabic-ear/setup.sh)
           AZURE_SPEECH_KEY=dummy python3 tools/verbs-voices.py --record [--limit حروف]
           python3 tools/verbs-voices.py --hear list.json      ([[النص، المقطع]، ...] لأدوات tools/arabic-ear/)
           python3 tools/verbs-voices.py --ends heard.json     (بعد ear.py: أيّ فعل لم تُسمع حركة آخره كما كُتبت)
"""
import hashlib
import json
import re
import sys
import time
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(ROOT / 'tools'), str(ROOT / 'tools/arabic-ear')]
import g2p  # noqa: E402
import voice_batch as vb  # noqa: E402

VOICE = 'ar-SA-HamedNeural'
OUT, CACHE, SENT = ROOT / 'verbs/voices', ROOT / '.voice-cache/verbs', ROOT / 'src/verbs/voices.json'
LUFS, KBPS = -14.5, {'s': 32}      # جمل الأفعال كثيرة، فملفاتها أصغر
LINES, CHARS = 12, 1000            # أكثر من هذا في الطلب الواحد قد يتوقف
ORDER = ['w', 'x', 'n', 's']
WAY = 'ipa'                        # كيف يُرسل الفعل وحده: ipa أو bang أو plain أو hold (انظر ways)
HAND = {}                          # {النص: ما يُرسل بدله (SSML)}، كل واحد جُرّب وسُمع
IPA = {"'": 'ʔ', 'b': 'b', 't': 't', '^': 'θ', 'j': 'dʒ', 'H': 'ħ', 'x': 'x', 'd': 'd', '*': 'ð', 'r': 'r', 'z': 'z', 's': 's', '$': 'ʃ',
       'S': 'sˤ', 'D': 'dˤ', 'T': 'tˤ', 'Z': 'ðˤ', 'E': 'ʕ', 'g': 'ɣ', 'f': 'f', 'q': 'q', 'k': 'k', 'l': 'l', 'm': 'm', 'n': 'n', 'h': 'h',
       'w': 'w', 'y': 'j', 'G': 'ɡ', 'a': 'a', 'i': 'i', 'u': 'u', 'A': 'aː', 'I': 'iː', 'U': 'uː'}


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


def full(word):
    """أصوات الكلمة كما كُتبت كلها، مع حركة آخرها."""
    return g2p.phones(word)[0]['full']


def spoken(word, long=False):
    """رموز نطق الكلمة، والنبر معلّم: على المقطع قبل الأخير إن كان طويلًا أو مغلقًا، وإلا فالذي قبله. long: حركة الآخر أطول قليلًا."""
    P = []
    for p in full(word):
        P.append(P[-1] if p == ':' else p)
    V = [i for i, p in enumerate(P) if p in 'aiuAIU']
    starts = [0] + [max(v - 1, V[k] + 1) for k, v in enumerate(V[1:])]
    ends = starts[1:] + [len(P)]
    weight = [(2 if P[v] in 'AIU' else 1) + ends[k] - v - 1 for k, v in enumerate(V)]
    n = len(V)
    at = n - 1 if n == 1 or weight[-1] >= 3 else n - 2 if n == 2 or weight[-2] >= 2 else n - 3
    s = starts[at]
    return ''.join(IPA[p] for p in P[:s]) + 'ˈ' + ''.join(IPA[p] for p in P[s:]) + ('ˑ' if long and P[-1] in 'aiu' else '')


def ways(word):
    """طرق إرسال فعل وحده."""
    return {'ipa': f"<phoneme alphabet='ipa' ph='{spoken(word)}'>{escape(word)}</phoneme>",
            'hold': f"<phoneme alphabet='ipa' ph='{spoken(word, True)}'>{escape(word)}</phoneme>",
            'bang': escape(word) + '!', 'plain': escape(word)}


def said(line):
    """ما يُرسل إلى أزور لهذا السطر."""
    text = line['text']
    return HAND.get(text) or (ways(text)[WAY] if line['kind'] == 'w' else escape(text))


def mark(line):
    return hashlib.sha1((VOICE + '|' + said(line)).encode()).hexdigest()[:10]


def clip(line):
    return CACHE / f'{mark(line)}.mp3'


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


def load():
    return json.loads((ROOT / 'verbs-lines.json').read_text(encoding='utf-8'))['lines']


def unpack(L):
    """المقاطع التي ليست في المجلد المؤقت تُؤخذ من الحزم المرفوعة."""
    try:
        idx, sent = json.loads((OUT / 'packs.json').read_text(encoding='utf-8')), json.loads(SENT.read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return 0
    data, got = {}, 0
    for l in L:
        dest, e = clip(l), idx['c'].get(l['id'])
        if dest.exists() or not e or sent.get(l['id']) != mark(l):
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


def record(L, limit=0):
    todo = [l for l in L if not clip(l).exists()]
    done, t0 = 0, time.time()
    for kind in ORDER:
        items = [(l, said(l)) for l in todo if l['kind'] == kind]
        for batch in vb.batches(items, LINES, CHARS):
            if limit and vb.usage() >= limit:
                return print(f'وقفنا عند {vb.usage()} حرفًا كما طُلب')
            vb.record(batch, VOICE, lambda l, pcm: vb.level(pcm, clip(l), LUFS, KBPS.get(l['kind'], 40)))
            done += len(batch)
            print(f'{done}/{len(todo)}  {kind}  {vb.usage()} حرفًا  {time.time() - t0:.0f} ث', flush=True)


def pack(L):
    OUT.mkdir(parents=True, exist_ok=True)
    data, c, sent, missing = {}, {}, {}, 0
    for l in L:
        f = clip(l)
        if not f.exists():
            missing += 1
            continue
        b, buf = f.read_bytes(), data.setdefault(l['pack'], bytearray())
        c[l['id']] = [l['pack'], len(buf), len(b)]
        buf += b
        sent[l['id']] = mark(l)
    packs = {}
    for name, buf in data.items():
        (OUT / f'pack-{name}.mp3').write_bytes(buf)
        packs[name] = f'pack-{name}.mp3?v={hashlib.sha1(buf).hexdigest()[:8]}'
    for f in OUT.glob('pack-*.mp3'):
        if f.stem[5:] not in data:
            f.unlink()
    (OUT / 'packs.json').write_text(json.dumps({'packs': packs, 'c': c, 'done': not missing}, separators=(',', ':')), encoding='utf-8')
    SENT.write_text(json.dumps(sent, indent=0, sort_keys=True) + '\n', encoding='utf-8')
    print(f'{len(c)} مقطعًا في {len(packs)} حزمة، {sum(map(len, data.values())) / 1e6:.1f} ميغابايت؛ الناقص {missing} سطرًا')
    return missing


def trial():
    """عشرة أفعال بكل طريقة: ماذا يسمع المستمع في كل مقطع، وهل سمع حركة الآخر؟"""
    import ear
    words = ['كَتَبَ', 'يَكْتُبُ', 'اُكْتُبْ', 'رَتَّبَ', 'يُسَاعِدُ', 'أَكْرِمْ', 'قَالَ', 'يَبِيعُ', 'سَقَى', 'يَمُدُّ']
    folder, items = CACHE / 'try', []
    for way in ways(words[0]):
        batch = [((way, w), ways(w)[way]) for w in words]
        vb.record(batch, VOICE, lambda i, pcm: vb.level(pcm, folder / f'{i[0]}-{fnv36(i[1])}.mp3', LUFS, 40))
        items += [[w, str(folder / f'{way}-{fnv36(w)}.mp3')] for w in words]
    heard = ear.listen(items)
    for k, e in enumerate(heard):
        way, w = list(ways(words[0]))[k // len(words)], e['words'][0]
        print(f"{way:6} {e['text']:12} المكتوب {' '.join(full(e['text'])):22} سُمع {' '.join(w['m'])} | {' '.join(w['n'])}")
    print('الحروف المرسلة:', vb.usage())


def ends(path):
    """من نتيجة ear.py: الأفعال التي لم يسمع أيّ من المستمعَين حركة آخرها."""
    lines = {l['text']: l for l in load() if l['kind'] == 'w'}
    bad = 0
    for e in json.loads(Path(path).read_text(encoding='utf-8')):
        if e['text'] not in lines or not e['words']:
            continue
        want, w = full(e['text'])[-1], e['words'][-1]
        if want in 'aiu' and not any(h and h[-1] in (want, want.upper()) for h in (w['m'], w['n'])):
            bad += 1
            print(f"✗ {e['text']}: سُمع {' '.join(w['m'])} | {' '.join(w['n'])}")
    print(f'{bad} فعلًا بلا حركة في آخره' if bad else 'كل فعل سُمعت حركة آخره')


if __name__ == '__main__':
    A = sys.argv
    if '--try' in A:
        trial()
        sys.exit()
    if '--ends' in A:
        ends(A[A.index('--ends') + 1])
        sys.exit()
    L = load()
    got = unpack(L)
    if got:
        print(f'استُخرج {got} مقطعًا من الحزم')
    if '--hear' in A:
        Path(A[A.index('--hear') + 1]).write_text(json.dumps([[l['text'], str(clip(l))] for l in L if clip(l).exists()], ensure_ascii=False, indent=0), encoding='utf-8')
        sys.exit()
    if '--record' in A:
        try:
            record(L, int(A[A.index('--limit') + 1]) if '--limit' in A else 0)
        finally:
            pack(L)
    else:
        for kind, name in zip(ORDER, ['الأفعال وحدها', 'الشرح', 'الأسماء', 'الجمل']):
            K = [l for l in L if l['kind'] == kind]
            R = [l for l in K if not clip(l).exists()]
            print(f'{name}: {len(K)} سطرًا، الناقص {len(R)} ({sum(len(said(l)) for l in R)} حرفًا يُرسل)')
        pack(L)
