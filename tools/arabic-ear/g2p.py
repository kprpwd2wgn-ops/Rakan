"""Fully vowelled Arabic text -> expected sounds, one list per word.

Tokens: consonants ' b t ^ j H x d * r z s $ S D T Z E g f q k l m n h w y G(hard g); short a i u; long A I U;
':' after a consonant = doubled. phones(text) gives for each word {'w': word, 'at': where it starts, 'full': [...], 'pause': [...] or
None, 'open': ...}; 'pause' is the reading at a stop, only where a stop is possible; 'open', on a word before hamzat al-wasl, is how the
two words sound with a tiny stop between them."""
import re, unicodedata

FATHA, DAMMA, KASRA, SUKUN, SHADDA = '\u064e', '\u064f', '\u0650', '\u0652', '\u0651'
AN, UN, IN, DAGGER = '\u064b', '\u064c', '\u064d', '\u0670'
MARKS = set('\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652\u0670')
CONS = {'ء': "'", 'أ': "'", 'إ': "'", 'ؤ': "'", 'ئ': "'", 'ب': 'b', 'ت': 't', 'ث': '^', 'ج': 'j', 'ح': 'H', 'خ': 'x', 'د': 'd',
        'ذ': '*', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': '$', 'ص': 'S', 'ض': 'D', 'ط': 'T', 'ظ': 'Z', 'ع': 'E', 'غ': 'g', 'ف': 'f',
        'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y', 'ة': 't'}
SUN = set('تثدذرزسشصضطظلن')
WORD = re.compile('[\u0621-\u063a\u0641-\u064a\u064b-\u0652\u0670]+')
STOP = re.compile(r'\s*(?:$|[.،؟!:؛…,?;»«()"\n–—-])')
# spellings whose long a is not written: bare spelling part -> vowelled spelling with a dagger alif
DAG = [(re.compile('هَذ(?=[َُِْا])'), 'هَٰذ'), (re.compile('ذَلِك'), 'ذَٰلِك'), (re.compile('لَكِن'), 'لَٰكِن'), (re.compile('هَؤُل'), 'هَٰؤُل'),
       (re.compile('هَكَذ'), 'هَٰكَذ'), (re.compile('أُولَئِك'), 'أُلَٰئِك'), (re.compile('إِلَه'), 'إِلَٰه'), (re.compile('الرَّحْمَن'), 'الرَّحْمَٰن')]


def bare(word):
    """The word without harakat, with every hamza-alif as a plain alif."""
    return re.sub('[أإآ]', 'ا', ''.join(c for c in unicodedata.normalize('NFC', word) if c not in MARKS))


def letters(word):
    """[(letter, shadda?, vowel mark or '')]"""
    out = []
    for ch in unicodedata.normalize('NFC', word):
        if ch in MARKS:
            if not out: continue
            if ch == SHADDA: out[-1][1] = True
            elif ch == DAGGER: out[-1][3] = True
            else: out[-1][2] = ch
        else:
            out.append([ch, False, '', False])
    return out


