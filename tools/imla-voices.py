#!/usr/bin/env python3
"""أصوات «روبو يشرح الإملاء» (robo-imla.html): لا تسجيل هنا. كل صوت فيه مأخوذ من التسجيلات العربية الموجودة في برامج المشروع الأخرى.

قالت الأم يوم ٢ يناير ٢٠٢٧: «ضع اي صوت عربي موجود لديك / لا تدريب اصوات جديده». فالأداة لا تطلب من أزور شيئًا، ولا تحتاج إلى مفتاح:
تأخذ كل سطر يقوله البرنامج (تجمعه tools/imla-check.js من ملفات src/imla/js، فلا يُكتب سطر هنا)، وتبحث عن نصه المشكول بين ما سُجّل من
قبل، وتنسخ مقطعه كما هو في حزم البرنامج robo-imla/voices/. ترتيب الأصوات:
  حامد   ألغاز الصور والحروف، والمراجعات، وصقر الكلمات، والضرب والقسمة، وتحدي العباقرة، وقافلة النور، ونداء المهمة ...
  براين  روبو يشرح (جزآ We Can! 3 والعلوم)، ومغامرة فنّوك
  زارية  قافلة النور
والكلمة المسجَّلة بحركة أخرى في آخرها تصلح أيضًا، لأن القارئ يقف عليها فلا تُسمع حركتها (مَدْرَسَةُ مثل مَدْرَسَةٌ).
والكلمة ودليلها بعدها (غُرْفَةٌ، غُرْفَةُ النَّوْمِ) بصوت رجل واحد إذا كان له تسجيلهما معًا.
ما لا تسجيل له يبقى مكتوبًا: شرح القواعد كله مكتوب، والكلمات والجمل هي التي تُسمع. ولا يُقصّ مقطع من وسط جملة.

فإذا أضفتَ كلمة أو جملة فاخترها مما سُجّل: ‎--find‎ يبحث في كل الأسطر المسجَّلة.
SKIP: مقاطع سُمعت فوُجد فيها خطأ، فلا تُؤخذ. وإذا حُذف مقطع من برنامجه بقي المقطع الذي في حزمنا.

packs.json: ‎{packs: {name: 'pack-x.mp3?v=hash'}, c: {'r' + fnv(النص): [pack, start, length]}, v: {key: 'b' براين | 'z' زارية، وما لم يُذكر فحامد}}‎.
الحزم صغيرة حتى يفتح الدرس بسرعة على الجوال: w-<قائمة> كلماتها وأدلتها، و s-<محطة> جملها، و l-<محطة> ما يُسمع في شرحها؛ والصفحة تطلب
الحزمة التي فيها الكلمة (VO.want).

الاستعمال:
  python3 tools/imla-voices.py                  يجمع المقاطع ويحزمها، ويقول كم سطرًا بلا صوت
  python3 tools/imla-voices.py --left [علامة]    الأسطر التي لا صوت لها (w-cb مثلًا لقائمة واحدة)
  python3 tools/imla-voices.py --find نص         الأسطر المسجَّلة التي فيها هذا النص (بلا تشكيل)، ومن قالها
  python3 tools/imla-voices.py --hear out.json   قائمة [[النص، المقطع]، ...] لأداة السمع tools/arabic-ear/
"""
import hashlib
import importlib.util
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
OUT = ROOT / 'robo-imla/voices'
CACHE = ROOT / '.voice-cache/imla'      # لأداة السمع وحدها، غير مرفوع
NAMES = {'h': 'حامد', 'b': 'براين', 'z': 'زارية'}
BIG = 200_000                            # حزمة أكبر من هذا تُقسم
# (الصوت، النص بلا علامة في آخره): سُمع المقطع ورُسم صوته فوُجد أن آخر الكلمة أو همزتها لا تُسمع، وهي هنا الدرس نفسه
SKIP = {('h', t) for t in (
    # حامد يبلع الألف المقصورة حين يقف: «يَنْس»، «الْحَلْو»
    'مَشَى', 'يَنْسَى', 'حُمَّى', 'يَتَهَجَّى', 'يَتَعَافَى', 'إِنَّهُ الصَّدَى! يُعِيدُ كَلَامَكَ فِي الْجِبَالِ وَالْكُهُوفِ', 'الطَّبِيبُ يُسَاعِدُ الْمَرْضَى',
    'الطَّبِيبُ يَعْمَلُ فِي الْمُسْتَشْفَى', 'اُرْكُلِ الْكُرَةَ فِي الْمَرْمَى', 'اُكْتُبْ بِيَدِكَ الْيُمْنَى', 'مَنْ فَتَحَ عُلْبَةَ الْحَلْوَى', 'أَخِي الصَّغِيرُ مُصَابٌ بِالْحُمَّى',
    # ولا تُسمع همزتها
    'ذِئْبٌ', 'رَأْيٌ', 'يَأْمُلُ', 'لُؤْلُؤَةٌ')}


