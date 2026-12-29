#!/usr/bin/env python3
"""أصوات «روبو يشرح الإملاء» (robo-imla.html): يجمع كل سطر يقوله البرنامج، ويسجّل ما ليس له مقطع من أزور، ثم يحزم المقاطع كلها
في robo-imla/voices/ (pack-<الاسم>.mp3 و packs.json).

الصوت الذي اختارته الأم: براين (en-US-BrianMultilingualNeural داخل ‎<lang xml:lang='ar-SA'>‎)، وهو صوت روبو في برامج «روبو يشرح».
ما يُقال: شرح روبو، والكلمات، والجمل فقط (لا تعليمات ولا مديح)؛ وتجمعه الأداة tools/imla-check.js من ملفات src/imla/js، فلا يُكتب سطر هنا.

كلمة سُجّلت لبراين في برنامج آخر من برامج روبو (BORROW) يُؤخذ مقطعها من حزمة ذلك البرنامج، فلا يُسجّل النص نفسه مرتين.
الكلمات التي لها نطق خاص في tools/brian_sounds.py، والأسطر التي أصلحها السمع في tools/brian-lines.json؛ واسم المقطع sha1 من
العلامة (bs.tag) ثم النص، فإذا تغيّرت طريقة إرسال السطر سُجّل من جديد.

لا يُرفع إلى GitHub إلا الحزم. المقاطع المفردة في ‎.voice-cache/imla/‎ (غير مرفوع)، وفي جلسة جديدة تُستخرج من الحزم أولًا.
الحزم صغيرة حتى يفتح الدرس بسرعة على الجوال: l-<محطة> شرحها، و s-<محطة> جملها، و w-<باب> كلماته، و why أسباب التصحيح.
packs.json: ‎{packs: {name: 'pack-x.mp3?v=hash'}, c: {'r' + fnv(النص): [pack, start, length]}, t: {key: tag}, done: لا سطر بلا مقطع}‎.

الاستعمال:
  python3 tools/imla-voices.py                                  يقول ما الناقص، ويحزم الموجود
  AZURE_SPEECH_KEY=dummy python3 tools/imla-voices.py --record [--limit حروف] [--back]
                                                                يسجّل الناقص ثم يحزم (‎--back‎: من الآخر إلى الأول، بجانب تشغيل ثانٍ من الأول)
  python3 tools/imla-voices.py --hear out.json                  قائمة [[النص، المقطع]، ...] لأداة السمع tools/arabic-ear/
"""
import hashlib
import json
import re
import statistics
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import brian_sounds as bs  # noqa: E402
import voice_batch as vb  # noqa: E402

OUT = ROOT / 'robo-imla/voices'
CACHE = ROOT / '.voice-cache/imla'
BORROW = ('science-3-explain', 'we-can-3-explain', 'we-can-3-explain-2')
KBPS, LUFS = 48, -14.5
LINES, CHARS = 20, 900          # طلب واحد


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


def key(text):
    return 'r' + fnv36(text)


def clip(text):
    return CACHE / f'{sha(bs.tag(text) + text)}.mp3'


def collect():
    """[(الحزمة، النص)]: كل سطر مرة واحدة، من imla-check.js الذي يفحص المحتوى أيضًا."""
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
    return [(x['tag'], x['text']) for x in rows]


def is_mp3(b):
    return len(b) > 3 and (b[:3] == b'ID3' or (b[0] == 0xFF and b[1] & 0xE0 == 0xE0))


