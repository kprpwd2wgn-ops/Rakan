"""The lessons of «روبو يشرح We Can! 3» (we-can-3-explain.html), written as plain text in src/wecan/content/*.txt.

Used by src/build.py (wecan), which puts the parsed book into the page, and by tools/wecan-voices.py, which lists
every line the page can say. One line is one scene; a few blocks (tab, chant) span several lines.

  # comment
  @unit N | English title | Arabic title | emoji | colour
  @lesson kind | English title | Arabic title | book pages
  > Arabic                                   Robo explains: a rule, a meaning, how letters sound, a tip; never a
                                             page pointer, an announcement, an instruction or praise (she asked)
  t English | Arabic                         a title card
  w English | Arabic | picture | Arabic      a word card: Ollie says it, Robo its meaning, Ollie again, then a tip
  s [Who] English | Arabic | Arabic          a sentence: Ollie says it, Robo its meaning, then a note
  you English | English hint | Arabic | answer pattern
                                             your turn: Ollie asks, Robo says what it means, the child answers into the
                                             microphone and the page corrects him (see the answer patterns below)
  tab Arabic title / r English | Arabic / end           a table, each row said in English then Arabic
  chant English title | Arabic title / l English | Arabic / end   a chant: line by line, then read along
  snd letters | Arabic | word word ...        a letter team: how it sounds, then its words
  adv English | Arabic | Arabic               Advice Time
  act English | Arabic | picture              act it out
  qp word | wrong, wrong                      hear a word, pick its picture
  qm word | wrong; wrong                      pick the Arabic meaning (wrong ones taken from the unit if not given)
  qg English with [answer] | wrong, wrong     pick the missing word
  qo English                                  put the words in order
  qk word                                     spell the word with letter tiles
  ql w[or]d | wrong, wrong                    pick the missing letters
  qt English | T or F | Arabic                true or false, then why
  qa English | right | wrong | wrong          pick the right reply

An answer pattern (or, without one, the hint) says what a right answer looks like: alternatives split by « / »;
in each, ____ is the child's own words (one to five, up to twelve at the end), * any words, (words) may be left out, and
a/an is either word; (a!) is a word the microphone may miss, always shown. «My name's ____. / I'm ____.» takes «My name is
Ali», and «my name Ali» is shown corrected: «My name's Ali.» What he puts in a ____ is looked at too (mendGap and mayFill
in mic.js): a sure mistake is put right in place («I go to park», asked about last week, is shown «I went to the park.»),
and words that are no answer there («I like hello») bring the card's own example, the hint. So write a hint that is a good
answer by itself, and give every answer a child may really say as one more alternative.
A hint or an alternative with no ____ or * («Yes, I can.») is a whole sentence: it is recorded, and Ollie says it when it is
shown as the right one. After changing a card: node tools/wecan-mic-check.js, which holds each card's right and wrong answers.

Arabic text is fully vowelled and may hold English that Ollie says: ‹English› is said as it is, ‹#abc› is spelled
letter by letter, and ‹/sh/› is the sound itself (its keys are SOUNDS in tools/brian_sounds.py). Everything else in an
Arabic line is said by Robo, in pieces between the English parts.
Robo's voice is Brian (en-US-BrianMultilingualNeural, told to speak Saudi Arabic), Ollie's is Sara (en-US-SaraNeural).

The second book, «روبو يشرح We Can! 3 — الجزء الثاني», is written the same way in src/wecan2/content/: load(folder, order)
reads it (src/wecan2/book.py adds the words of every lesson). There a @lesson line has two more parts: the workbook's
pages and the picture of the lesson's window.
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
# the book key (u0, «مفتاح الكتاب») was taken out on 19 Dec 2026 at her request: «احذف منه مفتاح الكتاب ليس له داعي»
ORDER = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6']
SEG = re.compile(r'‹(?:/([^›/]+)/|(#?)([^›]+))›')
ARABIC = re.compile('[\u0621-\u064a]')
HARAKAT = re.compile('[\u064b-\u0652\u0670]')
QUIZ = {'qp', 'qm', 'qg', 'qo', 'qk', 'ql', 'qt', 'qa'}


AND = re.compile('^[\\s،,]*وَ[\\s،,]*$')


def pieces(text):
    """An Arabic line cut into what is said: [('r', arabic) | ('e', english) | ('p', letters to spell) | ('x', a sound)].
    A lone «وَ» between two English parts is shown but not said (as pieces() in app.js)."""
    out, at = [], 0
    for m in SEG.finditer(text):
        ar = text[at:m.start()].strip()
        if ARABIC.search(ar) and not AND.match(ar):
            out.append(('r', ar))
        out.append(('x', m.group(1).strip()) if m.group(1) else ('p' if m.group(2) else 'e', m.group(3).strip()))
        at = m.end()
    ar = text[at:].strip()
    if ARABIC.search(ar):
        out.append(('r', ar))
    return out


class Bad(Exception):
    pass


def split(rest, n_min, n_max=None):
    parts = [p.strip() for p in rest.split('|')]
    if len(parts) < n_min or len(parts) > (n_max or n_min):
        raise Bad(f'expected {n_min}-{n_max or n_min} parts separated by |')
    return parts + [''] * ((n_max or n_min) - len(parts))


def parse_file(path, book):
    unit = lesson = None
    block = None   # an open tab or chant
    for no, raw in enumerate(open(path, encoding='utf-8'), 1):
        line = raw.rstrip('\n').strip()
        if not line or line.startswith('# ') or line == '#':
            continue
        try:
            if block is not None:
                if line == 'end':
                    if block['k'] == 'chant':
                        lesson['scenes'].extend(chant_scenes(book, block))
                    else:
                        lesson['scenes'].append(block)
                    block = None
                    continue
                tag, _, rest = line.partition(' ')
                if block['k'] == 'tab' and tag == 'r':
                    block['rows'].append(split(rest, 2))
                elif block['k'] == 'chant' and tag == 'l':
                    block['lines'].append(split(rest, 2))
                else:
                    raise Bad(f'"{tag}" inside a {block["k"]} block')
                continue
            tag, _, rest = line.partition(' ')
            rest = rest.strip()
            if tag == '@unit':
                n, en, ar, icon, color = split(rest, 5)
                unit = {'n': int(n), 'en': en, 'a': ar, 'icon': icon, 'color': color, 'lessons': []}
                book['units'].append(unit)
                continue
            if tag == '@lesson':
                kind, en, ar, page, wb, icon = split(rest, 4, 6)
                lesson = {'id': f'u{unit["n"]}l{len(unit["lessons"]) + 1}', 'kind': kind, 'en': en, 'a': ar, 'page': page, 'scenes': []}
                if wb:
                    lesson['wb'] = wb
                if icon:
                    lesson['icon'] = icon
                unit['lessons'].append(lesson)
                continue
            if lesson is None:
                raise Bad('a scene before any @lesson')
            S = lesson['scenes']
            if tag == '>':
                S.append({'k': 'say', 'a': rest})
            elif tag == 't':
                e, a = split(rest, 2)
                S.append({'k': 't', 'e': e, 'a': a})
            elif tag == 'w':
                e, a, p, x = split(rest, 3, 4)
                S.append(clean({'k': 'w', 'e': e, 'a': a, 'p': p, 'x': x}))
                book['words'].setdefault(e.lower(), {'e': e, 'a': a, 'p': p, 'u': unit['n']})
            elif tag == 's':
                who = ''
                m = re.match(r'\[([^\]]+)\]\s*(.*)', rest)
                if m:
                    who, rest = m.group(1), m.group(2)
                e, a, x = split(rest, 2, 3)
                S.append(clean({'k': 's', 'e': e, 'a': a, 'who': who, 'x': x}))
            elif tag == 'you':
                e, h, a, c = split(rest, 3, 4)
                S.append(clean({'k': 'you', 'e': e, 'h': h, 'a': a, 'c': c}))
                answer_check(S[-1])
            elif tag == 'tab':
                block = {'k': 'tab', 'a': rest, 'rows': []}
            elif tag == 'chant':
                e, a = split(rest, 2)
                block = {'k': 'chant', 'e': e, 'a': a, 'lines': [], 'u': unit['n'], 'lesson': lesson['id']}
            elif tag == 'snd':
                l, a, ws = split(rest, 3)
                S.append({'k': 'snd', 'l': l, 'a': a, 'w': ws.split()})
            elif tag == 'adv':
                e, a, x = split(rest, 2, 3)
                S.append(clean({'k': 'adv', 'e': e, 'a': a, 'x': x}))
            elif tag == 'act':
                e, a, p = split(rest, 3)
                S.append({'k': 'act', 'e': e, 'a': a, 'p': p})
            elif tag in QUIZ:
                S.append(quiz(tag, rest))
            else:
                raise Bad(f'unknown line "{tag}"')
        except Bad as e:
            raise SystemExit(f'{os.path.relpath(path)}:{no}: {e}\n  {line}')
    if block is not None:
        raise SystemExit(f'{os.path.relpath(path)}: a {block["k"]} block has no end')


# ---------- your-turn answers: what the microphone checks (the same rules as ANSWER in app.js) ----------
PIECE = re.compile(r'\(([^)]*)\)([.,!?]*)|(\S+)')


def answer_pieces(alt):
    """[(kind, core, end mark)]: kind 'w' a word (a/an: either), 'opt' words that may be left out, 'soft' words the
    microphone may miss but always shown (a!), 'slot' his own words (____), 'star' any words (*)."""
    out = []
    for m in PIECE.finditer(alt):
        if m.group(1) is not None:
            words = m.group(1).strip()
            out.append(('soft', words[:-1], m.group(2)) if words.endswith('!') else ('opt', words, m.group(2)))
            continue
        raw = m.group(3)
        core = raw.rstrip('.,!?;:')
        tail = raw[len(core):]
        out.append(('slot', '', tail) if re.fullmatch('_+', core) else ('star', '', tail) if core == '*' else ('w', core, tail))
    return out


def render(ps, shown):
    """The sentence from its pieces, each shown as given (None: left out, its end mark goes to the piece before)."""
    out = []
    for (kind, core, tail), t in zip(ps, shown):
        if not t:
            if tail and out:
                out[-1] += tail
            continue
        out.append(t + tail)
    text = ' '.join(out)
    return text[:1].upper() + text[1:]


def answer_alts(s):
    return [a.strip() for a in (s.get('c') or s['h']).split(' / ') if a.strip()]


def fixed_answers(s):
    """The model answers of a your-turn card that are whole sentences (no ____ or *), with and without each part
    that may be left out, and its example (the first hint, when it has no ____): Ollie says the one that is shown when
    the child's answer is corrected, so each is recorded."""
    out = []
    ex = answer_pieces((s.get('h') or answer_alts(s)[0]).split(' / ')[0])
    if not any(k in ('slot', 'star') for k, _, _ in ex):
        out.append(render(ex, [core.split('/')[0] for _, core, _ in ex]))
    for alt in answer_alts(s):
        ps = answer_pieces(alt)
        if any(k in ('slot', 'star') for k, _, _ in ps):
            continue
        opts = [i for i, p in enumerate(ps) if p[0] == 'opt']
        for mask in range(1 << len(opts)):
            out.append(render(ps, [(core if mask >> opts.index(i) & 1 else None) if k == 'opt' else core.split('/')[0]
                                   for i, (k, core, tail) in enumerate(ps)]))
    return out


