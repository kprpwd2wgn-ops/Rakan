#!/usr/bin/env python3
"""Typo Hunters: reads the lessons in content/z1.txt ... z8.txt, checks them and returns them as one tree.
Used by src/build.py (the page) and tools/typo-voices.py (what is spoken).

A zone file, line by line:
  @zone id | name | tagline
  @secret id | title | WRONG SIGN > RIGHT SIGN | species | the Typo's name      a lesson; its sign in the city is broken
  s text :: show     Sara says the text, and the page shows ...
  r text :: show     Ryan says it
      {ck} in a text is written as a letter team and said letter by letter (C, K).
      show is one of:  sign | typo | cards a, b, c | big text | sum a + b = c | vs a / b
      in cards and sums, [..] marks the letters to look at.
  sort name: a, b, c | name: d, e, f     the sorting game of the lesson
  w word | picture | clue | sentence | trick
      word is written with - between its claps (syllables) and [..] around the letters the lesson is about.
      The clue never holds the word; the sentence holds it exactly (it is also used for dictation). The trick is optional.

Each word also gets its sounds: phones.json (made by tools/typo-phones.py from the CMU pronouncing dictionary) says which
letters make which sound, e.g. elephant = e l e ph a n t. The page uses them to find out what kind of mistake was made.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SPECIES = ['copycat', 'nibbler', 'twinzy', 'swapper', 'hush', 'snatch', 'wobbler', 'flipper', 'tailer', 'sticky', 'shrinky']
SHOWS = ('sign', 'typo', 'cards', 'big', 'sum', 'vs')


def plain(marked):
    """fin-i[sh] -> finish"""
    return re.sub(r'[\[\]-]', '', marked).strip()


def marks(marked):
    """fin-i[sh] -> [[4, 6]]: where the marked letters are in the word"""
    out, n, start = [], 0, None
    for ch in marked:
        if ch == '[':
            start = n
        elif ch == ']':
            out.append([start, n])
        elif ch != '-':
            n += 1
    return out


def claps(marked):
    return [x for x in re.sub(r'[\[\]]', '', marked).strip().split('-') if x]


def words_in(text):
    return re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?", text)


def load(check=True):
    errors, zones, seen = [], [], {}
    sounds = {}
    p = os.path.join(HERE, 'phones.json')
    if os.path.exists(p):
        sounds = json.load(open(p, encoding='utf-8'))
    for f in sorted(os.listdir(os.path.join(HERE, 'content'))):
        if not re.fullmatch(r'z\d+\.txt', f):
            continue
        zone = secret = None
        for i, line in enumerate(open(os.path.join(HERE, 'content', f), encoding='utf-8'), 1):
            line = line.rstrip('\n')
            if not line.strip() or line.startswith('#'):
                continue
            where = f'{f}:{i}'

            def bad(msg):
                errors.append(f'{where}: {msg}')

            if line.startswith('@zone '):
                c = [x.strip() for x in line[6:].split('|')]
                zone = {'id': c[0], 'name': c[1], 'tag': c[2], 'secrets': []}
                zones.append(zone)
            elif line.startswith('@secret '):
                c = [x.strip() for x in line[8:].split('|')]
                if len(c) != 5:
                    bad('a secret has 5 parts')
                    continue
                wrong, right = [x.strip() for x in c[2].split('>')]
                if c[3] not in SPECIES:
                    bad('unknown species ' + c[3])
                secret = {'id': c[0], 'name': c[1], 'wrong': wrong, 'right': right, 'sp': c[3], 'typo': c[4], 'talk': [], 'sort': None, 'words': []}
                zone['secrets'].append(secret)
            elif re.match(r'[sr] ', line):
                text, _, show = line[2:].partition(' :: ')
                show = show.strip()
                kind, _, arg = show.partition(' ')
                if kind not in SHOWS:
                    bad(f'unknown show «{show}»')
                item = {'who': line[0], 't': text.strip(), 'k': kind}
                if arg:
                    item['a'] = [x.strip() for x in (re.split(r',\s*', arg) if kind == 'cards' else re.split(r'\s+[+=]\s+', arg) if kind == 'sum' else re.split(r'\s+/\s+', arg) if kind == 'vs' else [arg])]
                if kind == 'sum' and len(item.get('a', [])) != 3:
                    bad('a sum is a + b = c')
                if text.count('{') != text.count('}'):
                    bad('braces')
                secret['talk'].append(item)
            elif line.startswith('sort '):
                bins = []
                for b in line[5:].split('|'):
                    name, _, ws = b.partition(':')
                    bins.append({'n': name.strip(), 'w': [x.strip() for x in ws.split(',') if x.strip()]})
                if len(bins) != 2 or any(len(b['w']) < 2 for b in bins):
                    bad('sort needs two groups')
                secret['sort'] = bins
            elif line.startswith('w '):
                c = [x.strip() for x in line[2:].split('|')]
                if len(c) not in (4, 5):
                    bad('a word has 4 or 5 parts')
                    continue
                w = plain(c[0])
                item = {'w': w, 'm': marks(c[0]), 'c': claps(c[0]), 'p': c[1], 'clue': c[2], 's': c[3]}
                if len(c) == 5:
                    item['tip'] = c[4]
                if w.lower() in seen:
                    bad(f'«{w}» is already taught in {seen[w.lower()]}')
                seen[w.lower()] = secret['id']
                low = [x.lower() for x in words_in(c[3])]
                if w.lower() not in low:
                    bad(f'the sentence does not hold «{w}»: {c[3]}')
                elif low.count(w.lower()) > 1:
                    bad(f'the sentence holds «{w}» twice')
                if w.lower() in [x.lower() for x in words_in(c[2])]:
                    bad(f'the clue gives «{w}» away: {c[2]}')
                if not re.search(r'[.!?]$', c[3]) or not c[3][0].isupper():
                    bad('the sentence needs a capital letter and an end mark: ' + c[3])
                if len(low) > 10:
                    bad(f'a long sentence ({len(low)} words): {c[3]}')
                if not item['m'] and secret['id'] not in ('compound', 'lost-vowels', 'days', 'rebels-2', 'sh-ch', 'soft-g', 'ee-ea'):
                    bad(f'«{w}» has no marked letters')
                g = sounds.get(w)
                if g:
                    item['g'] = g
                    if ''.join(x.split(':')[0] for x in g.split(' ')) != w:
                        bad(f'phones.json does not match «{w}»: {g}')
                elif check:
                    bad(f'no sounds for «{w}»: run python3 tools/typo-phones.py')
                secret['words'].append(item)
            else:
                bad('cannot read: ' + line[:60])
    ids = [s['id'] for z in zones for s in z['secrets']]
    for x in {x for x in ids if ids.count(x) > 1}:
        errors.append('two secrets are called ' + x)
    for z in zones:
        for s in z['secrets']:
            if not s['sort']:
                errors.append(s['id'] + ' has no sorting game')
            if not (10 <= len(s['words']) <= 16):
                errors.append(f"{s['id']} has {len(s['words'])} words")
            if not 3 <= len(s['talk']) <= 7:
                errors.append(f"{s['id']} has {len(s['talk'])} lines of talk")
    book = {'zones': zones}
    more(book, errors)
    if check and errors:
        sys.exit('Typo Hunters content:\n  ' + '\n  '.join(errors))
    return book, errors


def rows(name):
    for i, line in enumerate(open(os.path.join(HERE, 'content', name), encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if line.strip() and not line.startswith('#'):
            yield f'{name}:{i}', line


def more(book, errors):
    """The other files: ui.txt (the program's own lines), stories.txt (dictation), news.txt (the bosses' newspapers),
    prompts.txt (ideas for free writing)."""
    zones = [z['id'] for z in book['zones']]
    ui, stories, news, prompts = {}, [], {}, []
    for where, line in rows('ui.txt'):
        c = [x.strip() for x in line.split('|')]
        if len(c) != 3 or c[1] not in ('s', 'r', 'sr') or c[0] in ui:
            errors.append(f'{where}: a spoken line is id | s, r or sr | text')
            continue
        ui[c[0]] = {'who': c[1], 't': c[2]}
    for where, line in rows('stories.txt'):
        if line.startswith('@story '):
            c = [x.strip() for x in line[7:].split('|')]
            stories.append({'id': c[0], 'z': c[1], 'name': c[2], 'who': 'sr'[len(stories) % 2], 's': []})
            if c[1] not in zones:
                errors.append(f'{where}: no zone {c[1]}')
        else:
            stories[-1]['s'].append(line.strip())
            if len(words_in(line)) > 11 or not re.search(r'[.!?]$', line):
                errors.append(f'{where}: too long, or no end mark')
    for where, line in rows('news.txt'):
        if line.startswith('@news '):
            c = [x.strip() for x in line[6:].split('|')]
            last = news[c[0]] = {'boss': c[1], 'head': c[2]}
            if c[0] not in zones:
                errors.append(f'{where}: no zone {c[0]}')
        else:
            last['t'] = line.strip()
            n = len(re.findall(r'\{[^=}]+=[^=}]+\}', line))
            if n != 8:
                errors.append(f'{where}: {n} spoiled words, not 8')
    for where, line in rows('prompts.txt'):
        c = [x.strip() for x in line.split('|')]
        if len(c) != 3:
            errors.append(f'{where}: a writing idea has 3 parts')
            continue
        prompts.append({'t': c[0], 'w': [x.strip() for x in c[1].split(',')], 'p': c[2], 'who': 'sr'[len(prompts) % 2]})
    for z in zones:
        if z not in news:
            errors.append('no newspaper for ' + z)
    book.update(ui=ui, stories=stories, news=news, prompts=prompts)


PIECES = {'un', 're', 'dis', 'mis', 'ful', 'less', 'ly', 'e', 'es', 'ing', 'ed', 'er', 'not', 'are'}


def tapped(secret, taught):
    """Words of a lesson's cards and sorting game that are not taught anywhere: he can tap them, so they are recorded."""
    out = []
    for t in secret['talk']:
        a = t.get('a', [])
        if t['k'] == 'sum':
            a = [a[0], a[2]]
        if t['k'] in ('cards', 'vs', 'sum'):
            out += [plain(x) for x in a]
    for b in secret['sort'] or []:
        out += b['w']
    return [x for x in dict.fromkeys(out) if x.lower() not in taught and x not in PIECES]


