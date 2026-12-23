#!/usr/bin/env python3
"""Typo Hunters: makes src/typo/dict.txt, the words the free-writing checker knows.

Five lines of words: those everybody writes all the time (the first block of kidwords.txt), those children write (its topics,
with their endings, the lessons and stories, and the 500 most used), then the most used others (3,000, then 5,000, then the
rest): the checker offers a more usual word before a rare one. The words are those found both in SCOWL (the npm package wordlist-english, sizes 10-50, American and British) and
among the 40,000 most used English words (the pip package wordfreq), and every word the program itself uses.
Rude words, alcohol, gambling and the like are left out, so they are never offered to a child.

usage: PYTHONPATH=<folder with wordfreq> python3 tools/typo-dict.py <folder of the npm package wordlist-english>
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_OF_BOUNDS = re.compile(r'''^(sex\w*|porn\w*|fuck\w*|shit\w*|bitch\w*|bastard\w*|cunt\w*|dick|dicks|cock|cocks|pussy|penis\w*|vagina\w*|rape\w*|rapist\w*|slut\w*|whore\w*|damn\w*|crap\w*|piss\w*|ass|asses|asshole\w*|arse\w*|boob\w*|breast\w*|nude\w*|naked|nipple\w*|orgasm\w*|erotic\w*
|prostitut\w*|genital\w*|erection\w*|masturbat\w*|incest\w*|lesbian\w*|gay|gays|homosexual\w*|bisexual\w*|transgender\w*|condom\w*|sperm\w*|semen|anal|oral|cum|tit|tits|butt|butts|fart\w*|poop\w*|pee|turd\w*|nigg\w*|negro\w*|faggot\w*|fag|fags|retard\w*
|beer\w*|wine|wines|vodka\w*|whisk\w*|liquor\w*|alcohol\w*|drunk\w*|brandy|gin|rum|champagne|booze|pub|pubs|cocktail\w*|marijuana|cocaine|heroin|cannabis|drug|drugs|drugged|addict\w*|cigarette\w*|tobacco|casino\w*|gambl\w*|betting|poker|lottery|pork|bacon|ham|pig|pigs
|kill\w*|murder\w*|suicid\w*|terror\w*|genocid\w*|bomb\w*|massacre\w*|behead\w*|tortur\w*|satan\w*|devil\w*|demon\w*|witch\w*|hell|bra|bras|panties|lingerie|thong|bikini\w*|stripper\w*|lust\w*|fetish\w*|hooker\w*|pimp\w*|abortion\w*|pregnan\w*|horny|kinky|slave\w*|corpse\w*|coffin\w*)$'''.replace('\n', ''), re.I)

# real words that a child nearly always writes for another one (rite for right, lite for light): the checker must not take them
NEVER = set('''rite rites lite wright thru hart strait straits mite mites busses leafs fanny whit wold cher tho nite wen hes shes pleas bred ante storey buss wat wich ware wud yer'''.split())



def ends(b):
    """A word with its usual endings: play -> plays, played, playing; city -> cities; run -> running."""
    y, e = re.search('[^aeiou]y$', b), re.search('[^aeiou]e$|ue$', b)
    st = b[:-1] + 'i' if y else b[:-1] if e else b + b[-1] if re.fullmatch('[^aeiou]*[aeiou][bdgklmnprt]', b) else b
    return {b[:-1] + 'ies' if y else b + 'es' if re.search('(s|x|z|ch|sh)$', b) else b + 's', st + 'ed', (b if y else st) + 'ing', st + 'er', st + 'est', (b[:-1] + 'i' if y else b) + 'ly'}


def bases(w):
    return {w[:-k] + a for k in range(1, 5) if len(w) - k > 1 for a in ('', 'e', 'y')}


def main():
    from wordfreq import top_n_list, word_frequency
    pkg = Path(sys.argv[1])
    scowl, easy = set(), set()
    for f in pkg.glob('*-words-*.json'):
        kind, size = f.stem.split('-words-')
        if kind in ('english', 'american', 'british') and int(size) <= 50:
            got = {w for w in json.loads(f.read_text()) if re.fullmatch(r"[a-z]+", w)}
            scowl |= got
            if int(size) <= 35:
                easy |= got
    spec = importlib.util.spec_from_file_location('typo_content', ROOT / 'src/typo/content.py')
    c = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(c)
    book, _ = c.load(check=False)
    texts = [w[k] for z in book['zones'] for s in z['secrets'] for w in s['words'] for k in ('w', 's', 'clue')] + [t for s in book['stories'] for t in s['s']] + [p['t'] + ' ' + ' '.join(p['w']) for p in book['prompts']]
    texts += [re.sub(r'\{[^=}]+=([^}]+)\}', r'\1', n['t']) for n in book['news'].values()]
    own = {w.lower() for t in texts for w in re.findall(r"[A-Za-z]+", re.sub(r"[A-Za-z]+'[a-z]+", ' ', t))}
    few = {'a', 'i', 'am', 'an', 'as', 'at', 'be', 'by', 'do', 'go', 'he', 'hi', 'if', 'in', 'is', 'it', 'me', 'my', 'no', 'of', 'oh', 'ok', 'on', 'or', 'ox', 'so', 'to', 'tv', 'up', 'us', 'we', 'mr', 'mrs', 'dr', 'yay', 'wow', 'ha', 'um', 'ah'}
    out = []
    for w in top_n_list('en', 40000):
        if re.fullmatch('[a-z]+', w) and w not in out and w in scowl and (len(w) > 2 or w in few) and not OUT_OF_BOUNDS.match(w):
            out.append(w)
    have = set(out)
    extra = sorted((own | few) - have, key=lambda w: -word_frequency(w, 'en'))
    print('words of the program that the lists did not have:', ' '.join(extra))
    out = [w for i, w in enumerate(out) if i < 17000 or w in easy]      # everyday words, however seldom adults write them (crayon, crumb)
    core, kid, more = ({w for l in x.split('\n') if not l.startswith('#') for w in l.split()} for x in re.split('# topics\n|# more\n', (ROOT / 'src/typo/kidwords.txt').read_text(encoding='utf-8')))
    kid |= core
    print('words of kidwords.txt that the lists did not have:', ' '.join(sorted((kid | more) - set(out) - set(extra))))
    out = sorted((set(out) | set(extra) | kid | more) - NEVER, key=lambda w: (-word_frequency(w, 'en'), w))
    first = {w for w in out if w in kid or w in own or any(b in kid and w in ends(b) for b in bases(w))} | set(out[:500])
    new = more - set(own) - {w for w in scowl if w in easy}
    rest = [w for w in out if w not in first and w not in new] + [w for w in out if w in new and w not in first]          # «more» stands last
    (ROOT / 'src/typo/dict.txt').write_text('\n'.join(' '.join(sorted(x)) for x in (core & set(out), first - core, rest[:3000], rest[3000:8000], rest[8000:])) + '\n', encoding='utf-8')
    print(len(out), 'words,', len(first), 'of them first,', (ROOT / 'src/typo/dict.txt').stat().st_size, 'bytes')


if __name__ == '__main__':
    main()
