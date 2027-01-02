#!/usr/bin/env python3
"""أصوات «فعلول يحوّل الأفعال» (verbs.html) بصوت حامد (ar-SA-HamedNeural)، وهو الصوت الذي طلبته الأم أخيرًا يوم ٣٠ ديسمبر ٢٠٢٦ («ضع صوت حامد
لا مشكله»؛ وكانت قد طلبت براين في الصباح نفسه، ومفتاح أزور متوقف). يسجّل الناقص من أزور، ثم يحزم المقاطع في verbs/voices/
(pack-<الحزمة>.mp3 و packs.json).

ما يُقال كله في verbs-lines.json، ويكتبه node tools/verbs-lines.js من البرنامج نفسه، فلا يُكتب سطر هنا.
الترتيب ترتيب أهمية: الأفعال وحدها، ثم الشرح وأسباب الأخطاء، ثم الأسماء، ثم جمل الأفعال؛ فإذا انتهت حصة أزور المجانية
(٥٠٠ ألف حرف في الشهر) بقي الأقل أهمية، ويُكمَل أول الشهر التالي بالأمر نفسه. والسطر الذي لا مقطع له يظهر مكتوبًا بلا صوت.

الفعل وحده (kind w): آخر حركته هي الدرس كله (كَتَبَ يَكْتُبُ اُكْتُبْ)، وحامد يسكّن آخر الكلمة حين يقف: سُمع ١١٤ فعلًا قالها وحدها في البرامج الأخرى فلم
تُقل حركة الآخر في واحد. لكنه يقولها دائمًا في وسط الكلام، فالفعل الذي آخره حركة يُرسل وبعده كلمة أولها همزة («كَتَبَ أَحْمَدُ.»)، ثم يُقصّ منها وحده
ويُسمع (WAY = 'carry'). وما آخره سكون أو حرف مدّ يُرسل وحده. و‎--try‎ يقارن ذلك برموز النطق (IPA) في عشرة أفعال، فإن كانت أصحّ تُثبَّت في WAY.
ومثله الفعل الذي يأتي مثالًا في الشرح قبل وقفة («الْمَاضِي آخِرُهُ فَتْحَةٌ: كَتَبَ»): يُرسل من أول عبارته برموز نطقه (lesson).

وإلى أن يعمل المفتاح: tools/verbs-hamed.py قصّ الأفعال التي قالها حامد في وسط كلامه في البرامج الأخرى (src/verbs/cuts.json)، فتُحزم القصاصة
للفعل الذي لم يُسجَّل بعد، ويحلّ التسجيل مكانها حين يأتي.

وما أصلحه السمع يُكتب في src/verbs/hand.json ‏{النص: ما يُرسل}.

الحزم وحدها في git. المقاطع المفردة في .voice-cache/verbs/ (غير مرفوعة)، وفي جلسة جديدة تُستخرج من الحزم.
packs.json: ‏{packs: {اسم: 'pack-اسم.mp3?v=بصمة'}، c: {'h' + fnv للنص: [الحزمة، البداية، الطول]}، done}. و src/verbs/voices.json يحفظ
بصمة ما أُرسل فعلًا لكل مقطع، فإذا تغيّر النطق وحده أُعيد التسجيل.

الاستعمال (قبله مرة في الجلسة: bash tools/arabic-ear/setup.sh؛ و P = AZURE_SPEECH_KEY=dummy .ear/venv/bin/python3 tools/verbs-voices.py):
  .ear/venv/bin/python3 tools/verbs-voices.py     يقول ما بقي، ويحزم الموجود
  P --try                                  عشرة أفعال بكل طريقة، وماذا سُمع في كل واحدة
  P --record [--limit حروف] [--back]       يسجّل الناقص ثم يحزم (‎--back‎: من الآخر إلى الأول، بجانب تشغيل ثانٍ من الأول)
  P --verbs [--limit حروف]                 يسمع كل فعل وحده مرتين، ويعيد ما لم يُسمع كما كُتب بطرق أخرى، ويثبّت أصحها
  P --examples                             يسمع الشرح الذي فيه أمثلة، ويقول أيّ مثال لم تُسمع حركة آخره
  P --hear list.json                       بقية الأسطر [[النص، المقطع]، ...] لأداة tools/arabic-ear/twice.py (‎--hear‎ ثم الإصلاح)
  P --apply state.json                     يأخذ ما اختارته twice.py أو mend.py: الصوت إلى مكانه، وما أُرسل إلى hand.json
  P --hand tries.json                      ‏{النص: [ما يُرسل، ...]}: يسجّل كل صياغة ويقول ماذا سُمع؛ ومعه ‎--keep‎ يثبّت الأولى لكل نص
"""
import hashlib
import html
import importlib.util
import json
import re
import shutil
import sys
import time
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(ROOT / 'tools'), str(ROOT / 'tools/arabic-ear')]
import g2p  # noqa: E402
import voice_batch as vb  # noqa: E402