def answer_check(s):
    for alt in answer_alts(s):
        if alt.count('(') != alt.count(')'):
            raise Bad(f'answer pattern «{alt}»: unmatched brackets')
        ps = answer_pieces(alt)
        if not any(k == 'w' for k, _, _ in ps):
            raise Bad(f'answer pattern «{alt}» has no word of its own to check')
        for k, core, _ in ps:
            if k == 'w' and ('/' in core) and any(not re.fullmatch(r"[A-Za-z']+", x) for x in core.split('/')):
                raise Bad(f'answer pattern «{alt}»: a/b takes single words')


def clean(d):
    return {k: v for k, v in d.items() if v not in ('', None)}


def quiz(tag, rest):
    t = tag[1]
    if t in 'pk':
        parts = split(rest, 1, 2)
        return clean({'k': 'q', 't': t, 'e': parts[0], 'no': [x.strip() for x in parts[1].split(',') if x.strip()]})
    if t == 'm':
        parts = split(rest, 1, 2)
        return clean({'k': 'q', 't': t, 'e': parts[0], 'no': [x.strip() for x in parts[1].split(';') if x.strip()]})
    if t in 'gl':
        e, no = split(rest, 2)
        if not re.search(r'\[[^\]]+\]', e):
            raise Bad('the answer must be in [brackets]')
        return {'k': 'q', 't': t, 'e': e, 'no': [x.strip() for x in no.split(',') if x.strip()]}
    if t == 'o':
        return {'k': 'q', 't': t, 'e': rest}
    if t == 't':
        e, tf, x = split(rest, 2, 3)
        if tf not in ('T', 'F'):
            raise Bad('true or false must be T or F')
        return clean({'k': 'q', 't': t, 'e': e, 'ok': tf == 'T', 'x': x})
    if t == 'a':
        e, ok, *no = split(rest, 3, 4)
        return {'k': 'q', 't': t, 'e': e, 'ok': ok, 'no': [x for x in no if x]}
    raise Bad(tag)


