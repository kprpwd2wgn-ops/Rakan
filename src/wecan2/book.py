"""The book of «روبو يشرح We Can! 3 — الجزء الثاني» (we-can-3-explain-2.html): the lessons of src/wecan2/content/*.txt, read by
the parser of the first part (src/wecan/content.py, where the line format is described), and every English word of every
lesson, so each lesson's window can say it, spell it and give its meaning.

A word's meaning and picture come from its card in the lessons (a «w» line), else from words.txt. load() stops with the
list of words that have neither, and with a list of the lines of words.txt no lesson uses.

  lesson['ws']   the lesson's words in the order they are met: keys of book['lex']
  book['lex']    {key: {'e': the word as written, 'a': its meaning, 'p': its picture, 'n': 1 for a name, 'd': 1 for a number}}
  lesson['wa']   {key: meaning}, for a word with another meaning in that lesson

usage: python3 src/wecan2/book.py      checks the book and says how much there is to record
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'wecan'))
import content  # noqa: E402

pieces, spoken_lines = content.pieces, content.spoken
TOKEN = re.compile(r"[A-Za-z]+(?:['’-][A-Za-z]+)*(?:'(?![A-Za-z]))?|\d[\d:,]*(?:st|nd|rd|th)?")
# letters and letter teams that appear in titles and explanations: not words
LETTERS = set('b c d e f g h j k l m n o p q r s t u v w x y z ed nd nt ph gh sh th ch ck ng nk ir ur ar er ea ee ue sc sk sq '
              'ai ay oa ow ou oy oi oo ew kn wr igh le tion ture tch dge spr str'.split())


def bare(text):
    return re.sub('[\u064b-\u0652\u0670]', '', text)


def clean(word):
    return word.replace('’', "'").strip('-')


def english(book, L):
    """Every English text of a lesson, in the order it is met."""
    out = []
    for s in L['scenes']:
        k = s['k']
        if k in ('t', 'w', 's', 'adv', 'act'):
            out.append(s['e'])
        elif k == 'you':
            out += [s['e'], s['h']]
        elif k == 'tab':
            out += [r[0] for r in s['rows']]
            out += [t for r in s['rows'] for kk, t in pieces(r[1]) if kk == 'e']
        elif k == 'snd':
            out += s['w']
        elif k == 'ch0':
            out.append(book['chants'][s['c']]['e'])
        elif k == 'chl':
            out.append(book['chants'][s['c']]['lines'][s['i']][0])
        for key in ('a', 'x'):
            if isinstance(s.get(key), str):
                out += [t for kk, t in pieces(s[key]) if kk == 'e']
    out.append(L['en'])
    return out


def read_words(path):
    lex, own = {}, {}
    for no, raw in enumerate(open(path, encoding='utf-8'), 1):
        line = raw.strip()
        if not line or line.startswith('#'):
            continue
        ps = [p.strip() for p in line.split('|')] + ['', '']
        w, a, p, flag = ps[0], ps[1], ps[2], ps[3]
        if not a:
            raise SystemExit(f'words.txt:{no}: no meaning for {w}')
        w, _, at = w.partition('@')
        d = {'e': w, 'a': a}
        if p:
            d['p'] = p
        if flag == 'n':
            d['n'] = 1
        if at:
            own[(at, w.lower())] = d
            continue
        if w.lower() in lex:
            raise SystemExit(f'words.txt:{no}: {w} is there twice')
        lex[w.lower()] = d
    return lex, own


def load(checked=True):
    book = content.load(checked, os.path.join(HERE, 'content'))
    lex, own = read_words(os.path.join(HERE, 'words.txt'))
    # a card's meaning is the word's meaning; its card in the lesson itself comes first when two lessons give two meanings
    cards = {}
    for u in book['units']:
        for L in u['lessons']:
            for s in L['scenes']:
                if s['k'] == 'w':
                    cards.setdefault(s['e'].lower(), {})[L['id']] = s
    out, missing, used = {}, [], set()
    for u in book['units']:
        for L in u['lessons']:
            ws, wa = [], {}
            for text in english(book, L):
                for m in TOKEN.finditer(text):
                    w = clean(m.group())
                    k = w.lower()
                    if k in LETTERS or k in ws:
                        continue
                    ws.append(k)
                    card = cards.get(k) or (cards.get(k[:-1]) if k.endswith("'") else None)
                    if (L['id'], k) in own:
                        used.add(f'{k}@{L["id"]}')
                        d = own[(L['id'], k)]
                        wa[k] = d['a']
                    elif card and L['id'] in card and k in out and out[k]['a'] != card[L['id']]['a']:
                        wa[k] = card[L['id']]['a']
                    if k in out:
                        continue
                    if re.match(r'\d', k):
                        out[k] = {'e': w.rstrip(',:'), 'd': 1}
                    elif card:
                        s = card.get(L['id']) or next(iter(card.values()))
                        out[k] = {'e': s['e'], 'a': s['a'], 'p': s.get('p', '')}
                    elif k in lex:
                        used.add(k)
                        out[k] = dict(lex[k])
                    else:
                        missing.append(f'{w} ({L["id"]}: {text[:60]})')
                        out[k] = {'e': w, 'a': ''}
            L['ws'] = ws
            if wa:
                L['wa'] = wa
    # a question «what does it mean» shows the word's meaning among the wrong ones: the word needs one, and no wrong one may equal it
    for u in book['units']:
        for L in u['lessons']:
            for s in L['scenes']:
                if s['k'] == 'q' and s['t'] == 'm':
                    k = s['e'].lower()
                    right = (book['words'].get(k) or lex.get(k) or {}).get('a')
                    if not right:
                        missing.append(f'{s["e"]} ({L["id"]}: a meaning question)')
                    elif bare(right) in map(bare, s.get('no', [])):
                        raise SystemExit(f'{L["id"]}: a wrong meaning of {s["e"]} is its meaning')
    if missing:
        raise SystemExit(f'{len(missing)} words with no meaning; add them to words.txt:\n  ' + '\n  '.join(missing))
    idle = [k for k in lex if k not in used] + [f'{w}@{at}' for at, w in own if f'{w}@{at}' not in used]
    book['idle'] = idle
    book['lex'] = {k: {a: b for a, b in v.items() if b} for k, v in out.items()}
    return book


def spoken(book):
    """Every line the page can say: the lessons' lines, and each word with its meaning."""
    out = spoken_lines(book)
    for d in book['lex'].values():
        out['e'].add(d['e'])
        for k, v in pieces(d.get('a', '')):
            out[k].add(v)
    for u in book['units']:
        for L in u['lessons']:
            for a in L.get('wa', {}).values():
                for k, v in pieces(a):
                    out[k].add(v)
    return out


def stats(book):
    n = content.stats(book)
    n['lexicon'] = len(book['lex'])
    n['lessons'] = sum(len(u['lessons']) for u in book['units'])
    n['stations'] = sum(len(L['parts']) for u in book['units'] for L in u['lessons'])
    return n


if __name__ == '__main__':
    b = load()
    print(stats(b))
    print({L['id']: len(L['ws']) for u in b['units'] for L in u['lessons']})
    sp = spoken(b)
    print({k: (len(v), sum(map(len, v))) for k, v in sp.items()})
    if b['idle']:
        print('in words.txt but in no lesson, or on a card already:', ', '.join(b['idle']))