NAMES = {'i', 'abha', 'ali', 'jeddah', 'lina', 'omar', 'riyadh', 'sara', 'ryan', 'english'}


def lines(book):
    """Everything that is spoken: dicts with who (s Sara, r Ryan), t (the text; lesson talk keeps its {ck} marks),
    kind (word, sent, talk, ui, letter) and pack. The words of a lesson are said by one of the two and its sentences by
    the other; they change places in the next lesson. The words go in one pack per zone, the rest of a lesson in its own."""
    out, seen = [], set()

    def add(who, t, kind, pack):
        k = (who, t, kind == 'letter')
        if k not in seen:
            seen.add(k)
            out.append({'who': who, 't': t, 'kind': kind, 'pack': pack})

    for k, u in book['ui'].items():
        for who in u['who']:
            add(who, u['t'], 'ui', 'core')
    for who in 'sr':
        for ch in 'abcdefghijklmnopqrstuvwxyz':
            add(who, ch, 'letter', 'core')
    taught = {w['w'].lower() for z in book['zones'] for s in z['secrets'] for w in s['words']}
    extra = set()
    n = 0
    for z in book['zones']:
        for s in z['secrets']:
            a, b = ('s', 'r') if n % 2 == 0 else ('r', 's')
            n += 1
            s['vw'], s['vs'] = a, b
            for w in s['words']:
                add(a, w['w'], 'word', 'w-' + z['id'])
            for x in tapped(s, taught):
                if x.lower() not in extra:
                    extra.add(x.lower())
                    add(a, x, 'word', 'w-' + z['id'])
            for t in s['talk']:
                add(t['who'], t['t'], 'talk', s['id'])
            for w in s['words']:
                add(b, w['s'], 'sent', s['id'])
    for st in book['stories']:
        for t in st['s']:
            add(st['who'], t, 'sent', 'stories')
    for p in book['prompts']:
        add(p['who'], p['t'], 'sent', 'prompts')
    # the other words of the sentences and stories, for the moment he writes one of them wrong (Sara, a pack per letter)
    have = {x['t'].lower() for x in out if x['kind'] == 'word'}
    texts = [w['s'] for z in book['zones'] for s in z['secrets'] for w in s['words']] + [t for st in book['stories'] for t in st['s']]
    more = {}
    for t in texts:
        for m in re.finditer(r"[A-Za-z']+", t):
            w = m.group(0).strip("'")
            if w and w.lower() not in have:
                start = m.start() == 0 or re.search(r'[.!?]\s*$', t[:m.start()])
                more.setdefault(w.lower(), set()).add('' if start else w)
    for k in sorted(more):
        names = [w for w in more[k] if w]                      # a word seen with a capital inside a sentence is a name
        add('s', names[0] if names and all(w[0].isupper() for w in names) else k.capitalize() if k in NAMES else k, 'word', 'x-' + k[0])
    return out


def stats(book):
    w = [x for z in book['zones'] for s in z['secrets'] for x in s['words']]
    return f"{len(book['zones'])} zones, {sum(len(z['secrets']) for z in book['zones'])} secrets, {len(w)} words"


if __name__ == '__main__':
    b, errs = load(check=False)
    print(stats(b))
    print('\n'.join(errs) or 'no mistakes found')
    ls = lines(b)
    for kind in ('word', 'letter', 'sent', 'talk', 'ui'):
        k = [x for x in ls if x['kind'] == kind]
        print(f"{kind}: {len(k)} lines, {sum(len(x['t']) for x in k)} characters")
