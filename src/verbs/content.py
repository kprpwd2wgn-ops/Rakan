#!/usr/bin/env python3
"""بنك أفعال «فعلول»: يقرأ content/verbs.txt، ويفحصه، ويعطيه للصفحة.

كل فعل يخرج هكذا: {i رقمه، k نوعه، l مستواه، p الماضي، m المضارع، a الأمر، sp sm sa الجمل الثلاث، x حركة وسط أخرى في المعاجم، b وهي صحيحة بالمعنى نفسه}
  python3 src/verbs/content.py            يفحص ويعدّ (و--show يعرض الجمل، و--json ملف يكتب البنك)
الأنواع (k): sal ثلاثي سالم، fa3 فعّل، faa فاعل، afa أفعل، taf تفعّل وتفاعل، wsl خماسي وسداسي بهمزة وصل، rub رباعي مجرد،
             ajw وسطه حرف علة، naq آخره حرف علة، mit أوله واو تسقط، hmz فيه همزة، mud آخره مشدد
"""
import os, re

HERE = os.path.dirname(os.path.abspath(__file__))
F, D, K, S, SH = '\u064e', '\u064f', '\u0650', '\u0652', '\u0651'
HAR = F + D + K + S + SH + '\u064b\u064c\u064d\u0670'
KINDS = {'sal', 'fa3', 'faa', 'afa', 'taf', 'wsl', 'rub', 'ajw', 'naq', 'mit', 'hmz', 'mud'}
NAMES = {'خالد': 'خَالِدٌ', 'سعد': 'سَعْدٌ', 'فهد': 'فَهْدٌ', 'بدر': 'بَدْرٌ', 'سالم': 'سَالِمٌ', 'ناصر': 'نَاصِرٌ', 'أحمد': 'أَحْمَدُ', 'يوسف': 'يُوسُفُ', 'عمر': 'عُمَرُ', 'عصفور': 'عُصْفُورٌ'}
# أفعال لمضارعها حركة وسط أخرى في المعاجم (بالمعنى نفسه أو بمعنى آخر): لا تُعرض هذه الحركة خطأً أبدًا (من جدول الأفعال في libqutrub)
OTHER = {'كَتَبَ': K, 'رَسَمَ': K, 'دَرَسَ': K, 'طَبَخَ': F, 'كَنَسَ': K, 'عَبَرَ': K, 'صَبَرَ': D, 'قَطَفَ': D, 'رَبَطَ': D, 'لَمَسَ': D, 'قَلَبَ': D, 'سَبَقَ': D, 'شَدَّ': K, 'صَبَّ': F + K, 'حَلَّ': F + K, 'شَمَّ': D}
# وهذه الحركة الأخرى فيها صحيحة بالمعنى نفسه: لا يُسأل عن حركة وسطها
BOTH = {'طَبَخَ', 'كَنَسَ', 'قَطَفَ', 'رَبَطَ', 'لَمَسَ', 'سَبَقَ', 'شَمَّ'}
errors = []


def bare(t): return re.sub('[' + HAR + ']', '', t)


def vowelled(t, where):
    """كل كلمة مشكولة: كل حرف عليه حركته إلا حروف المد، وألف التنوين، وأل الشمسية"""
    for w in re.findall('[\u0621-\u0652\u0670]+', t):
        L = re.findall('[\u0621-\u064a][' + HAR + ']*', w)
        for i, x in enumerate(L):
            c, h = x[0], x[1:]
            if h or c in 'اىآ': continue
            prev = L[i - 1] if i else ''
            if c == 'و' and D in prev or c == 'ي' and K in prev: continue
            if c == 'ل' and i and L[i - 1][0] in 'ال' and i + 1 < len(L) and SH in L[i + 1]: continue     # اللام الشمسية
            if c == 'ل' and i == 0: errors.append(f'{where}: حرف بلا حركة في {w}'); continue
            errors.append(f'{where}: حرف بلا حركة في {w}')