def unfit(v, t):
    """تسجيل لا يصلح لدرس الإملاء. وحامد يقف على «ـاة» بالتاء («مِمْحَات») وعلى «مُسْتَشْفًى» بالنون، والدرس يقول إن الوقف بالهاء وبالألف"""
    return (v, plain(t)) in SKIP or v == 'h' and bool(re.search('[اآ]ة[\u064b-\u0650]?$|\u064bى$', plain(t)))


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


def key(text):
    return 'r' + fnv36(text)


def tool(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), ROOT / f'tools/{name}.py')
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def read(path):
    return json.loads((ROOT / path).read_text(encoding='utf-8'))


# ---------- ما سُجّل بالعربية في المشروع ----------
def packed(folder, rows):
    """مقاطع برنامج لا يرفع إلا حزمه: rows = [(الصوت، مفتاح السطر في packs.json، النص)]"""
    j = read(f'{folder}/voices/packs.json')
    for v, k, text in rows:
        e = j['c'].get(k)
        if e:
            yield v, text, (ROOT / folder / 'voices' / j['packs'][e[0]].split('?')[0], e[1], e[2])


def games():
    for m in sorted([*ROOT.glob('*/voices/manifest.json'), *ROOT.glob('*/ar/manifest.json')]):
        d = json.loads(m.read_text(encoding='utf-8'))
        if 'Hamed' in d.get('voice', ''):
            yield from (('h', x['text'], (m.parent / x['file'], 0, None)) for x in d['lines'] if (m.parent / x['file']).exists())


def falcon():
    for f in [*sorted((ROOT / 'src/falcon').glob('arvoice*.js')), *sorted((ROOT / 'src/falcon/parts').glob('p*/arvoice.js'))]:
        for block in re.findall(r'`([^`]*)`', f.read_text(encoding='utf-8')):
            for t in (x.strip() for row in block.strip().split('\n') for x in row.split('|')):
                p = ROOT / f'word-falcon/arw/{hashlib.sha1(t.encode()).hexdigest()[:12]}.mp3'
                if t and p.exists():
                    yield 'h', t, (p, 0, None)


SOURCES = [
    ('ألعاب حامد', games),
    ('صقر الكلمات', falcon),
    ('تحدي العباقرة', lambda: packed('genius-challenge', [('h', x['id'], x['text']) for x in read('genius-challenge-lines.json')['lines']])),
    ('قافلة النور', lambda: packed('light-caravan', [({'n': 'h', 'h': 'z'}[w], w + fnv36(t), t) for _, w, t, _ in tool('noor-voices').collect() if w in 'nh'])),
    ('روبو يشرح We Can! 3', lambda: packed('we-can-3-explain', [('b', 'r' + fnv36(t), t) for _, k, t in tool('wecan-voices').collect() if k == 'r'])),
    ('روبو يشرح We Can! 3 الجزء الثاني', lambda: packed('we-can-3-explain-2', [('b', 'r' + fnv36(t), t) for _, k, t in tool('wecan2-voices').collect() if k == 'r'])),
    ('روبو يشرح العلوم', lambda: packed('science-3-explain', [('b', 'r' + fnv36(t), t) for _, t in tool('science-voices').collect()])),
    ('مغامرة فنّوك', lambda: packed('fannouk', [('b', x['id'], x['text']) for x in read('fannouk-lines.json')['lines']])),
]


