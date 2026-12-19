"""The lessons of «روبو يشرح العلوم» (science-3-explain.html), the grade 3 science book (first term), written as plain
text in src/science/content/*.txt.

Used by src/build.py (science), which puts the parsed book into the page, and by tools/science-voices.py, which lists
every line the page can say. One line is one scene; a few blocks (tab, seq, exp) span several lines.

  # comment
  @unit N | Arabic title | where it is in the book | emoji | colour
  @lesson kind | Arabic title | book pages                  kind: lesson, extra (activities and the chapter review), start
  > Arabic                                    Robo explains (said): a meaning, a fact, how or why; never a page pointer,
                                              an announcement, an instruction or praise (she asked, 17 Dec 2026)
  t Arabic | emoji                            a heading card, shown and not said
  v verse | where                             a Quran verse, shown and never said (no voice recites the Quran)
  w term | definition | picture | note        a term: Robo says it, its meaning, then the note
  f fact | picture | note                     a fact with its picture: said, then the note
  tab title | head | head                     a table; each row is said, its first cell then its second
    r cell | cell
  end
  seq title | cycle or line                   steps in order (a life cycle goes round): each one lit and said
    r picture | step | short name             the short name is shown on the game's tiles
  end
  exp question                                an experiment: each step lit and said; the last row is what it shows
    r picture | step
  end
  think question | answer                     a question to think about; Robo says the answer when it is shown
  qc question | right | wrong; wrong; wrong | reason        pick the answer; then the reason is said
  qt statement | T or F | reason                            true or false; then the reason is said
  qp question | right picture | wrong; wrong | reason       pick the picture
  qo question | first > second > third ... | reason        put them in order
  qs question | name: item, item ... | name: item, item ...  sort into two groups
  qg sentence with [answer] | wrong; wrong | reason         pick the missing word

What is said is fully vowelled (Brian, en-US-BrianMultilingualNeural, told to speak Saudi Arabic); the page shows
every Arabic text without harakat. Questions, options, headings and titles are only shown, so they need no harakat.
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ORDER = ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6']
ARABIC = re.compile('[\u0621-\u064a]')
HARAKAT = re.compile('[\u064b-\u0652\u0670]')
QUIZ = {'qc', 'qt', 'qp', 'qo', 'qs', 'qg'}
BLOCKS = {'tab', 'seq', 'exp'}


class Bad(Exception):
    pass


def split(rest, n_min, n_max=None):
    parts = [p.strip() for p in rest.split('|')]
    if len(parts) < n_min or len(parts) > (n_max or n_min):
        raise Bad(f'expected {n_min}-{n_max or n_min} parts separated by |')
    return parts + [''] * ((n_max or n_min) - len(parts))


def clean(d):
    return {k: v for k, v in d.items() if v not in ('', None, [])}


def semi(text):
    return [x.strip() for x in text.split(';') if x.strip()]


def quiz(tag, rest):
    t = tag[1]
    if t == 'c':
        q, ok, no, x = split(rest, 3, 4)
        return clean({'k': 'q', 't': t, 'e': q, 'ok': ok, 'no': semi(no), 'x': x})
    if t == 't':
        q, tf, x = split(rest, 2, 3)
        if tf not in ('T', 'F'):
            raise Bad('true or false must be T or F')
        return clean({'k': 'q', 't': t, 'e': q, 'ok': tf == 'T', 'x': x})
    if t == 'p':
        q, ok, no, x = split(rest, 3, 4)
        return clean({'k': 'q', 't': t, 'e': q, 'ok': ok, 'no': semi(no), 'x': x})
    if t == 'o':
        q, steps, x = split(rest, 2, 3)
        st = [s.strip() for s in steps.split('>') if s.strip()]
        if len(st) < 3:
            raise Bad('an order question needs three steps or more, separated by >')
        return clean({'k': 'q', 't': t, 'e': q, 'steps': st, 'x': x})
    if t == 's':
        q, a, b = split(rest, 3)
        groups = []
        for g in (a, b):
            name, _, items = g.partition(':')
            its = [i.strip() for i in items.split('،' if '،' in items else ',') if i.strip()]
            if not name.strip() or len(its) < 2:
                raise Bad('a sort question needs two groups "name: item, item"')
            groups.append({'n': name.strip(), 'i': its})
        return {'k': 'q', 't': t, 'e': q, 'g': groups}
    if t == 'g':
        q, no, x = split(rest, 2, 3)
        if not re.search(r'\[[^\]]+\]', q):
            raise Bad('the answer must be in [brackets]')
        return clean({'k': 'q', 't': t, 'e': q, 'no': semi(no), 'x': x})
    raise Bad(tag)


def parse_file(path, book):
    unit = lesson = None
    block = None   # an open tab, seq or exp
    for no, raw in enumerate(open(path, encoding='utf-8'), 1):
        line = raw.rstrip('\n').strip()
        if not line or line.startswith('# ') or line == '#':
            continue
        try:
            if block is not None:
                if line == 'end':
                    if not block['rows']:
                        raise Bad('an empty block')
                    lesson['scenes'].append(block)
                    block = None
                    continue
                tag, _, rest = line.partition(' ')
                if tag != 'r':
                    raise Bad(f'"{tag}" inside a {block["k"]} block')
                if block['k'] == 'tab':
                    block['rows'].append(split(rest, 2))
                elif block['k'] == 'seq':
                    p, x, n = split(rest, 2, 3)
                    block['rows'].append(clean({'p': p, 'x': x, 'n': n}))
                else:
                    p, x = split(rest, 2)
                    block['rows'].append({'p': p, 'x': x})
                continue
            tag, _, rest = line.partition(' ')
            rest = rest.strip()
            if tag == '@unit':
                n, ar, where, icon, color = split(rest, 5)
                unit = {'n': int(n), 'a': ar, 'where': where, 'icon': icon, 'color': color, 'lessons': []}
                book['units'].append(unit)
                continue
            if tag == '@lesson':
                kind, ar, page = split(rest, 3)
                lesson = {'id': f'u{unit["n"]}l{len(unit["lessons"]) + 1}', 'kind': kind, 'a': ar, 'page': page, 'scenes': []}
                unit['lessons'].append(lesson)
                continue
            if lesson is None:
                raise Bad('a scene before any @lesson')
            S = lesson['scenes']
            if tag == '>':
                S.append({'k': 'say', 'a': rest})
            elif tag == 't':
                a, p = split(rest, 1, 2)
                S.append(clean({'k': 't', 'a': a, 'p': p}))
            elif tag == 'v':
                a, where = split(rest, 2)
                S.append({'k': 'v', 'a': a, 'w': where})
            elif tag == 'w':
                e, a, p, x = split(rest, 3, 4)
                S.append(clean({'k': 'w', 'e': e, 'a': a, 'p': p, 'x': x}))
                key = plain(e)
                if key in book['terms'] and book['terms'][key]['a'] != a:
                    raise Bad(f'the term «{key}» is defined twice, differently')
                book['terms'].setdefault(key, {'e': e, 'a': a, 'p': p, 'u': unit['n'], 'l': lesson['id']})
            elif tag == 'f':
                a, p, x = split(rest, 2, 3)
                S.append(clean({'k': 'f', 'a': a, 'p': p, 'x': x}))
            elif tag == 'tab':
                a, h1, h2 = split(rest, 1, 3)
                block = clean({'k': 'tab', 'a': a, 'h': [h1, h2] if h1 else [], 'rows': []})
                block['rows'] = []
            elif tag == 'seq':
                a, kind = split(rest, 1, 2)
                if kind not in ('', 'cycle', 'line'):
                    raise Bad('a seq is a cycle or a line')
                block = {'k': 'seq', 'a': a, 'cyc': kind == 'cycle', 'rows': []}
            elif tag == 'exp':
                block = {'k': 'exp', 'a': rest, 'rows': []}
            elif tag == 'think':
                q, a = split(rest, 2)
                S.append({'k': 'think', 'e': q, 'a': a})
            elif tag in QUIZ:
                S.append(quiz(tag, rest))
            else:
                raise Bad(f'unknown line "{tag}"')
        except Bad as e:
            raise SystemExit(f'{os.path.relpath(path)}:{no}: {e}\n  {line}')
    if block is not None:
        raise SystemExit(f'{os.path.relpath(path)}: a {block["k"]} block has no end')


def plain(s):
    return HARAKAT.sub('', s or '').strip()


def load(checked=True):
    book = {'units': [], 'terms': {}}
    for name in ORDER:
        path = os.path.join(HERE, 'content', name + '.txt')
        if os.path.exists(path):
            parse_file(path, book)
    if checked:
        check(book)
    plan_parts(book)
    return book


def said(s):
    """The texts a scene says, in order."""
    k = s['k']
    if k == 'say':
        return [s['a']]
    if k == 'w':
        return [s['e'], s['a']] + ([s['x']] if s.get('x') else [])
    if k == 'f':
        return [s['a']] + ([s['x']] if s.get('x') else [])
    if k == 'tab':
        return [c for r in s['rows'] for c in r]
    if k in ('seq', 'exp'):
        return [r['x'] for r in s['rows']]
    if k == 'think':
        return [s['a']]
    if k == 'q':
        return [s['x']] if s.get('x') else []
    return []


def spoken(book):
    """Every line the page can say: [(lesson id, text)] in the order they are met."""
    out, seen = [], set()
    for u in book['units']:
        for L in u['lessons']:
            for s in L['scenes']:
                for t in said(s):
                    t = t.strip()
                    if t and t not in seen:
                        seen.add(t)
                        out.append((L['id'], t))
    return out


# ---------- checks ----------
# words said that need no harakat of their own
BARE_OK = set('و ف ب ل ك'.split())


def bare_words(text):
    """Arabic words with no haraka at all (Azure guesses those, often wrongly)."""
    out = []
    for w in re.findall(r'[\u0621-\u064a\u064b-\u0652\u0670]+', text):
        if ARABIC.search(w) and not HARAKAT.search(w) and w not in BARE_OK and len(ARABIC.findall(w)) > 1:
            out.append(w)
    return out


def check(book):
    """What is said is vowelled; every question has its answer among different choices; pictures exist."""
    problems = []
    for u in book['units']:
        for L in u['lessons']:
            for s in L['scenes']:
                for t in said(s):
                    bw = bare_words(t)
                    if bw:
                        problems.append(f'{L["id"]}: not vowelled {bw[:4]} in: {t[:70]}')
                if s['k'] == 'q':
                    if s['t'] in 'cp':
                        opts = [s['ok']] + s['no']
                        if len(set(map(plain, opts))) != len(opts) or len(opts) < 3:
                            problems.append(f'{L["id"]}: choices must be 3 or more and all different: {s["e"][:50]}')
                    if s['t'] == 'g':
                        ans = re.search(r'\[([^\]]+)\]', s['e']).group(1)
                        if ans in s['no'] or len(s['no']) < 2:
                            problems.append(f'{L["id"]}: gap question needs two other words: {s["e"][:50]}')
                    if s['t'] != 's' and not s.get('x') and s['t'] not in 'o':
                        problems.append(f'{L["id"]}: question with no reason: {s["e"][:50]}')
                if s['k'] in ('w', 'f') and not s.get('p'):
                    problems.append(f'{L["id"]}: no picture: {plain(s.get("e") or s["a"])[:40]}')
    if problems:
        raise SystemExit('\n'.join(problems[:60]) + (f'\n… {len(problems) - 60} more' if len(problems) > 60 else ''))


# ---------- stations: each lesson in short parts, each part followed by a game and a sticker ----------
def secs_of(s):
    """About how many seconds a scene takes, with its voice or the child's answer."""
    talk = sum(2 + len(t) / 20 for t in said(s))
    k = s['k']
    if k == 't':
        return 3
    if k == 'v':
        return 5
    if k == 'q':
        return 9 + talk * .6
    if k == 'think':
        return 6 + talk
    if k in ('tab', 'seq', 'exp'):
        return 3 + talk
    return max(3, talk)