def take_from(folder, lines, tagged):
    """يستخرج من حزم مجلدٍ المقاطعَ التي ليست في هذه الجلسة؛ tagged: اسم خانة العلامات في packs.json، أو None إذا لم تُحفظ فيه."""
    try:
        idx = json.loads((folder / 'packs.json').read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return 0
    tags, data, got = idx.get(tagged) or {}, {}, 0
    if isinstance(tags, list):
        tags = {k: 'g:' for k in tags}
    for _, text in lines:
        dest, e = clip(text), idx['c'].get(key(text))
        if dest.exists() or not e or (idx.get(tagged) is not None and tags.get(key(text), '') != bs.tag(text)):
            continue
        if idx.get(tagged) is None and bs.tag(text):    # لا يُعرف كيف سُجّل
            continue
        if e[0] not in data:
            p = folder / idx['packs'][e[0]].split('?')[0]
            data[e[0]] = p.read_bytes() if p.exists() else b''
        piece = data[e[0]][e[1]:e[1] + e[2]]
        if len(piece) == e[2] and is_mp3(piece):
            CACHE.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(piece)
            got += 1
    return got


def letters(text):
    return len(re.findall('[\u0621-\u064a\u0660-\u0669\\d]', text))


def seconds(path):
    return path.stat().st_size * 8 / (KBPS * 1000)


def odd_clips(texts):
    """مقاطع أطول أو أقصر بكثير مما تحتاجه حروفها، بالقياس إلى غيرها."""
    have = [t for t in texts if clip(t).exists() and letters(t) >= 8]
    if len(have) < 20:
        return []
    rates = {t: seconds(clip(t)) / letters(t) for t in have}
    mid = statistics.median(rates.values())
    return [t for t, r in rates.items() if r > mid * 2.1 or r < mid * 0.45]


def record_missing(lines, limit, back):
    texts = [t for _, t in lines]
    bad = sorted({w for t in texts for w in bs.unknown(t)})
    if bad:
        sys.exit('كلمات لا تعرف tools/brian_sounds.py كيف تُقال: ' + ' '.join(bad))
    todo = [t for t in texts if not clip(t).exists()]
    if not todo:
        return
    kr, t0, done = vb.gv.credentials(), time.time(), 0
    print(f'يُسجَّل {len(todo)} سطرًا ({sum(len(bs.ssml(t)) for t in todo)} حرفًا) بصوت {vb.BRIAN}', flush=True)
    save = lambda t, pcm: vb.level(pcm, clip(t), LUFS, KBPS)
    B = vb.batches([(t, bs.ssml(t)) for t in todo], LINES, CHARS)
    for batch in reversed(B) if back else B:
        batch = [x for x in batch if not clip(x[0]).exists()]    # تشغيل ثانٍ يأتي من الطرف الآخر
        if not batch:
            continue
        if limit and vb.usage() > limit:
            print('توقّف عند الحد المطلوب')
            break
        vb.record(batch, vb.BRIAN, save, kr)
        done += len(batch)
        print(f'  {done}/{len(todo)}  {vb.usage()} حرفًا  {time.time() - t0:.0f} ث', flush=True)
    odd = [t for t in odd_clips(texts) if t in set(todo)]
    for t in odd:
        vb.record([(t, bs.ssml(t))], vb.BRIAN, save, kr)
    for t in odd_clips(texts):
        print(f'  طوله غريب ({seconds(clip(t)):.1f} ث): {t[:70]}')


def pack(lines):
    packs, index, tags, missing = {}, {}, {}, []
    for name, text in lines:
        path = clip(text)
        if not path.exists():
            missing.append((name, text))
            continue
        data, buf = path.read_bytes(), packs.setdefault(name, bytearray())
        index[key(text)] = [name, len(buf), len(data)]
        buf.extend(data)
        if bs.tag(text):
            tags[key(text)] = bs.tag(text)
    if packs:
        OUT.mkdir(parents=True, exist_ok=True)
        for old in OUT.glob('pack-*.mp3'):
            if old.stem[5:] not in packs:
                old.unlink()
        for name, buf in packs.items():
            (OUT / f'pack-{name}.mp3').write_bytes(bytes(buf))
        ver = {n: hashlib.sha1(bytes(b)).hexdigest()[:8] for n, b in packs.items()}
        (OUT / 'packs.json').write_text(json.dumps({'packs': {n: f'pack-{n}.mp3?v={ver[n]}' for n in sorted(packs)}, 'c': index, 't': tags,
                                                    'done': not missing}, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    return packs, missing


def main():
    if not vb.gv.FFMPEG:
        sys.exit('يحتاج إلى ffmpeg')
    lines = collect()
    got = take_from(OUT, lines, 't')
    if got:
        print(f'أُخذ {got} مقطعًا من حزم البرنامج نفسه')
    for name, tagged in zip(BORROW, ('g', None, 't')):
        n = take_from(ROOT / name / 'voices', lines, tagged)
        if n:
            print(f'أُخذ {n} مقطعًا من {name}')
    if '--hear' in sys.argv:
        have = [[t, str(clip(t))] for _, t in lines if clip(t).exists()]
        Path(sys.argv[sys.argv.index('--hear') + 1]).write_text(json.dumps(have, ensure_ascii=False), encoding='utf-8')
        print(f'{len(have)} مقطعًا في القائمة')
        return
    if '--record' in sys.argv:
        record_missing(lines, int(sys.argv[sys.argv.index('--limit') + 1]) if '--limit' in sys.argv else 0, '--back' in sys.argv)
    packs, missing = pack(lines)
    left = {}
    for name, _ in missing:
        left[name] = left.get(name, 0) + 1
    print(f'{len(lines)} سطرًا في {len(packs)} حزمة، {sum(map(len, packs.values())) / 1e6:.2f} ميغابايت؛ '
          f'بلا مقطع: {len(missing)} سطرًا ({sum(len(t) for _, t in missing)} حرفًا)')
    if left:
        print('  ' + ' '.join(f'{k}:{v}' for k, v in left.items()))


if __name__ == '__main__':
    main()
