#!/usr/bin/env python3
"""فحص مستقل لبنك أفعال «فعلول»: يصرّف كل فعل بمكتبة libqutrub ويقارن الماضي والمضارع والأمر، ويكتب صور الضمائر
في tools/verbs-pronouns.json ليقارن بها tools/verbs-check.js ما تصنعه الصفحة (PRON في src/verbs/js/rules.js).

  python3 -m venv <مجلد> && <مجلد>/bin/pip install libqutrub
  <مجلد>/bin/python3 -W ignore tools/verbs-qutrub.py
ما يختلف فيه البنك عن المكتبة عمدًا مكتوب في KNOWN: كلاهما صحيح، أو خطأ معروف في المكتبة.
"""
import json, os, re, sys, warnings
warnings.filterwarnings('ignore')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'src', 'verbs'))
import content
import libqutrub.conjugator as C
F, D, K, S, SH = '\u064e', '\u064f', '\u0650', '\u0652', '\u0651'
H = {D: 'ضمة', K: 'كسرة', F: 'فتحة'}; M = F + D + K + S + SH
# نَمْ وخَفْ: المكتبة تكسر النون والخاء خطأً. ومُرْ في أول الكلام أفصح من اُؤْمُرْ
KNOWN = {'نَمْ': 'نِمْ', 'خَفْ': 'خِفْ', 'مُرْ': 'اُؤْمُرْ'}


def norm(w):
    w = re.sub('([%s])%s' % (F + D + K, SH), SH + r'\1', w.replace('\u0671', 'ا'))
    w = re.sub(F + '(?=[اى])', '', w); w = re.sub('([وي])' + S + '(?=[\u0621-\u064a])', r'\1' + S, w)
    w = re.sub(D + '(?=و(?![%s]))' % M, '', w); return re.sub(K + '(?=ي(?![%s]))' % M, '', w)


V = content.load(); bad = 0; out = {}
PAST = ['أنا', 'نحن', 'أنت', 'أنتِ', 'أنتم', 'هي', 'هم']
for v in V:
    L = re.findall('[\u0621-\u064a][\u064b-\u0652]*', v['m']); mid = [x for x in L[-2] if x in F + D + K]
    h = H[mid[0]] if mid else {'و': 'ضمة', 'ي': 'كسرة', 'ا': 'فتحة'}[L[-2][0]]
    d = C.conjugate(v['p'], h, True, display_format='DICT'); P, N, A = d['الماضي المعلوم'], d['المضارع المعلوم'], d['الأمر']
    for mine, his in ((v['p'], P['هو']), (v['m'], N['هو']), (v['a'], A['أنت'])):
        if norm(mine) != norm(his) and KNOWN.get(mine) != his:
            z = L[-1][0]        # المضعّف: مُدَّ واُمْدُدْ صحيحتان
            if v['k'] == 'mud' and mine == v['a'] and his.endswith(z + S): continue
            bad += 1; print('✘', mine, 'والمكتبة:', his)
    p = [P[k] for k in PAST]; p[4] = p[4] + S if p[4].endswith('م') else p[4]
    if v['p'] == 'شَمَّ': p = [re.sub('^شَمَمْ', 'شَمِمْ', x) for x in p]          # من شَمِمَ
    p = [re.sub('ت' + S + 'ت', 'ت' + SH, x) for x in p]                                # سَكَتُّ بالإدغام
    if v['a'] == 'مُرْ': A = {'أنتِ': 'مُرِي', 'أنتم': 'مُرُوا'}
    out[v['p']] = [p, [N[k] for k in PAST], [A['أنتِ'], A['أنتم']]]
json.dump(out, open(os.path.join(ROOT, 'tools', 'verbs-pronouns.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(V), 'فعلًا،', bad, 'اختلاف'); sys.exit(1 if bad else 0)
