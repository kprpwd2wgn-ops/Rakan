#!/usr/bin/env python3
"""Typo Hunters: makes src/typo/dict.txt, the words the free-writing checker knows.

Three lines of words, the most used first (3,000, then 5,000, then the rest): the checker offers a more usual word before a
rare one. The words are those found both in SCOWL (the npm package wordlist-english, sizes 10-50, American and British) and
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
    out = sorted(set(out) | set(extra), key=lambda w: (-word_frequency(w, 'en'), w))
    (ROOT / 'src/typo/dict.txt').write_text('\n'.join(' '.join(sorted(x)) for x in (out[:3000], out[3000:8000], out[8000:])) + '\n', encoding='utf-8')
    print(len(out), 'words,', (ROOT / 'src/typo/dict.txt').stat().st_size, 'bytes')


if __name__ == '__main__':
    main()
