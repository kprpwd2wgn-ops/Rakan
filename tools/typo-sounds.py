#!/usr/bin/env python3
"""Typo Hunters: writes src/typo/sounds.txt, how the most used words sound (the first four lines of src/typo/dict.txt), letter
team by letter team, so that the free-writing checker can find the word he meant from its sound (rane -> rain, dore -> door,
foto -> photo).

The first line is the list of sounds, each with the one sign that stands for it below:   T=a AH=b ... AO+R=E
Then a line for each of these four lines of dict.txt, a code for each of its words in alphabetical order: a sign for each
letter team, with a number before it when the team has more than one letter. h3E means d:D oor:AO+R (door). 0: no sounds known.
Run it again after tools/typo-dict.py, or the codes belong to other words.

usage: PYTHONPATH=<folder with cmudict> python3 tools/typo-sounds.py
"""
import importlib.util
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('typo_phones', ROOT / 'tools/typo-phones.py')
P = importlib.util.module_from_spec(spec)
spec.loader.exec_module(P)
P.MULTI.setdefault('es', []).extend(['IH Z', 'AH Z'])
P.MULTI['ies'] = ['IY Z']
P.MULTI['le'].append('L')          # needle, when the dictionary has no vowel there
SIGNS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%()*+,-./:;=?@^_~|'


def main():
    import cmudict
    d = cmudict.dict()
    tiers = [l.split(' ') for l in (ROOT / 'src/typo/dict.txt').read_text(encoding='utf-8').strip().split('\n')]
    out, lost = {}, []
    for w in sorted({w for t in tiers[:4] for w in t}):
        tries = [[re.sub(r'\d', '', p) for p in ph] for ph in d.get(w, [])]
        hand = P.HAND.get(w)
        if hand:
            teams = [(x.rpartition(':')[0], x.rpartition(':')[2]) for x in hand.split(' ')]
        else:
            got = min((P.cut(w, t) for t in tries), key=lambda x: x[0], default=(99, ()))
            if got[0] >= 50:
                lost.append(w)
                continue
            teams = list(got[1])
        assert ''.join(a for a, _ in teams).lower() == w, (w, teams)
        out[w] = teams
    n = Counter(s for t in out.values() for _, s in t)
    order = [s for s, _ in n.most_common()]
    assert len(order) <= len(SIGNS), len(order)
    sign = dict(zip(order, SIGNS))
    lines = [' '.join(f'{s}={sign[s]}' for s in order)]
    for t in tiers[:4]:
        lines.append(' '.join(''.join((str(len(a)) if len(a) > 1 else '') + sign[s] for a, s in out[w]) if w in out else '0' for w in sorted(t)))
    (ROOT / 'src/typo/sounds.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(len(out), 'words,', sum(len(x) + 1 for x in lines), 'characters;', len(order), 'sounds; no cut for', len(lost), ':', ' '.join(lost[:400]))


if __name__ == '__main__':
    main()