VOICE = 'ar-SA-HamedNeural'
OUT, CACHE, SENT, HANDS = ROOT / 'verbs/voices', ROOT / '.voice-cache/verbs', ROOT / 'src/verbs/voices.json', ROOT / 'src/verbs/hand.json'
CUTS = json.loads((ROOT / 'src/verbs/cuts.json').read_text(encoding='utf-8')) if (ROOT / 'src/verbs/cuts.json').exists() else {}
LUFS, KBPS = -14.5, {'s': 32}      # جمل الأفعال كثيرة، فملفاتها أصغر
CUT_KBPS = {'h': 48}               # جمل حامد الكاملة (content/heard.txt): مسجّلة في برامج أخرى بـ ٤٨ أو ٦٤، وبقية القصاصات بـ ٥٦
LINES, CHARS = 20, 1000            # طلب واحد
ORDER = ['w', 'x', 'n', 's']        # وجمل h لا تُسجَّل: هي تسجيلات موجودة
WAY = 'carry'                      # كيف يُرسل الفعل الذي آخره حركة (انظر ways)
CARRY = ' أَحْمَدُ.'                  # كلمة أولها همزة: يسهل قصّ الفعل قبلها، وهي فاعل أو مفعول لا يغيّر الفعل
MORE = {'تَكْتُبُ', 'أَكْتُبُ', 'نَكْتُبُ', 'كَتَبْتُ', 'اجْتَهَدَ'}      # أمثلة في الشرح ليست من أفعال القائمة
HAND = json.loads(HANDS.read_text(encoding='utf-8')) if HANDS.exists() else {}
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


def nfc(text):
    return unicodedata.normalize('NFC', text)


def full(word):
    """أصوات الكلمة كما كُتبت كلها، مع حركة آخرها."""
    return g2p.phones(word)[0]['full']


def spoken(phones, mark='ˈ', end=''):
    """رموز نطق كلمة من أصواتها، والنبر معلّم: على المقطع قبل الأخير إن كان طويلًا أو مغلقًا، وإلا فالذي قبله. end يُزاد بعد حركة الآخر."""
    if ''.join(phones) == "'anA":      # أَنَا قبل كلمة أخرى: ألفها لا تُمدّ
        phones = "'ana"
    P = []
    for p in phones:
        P.append(P[-1] if p == ':' else p)
    V = [i for i, p in enumerate(P) if p in 'aiuAIU']
    starts = [0] + [max(v - 1, V[k] + 1) for k, v in enumerate(V[1:])]
    ends = starts[1:] + [len(P)]
    weight = [(2 if P[v] in 'AIU' else 1) + ends[k] - v - 1 for k, v in enumerate(V)]
    n = len(V)
    at = n - 1 if n == 1 or weight[-1] >= 3 else n - 2 if n == 2 or weight[-2] >= 2 else n - 3
    s = starts[at]
    return ''.join(IPA[p] for p in P[:s]) + mark + ''.join(IPA[p] for p in P[s:]) + (end if P[-1] in 'aiu' else '')


def plain(text):
    return html.escape(text, quote=False)


def ph(ipa):
    return f'<phoneme ph="{ipa}">ا</phoneme>'      # ipa هو الافتراضي، وما داخل الوسم لا يُقال