PART_MIN, PART_MAX, PART_AIM = 45, 130, 95
THEME = {0: '🔬🧪🔭🧲📏⚗️🥽📐', 1: '🌱🌻🐞🍀🌳🐝🦋🌵', 2: '🐣🐸🦋🐢🐟🐪🌸🌼', 3: '🦅🐍🐁🦊🐫🦔🦎🌿',
         4: '🌳♻️🌊🔥🦓🐘🌾💧', 5: '🌋⛰️🪨🏜️🌊💨🧊🏔️', 6: '🦕🐚🦴⛏️☀️🌬️💡🌾'}
PIC_TEXT = re.compile(r'^[\dA-Za-z:.,+\- ]+$')
NOT_STICKER = set('➡️ ⬅️ ⬆️ ⬇️ ↔️ ❓ ✅ ✔️ ❌ ⭕ 🔢 ⚠️ 🚫 ⛔ ➕ ➖ 🔁 🔄 📋 📄 📒 📘 🗒️ 💭 ❔ ❗ 💡 ⏳ ⌛ 📝 ✋ 👉 🤔'.split())


def has_pic(p):
    return bool(p) and (p.startswith('svg:') or not PIC_TEXT.match(p))


def pics_of(s):
    if s['k'] in ('w', 'f'):
        return [s.get('p', '')]
    if s['k'] in ('seq', 'exp'):
        return [r['p'] for r in s['rows']]
    return []