def chant_scenes(book, block):
    """A chant becomes: the whole chant, each line with its meaning, the chant read along, and two missing-word questions."""
    ci = len(book['chants'])
    book['chants'].append({'e': block['e'], 'a': block['a'], 'lines': block['lines'], 'u': block['u'], 'lesson': block['lesson']})
    out = [{'k': 'ch0', 'c': ci}] + [{'k': 'chl', 'c': ci, 'i': i} for i in range(len(block['lines']))] + [{'k': 'cha', 'c': ci}]
    out += [{'k': 'q', 't': 'c', 'c': ci, 'n': n} for n in range(2)]
    return out


def load(checked=True, folder=None, order=None):
    book = {'units': [], 'chants': [], 'words': {}}
    for name in order or ORDER:
        path = os.path.join(folder or os.path.join(HERE, 'content'), name + '.txt')
        if os.path.exists(path):
            parse_file(path, book)
    if checked:
        check(book)
    plan_parts(book)
    return book


# ---------- stations: each lesson in short parts, each part followed by a game and a sticker ----------
# about how many seconds a scene takes (with its voice, or the child's answer)
SECS = {'say': 5, 't': 3, 'w': 6, 's': 7, 'you': 9, 'tab': 22, 'ch0': 6, 'chl': 5, 'cha': 20, 'snd': 12, 'adv': 11, 'act': 10, 'q': 10}
PART_MIN, PART_MAX, PART_AIM = 45, 130, 95
# stickers for a part with no word picture of its own
THEME = {0: '📚🗝️✏️🎒📏🖍️📖🔖', 1: '🤝👋🏫🌍😊🎈🧢🗺️', 2: '🐚🌊🐠🦀🐙🐡🦞🐟', 3: '⚽🏀🏐🎾🏅🥇🏆🚴',
         4: '🧹🧺🧽🧼🪴🛏️🍽️🧴', 5: '🕰️📻📺☎️📷💡🚲⌚', 6: '🧑‍🚒🧑‍⚕️🧑‍🍳🧑‍🏫🧑‍🔧🧑‍✈️👮👷'}