def tah(ipa):
    """الطاء التي تُسمع قافًا: قبلها تاء خفيفة (من tools/arabic-ear/fix.py)."""
    ipa = re.sub('tˤ(ˈ?)tˤ', lambda m: 't' + m.group(1) + 'T', ipa)
    return re.sub('(?<!t)(?<!tˈ)tˤ', 'tT', ipa).replace('T', 'tˤ')


def ways(word):
    """طرق إرسال فعل وحده؛ أولها المستعملة، وبقيتها تُجرَّب لما لم يُسمع كما كُتب."""
    p = full(word)
    s, last = spoken(p), IPA[p[-1]] if p[-1] not in ':aiuAIU' else ''
    W = {'ipa': ph(s), 'hold': ph(spoken(p, end='ˑ')), 'bang': ph(s) + '!', 'slow': f'<prosody rate="-14%">{ph(s)}</prosody>',
         'flat': ph(spoken(p, mark='')), 'stop': ph(spoken(p, end='ʔ')), 'firm': ph(s + last) if last else '', 'tah': ph(tah(s)) if 'tˤ' in s else '',
         'plain': plain(word), 'shout': plain(word) + '!'}
    if p[-1] in 'aiu':
        W = {'carry': plain(word) + CARRY, **W}
    return {k: v for k, v in W.items() if v}


def examples(text):
    """[(أول كلمة في العبارة، رقم المثال)]: الأفعال التي تأتي أمثلة قبل وقفة وآخرها حركة قصيرة."""
    W, out, start = g2p.phones(text), [], 0
    for k, w in enumerate(W):
        if w['pause'] is None:
            continue
        if w['w'] in VERBS and w['full'][-1] in 'aiu':
            out.append((start, k))
        start = k + 1
    return out


def lesson(text):
    """سطر شرح كما يُرسل: كل مثال يُقال من أول عبارته في وسم واحد مع حركة آخره، والباقي كما كُتب."""
    W, out, at = g2p.phones(text), [], 0
    for a, k in examples(text):
        out.append(plain(text[at:W[a]['at']]) + ph(' '.join(spoken(w['full']) for w in W[a:k + 1])))
        at = W[k]['at'] + len(W[k]['w'])
    return ''.join(out) + plain(text[at:])


def said(line):
    """ما يُرسل إلى أزور لهذا السطر."""
    text = line['text']
    if text in HAND:
        return HAND[text]
    if line['kind'] == 'w':
        return ways(text).get(WAY) or plain(text)
    return lesson(text)


def mark(line):
    return hashlib.sha1((VOICE + '|' + said(line)).encode()).hexdigest()[:12]


def clip(line):
    return CACHE / f'{mark(line)}.mp3'


def cutting(line):
    """قصاصة الفعل من تسجيلات حامد القديمة، لما لم يُسجَّل بعد."""
    e = CUTS.get(line['text'])
    return CACHE / f"cut-{e['name']}.mp3" if e else None


def best(line):
    """المقطع الذي يُحزم لهذا السطر، وبصمته: التسجيل، وإلا فالقصاصة."""
    c = cutting(line)
    return (clip(line), mark(line)) if clip(line).exists() else (c, c.stem) if c and c.exists() else (None, '')


def load():
    L = json.loads((ROOT / 'verbs-lines.json').read_text(encoding='utf-8'))['lines']
    VERBS.update(nfc(l['text']) for l in L if l['kind'] == 'w')
    VERBS.update(map(nfc, MORE))
    return L


VERBS = set()