def word_phones(word, after_word, g_words=None):
    """(phones, starts_with_wasl). after_word: another word is said right before (no stop between them)."""
    for rx, rep in DAG:
        word = rx.sub(rep, word)
    L = letters(word); n = len(L); P = []; i = 0; wasl = False
    bare = ''.join(l[0] for l in L)
    def nxt(k): return L[k] if k < n else ['', False, '', False]
    # a prefix before a hamzat-wasl alif
    while i < n:
        c, sh, v, dg = L[i]
        if c == 'ا':
            prev = L[i - 1] if i else None
            nx = nxt(i + 1); nx2 = nxt(i + 2)
            first = i == 0
            is_al = nx[0] == 'ل' and (nx[2] in (SUKUN,) or (nx[2] == '' and nx2[1]) or nx[1] or (nx[2] == KASRA and nx2[0] == 'ا'))
            if first:
                wasl = True
                if not after_word:
                    if v in (FATHA, DAMMA, KASRA): vw = {FATHA: 'a', DAMMA: 'u', KASRA: 'i'}[v]
                    elif is_al: vw = 'a'
                    else:
                        third = nxt(i + 2)
                        vw = 'u' if (nx[2] == SUKUN and third[2] == DAMMA and not bare.startswith(('اسم', 'ابن', 'امش', 'اقض'))) else 'i'
                    P += ["'", vw]
                i += 1; continue
            pc, psh, pv, _ = prev
            if (i == 1 and pc in 'وفكبلأ' or i == 2 and L[0][0] in 'وف' and L[0][2] == FATHA and pc in 'بكل') and (pv == KASRA or (pv == FATHA and (nx[2] == SUKUN or (nx[2] == '' and nx2[1]) or nx[1] or (nx[0] == 'ل' and nx[2] == KASRA and nx2[0] == 'ا')))):
                i += 1; continue                      # wasl after a prefix: silent
            if pv == KASRA and pc == 'ل' and i >= 2:  # «الِاكْتِشَافِ»: the second wasl alif
                i += 1; continue
            if pv == AN: i += 1; continue             # the alif of the tanween
            if v == AN:                               # tanween written on the alif
                P += ['a', 'n']; i += 1; continue
            if pc == 'و' and i == n - 1 and pv in ('', SUKUN): i += 1; continue     # the alif after waw of the plural
            if pv == FATHA:
                if P and P[-1] == 'a': P[-1] = 'A'
                i += 1; continue
            if prev[3]: i += 1; continue
            P.append('A'); i += 1; continue
        if c == 'آ':
            P += ["'", 'A']; i += 1; continue
        if c == 'ى':
            if L[i - 1][2] == AN: i += 1; continue
            if v == AN: P += ['a', 'n']; i += 1; continue
            if P and P[-1] == 'a': P[-1] = 'A'
            else: P.append('A')
            i += 1; continue
        if c == 'و' and not sh and v in ('', SUKUN) and not dg and i and L[i - 1][2] == DAMMA:
            if P and P[-1] == 'u': P[-1] = 'U'
            i += 1; continue
        if c == 'ي' and not sh and v in ('', SUKUN) and not dg and i and (L[i - 1][2] == KASRA or (L[i - 1][0] == 'إ' and L[i - 1][2] == '')):
            if P and P[-1] == 'i': P[-1] = 'I'
            i += 1; continue
        if c == 'ل' and v == '' and not sh and nxt(i + 1)[1] and nxt(i + 1)[0] in SUN and (i and L[i - 1][0] in 'ال'):
            i += 1; continue                          # the silent lam before a sun letter
        p = CONS.get(c)
        if p is None: i += 1; continue
        P.append(p)
        if sh: P.append(':')
        if v == FATHA: P.append('a')
        elif v == DAMMA: P.append('u')
        elif v == KASRA: P.append('i')
        elif v == AN: P += ['a', 'n']
        elif v == UN: P += ['u', 'n']
        elif v == IN: P += ['i', 'n']
        elif v == '' and c == 'إ': P.append('i')
        if dg:
            if P[-1] == 'a': P[-1] = 'A'
            elif P[-1] != 'A': P.append('A')
        if bare.endswith('الله') or bare.endswith('لله'):
            if c == 'ل' and sh and P[-1] == 'a': P[-1] = 'A'
        i += 1
    # مِائَة
    s = ' '.join(P)
    if bare.startswith('مائ') or 'مائت' in bare: s = s.replace("m i A '", "m i '").replace("m A '", "m i '")
    return s.split(), wasl


def pausal(word, P):
    """The reading of the word at a stop."""
    L = letters(word); P = list(P)
    if len(L) < 2: return P          # a lone وَ
    last = L[-1]
    if last[0] in ('ا', 'ى') and (last[2] == AN or (len(L) > 1 and L[-2][2] == AN)):
        if len(L) > 1 and L[-2][0] == 'ة': return P[:-3] if P[-2:] == ['a', 'n'] else P
        return P[:-2] + ['A'] if P[-2:] == ['a', 'n'] else P
    if last[0] == 'ة':
        k = 1 + (1 if last[2] in (FATHA, DAMMA, KASRA) else 2 if last[2] in (AN, UN, IN) else 0)
        return P[:-k]
    if last[2] in (UN, IN): return P[:-2]
    if last[2] == AN: return P[:-2] + ['A']
    if last[2] in (FATHA, DAMMA, KASRA): return P[:-1]
    return P


def shorten(P):
    """A long vowel before a hamzat wasl is said short."""
    if P and P[-1] in 'AIU': return P[:-1] + [P[-1].lower()]
    return P


# names and foods from other languages: a long or a short vowel in them is not a mistake
LOAN = re.compile('سيدني|يزابيل|مارك|ستراليا|سوبرمارك|هاواي|ديربان|مايك|بيدروك|هونولولو|مايونيز|سباغيتي|بيتز|شوكولات|نوفمبر|ديسمبر|كتوبر|سبتمبر|بريل|'
                  'طوكيو|لندن|باريس|فريقيا|يفل|برلين|كاتشب|كاميرا|تلفاز|تلفزيون|ميكروفون|كروني|ساندويت|روبو|تراكتور|بيلي|بيت$|سوزان|كواك|لكتروني')