PIC_TEXT = re.compile(r'^[\dA-Za-z:.,+\- ]+$')
# pictures that are signs more than things, not given as stickers
NOT_STICKER = set('🔁 👉 🔗 ⭕ 🔢 ❓ 🔀 ✅ ✔️ ❌ 🔡 🏷️ 🔤 🅰️ ⭐ 📋 ➡️ 🔠 💯 ⚪ 🟤 ⚠️ 🚫 ⛔ ➕ 🆗 🔄 ⏸️ ⏮️ 🔙 ◔ 🌓 ⏩ ⏪ ↩️ 📤 '
                  '⏭️ 🟫 🌀 🌑 🌗 💭 📍 🤏 🤚 ✋ 👉 ⌛ ⏳ 🗒️ 📄 📒 📘 🤷 😬 😕 😣 🙅 ☹️ 🤢 🤒 😓 😨 😔 😢 💨 🌫️ 💥'.split())


def has_pic(p):
    """An emoji or a drawing (svg:name): not a number, a time or page numbers."""
    return bool(p) and (p.startswith('svg:') or not PIC_TEXT.match(p))


def cuts(S):
    """Where a part may begin, before scene i: 2 a new topic, 1 between two cards, .5 inside a run of questions."""
    n = len(S)
    cut = [0] * (n + 1)
    for i in range(1, n):
        k, pk = S[i]['k'], S[i - 1]['k']
        if pk in ('ch0', 'chl', 't') or k in ('chl', 'cha') or (k == 'q' and S[i].get('t') == 'c'):
            continue          # a chant stays whole, with its two questions; a title card stays with what it names
        if k in ('t', 'ch0', 'tab') or (k == 'snd' and pk != 'snd') or (pk == 'q' and k != 'q'):
            cut[i] = 2
        elif k == 'q':
            cut[i] = .5      # questions stay with what they ask about
        else:
            cut[i] = 1
    # a new topic starts with the title card and the lines that introduce it
    for i in range(n - 1, 0, -1):
        if cut[i] == 2 and S[i]['k'] not in ('say', 't'):
            j = i
            while j - 1 > 0 and S[j - 1]['k'] in ('say', 't'):
                j -= 1
            if j != i:
                cut[i], cut[j] = 1, 2
    return cut