def cuts(S):
    """Where a part may begin, before scene i: 2 a new topic (a heading), 1 between two cards, .5 inside a run of
    questions or between a block and the lines that introduce it. A topic's questions stay with it when it is short."""
    n = len(S)
    cut = [0] * (n + 1)
    for i in range(1, n):
        k, pk = S[i]['k'], S[i - 1]['k']
        if pk in ('t', 'v'):
            continue          # a heading stays with what it names
        if k == 't':
            cut[i] = 2
        elif k == 'q' and pk in ('q', 'think'):
            cut[i] = .5       # questions stay together
        else:
            cut[i] = 1
    # a table, steps or an experiment start with the lines that introduce them
    for i in range(n - 1, 0, -1):
        if cut[i] == 1 and S[i]['k'] in ('tab', 'seq', 'exp'):
            j = i
            while j - 1 > 0 and S[j - 1]['k'] == 'say' and cut[j - 1] != 2:
                j -= 1
            if j != i:
                cut[i], cut[j] = .5, max(cut[j], 1)
    return cut


def starts_with_title(S, a):
    first = next((s for s in S[a:] if s['k'] != 'say'), None)
    return bool(first) and first['k'] == 't'


def split_parts(S):
    n = len(S)
    if not n:
        return []
    cut = cuts(S)
    secs = lambda a, z: sum(secs_of(S[i]) for i in range(a, z))
    b = [0] + [i for i in range(1, n) if cut[i] == 2] + [n]
    out = []
    for a, z in zip(b, b[1:]):
        w = secs(a, z)
        if w <= PART_MAX:
            out.append([a, z])
            continue
        k = -(-int(w) // PART_AIM)
        step, acc, start, got = w / k, 0, a, 1
        for i in range(a, z):
            if i > start and cut[i] >= 1 and acc >= step * got - 4 and got < k:
                out.append([start, i])
                start, got = i, got + 1
            acc += secs_of(S[i])
        out.append([start, z])
    frozen = set()
    while len(out) > 1:   # the shortest part joins its shorter neighbour, never pushing a heading into the middle
        ws = [secs(a, z) for a, z in out]
        cand = [k for k in range(len(out)) if ws[k] < PART_MIN and tuple(out[k]) not in frozen]
        if not cand:
            break
        i = min(cand, key=lambda k: ws[k])
        js = [j for j in (i - 1, i + 1) if 0 <= j < len(out)]
        j = min(js, key=lambda j: (starts_with_title(S, out[max(i, j)][0]), ws[j]))
        if starts_with_title(S, out[max(i, j)][0]) and ws[i] >= 20:
            frozen.add(tuple(out[i]))   # a short topic of its own stays a short station
            continue
        lo = min(i, j)
        out[lo:lo + 2] = [[out[lo][0], out[lo + 1][1]]]
    return out


NAMES = {'terms': 'مصطلحات جديدة', 'facts': 'حقائق علمية', 'quiz': 'أختبر نفسي', 'think': 'أفكر وأجيب'}
AGAIN = {'مصطلحات جديدة': ['مصطلحات أخرى', 'مزيد من المصطلحات'], 'حقائق علمية': ['حقائق أخرى', 'مزيد من الحقائق'],
         'أختبر نفسي': ['أختبر نفسي مرة أخرى', 'تدريب أخير'], 'أفكر وأجيب': ['أفكر مرة أخرى']}


def part_title(S, a, z):
    """(kind, title) of a part: its heading, else what takes most of its time."""
    sc = S[a:z]
    first = next((s for s in sc if s['k'] != 'say'), None)
    if first and first['k'] == 't':
        return 'title', plain(first['a'])
    time = {}
    for s in sc:
        k = s['k']
        kind = {'w': 'terms', 'f': 'facts', 'say': 'facts', 'q': 'quiz', 'think': 'think', 'tab': 'tab', 'seq': 'seq', 'exp': 'exp'}.get(k)
        if kind:
            time[kind] = time.get(kind, 0) + secs_of(s) * (1.5 if kind in ('tab', 'seq', 'exp') else .6 if kind == 'quiz' else 1)
    kind = max(time, key=time.get) if time else 'quiz'
    if kind in ('tab', 'seq', 'exp'):
        return kind, plain(next(s for s in sc if s['k'] == kind)['a'])
    term = next((s for s in sc if s['k'] == 'w'), None)
    if term and kind != 'quiz':
        return 'terms', plain(term['e'])
    return kind, NAMES[kind]


def plan_parts(book):
    """Each lesson gets parts: [{a, b, k, t, s, i}] (scenes a..b-1, kind, title, sticker, map icon).
    A sticker is the first picture of the part not yet given in the book, else one from the unit's theme."""
    used = set()
    for u in book['units']:
        theme = [c for c in re.findall(r'(?:\S\u200d)*\S\ufe0f?', THEME.get(u['n'], '⭐')) if c.strip()]
        for L in u['lessons']:
            S, parts = L['scenes'], []
            for a, z in split_parts(S):
                kind, t = part_title(S, a, z)
                ok = lambda p: has_pic(p) and not p.startswith(('svg:', 'sm:', 'md:')) and p not in used and p not in NOT_STICKER
                st = next((p for s in S[a:z] for p in pics_of(s) if ok(p)), None) or next((p for s in S for p in pics_of(s) if ok(p)), None)
                if st is None:
                    st = next((c for c in theme if c not in used), None) or '⭐'
                used.add(st)
                parts.append({'a': a, 'b': z, 'k': kind, 't': t, 's': st})
            seen = {}
            for p in parts:
                n = seen.get(p['t'], 0)
                seen[p['t']] = n + 1
                if n:
                    alt = AGAIN.get(p['t'])
                    p['t'] = alt[min(n, len(alt)) - 1] if alt else p['t'] + ' (' + '٢٣٤٥٦٧'[min(n, 5) - 1] + ')'
            L['parts'] = parts


def stats(book):
    n = {'lessons': 0, 'scenes': 0, 'questions': 0, 'terms': len(book['terms']), 'parts': 0}
    for u in book['units']:
        for L in u['lessons']:
            n['lessons'] += 1
            n['scenes'] += len(L['scenes'])
            n['questions'] += sum(1 for s in L['scenes'] if s['k'] == 'q')
            n['parts'] += len(L['parts'])
    sp = spoken(book)
    n['lines'] = len(sp)
    n['chars'] = sum(len(t) for _, t in sp)
    return n


if __name__ == '__main__':
    b = load()
    print(json.dumps(stats(b), ensure_ascii=False))
    for u in b['units']:
        for L in u['lessons']:
            print(L['id'], plain(L['a']), '|', ' / '.join(f"{p['t']} ({p['b'] - p['a']})" for p in L['parts']))
