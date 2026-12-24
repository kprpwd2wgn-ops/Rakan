#!/usr/bin/env python3
"""محتوى «قافلة النور»: يقرأ content/c01.txt … c12.txt (الرحلات) وs1.txt … s3.txt (الصحابة) وh.txt (كلام هدى في البداية) ويفحصها ويجهّزها للصفحة وللتسجيل.

    python3 src/noor/content.py          فحص، وعدد الأسطر والحروف
    python3 src/noor/content.py --words  الكلمات المنطوقة التي لا حركة على آخرها (للمراجعة)

صيغة الأسطر (كل سطر عنصر):
    @@ id | العنوان | …                 رحلة، أو بطاقة صحابي
    مفتاح: قيمة                          بيانات الرحلة أو البطاقة
    == id | story|game|final | العنوان | رسمة      محطة في رحلة
    @ مشهد:وقت +شيء ~أثر   أو  @ map:بدر 2   أو  @ land:مكة,المدينة      المشهد من هنا فما بعده
    > سطر الراوي (حامد)                  h> سطر هدى الهدهدة (زارية)؛ كلاهما مشكول كله
    % كتاب رقم | عبارة من النص          مصدر السطر الذي قبله
    ?? توقّع | الصحيح | خطأ | خطأ        سؤال «ماذا تتوقع؟» قبل أن تكشف الأسطر التالية الجواب
    ? سؤال | الصحيح | خطأ | خطأ = السبب     ومعه ?tf ?num ?order ?match ?place ?word (انظر question())
    !v سورة:آية [| أول المقتطف | آخره]     آية تُعرض ولا تُقال
{كلمة|معناها} كلمة لها شرح؛ وﷺ و(ر) و(رها) و(رهما) و(رهم) تُقال كاملة.
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
HAR = 'ًٌٍَُِّْٰ'
AR = r'ء-غف-ي'
SAY = {'ﷺ': 'صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ', '(رهما)': 'رَضِيَ اللَّهُ عَنْهُمَا', '(رهم)': 'رَضِيَ اللَّهُ عَنْهُمْ', '(رها)': 'رَضِيَ اللَّهُ عَنْهَا', '(ر)': 'رَضِيَ اللَّهُ عَنْهُ'}
BOOKS = 'buk mus tirmidhi abudawud nasai ibnmajah hisham saad ahmad hakim dalail istiab usd siyar zad isaba fath quran'.split()
# رقم مسلم في ملف المراجع ← الرقم المعروف (ترقيم محمد فؤاد عبد الباقي)
MUS = {117: 17, 321: 121, 584: 249, 952: 274, 1864: 799, 1885: 810, 1948: 842, 2374: 1028, 2951: 1218, 3059: 1266, 3647: 1468, 4098: 715, 4134: 1610, 4521: 1731, 4588: 1763, 4609: 1774,
       4612: 1775, 4615: 1776, 4621: 1779, 4622: 1780, 4624: 1780, 4640: 1788, 4642: 1790, 4678: 1807, 4680: 1809, 4807: 1856, 4808: 1856, 4915: 1901, 5290: 2029, 5358: 2053, 5362: 2055, 5616: 2146, 5947: 706,
       6169: 2381, 6209: 2401, 6217: 2404, 6222: 2405, 6223: 2406, 6238: 1748, 6278: 2435, 6322: 2144, 6353: 2470, 6378: 2482, 6395: 2490, 6396: 2491, 6404: 2496, 6410: 2502, 6466: 2531, 7017: 2769}
errors = []


def bad(where, text):
    errors.append(f'{where}: {text}')


def names(js, pat):
    return set(re.findall(pat, (HERE / 'js' / js).read_text(encoding='utf-8'), re.M))


SETS = names('scenes.js', r'^SETS\.(\w+) = ')
OBJS = names('obj.js', r'^    (\w+): [\'"`]')
FIELDS = names('maps.js', r'^F\.(\w+) = ')
TIMES = names('paint.js', r'^  (\w+): \{ sky')
LANDS = set(re.findall(r'(\w+): \[\d', re.search(r'const LAND = \{.*?\n\}?;?', (HERE / 'js/maps.js').read_text(encoding='utf-8'), re.S).group(0)))
QURAN = json.loads((HERE / 'quran.json').read_text(encoding='utf-8')) if (HERE / 'quran.json').exists() else {}


def view(where, v):
    if v.startswith('map:'):
        m = re.fullmatch(r'map:(\w+) (\d)((?: ~\w+)*)', v)
        if not m or m.group(1) not in FIELDS:
            bad(where, 'خريطة غير معروفة ' + v)
        return v
    if v.startswith('land:'):
        for k in re.split(r'[,+]', v[5:].split(' ')[0]):
            if k not in LANDS:
                bad(where, 'مكان غير معروف ' + k)
        return v
    head, *more = v.split()
    s, _, t = head.partition(':')
    if s not in SETS:
        bad(where, 'مشهد غير معروف ' + s)
    if t and t not in TIMES:
        bad(where, 'وقت غير معروف ' + t)
    for x in more:
        if x[0] == '+' and x[1:] not in OBJS:
            bad(where, 'شيء غير مرسوم ' + x)
        if x[0] == '~' and x[1:] not in ('rain', 'wind', 'dust', 'light', 'spark'):
            bad(where, 'أثر غير معروف ' + x)
        if x[0] not in '+~':
            bad(where, 'مشهد غير مفهوم ' + v)
    return v


def icon(where, n):
    if n not in OBJS:
        bad(where, 'رسمة غير موجودة ' + n)
    return n


def spoken(where, text):
    """يفحص أن السطر المنطوق مشكول كله وبلا أرقام."""
    t = re.sub(r'\{([^|}]*)\|[^}]*\}', r'\1', text)
    for k in SAY:
        t = t.replace(k, ' ')
    if re.search(r'[0-9٠-٩A-Za-z]', t):
        bad(where, 'رقم أو حرف أجنبي في سطر منطوق: ' + t[:60])
    for w in re.findall(rf'[{AR}{HAR}]+', t):
        if not re.search(f'[{HAR}]', w):
            bad(where, 'كلمة بلا تشكيل: ' + w)
    if t.count('«') != t.count('»') or t.count('(') != t.count(')'):
        bad(where, 'قوس ناقص: ' + t[:60])
    return text.strip()


def speech(text):
    """ما يُرسل إلى أزور من سطر منطوق."""
    t = re.sub(r'\{([^|}]*)\|[^}]*\}', r'\1', text)
    for k, v in SAY.items():
        t = t.replace(k, v)
    t = re.sub(r'\((.*?)\)', r'، \1', t)
    t = t.replace('«', '').replace('»', '').replace('…', '،').replace('...', '،')
    return re.sub(r'\s+', ' ', re.sub(r'\s+([،.:؟!؛])', r'\1', t)).replace('.،', '،').strip()


def source(where, line):
    p = [x.strip() for x in line.split('|')]
    b, _, ref = p[0].partition(' ')
    if b not in BOOKS:
        bad(where, 'كتاب مجهول ' + b)
    if len(p) < 2 or not p[1]:
        bad(where, 'مصدر بلا عبارة')
    if b == 'mus':
        if int(ref) not in MUS:
            bad(where, f'رقم مسلم {ref} غير محوّل')
        ref = str(MUS.get(int(ref), ref))
    return b + ' ' + ref.strip()


def question(where, line):
    m = re.match(r'\?(tf|num|order|match|place|word)?\s+(.*)', line)
    kind, rest = m.group(1) or 'q', m.group(2)
    if ' = ' not in rest:
        bad(where, 'سؤال بلا سبب')
        return None
    body, why = rest.rsplit(' = ', 1)
    p = [x.strip() for x in body.split('|')]
    q = {'k': kind, 'q': p[0], 'r': spoken(where, why)}
    if kind == 'q':
        q['o'] = p[1:]
        if len(p) not in (4, 5) or len(set(p[1:])) != len(p) - 1:
            bad(where, 'اختيارات ناقصة أو مكررة')
    elif kind == 'tf':
        if p[1:] not in (['صح'], ['خطأ']):
            bad(where, 'صح أم خطأ؟')
        q['y'] = int(p[1] == 'صح')
    elif kind == 'num':
        q['a'], q['min'], q['max'], q['step'] = (int(x) for x in p[1:5])
        q['u'] = p[5]
        if not q['min'] <= q['a'] <= q['max'] or (q['a'] - q['min']) % q['step']:
            bad(where, 'الرقم لا يوصل إليه')
    elif kind == 'order':
        q['o'] = p[1:]
        if len(p) < 4:
            bad(where, 'ترتيب قصير')
    elif kind == 'match':
        q['o'] = [[y.strip() for y in x.split('~')] for x in p[1:]]
        if len(q['o']) < 3 or any(len(x) != 2 for x in q['o']):
            bad(where, 'توصيل ناقص')
    elif kind == 'place':
        q['v'] = view(where, p[1])
        z = p[2]
        if re.fullmatch(r'[\d,;]+', z):
            q['z'] = [[int(n) for n in one.split(',')] for one in z.split(';')]
        elif z in LANDS:
            q['at'] = z
        else:
            bad(where, 'مكان غير معروف ' + z)
    elif kind == 'word':
        q['a'], q['x'] = p[1], p[2].replace(' ', '')
    return q


def verse(where, line):
    p = [x.strip() for x in line.split('|')]
    m = re.fullmatch(r'(\d+):(\d+)(?:-(\d+))?', p[0])
    s, a, b = int(m.group(1)), int(m.group(2)), int(m.group(3) or m.group(2))
    if QURAN and any(f'{s}:{i}' not in QURAN['v'] for i in range(a, b + 1)):
        bad(where, 'آية غير مجهزة (شغّل --quran) ' + p[0])
        return {'k': 'aya', 't': [], 'ref': p[0]}
    parts = [[QURAN['v'][f'{s}:{i}'], i] for i in range(a, b + 1)] if QURAN else []
    out = {'k': 'aya', 's': QURAN['s'].get(str(s), '') if QURAN else '', 't': parts}
    if len(p) == 3 and parts:
        bare = lambda x: re.sub(r'[^\u0621-\u064a]', '', x.replace('ٱ', 'ا').replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي'))
        W = parts[0][0].split()
        A, B = p[1].split(), p[2].split()
        i = next((k for k in range(len(W)) if [bare(w) for w in W[k:k + len(A)]] == [bare(w) for w in A]), None)
        j = next((k for k in range(len(W) - 1, -1, -1) if [bare(w) for w in W[k - len(B) + 1:k + 1]] == [bare(w) for w in B]), None)
        if i is None or j is None or j < i:
            bad(where, f'مقتطف الآية غير موجود {p}')
        else:
            out['t'] = [[' '.join(W[i:j + 1]), a]]
            out['cut'] = [int(i > 0), int(j < len(W) - 1)]
    return out


def items(where, lines):
    """أسطر محطة أو بطاقة ← قائمة عناصر."""
    out, last, v = [], None, None
    for no, l in lines:
        w = f'{where}:{no}'
        if l.startswith('@ '):
            v = view(w, l[2:].strip())
            continue
        if l.startswith('% '):
            if last is None:
                bad(w, 'مصدر بلا سطر قبله')
            else:
                r = source(w, l[2:])
                if r not in last.setdefault('src', []):
                    last['src'].append(r)
            continue
        if l.startswith('!v '):
            it = verse(w, l[3:])
        elif l.startswith('> '):
            it = last = {'k': 'n', 't': spoken(w, l[2:])}
        elif l.startswith('h> '):
            it = last = {'k': 'h', 't': spoken(w, l[3:])}
        elif l.startswith('??'):
            p = [x.strip() for x in l[2:].split('|')]
            if len(p) not in (3, 4) or len(set(p[1:])) != len(p) - 1:
                bad(w, 'توقّع ناقص')
            it = {'k': 'p', 'q': p[0], 'o': p[1:]}
        elif l.startswith('?'):
            it = last = question(w, l)
        else:
            bad(w, 'سطر غير مفهوم: ' + l[:50])
            continue
        if it is None:
            continue
        if v:
            it['v'], v = v, None
        out.append(it)
    return out


def blocks(path):
    head, cur, out = None, None, []
    for no, raw in enumerate(path.read_text(encoding='utf-8').split('\n'), 1):
        l = raw.rstrip()
        if not l:
            continue
        if l.startswith('## '):
            out.append(('##', no, l[3:], None))
        elif l.startswith('@@ '):
            cur = []
            out.append(('@@', no, l[3:], cur))
        else:
            cur.append((no, l))
    return out


KEYS = {'year', 'where', 'scene', 'map', 'hook', 'facts', 'medal', 'treasure', 'letter', 'lesson', 'game', 'heroes', 'trait', 'mission', 'clues'}


def split_head(lines):
    meta, body = {}, []
    for no, l in lines:
        m = re.match(r'(\w+): (.*)', l)
        if m and m.group(1) in KEYS and not body:
            meta[m.group(1)] = m.group(2).strip()
        else:
            body.append((no, l))
    return meta, body


def load():
    errors.clear()
    chapters, groups, heroes = [], [], []
    for f in sorted((HERE / 'content').glob('c*.txt')):
        for kind, no, head, lines in blocks(f):
            w = f.name
            i, t, sub = [x.strip() for x in head.split('|')]
            m, body = split_head(lines)
            ch = {'id': i, 't': t, 'sub': sub, 'year': m['year'], 'where': m['where'], 'v': view(w, m['scene']), 'map': view(w, m['map']), 'hook': m['hook'], 'lesson': m['lesson'], 'letter': m['letter'], 'game': m['game'],
                  'facts': [[y.strip() for y in x.split('~')] for x in m['facts'].split('|')], 'heroes': m['heroes'].split(','), 'st': []}
            a = [x.strip() for x in m['medal'].split('|')]
            ch['medal'] = [a[0], icon(w, a[1])]
            a = [x.strip() for x in m['treasure'].split('|')]
            ch['treasure'] = [a[0], icon(w, a[1]), a[2]]
            cur = None
            for n, l in body:
                if l.startswith('== '):
                    p = [x.strip() for x in l[3:].split('|')]
                    if len(p) != 4 or p[1] not in ('story', 'game', 'final'):
                        bad(f'{w}:{n}', 'محطة غير مفهومة')
                    cur = {'id': p[0], 'k': p[1], 't': p[2], 'ic': icon(f'{w}:{n}', p[3]), 'L': []}
                    ch['st'].append(cur)
                else:
                    cur['L'].append((n, l))
            for s in ch['st']:
                s['b'] = items(w, s.pop('L'))
                if s['k'] == 'game' and s['id'] != ch['game']:
                    bad(w, 'لعبة المحطة ليست لعبة الرحلة ' + s['id'])
                if s['k'] == 'story' and not any(x['k'] in ('n', 'h') for x in s['b']):
                    bad(w, 'محطة بلا قصة ' + s['id'])
            if ch['st'][-1]['k'] != 'final' or len({s['id'] for s in ch['st']}) != len(ch['st']):
                bad(w, 'المحطات')
            chapters.append(ch)
    for f in sorted((HERE / 'content').glob('s*.txt')):
        for kind, no, head, lines in blocks(f):
            w = f'{f.name}:{no}'
            p = [x.strip() for x in head.split('|')]
            if kind == '##':
                groups.append({'id': p[0], 't': p[1], 'sub': p[2], 'ic': icon(w, p[3]), 'h': []})
                continue
            m, body = split_head(lines)
            if len(p) != 5:
                bad(w, 'رأس البطاقة')
            h = {'id': p[0], 't': p[1], 'ti': p[2], 'ic': icon(w, p[3]), 'trait': m['trait'], 'mission': m['mission'], 'clues': [x.strip() for x in m['clues'].split('|')]}
            b = items(f.name, body)
            if b and 'v' not in b[0]:
                b[0]['v'] = view(w, p[4])
            h['b'] = b
            if len(h['clues']) != 4:
                bad(w, 'التلميحات ليست أربعة')
            if sum(x['k'] == 'q' for x in b) != 2:
                bad(w, 'ليس فيها سؤالان')
            heroes.append(h)
            groups[-1]['h'].append(h['id'])
    huda = {}
    for kind, no, head, lines in blocks(HERE / 'content/h.txt'):
        huda[head.strip()] = items('h.txt', lines)
    ids = [h['id'] for h in heroes]
    if len(set(ids)) != len(ids):
        bad('الصحابة', 'رقم مكرر ' + str([x for x in ids if ids.count(x) > 1]))
    for ch in chapters:
        for h in ch['heroes']:
            if h not in ids:
                bad(ch['id'], 'صحابي بلا بطاقة ' + h)
    return {'ch': chapters, 'gr': groups, 'he': heroes, 'hu': huda}


def lines(data, stages=False):
    """[(الحزمة، المتكلم، النص)] كل ما يُقال، بترتيب الأهمية: أسطر الرحلات، ثم الصحابة، ثم أسباب الأسئلة (ومعها رقم المرحلة إذا طُلب)."""
    out, why = [('core', 'h', x['t']) for b in data['hu'].values() for x in b], []
    for ch in data['ch']:
        for s in ch['st']:
            for x in s['b']:
                if x['k'] in ('n', 'h'):
                    out.append((ch['id'], 'h' if x['k'] == 'h' else 'n', x['t']))
                elif 'r' in x:
                    why.append((ch['id'], 'n', x['r']))
    for g in data['gr']:
        for h in g['h']:
            for x in next(e for e in data['he'] if e['id'] == h)['b']:
                if x['k'] in ('n', 'h'):
                    out.append(('s-' + g['id'], 'h' if x['k'] == 'h' else 'n', x['t']))
                elif 'r' in x:
                    why.append(('s-' + g['id'], 'n', x['r']))
    return [(*x, 1 if x[0].startswith('s-') else 0) for x in out] + [(*x, 2) for x in why] if stages else out + why


def fetch_quran(path):
    """يأخذ من ملف القرآن الكامل (npm quran-json) الآيات المذكورة وحدها إلى quran.json."""
    Q = json.loads(Path(path).read_text(encoding='utf-8'))
    v, s = {}, {}
    for f in sorted((HERE / 'content').glob('*.txt')):
        for m in re.finditer(r'^!v (\d+):(\d+)(?:-(\d+))?', f.read_text(encoding='utf-8'), re.M):
            a, b, e = int(m.group(1)), int(m.group(2)), int(m.group(3) or m.group(2))
            s[str(a)] = Q[a - 1]['name']
            for i in range(b, e + 1):
                v[f'{a}:{i}'] = Q[a - 1]['verses'][i - 1]['text']
    (HERE / 'quran.json').write_text(json.dumps({'s': s, 'v': v}, ensure_ascii=False, indent=0) + '\n', encoding='utf-8')
    print(len(v), 'آية')


if __name__ == '__main__':
    if '--quran' in sys.argv:
        fetch_quran(sys.argv[sys.argv.index('--quran') + 1])
        QURAN = json.loads((HERE / 'quran.json').read_text(encoding='utf-8'))
    d = load()
    if errors:
        print('\n'.join(errors))
    L = lines(d)
    uniq = {(v, t) for _, v, t in L}
    print(len(d['ch']), 'رحلة،', sum(len(c['st']) for c in d['ch']), 'محطة،', len(d['he']), 'بطاقة،', sum(1 for c in d['ch'] for s in c['st'] for x in s['b'] if 'r' in x) + sum(1 for h in d['he'] for x in h['b'] if 'r' in x), 'سؤالًا،',
          sum(1 for c in d['ch'] for s in c['st'] for x in s['b'] if x['k'] == 'p'), 'توقّعًا')
    for who, name in (('n', 'حامد'), ('h', 'هدى')):
        S = [speech(t) for v, t in uniq if v == who]
        print(name, len(S), 'سطرًا،', sum(map(len, S)), 'حرفًا')
    st = [speech(t) for c, v, t in L[:sum(1 for c in d['ch'] for s in c['st'] for x in s['b'] if x['k'] in 'nh')]]
    print('أسطر الرحلات وحدها', len(st), sum(map(len, st)))
    if '--words' in sys.argv:
        seen = {}
        for _, _, t in L:
            for w in re.findall(rf'[{AR}{HAR}]+', speech(t)):
                if re.search(rf'[ءأؤإئب-غف-ه]$', w):
                    seen[w] = seen.get(w, 0) + 1
        print(' '.join(sorted(seen)))
    sys.exit(1 if errors else 0)