def unpack(L):
    """المقاطع التي ليست في المجلد المؤقت تُؤخذ من الحزم المرفوعة."""
    try:
        idx, sent = json.loads((OUT / 'packs.json').read_text(encoding='utf-8')), json.loads(SENT.read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return 0
    data, got = {}, 0
    for l in L:
        e, s = idx['c'].get(l['id']), sent.get(l['id'])
        dest = clip(l) if s == mark(l) else cutting(l) if cutting(l) and s == cutting(l).stem else None
        if not dest or dest.exists() or not e:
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


def take(ssml, kind='w'):
    """يسجّل صياغات [(مفتاح، ما يُرسل)] لم تُسجَّل بعد، كلًّا في ملف باسم ما أُرسل؛ والفعل الذي بعده كلمة يُقصّ منها."""
    dest = {k: CACHE / 'take' / f"{hashlib.sha1((VOICE + '|' + s).encode()).hexdigest()[:12]}.mp3" for k, s in ssml}
    need = {k: s for k, s in ssml if not dest[k].exists()}
    tied = {k: dest[k].with_name('raw-' + dest[k].name) for k, s in need.items() if s.endswith(CARRY)}
    for batch in vb.batches([(k, s) for k, s in need.items() if k not in tied or not tied[k].exists()], LINES, CHARS):
        vb.record(batch, VOICE, lambda k, pcm: vb.level(pcm, tied.get(k, dest[k]), LUFS, 96 if k in tied else KBPS.get(kind, 40)))
    owner = {need[k][:-len(CARRY)]: k for k in tied}
    for t, (_, f) in (carried([(t, tied[k]) for t, k in owner.items()]) if owner else {}).items():
        finish(hamed(), t, f, dest[owner[t]])
    return dest


def hamed():
    """tools/verbs-hamed.py، وفيه القصّ."""
    if 'verbs_hamed' in sys.modules:
        return sys.modules['verbs_hamed']
    spec = importlib.util.spec_from_file_location('verbs_hamed', ROOT / 'tools/verbs-hamed.py')
    m = importlib.util.module_from_spec(spec)
    sys.modules['verbs_hamed'] = m
    spec.loader.exec_module(m)
    return m


def finish(vh, text, cut, dest, kbps=56):
    """قصاصة wav تصير مقطعًا: بلا بقايا مما حولها، وبالعلوّ نفسه الذي لبقية الأسطر."""
    x = vh.clean(vh.pcm(str(cut)), ' ' not in text and full(text)[-1] in 'aiuAIU')
    vb.level((vh.np.clip(x, -1, 1) * 32767).astype('<i2').tobytes(), dest, LUFS, kbps)


def clippings(L):
    """القصاصات المختارة (src/verbs/cuts.json) تصير مقاطع؛ والتي ليست في هذه الجلسة تُقصّ من جديد من ملفها. ومعها الأسماء التي قالها حامد وحدها."""
    todo = [l for l in L if cutting(l) and not clip(l).exists() and not cutting(l).exists()]
    vh = hamed() if todo else None
    for l in todo:
        e = CUTS[l['text']]
        path = str(ROOT / e['file'])
        if 'a' in e:
            base = e.get('base', e['name'])
            f, first = (vh.CACHE / 'cuts' / f'{n}.wav' for n in (e['name'], base))
            if not f.exists() and not first.exists() and 'file2' in e:          # من قطعتين: تأتي من الحزم، أو من verbs-join.py
                print('لا توجد قصاصة «' + l['text'] + '»: شغّل tools/verbs-join.py')
                continue
            if not f.exists() and not first.exists():
                vh.make(vh.pcm(path), path, e['a'], e['b'], e['tail'], tuple(e['how']), tuple(e['alone']), base)
            if not f.exists():
                vh.reend(base, *e['end'])
            finish(vh, l['text'], f, cutting(l))
        else:
            finish(vh, l['text'], path, cutting(l), CUT_KBPS.get(l['kind'], 56))


def carried(rows):
    """[(الفعل، مقطع «الفعل أَحْمَدُ.»)] ← {الفعل: (كم يبعد ما سُمع، أصحّ قصاصة)}"""
    vh = hamed()
    jobs = {v + CARRY: (str(f), [(v, 0, 0, len(full(v)))]) for v, f in rows}
    out = {}
    for o in vh.hear(vh.cut_all(jobs, 3)):
        if o['v'] not in out or o['far'] < out[o['v']][0]:
            out[o['v']] = (o['far'], vh.CACHE / 'cuts' / f"{o['name']}.wav")
    return out


def settle(L):
    """الأفعال التي سُجّلت وبعدها كلمة: تُقصّ وتُسمع، وأصحّ قصاصة تصير مقطع الفعل."""
    todo = {l['text']: l for l in L if l['kind'] == 'w' and not clip(l).exists() and raw(l).exists()}
    got = carried([(t, raw(l)) for t, l in todo.items()]) if todo else {}
    for t, (far, f) in got.items():
        finish(hamed(), t, f, clip(todo[t]))
    if todo:
        print(f'قُصّ {len(got)} من {len(todo)} فعلًا؛ وسُمع كما كُتب {sum(far < .5 for far, _ in got.values())}')


def raw(line):
    return CACHE / 'carry' / f'{mark(line)}.mp3'


def keep(line, pcm):
    """المسجَّل إلى مكانه؛ والفعل الذي بعده كلمة ينتظر القصّ."""
    if line['kind'] == 'w' and said(line).endswith(CARRY):
        vb.level(pcm, raw(line), LUFS, 96)
    else:
        vb.level(pcm, clip(line), LUFS, KBPS.get(line['kind'], 40))


def record(L, limit=0, back=False):
    there = lambda l: clip(l).exists() or raw(l).exists()
    todo = [l for l in L if not there(l)]
    done, t0, B = 0, time.time(), []
    for kind in ORDER:
        B += [(kind, b) for b in vb.batches([(l, said(l)) for l in todo if l['kind'] == kind], LINES, CHARS)]
    for kind, batch in reversed(B) if back else B:
        batch = [x for x in batch if not there(x[0])]        # تشغيل ثانٍ يأتي من الطرف الآخر
        if not batch:
            continue
        if limit and vb.usage() >= limit:
            return print(f'وقفنا عند {vb.usage()} حرفًا كما طُلب')
        vb.record(batch, VOICE, keep)
        done += len(batch)
        print(f'{done}/{len(todo)}  {kind}  {vb.usage()} حرفًا  {time.time() - t0:.0f} ث', flush=True)


def pack(L):
    clippings(L)
    OUT.mkdir(parents=True, exist_ok=True)
    data, c, sent, missing, old = {}, {}, {}, 0, 0
    for l in L:
        f, name = best(l)
        missing += l['kind'] != 'h' and not clip(l).exists()
        if not f:
            continue
        old += f != clip(l)
        b, buf = f.read_bytes(), data.setdefault(l['pack'], bytearray())
        c[l['id']] = [l['pack'], len(buf), len(b)]
        buf += b
        sent[l['id']] = name
    packs = {}
    for name, buf in data.items():
        (OUT / f'pack-{name}.mp3').write_bytes(buf)
        packs[name] = f'pack-{name}.mp3?v={hashlib.sha1(buf).hexdigest()[:8]}'
    for f in OUT.glob('pack-*.mp3'):
        if f.stem[5:] not in data:
            f.unlink()
    (OUT / 'packs.json').write_text(json.dumps({'packs': packs, 'c': c, 'done': not missing}, separators=(',', ':')), encoding='utf-8')
    SENT.write_text(json.dumps(sent, indent=0, sort_keys=True) + '\n', encoding='utf-8')
    print(f'{len(c)} مقطعًا في {len(packs)} حزمة ({old} منها قصاصات)، {sum(map(len, data.values())) / 1e6:.1f} ميغابايت؛ ما لم يُسجَّل بعد {missing} سطرًا')
    return missing


# ---------- السمع ----------
def last(h, want):
    """هل سُمعت حركة الآخر؟ ٠ قصيرة كما هي، ١ ممدودة، ٢ لم تُسمع"""
    h = h.rstrip('-')[-1:]
    return 0 if h == want else 1 if h == want.upper() else 2


def wrong(text, e):
    """كم يبعد ما سُمع عن الفعل المكتوب: ٠ كما هو تمامًا عند المستمعَين."""
    w, want = e['words'][0], full(text)[-1]
    s = w['cost'] + 1 if w['bad'] else .25 * w['one']
    if want in 'aiu':
        s += sum(last(h, want) for h in (w['m'], w['n']))
    return round(s, 2)


def show(text, e):
    w = e['words'][0]
    return f"{text:12} المكتوب {' '.join(full(text)):24} سُمع {' '.join(w['m'])} | {' '.join(w['n'])}"


def trial():
    """عشرة أفعال بكل طريقة: ماذا يسمع المستمع في كل مقطع، وهل سمع حركة الآخر؟"""
    import ear
    words = ['كَتَبَ', 'يَكْتُبُ', 'اُكْتُبْ', 'رَتَّبَ', 'يُسَاعِدُ', 'أَكْرِمْ', 'قَالَ', 'يَطْبُخُ', 'سَقَى', 'يَمُدُّ']
    todo = [((way, w), s) for w in words for way, s in ways(w).items()]
    dest = take(todo)
    sums = {}
    for (way, w), e in zip([k for k, _ in todo], ear.listen([(w, str(dest[(way, w)])) for (way, w), _ in todo])):
        s = wrong(w, e)
        sums.setdefault(way, []).append(s)
        print(f'{way:6} {s:5}  {show(w, e)}')
    print('  '.join(f'{k}: {sum(v) / len(v):.2f} ({sum(x < .5 for x in v)}/{len(v)})' for k, v in sums.items()), '| الحروف المرسلة:', vb.usage())


def verbs(L, limit=0):
    """يسمع كل فعل وحده في صحبتين، ويعيد ما لم يُسمع كما كُتب بالطرق الأخرى، ويثبّت أصحها في hand.json."""
    import twice
    V, book = {l['text']: l for l in L if l['kind'] == 'w' and clip(l).exists()}, CACHE / 'heard-w.json'
    H = json.loads(book.read_text(encoding='utf-8')) if book.exists() else {}      # {النص: {بصمة ما أُرسل: [كم يبعد، ماذا سُمع]}}
    hear = lambda rows: twice.first([(t, str(c)) for t, c in rows])
    need = [t for t, l in V.items() if mark(l) not in H.get(t, {})]
    for t, e in zip(need, hear([(t, clip(V[t])) for t in need]) if need else []):
        H.setdefault(t, {})[mark(V[t])] = [wrong(t, e), show(t, e)]
    best = lambda t: H[t][mark(V[t])][0]
    for way in [w for w in ('ipa', 'hold', 'bang', 'slow', 'tah', 'firm', 'flat', 'stop', 'shout') if w != WAY] + ['ipa']:
        jobs = [(t, ways(t)[way]) for t in V if best(t) >= .5 and way in ways(t)]
        jobs = [(t, s) for t, s in jobs if hashlib.sha1((VOICE + '|' + s).encode()).hexdigest()[:12] not in H[t]]
        if not jobs or limit and vb.usage() >= limit:
            continue
        dest, n = take(jobs), 0
        for (t, s), e in zip(jobs, hear([(t, dest[t]) for t, _ in jobs])):
            was, now = best(t), wrong(t, e)
            H[t][dest[t].stem] = [now, show(t, e)]
            if now < was - .2:
                HAND[t] = s
                shutil.copyfile(dest[t], clip(V[t]))
                n += 1
        print(f'{way}: {len(jobs)} فعلًا، تحسّن {n}، والباقي {sum(best(t) >= .5 for t in V)}؛ {vb.usage()} حرفًا', flush=True)
        save(H, book)
    save(H, book)
    for t in sorted(V, key=lambda t: -best(t)):
        if best(t) >= .5:
            print(f'{best(t):5}  {H[t][mark(V[t])][1]}')
    print(f'{sum(best(t) < .5 for t in V)} من {len(V)} فعلًا سُمعت كما كُتبت')


def save(H, book):
    book.parent.mkdir(parents=True, exist_ok=True)
    book.write_text(json.dumps(H, ensure_ascii=False), encoding='utf-8')
    HANDS.write_text(json.dumps(dict(sorted(HAND.items())), ensure_ascii=False, indent=0) + '\n', encoding='utf-8')


def hear_examples(rows):
    """[(النص، المقطع)]: كل مثال لم تُسمع حركة آخره، وكل كلمة سُمعت خطأ."""
    import twice
    bad = 0
    for (t, _), e in zip(rows, twice.listen([(t, str(c)) for t, c in rows])):
        W, miss = g2p.phones(t), []
        for _, k in examples(t):
            w, want = e['words'][k], W[k]['full'][-1]
            if sum(last(h, want) for h in (w['m'], w['n'])) > 1:
                miss.append(f"{w['w']}: {w['m']} | {w['n']}")
        odd = [f"{w['w']}: {w['say']} > {w['m']} | {w['n']}" for w in e['words'] if w['bad']]
        bad += bool(miss or odd)
        print('✗' if miss or odd else '✔', t, *(['\n    حركة الآخر:', ' ، '.join(miss)] if miss else []), *(['\n    كلمات:', ' ، '.join(odd)] if odd else []),
              *([f"\n    كُتب: {e['pen']} ({e['sure']})"] if e['sure'] > 4 else []))
    print(f'{bad} من {len(rows)} سطرًا فيه شيء')


def hand(L, path, keep):
    """يجرّب صياغات بيد؛ keep: يثبّت الأولى لكل نص."""
    T, line = json.loads(Path(path).read_text(encoding='utf-8')), {l['text']: l for l in L}
    jobs = [((t, k), s) for t, S in T.items() for k, s in enumerate(S[:1] if keep else S)]
    dest = take(jobs, 'x')
    if keep:
        for (t, _), s in jobs:
            HAND[t] = s
            shutil.copyfile(dest[(t, 0)], clip(line[t]))
        return save({}, CACHE / 'hand-last.json') or print(f'ثُبّت {len(jobs)}')
    import twice
    for ((t, k), s), e in zip(jobs, twice.listen([(t, str(dest[(t, k)])) for (t, k), _ in jobs])):
        print(f"{k} {twice.total(e):5} {t[:60]}\n     {s[:200]}\n     " + ' '.join(f"{w['m']}~{w['n']}" for w in e['words']) + f"\n     كُتب: {e['pen']}")
    print('الحروف المرسلة:', vb.usage())


def apply(L, path):
    line, n = {l['text']: l for l in L}, 0
    for t, st in json.loads(Path(path).read_text(encoding='utf-8')).items():
        if st.get('take') and t in line and HAND.get(t) != st['ssml']:
            HAND[t] = st['ssml']
            shutil.copyfile(st['take'], clip(line[t]))
            n += 1
    save({}, CACHE / 'hand-last.json')
    print(f'ثُبّت {n} سطرًا؛ في hand.json الآن {len(HAND)}')


if __name__ == '__main__':
    A = sys.argv
    val = lambda name, d=None: A[A.index(name) + 1] if name in A else d
    L = load()
    got = unpack(L)
    if got:
        print(f'استُخرج {got} مقطعًا من الحزم')
    if '--try' in A:
        trial()
    elif '--hear' in A:
        rows = [[l['text'], str(clip(l))] for l in L if l['kind'] != 'w' and not examples(l['text']) and clip(l).exists()]
        Path(val('--hear')).write_text(json.dumps(rows, ensure_ascii=False, indent=0), encoding='utf-8')
        print(f'{len(rows)} سطرًا')
    elif '--examples' in A:
        hear_examples([(l['text'], clip(l)) for l in L if l['kind'] == 'x' and examples(l['text']) and clip(l).exists()])
    elif '--record' in A:
        try:
            record(L, int(val('--limit', 0)), '--back' in A)
        finally:
            settle(L)
            pack(L)
    elif '--verbs' in A:
        try:
            verbs(L, int(val('--limit', 0)))
        finally:
            pack(L)
    elif '--hand' in A:
        hand(L, val('--hand'), '--keep' in A)
    elif '--apply' in A:
        apply(L, val('--apply'))
        pack(L)
    else:
        for kind, name in zip(ORDER, ['الأفعال وحدها', 'الشرح', 'الأسماء', 'الجمل']):
            K = [l for l in L if l['kind'] == kind]
            R = [l for l in K if not clip(l).exists()]
            print(f'{name}: {len(K)} سطرًا، الناقص {len(R)} ({sum(len(said(l)) for l in R)} حرفًا يُرسل)')
        pack(L)