def plain(t):
    """النص بلا علامات الترقيم في آخره، وشدّة كل حرف قبل حركته، وبلا حركة على ألف الوصل في أوله."""
    t = re.sub(r'[.!؟?،:؛«»"…]+$', '', t.strip()).strip().replace('ـ', '').replace('ٱ', 'ا')
    t = re.sub('([\u064b-\u0650\u0652])\u0651', '\u0651\\1', t)
    return re.sub('^ا[\u064e\u064f\u0650]', 'ا', t)


def pause(t):
    """كما يُسمع حين يقف القارئ عليه: بلا حركة في آخره؛ و«مُسْتَشْفًى» نقف عليها بالألف."""
    return re.sub('[\u064b-\u0650\u0652]+$', '', re.sub('\u064b(?=ى$)', '\u064e', plain(t)))


def recorded():
    """كل سطر عربي له مقطع: [(الصوت، النص، (الملف، البداية، الطول أو None للملف كله))]"""
    out = []
    for name, src in SOURCES:
        try:
            rows = [r for r in src() if re.search('[\u0621-\u064a]', r[1])]
        except (OSError, ValueError, KeyError, SystemExit) as e:     # برنامج حُذف أو تغيّر: يكفي ما في حزمنا منه
            print(f'لم تُقرأ أصوات «{name}»: {e}')
            continue
        out += rows
    return out


def finder(rows):
    """find(النص) = {الصوت: التسجيل} لكل من له تسجيله، ومرتبة كترتيب NAMES"""
    exact, stop = {}, {}
    for v, t, where in rows:
        if unfit(v, t):
            continue
        exact.setdefault((v, plain(t)), (v, t, where))
        stop.setdefault((v, pause(t)), (v, t, where))

    def find(text):
        opts = {v: exact.get((v, plain(text))) or stop.get((v, pause(text))) for v in NAMES}
        return {v: x for v, x in opts.items() if x}
    return find


def piece(where):
    path, at, n = where
    b = path.read_bytes() if n is None else READ.setdefault(path, path.read_bytes())[at:at + n]
    return b if len(b) > 3 and (b[:3] == b'ID3' or (b[0] == 0xFF and b[1] & 0xE0 == 0xE0)) else b''


READ = {}


# ---------- ما يقوله البرنامج ----------
def collect():
    """[(الحزمة، النص، الكلمة التي يُقال بعدها أو None)]: كل سطر مرة واحدة، من imla-check.js الذي يفحص المحتوى أيضًا."""
    with tempfile.TemporaryDirectory() as d:
        out = Path(d) / 'lines.json'
        r = subprocess.run(['node', str(ROOT / 'tools/imla-check.js'), 'lines', str(out)], capture_output=True, text=True)
        if r.returncode or not out.exists():
            sys.exit('imla-check.js وجد خطأ:\n' + r.stdout[-1500:] + r.stderr[-800:])
        rows = json.loads(out.read_text(encoding='utf-8'))
    keys = {}
    for x in rows:
        if keys.setdefault(key(x['text']), x['text']) != x['text']:
            sys.exit(f"سطران لهما المفتاح نفسه؛ غيّر أحدهما قليلًا:\n  {x['text']}\n  {keys[key(x['text'])]}")
    return [(x['tag'], x['text'], x.get('with')) for x in rows]