def also(word, P, paused):
    """Other right ways to say a word: they are not mistakes."""
    out, plain, last = [], bare(word), letters(word)[-1:]
    if P[-2:] == ['i', 'y']: out.append(P[:-2] + ['I'])                         # الْمَاضِيَ at a stop
    if P[-2:] == ['u', 'w']: out.append(P[:-2] + ['U'])                         # لِيَنْمُوَ at a stop
    if P[-3:] == ['i', 'y', ':']: out += [P[:-3] + ['I'], P[:-1]]               # صِحِّيٌّ at a stop
    if paused and P[-1:] == ['I']: out += [P[:-1] + ['i', 'y']]
    if paused and P[-1:] == ['y'] and P[-2:-1] in (['a'], ['A']): out.append(P + [':'])  # دُبَيْ
    if paused and P[-1:] == [':'] and P[-2] != 'y': out.append(P[:-1])                       # الصَّفِّ, أَوَدُّ
    if paused and len(P) > 2 and P[-1] in 'yw' and P[-2] not in ':aiuAIU': out.append(P[:-1] + ['I' if P[-1] == 'y' else 'U'])   # الْمَشْيُ, نَحْوَ
    for k in range(len(P) - 2):
        if P[k] == 'A' and P[k + 1] in 'yw' and P[k + 2] in 'aiuAIU': out.append(P[:k + 2] + [':'] + P[k + 2:])    # شَايٌ
    if paused and plain.endswith('ة') and P[-1:] == ['a']: out.append(P + ['h'])         # مَدْرَسَهْ, the older reading of ة at a stop
    if paused and plain.endswith('اة') and P[-1:] == ['A']: out += [P + ['h'], P[:-1] + ['a', 'h']]      # حَيَاهْ; before the h the nets hear the a short, a spectrogram shows it long
    if not paused and P[-3:] == ['i', 'y', 'a'] and plain.endswith('ي'): out.append(P[:-3] + ['I'])     # الثَّانِيَ عَشَرَ
    if not paused and P[-2:] == ['a', 'n'] and last and last[0][0] in 'اى': out.append(P[:-2] + ['A'])   # جِدًّا as before a stop
    for a, b in (('t', 'j'), ('d', 'j'), ('d', 't'), ('T', 't')):                # مَتْجَر، عُدْتُ: the first runs into the second
        for k in range(len(P) - 1):
            if P[k] == a and P[k + 1] == b: out.append(P[:k] + [b, ':'] + P[k + 2:])
    for k in range(len(P) - 1):
        if P[k] == 't' and P[k + 1] == 'b': out.append(P[:k] + ['d'] + P[k + 1:])            # يَتْبَعُ
    for k in range(len(P) - 1):
        if P[k] == 's' and 'T' in P[k + 1:k + 4]:                                             # السَّطْحِيَّة: the s turns heavy before a ṭ
            out.append(P[:k] + ['S'] + P[k + 1:])
    if 'iliktir' in ''.join(P): out.append(' '.join(P).replace('k t i r', 'k t r').split())   # إِلِكْتِرُونِيّ
    return out


def meet(a, b):
    """Two words said together, the end of the first run into the second (هَلْ لِ, بَطَلٍ نَشِيطٍ, مِنْ مَا, مِنْ بَعْدِ), or None."""
    if not a or not b or a[-1] in ':aiuAIU' or b[0] in ':aiuAIU':
        return None
    if a[-1] == b[0]: return a, [':'] + b[1:]
    if a[-1] == 'n' and b[0] in 'mlrwy' or a[-1] + b[0] in ('dt', 'td', 'tT', 'Tt', 'lr'): return a[:-1] + [b[0]], [':'] + b[1:]
    if a[-1] == 'n' and b[0] == 'b': return a[:-1] + ['m'], b
    return None


def phones(text):
    text = unicodedata.normalize('NFC', text).replace('\u0640', '')
    ms = list(WORD.finditer(text)); out = []; after = False
    for k, m in enumerate(ms):
        w = m.group(); stop = bool(STOP.match(text, m.end()))
        P, wasl = word_phones(w, after)
        if wasl and after and out:
            alone = word_phones(w, False)[0]     # said after a tiny stop, with its hamza
            out[-1]['open'] = (out[-1]['full'], pausal(w, alone) if stop else alone)
            out[-1]['long'] = out[-1]['full']        # said slowly, عَلَى الْ… keeps its long vowel
            out[-1]['full'] = shorten(out[-1]['full'])
        if not P: continue
        out.append({'w': w, 'full': P, 'pause': pausal(w, P) if stop else None, 'at': m.start()})
        after = not stop
    return out


if __name__ == '__main__':
    import sys
    for t in sys.argv[1:] or ['هَذَا الْقَلَمُ لِسَارَةَ.', 'السَّاعَةُ الْآنَ الثَّامِنَةُ.', 'وَقْتُ الِاكْتِشَافِ: مَاذَا تَظُنُّ؟', 'فِي الْبَيْتِ كِتَابًا.', 'اِقْرَأْ وَاكْتُبْ بِاسْمِ اللَّهِ، ذَلِكَ الْكِتَابُ لَهُ.',
                              'أُولَئِكَ هَؤُلَاءِ لَكِنَّهُ مِائَةُ رِيَالٍ', 'ذَهَبُوا إِلَى الْمَدْرَسَةِ مَسَاءً.', 'اللُّغَةُ الْإِنْجِلِيزِيَّةُ', 'مُسْتَشْفًى كَبِيرٌ', 'وَاسِعٌ وَالِدِي وَالْوَلَدُ وَاقْرَأْ', 'اللَّيْلُ وَالنَّهَارُ لِلَّهِ', 'اللَّذَانِ الَّذِي الَّتِي', 'إِيه آيْ أُو', 'رَأَى سَيَّارَةً']:
        print(t); print('   ', ' | '.join(''.join(x['full']) + ('  /' + ''.join(x['pause']) if x['pause'] is not None else '') for x in phones(t)))
