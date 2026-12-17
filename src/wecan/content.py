"""The lessons of «روبو يشرح We Can! 3» (we-can-3-explain.html), written as plain text in src/wecan/content/*.txt.

Used by src/build.py (wecan), which puts the parsed book into the page, and by tools/wecan-voices.py, which lists
every line the page can say. One line is one scene; a few blocks (tab, chant) span several lines.

  # comment
  @unit N | English title | Arabic title | emoji | colour
  @lesson kind | English title | Arabic title | book pages
  > Arabic                                   Robo talks (Hamed)
  t English | Arabic                         a title card
  w English | Arabic | picture | Arabic      a word card: Ollie says it, Hamed its meaning, Ollie again, then a tip
  s [Who] English | Arabic | Arabic          a sentence: Ollie says it, Hamed its meaning, then a note
  you English | English hint | Arabic        your turn: Ollie asks, the child answers out loud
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

Arabic text is fully vowelled and may hold English that Ollie says: ‹English› is said as it is, ‹#abc› is spelled
letter by letter. Everything else in an Arabic line is said by Hamed, in pieces between the English parts.
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ORDER = ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6']
SEG = re.compile(r'‹(#?)([^›]+)›')
ARABIC = re.compile('[\u0621-\u064a]')
HARAKAT = re.compile('[\u064b-\u0652\u0670]')
QUIZ = {'qp', 'qm', 'qg', 'qo', 'qk', 'ql', 'qt', 'qa'}


AND = re.compile('^[\\s،,]*وَ[\\s،,]*$')


def pieces(text):
    """An Arabic line cut into what is said: [('r', arabic) | ('e', english) | ('p', letters to spell)].
    A lone «وَ» between two English parts is shown but not said (as pieces() in app.js)."""
    out, at = [], 0
    for m in SEG.finditer(text):
        ar = text[at:m.start()].strip()
        if ARABIC.search(ar) and not AND.match(ar):
            out.append(('r', ar))
        out.append(('p' if m.group(1) else 'e', m.group(2).strip()))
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
                kind, en, ar, page = split(rest, 4)
                lesson = {'id': f'u{unit["n"]}l{len(unit["lessons"]) + 1}', 'kind': kind, 'en': en, 'a': ar, 'page': page, 'scenes': []}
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
                e, h, a = split(rest, 3)
                S.append({'k': 'you', 'e': e, 'h': h, 'a': a})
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


def load(checked=True):
    book = {'units': [], 'chants': [], 'words': {}}
    for name in ORDER:
        path = os.path.join(HERE, 'content', name + '.txt')
        if os.path.exists(path):
            parse_file(path, book)
    if checked:
        check(book)
    return book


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
    """Every line the page can say from the book: {'e': set(english), 'p': set(spelled), 'r': set(arabic)}."""
    out = {'e': set(), 'p': set(), 'r': set()}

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