def gather(lines):
    """{النص: (الصوت، بايتات المقطع)} لكل سطر له تسجيل"""
    find, got = finder(recorded()), {}
    opts = {text: find(text) for _, text, _ in lines}
    pick = {text: next(iter(o), None) for text, o in opts.items()}
    settled = set()
    for _, text, mate in lines:                     # الدليل وكلمته لرجل واحد؛ والكلمة لا يتغير صوتها مرتين
        if mate and pick[text] and pick.get(mate) and pick[text] != pick[mate]:
            both = [v for v in NAMES if v in opts[text] and v in opts[mate] and (mate not in settled or v == pick[mate])]
            if both:
                pick[text] = pick[mate] = both[0]
        if mate:
            settled.add(mate)
    try:
        own = json.loads((OUT / 'packs.json').read_text(encoding='utf-8'))
    except (OSError, ValueError):
        own = {'c': {}, 'packs': {}}
    for _, text, _ in lines:
        hit = opts[text].get(pick[text])
        b = piece(hit[2]) if hit else b''
        if b:
            got[text] = (hit[0], b)
        elif 'v' in own and (e := own['c'].get(key(text))) and not unfit(own['v'].get(key(text), 'h'), text):
            b = piece((OUT / own['packs'][e[0]].split('?')[0], e[1], e[2]))
            if b:
                got[text] = (own['v'].get(key(text), 'h'), b)
    return got


def pack(lines, got):
    packs, index, voice = {}, {}, {}
    for tag, text, _ in lines:
        if text not in got:
            continue
        v, data = got[text]
        n, name = 1, tag
        while len(packs.get(name, b'')) + len(data) > BIG and name in packs:
            n += 1
            name = f'{tag}-{n}'      # بلا نقطة: خدمة كلاودفلير ترفض التحديث كله إذا وجدت في اسم ملف أكثر من نقطة
        buf = packs.setdefault(name, bytearray())
        index[key(text)] = [name, len(buf), len(data)]
        buf.extend(data)
        if v != 'h':
            voice[key(text)] = v
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('pack-*.mp3'):
        if old.stem[5:] not in packs:
            old.unlink()
    for name, buf in packs.items():
        (OUT / f'pack-{name}.mp3').write_bytes(bytes(buf))
    ver = {n: hashlib.sha1(bytes(b)).hexdigest()[:8] for n, b in packs.items()}
    (OUT / 'packs.json').write_text(json.dumps({'packs': {n: f'pack-{n}.mp3?v={ver[n]}' for n in sorted(packs)}, 'c': index, 'v': voice},
                                               ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    return packs


def main():
    arg = lambda k: (sys.argv[sys.argv.index(k) + 1:] + [''])[0] if k in sys.argv else None
    bare = lambda t: re.sub('[\u064b-\u0652\u0640]', '', t)
    if arg('--find') is not None:
        want, seen = bare(arg('--find')), set()
        for v, t, _ in recorded():
            if want in bare(t) and (v, t) not in seen:
                seen.add((v, t))
                print(f'{NAMES[v]}\t{t}')
        return
    lines = collect()
    got = gather(lines)
    left = [(g, t) for g, t, _ in lines if t not in got]
    if arg('--left') is not None:
        print('\n'.join(f'{g}\t{t}' for g, t in left if not arg('--left') or g == arg('--left')))
        return
    if arg('--hear') is not None:
        CACHE.mkdir(parents=True, exist_ok=True)
        rows = []
        for t, (v, b) in got.items():
            p = CACHE / f'{v}-{hashlib.sha1(t.encode()).hexdigest()[:12]}.mp3'
            p.write_bytes(b)
            rows.append([t, str(p)])
        Path(arg('--hear')).write_text(json.dumps(rows, ensure_ascii=False), encoding='utf-8')
        print(f'{len(rows)} مقطعًا في القائمة')
        return
    packs = pack(lines, got)
    who = {v: sum(x[0] == v for x in got.values()) for v in NAMES}
    print(f"{len(got)} سطرًا من {len(lines)} له تسجيل ({'، '.join(f'{NAMES[v]} {n}' for v, n in who.items() if n)})، في {len(packs)} حزمة، "
          f'{sum(map(len, packs.values())) / 1e6:.2f} ميغابايت')
    n = {}
    for g, t, _ in lines:
        a = n.setdefault(g.split('-')[0] + ('-' + g[2] if g[0] in 'ws' and '-' in g else ''), [0, 0])
        a[0] += t in got
        a[1] += 1
    print('  ' + '  '.join(f'{k} {a}/{b}' for k, (a, b) in sorted(n.items())))


if __name__ == '__main__':
    main()