def load():
    errors.clear(); out, kind, seen = [], None, {}
    for n, ln in enumerate(open(os.path.join(HERE, 'content', 'verbs.txt'), encoding='utf-8'), 1):
        ln = ln.strip()
        if not ln or ln[0] == '#': continue
        if ln[0] == '@':
            kind = ln[1:].strip()
            if kind not in KINDS: errors.append(f'سطر {n}: نوع غير معروف {kind}')
            continue
        P = [x.strip() for x in ln.split('|')]
        if len(P) not in (4, 5): errors.append(f'سطر {n}: عدد الخانات {len(P)}'); continue
        try: p, m, a = P[0].split()
        except ValueError: errors.append(f'سطر {n}: لا بد من ثلاثة أفعال'); continue
        if p in seen: errors.append(f'سطر {n}: {p} مكرر')
        seen[p] = n
        who = NAMES.get(P[2])
        if not who: errors.append(f'سطر {n}: اسم غير معروف {P[2]}'); continue
        r3, _, r2 = P[3].partition(' / '); r2 = r2 or r3
        if r2.startswith('ا'): errors.append(f'سطر {n}: بقية الجملة تبدأ بهمزة وصل: ينكسر سكون الأمر')
        tp, _, tm = (P[4] if len(P) == 5 else '').partition(' / ')
        if not tm: tp, tm = '', tp
        voc = who.replace('\u064c', D)
        v = {'i': len(out), 'k': kind, 'l': int(P[1]), 'p': p, 'm': m, 'a': a,
             'sp': f'{tp or "أَمْسِ"} {"ا" + p[2:] if p.startswith("ا" + K) else p} {who} {r3}.', 'sm': f'{tm or "الْآنَ"} {m} {who} {r3}.', 'sa': f'يَا {voc}، {a} {r2}!'}
        if p in OTHER: v['x'] = OTHER[p]
        if p in BOTH: v['b'] = 1
        for k in ('p', 'm', 'a', 'sp', 'sm', 'sa'): vowelled(v[k], f'سطر {n} ({k})')
        if m[0] != 'ي': errors.append(f'سطر {n}: المضارع لا يبدأ بالياء')
        out.append(v)
    return out


def said(V):
    """{الصيغة: جملة قالها حامد كاملة وفيها هذا الفعل} من content/heard.txt"""
    forms, out = [v[t] for v in V for t in 'pma'], {}
    for n, ln in enumerate(open(os.path.join(HERE, 'content', 'heard.txt'), encoding='utf-8'), 1):
        ln = ln.strip()
        if not ln or ln[0] == '#': continue
        f, _, s = (x.strip() for x in ln.partition('|'))
        where = f'heard.txt سطر {n}'
        if forms.count(f) != 1: errors.append(f'{where}: {f} ليس في البنك، أو لصيغتين (مثل شَمَّ)')
        if f in out: errors.append(f'{where}: {f} مكرر')
        T = [w.strip('.،!؟:؛') for w in s.split()]
        if T.count(f) != 1: errors.append(f'{where}: {f} ليس في جملته مرة واحدة')
        elif s.split()[T.index(f)] != f and f[-1] != S: errors.append(f'{where}: {f} قبل وقفة، فلا تُسمع حركة آخره')
        if s[-1] not in '.!؟': errors.append(f'{where}: بلا علامة في آخره')
        vowelled(s, where); out[f] = s
    return out


if __name__ == '__main__':
    V = load(); H = said(V); import collections, sys
    print(len(V), 'فعلًا', dict(collections.Counter(v['k'] for v in V)), 'المستويات', dict(collections.Counter(v['l'] for v in V)), '| جمل تُسمع', len(H))
    if '--show' in sys.argv:
        for v in V: print(v['sp'], v['sm'], v['sa'])
    if '--json' in sys.argv: __import__('json').dump(V, open(sys.argv[sys.argv.index('--json') + 1], 'w', encoding='utf-8'), ensure_ascii=False)
    if errors: print('\n'.join(errors)); sys.exit(1)
    print('لا أخطاء')