def split_parts(S):
    """[[start, end]] of scenes: natural parts of about PART_AIM seconds, none under PART_MIN, long ones cut."""
    n = len(S)
    if not n:
        return []
    cut = cuts(S)
    secs = lambda a, z: sum(SECS[S[i]['k']] for i in range(a, z))
    b = [0] + [i for i in range(1, n) if cut[i] == 2] + [n]
    out = []
    for a, z in zip(b, b[1:]):
        w = secs(a, z)
        if w <= PART_MAX:
            out.append([a, z])
            continue
        k = -(-w // PART_AIM)
        step, acc, start, got = w / k, 0, a, 1
        for i in range(a, z):
            if i > start and cut[i] >= 1 and acc >= step * got - 4 and got < k:
                out.append([start, i])
                start, got = i, got + 1
            acc += SECS[S[i]['k']]
        out.append([start, z])
    while len(out) > 1:   # the shortest part joins its shorter neighbour
        ws = [secs(a, z) for a, z in out]
        i = min(range(len(out)), key=lambda j: ws[j])
        if ws[i] >= PART_MIN:
            break
        j = i - 1 if i == len(out) - 1 else 1 if i == 0 else i + 1 if ws[i + 1] <= ws[i - 1] else i - 1
        lo = min(i, j)
        out[lo:lo + 2] = [[out[lo][0], out[lo + 1][1]]]
    return out


def part_title(S, a, z):
    """(kind, Arabic title, English sample) of a part, from what takes most of its time."""
    sc = S[a:z]
    first = next((s for s in sc if s['k'] != 'say'), None)
    if first and first['k'] == 't':
        return 'title', first['a'], first['e']
    time = {}
    for s in sc:
        k = s['k']
        kind = ('chant' if k in ('ch0', 'chl', 'cha') or (k == 'q' and s['t'] == 'c') else 'rule' if k == 'tab' else
                'sound' if k == 'snd' else 'talk' if k == 's' and s.get('who') else
                'sent' if k == 's' else 'words' if k == 'w' else 'you' if k == 'you' else 'act' if k == 'act' else
                'advice' if k == 'adv' else 'quiz' if k == 'q' else '')
        if kind:
            time[kind] = time.get(kind, 0) + SECS[k] * (1.6 if kind in ('rule', 'chant') else .5 if kind == 'quiz' else 1)
    kind = max(time, key=time.get) if time else 'quiz'
    if kind == 'chant':
        c = next(s for s in sc if s['k'] in ('ch0', 'chl', 'cha', 'q') and 'c' in s)
        return kind, 'قَصِيدَةٌ', c['c']
    if kind == 'rule':
        return kind, next(s for s in sc if s['k'] == 'tab')['a'], ''
    if kind == 'sound':
        ls = [s['l'] for s in sc if s['k'] == 'snd']
        return kind, 'أَصْوَاتُ الْحُرُوفِ', ' · '.join(ls)
    if kind in ('talk', 'sent'):
        e = next(s['e'] for s in sc if s['k'] == 's')
        return kind, 'حِوَارٌ' if kind == 'talk' else 'جُمَلٌ مُفِيدَةٌ', e
    if kind == 'words':
        ws = [s['e'] for s in sc if s['k'] == 'w']
        return kind, 'كَلِمَاتٌ جَدِيدَةٌ', ' · '.join(ws[:3])
    names = {'you': 'دَوْرُكَ', 'act': 'مَثِّلْهَا', 'advice': 'وَقْتُ النَّصِيحَةِ', 'quiz': 'تَدْرِيبٌ'}
    return kind, names[kind], ''


# a lesson's second or third part of the same kind gets another title, so its stations do not all look alike
AGAIN = {
    'كَلِمَاتٌ جَدِيدَةٌ': ['كَلِمَاتٌ أُخْرَى', 'مَزِيدٌ مِنَ الْكَلِمَاتِ', 'كَلِمَاتٌ أَخِيرَةٌ'],
    'أَصْوَاتُ الْحُرُوفِ': ['أَصْوَاتٌ أُخْرَى', 'مَزِيدٌ مِنَ الْأَصْوَاتِ'],
    'جُمَلٌ مُفِيدَةٌ': ['جُمَلٌ أُخْرَى', 'مَزِيدٌ مِنَ الْجُمَلِ'],
    'حِوَارٌ': ['حِوَارٌ آخَرُ', 'حِوَارٌ ثَالِثٌ'],
    'تَدْرِيبٌ': ['تَدْرِيبٌ آخَرُ', 'تَدْرِيبٌ أَخِيرٌ'],
    'قَصِيدَةٌ': ['قَصِيدَةٌ ثَانِيَةٌ', 'قَصِيدَةٌ ثَالِثَةٌ'],
    'دَوْرُكَ': ['دَوْرُكَ مِنْ جَدِيدٍ'],
    'مَثِّلْهَا': ['مَثِّلْ مَرَّةً أُخْرَى'],
    'وَقْتُ النَّصِيحَةِ': ['نَصِيحَةٌ أُخْرَى'],
}


def vary_titles(parts):
    """Give repeated titles in one lesson their other forms; the rest of a chant split over two parts is its sequel."""
    seen = {}
    for i, p in enumerate(parts):
        if p['k'] == 'chant' and i and parts[i - 1].get('c') == p.get('c'):
            p['t'] = 'تَكْمِلَةُ الْقَصِيدَةِ'
            continue
        n = seen.get(p['t'], 0)
        seen[p['t']] = n + 1
        if n and p['t'] in AGAIN:
            alt = AGAIN[p['t']]
            p['t'] = alt[min(n, len(alt)) - 1]


BOOKS = set('📘 📒 📄 🗒️'.split())   # dull as stickers, but right on the map for a part about the book


def word_icons(S, parts):
    """A word part shows one of its own pictures on the map (an emoji that is no part's sticker), else its kind's icon."""
    taken = {p['s'] for p in parts}
    for p in parts:
        if p['k'] != 'words':
            continue
        ic = next((s['p'] for s in S[p['a']:p['b']] if s['k'] == 'w' and has_pic(s.get('p', '')) and not s['p'].startswith('svg:')
                   and s['p'] not in taken and (s['p'] not in NOT_STICKER or s['p'] in BOOKS)), None)
        if ic:
            p['i'] = ic
            taken.add(ic)


def plan_parts(book):
    """Each lesson gets parts: [{a, b, k, t, e, s}] (scenes a..b-1, kind, Arabic title, English sample, sticker; i the map icon).
    A sticker is the first picture of the part's words not yet given in the book, else one from the unit's theme."""
    used = set()
    for u in book['units']:
        theme = [c for c in re.findall(r'(?:\S\u200d)*\S\ufe0f?', THEME.get(u['n'], '⭐')) if c.strip()]
        for L in u['lessons']:
            S, parts = L['scenes'], []
            for a, z in split_parts(S):
                kind, t, e = part_title(S, a, z)
                ok = lambda s: s['k'] == 'w' and has_pic(s.get('p', '')) and s['p'] not in used and s['p'] not in NOT_STICKER
                st = next((s['p'] for s in S[a:z] if ok(s)), None) or next((s['p'] for s in S if ok(s)), None)
                if st is None:
                    st = next((c for c in theme if c not in used), None) or next(
                        (s['p'] for L2 in u['lessons'] for s in L2['scenes'] if ok(s)), '⭐')
                used.add(st)
                p = {'a': a, 'b': z, 'k': kind, 't': t, 'e': e, 's': st}
                if isinstance(e, int):   # a chant: its number
                    p['c'], p['e'] = e, book['chants'][e]['e']
                parts.append(p)
            vary_titles(parts)
            word_icons(S, parts)
            L['parts'] = parts


def tiny_pieces(book):
    """Arabic pieces too short to be said alone (a lone «وَ» or «بِـ» between English words): [(lesson, piece, line)]."""
    out = []

    def look(where, text):
        if not isinstance(text, str):
            return
        for k, v in pieces(text):
            if k == 'r' and (len(ARABIC.findall(v)) < 2 or v.rstrip('،.!؟:').endswith('ـ')):
                out.append((where, v, text))

    for u in book['units']:
        look(u['n'], u['a'])
        for L in u['lessons']:
            look(L['id'], L['a'])
            for s in L['scenes']:
                for key in ('a', 'x'):
                    look(L['id'], s.get(key))
                for row in s.get('rows', []):
                    look(L['id'], row[1])
    return out


def check(book):
    """Pictures for every word a picture question asks about; every quiz answer among its choices."""
    for where, v, text in tiny_pieces(book):
        raise SystemExit(f'{where}: «{v}» is too short to be said alone, in: {text}')
    W = book['words']
    for u in book['units']:
        for L in u['lessons']:
            for s in L['scenes']:
                if s['k'] == 'q' and s['t'] == 'p':
                    for w in [s['e']] + s.get('no', []):
                        if w.lower() not in W:
                            raise SystemExit(f'{L["id"]}: picture question needs a word card for "{w}"')
                if s['k'] == 'q' and s['t'] == 'm' and s['e'].lower() not in W and not s.get('no'):
                    raise SystemExit(f'{L["id"]}: meaning question needs a word card for "{s["e"]}"')


def spoken(book):
    """Every line the page can say from the book: {'e': set(english), 'p': set(spelled), 'r': set(arabic), 'x': set(sounds)}."""
    out = {'e': set(), 'p': set(), 'r': set(), 'x': set()}

    def ar(text):
        for k, v in pieces(text):
            out[k].add(v)

    for u in book['units']:
        ar(u['a'])
        for L in u['lessons']:
            ar(L['a'])
            out['e'].add(L['en'])
            for s in L['scenes']:
                k = s['k']
                if k == 'say':
                    ar(s['a'])
                elif k in ('t', 'w', 's', 'adv', 'act'):
                    out['e'].add(s['e'])
                    ar(s['a'])
                    if s.get('x'):
                        ar(s['x'])
                elif k == 'you':
                    out['e'].add(s['e'])
                    out['e'].update(fixed_answers(s))
                    ar(s['a'])
                elif k == 'tab':
                    ar(s['a'])
                    for e, a in s['rows']:
                        out['e'].add(e)
                        ar(a)
                elif k == 'snd':
                    ar(s['a'])
                    out['e'].update(s['w'])
                elif k == 'q':
                    t = s['t']
                    if t in 'pmk':
                        out['e'].add(s['e'])
                    elif t in 'gl':
                        out['e'].add(re.sub(r'\[([^\]]+)\]', r'\1', s['e']))
                    elif t in 'ota':
                        out['e'].add(s['e'])
                        if t == 'a':
                            out['e'].add(s['ok'])
                        if s.get('x'):
                            ar(s['x'])
    for c in book['chants']:
        out['e'].add(c['e'])
        ar(c['a'])
        for e, a in c['lines']:
            out['e'].add(e)
            ar(a)
    return out


def stats(book):
    n = {'scenes': 0, 'words': len(book['words']), 'chants': len(book['chants'])}
    for u in book['units']:
        for L in u['lessons']:
            n['scenes'] += len(L['scenes'])
    return n


if __name__ == '__main__':
    b = load()
    print(json.dumps(stats(b)))
    sp = spoken(b)
    print({k: len(v) for k, v in sp.items()})
