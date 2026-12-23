#!/usr/bin/env python3
"""Typo Hunters: finds which letters of each word make which sound, for src/typo/phones.json.

The sounds come from the CMU pronouncing dictionary (the pip package cmudict, only needed here: phones.json is kept in the
repo). Each word is cut into letter teams, each with its sound, by the cheapest match in the tables below:
  elephant -> e:EH l:L e:AH ph:F a:AH n:N t:T        knife -> k:- n:N i:AY f:F e:-
A sound «-» is a quiet letter. The page (src/typo/js/think.js) compares what he wrote with these teams.

usage: PYTHONPATH=<folder with cmudict> python3 tools/typo-phones.py          (writes phones.json, prints every word)
"""
import importlib.util
import json
import re
import sys
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('typo_content', ROOT / 'src/typo/content.py')
content = importlib.util.module_from_spec(spec)
spec.loader.exec_module(content)

# sound -> the letter teams that can write it, cheapest (most usual) first
T = {
    'AA': 'o a ar ho ea oh', 'AE': 'a au ai', 'AH': 'u a o e i ou oe y ai io eo oo iou au',
    'AO': 'o aw au a ough augh oa ou oo oor ore our', 'AW': 'ou ow ough', 'AY': 'i y igh ie ye uy eye eigh ei ai is',
    'B': 'b bb', 'CH': 'ch tch t', 'D': 'd dd ed ld', 'DH': 'th', 'EH': 'e ea a ai ie u ay ue ei', 'ER': 'er ir ur or ear ar re our r ure',
    'EY': 'a ai ay ey eigh ea ei', 'F': 'f ff ph gh', 'G': 'g gg gu gh', 'HH': 'h wh', 'IH': 'i y e ui u o a ie ee ea ai ei',
    'IY': 'e ee ea y ie i ey eo ei', 'JH': 'j g dge ge d dg', 'K': 'k c ck ch q cc', 'L': 'l ll', 'M': 'm mm', 'N': 'n nn', 'NG': 'ng n',
    'OW': 'o oa ow oe ough ou', 'OY': 'oi oy', 'P': 'p pp', 'R': 'r rr', 'S': 's ss c ce se st', 'SH': 'sh s ch ti ci ssi',
    'T': 't tt ed d', 'TH': 'th', 'UH': 'oo u ou o', 'UW': 'oo u ue ew ui o ou oe ough eau', 'V': 'v ve f', 'W': 'w wh u', 'Y': 'y i', 'Z': 'z zz s se ze',
    'ZH': 's g ge si',
}
MULTI = {   # letters -> several sounds at once
    'x': ['K S', 'G Z'], 'qu': ['K W'], 'le': ['AH L'], 'el': ['AH L'], 'al': ['AH L'], 'tion': ['SH AH N', 'CH AH N'], 'sion': ['ZH AH N', 'SH AH N'],
    'ture': ['CH ER'], 'one': ['W AH N'], 'ed': ['IH D', 'AH D'], 'u': ['Y UW', 'Y AH', 'Y ER'], 'air': ['EH R'], 'are': ['EH R'], 'ear': ['EH R', 'IH R', 'IY R'], 'ere': ['EH R', 'IH R', 'IY R'], 'eir': ['EH R'],
    'ar': ['AA R', 'AO R', 'EH R'], 'or': ['AO R'], 'ore': ['AO R'], 'our': ['AO R'], 'oor': ['AO R'], 'ire': ['AY ER'], 'our ': ['AW ER'],
    'er': ['AH R', 'EH R'], 'ur': ['UH R', 'Y ER'], 'ew': ['Y UW'], 'eau': ['Y UW'], 'zz': ['T S'], 'z': ['T S'], 'wh': ['HH W'],
}
QUIET = {'e': 0.9, 'k': 1.6, 'w': 1.6, 'g': 1.9, 'b': 1.6, 't': 1.9, 'l': 1.7, 'h': 1.5, 's': 2.0, 'd': 2.0, 'n': 2.2, 'c': 2.4, 'r': 2.4, 'o': 2.1, 'a': 2.6, 'i': 2.6, 'u': 2.1, 'gh': 1.7, 'p': 2.6}

# words whose dictionary entry is not the careful way to say them, or whose cut is better given by hand
HAND = {
    'February': 'f:F e:EH b:B r:R u:UW a:EH r:R y:IY', 'Wednesday': 'w:W e:EH d:- n:N e:- s:Z d:D ay:EY', 'people': 'p:P eo:IY p:P le:AH+L',
    'one': 'one:W+AH+N', 'once': 'on:W+AH+N ce:S', 'eye': 'eye:AY', 'who': 'wh:HH o:UW', 'two': 't:T w:- o:UW', 'eighth': 'eigh:EY th:TH',
    'chocolate': 'ch:CH o:AO c:K o:AH l:L a:AH t:T e:-', 'vegetable': 'v:V e:EH g:JH e:AH t:T a:AH b:B le:AH+L', 'different': 'd:D i:IH ff:F er:ER e:AH n:N t:T',
    'interesting': 'i:IH n:N t:T er:ER e:EH s:S t:T i:IH ng:NG', 'family': 'f:F a:AE m:M i:AH l:L y:IY', 'camera': 'c:K a:AE m:M er:ER a:AH', 'families': 'f:F a:AE m:M i:AH l:L ies:IY+Z',
    'every': 'e:EH v:V er:ER y:IY', 'everyone': 'e:EH v:V er:ER y:IY one:W+AH+N', 'favorite': 'f:F a:EY v:V or:ER i:IH t:T e:-', 'restaurant': 'r:R e:EH s:S t:T au:AH r:R a:AA n:N t:T',
    'temperature': 't:T e:EH m:M p:P er:ER a:AH ture:CH+ER', 'library': 'l:L i:AY b:B r:R ar:EH+R y:IY', 'January': 'j:JH a:AE n:N u:Y+UW a:EH r:R y:IY',
    'beautiful': 'b:B eau:Y+UW t:T i:AH f:F u:AH l:L', 'business': 'b:B u:IH s:Z i:- n:N e:AH ss:S', 'comfortable': 'c:K o:AH m:M f:F or:ER t:T a:AH b:B le:AH+L',
    'squirrel': 's:S qu:K+W ir:ER r:- el:AH+L', 'unusual': 'u:AH n:N u:Y+UW s:ZH u:UW al:AH+L', 'hour': 'h:- our:AW+ER', 'our': 'our:AW+ER', 'answer': 'a:AE n:N s:S w:- er:ER',
    'island': 'i:AY s:- l:L a:AH n:N d:D', 'school': 's:S c:K h:- oo:UW l:L', 'knight': 'k:- n:N igh:AY t:T', 'whole': 'w:- h:HH o:OW l:L e:-', 'which': 'wh:W i:IH ch:CH',
    'whistle': 'wh:W i:IH s:S t:- le:AH+L', 'castle': 'c:K a:AE s:S t:- le:AH+L', 'wrinkle': 'w:- r:R i:IH n:NG k:K le:AH+L', 'little': 'l:L i:IH tt:T le:AH+L',
    'autumn': 'au:AO t:T u:AH m:M n:-', 'honest': 'h:- o:AA n:N e:AH s:S t:T', 'listen': 'l:L i:IH s:S t:- e:AH n:N', 'laugh': 'l:L au:AE gh:F', 'cough': 'c:K ou:AO gh:F',
    'rough': 'r:R ou:AH gh:F', 'tough': 't:T ou:AH gh:F', 'enough': 'e:IH n:N ou:AH gh:F', 'heart': 'h:HH ear:AA+R t:T', 'minute': 'm:M i:IH n:N u:AH t:T e:-',
    'could': 'c:K ou:UH l:- d:D', 'should': 'sh:SH ou:UH l:- d:D', 'would': 'w:W ou:UH l:- d:D', "couldn't": "c:K ou:UH l:- d:D n:AH+N ':- t:T",
    'said': 's:S ai:EH d:D', 'was': 'w:W a:AH s:Z', 'what': 'wh:W a:AH t:T', 'does': 'd:D oe:AH s:Z', 'some': 's:S o:AH m:M e:-', 'come': 'c:K o:AH m:M e:-', 'have': 'h:HH a:AE v:V e:-',
    'were': 'w:W ere:ER', 'their': 'th:DH eir:EH+R', 'there': 'th:DH ere:EH+R', "they're": "th:DH ey:EH ':- re:R", 'where': 'wh:W ere:EH+R', 'wear': 'w:W ear:EH+R',
    "you're": "y:Y ou:UH ':- re:R", 'your': 'y:Y our:AO+R', "we're": "w:W e:IH ':- re:R", "I'm": "i:AY ':- m:M", "I've": "i:AY ':- ve:V", "let's": "l:L e:EH t:T ':- s:S",
    "she's": "sh:SH e:IY ':- s:Z", "that's": "th:DH a:AE t:T ':- s:S", "it's": "i:IH t:T ':- s:S", "don't": "d:D o:OW n:N ':- t:T", "can't": "c:K a:AE n:N ':- t:T", "won't": "w:W o:OW n:N ':- t:T",
    "isn't": "i:IH s:Z n:AH+N ':- t:T", "didn't": "d:D i:IH d:D n:AH+N ':- t:T", "doesn't": "d:D oe:AH s:Z n:AH+N ':- t:T", "wasn't": "w:W a:AH s:Z n:AH+N ':- t:T",
    'pizza': 'p:P i:IY zz:T+S a:AH', 'giraffe': 'g:JH i:ER r:- a:AE ff:F e:-', 'bicycle': 'b:B i:AY c:S y:IH c:K le:AH+L', 'cereal': 'c:S e:IH r:R e:IY al:AH+L', 'orange': 'o:AO r:R a:AH n:N g:JH e:-',
    'curtain': 'c:K ur:ER t:T ai:AH n:N', 'mountain': 'm:M ou:AW n:N t:T ai:AH n:N', 'surprise': 's:S ur:ER p:P r:R i:AY s:Z e:-', 'dinosaur': 'd:D i:AY n:N o:AH s:S aur:AO+R', 'astronaut': 'a:AE s:S t:T r:R o:AH n:N au:AO t:T',
    'mirror': 'm:M i:IH rr:R or:ER', 'carrot': 'c:K a:EH rr:R o:AH t:T', 'berries': 'b:B e:EH rr:R ies:IY+Z', 'strawberry': 's:S t:T r:R aw:AO b:B e:EH rr:R y:IY', 'carried': 'c:K a:EH rr:R i:IY ed:D', 'hurried': 'h:HH ur:ER r:- i:IY ed:D', 'worried': 'w:W or:ER r:- i:IY ed:D',
    'cried': 'c:K r:R i:AY ed:D', 'tried': 't:T r:R i:AY ed:D', 'dried': 'd:D r:R i:AY ed:D', 'copied': 'c:K o:AA p:P i:IY ed:D', 'studied': 's:S t:T u:AH d:D i:IY ed:D',
    'babies': 'b:B a:EY b:B ies:IY+Z', 'cities': 'c:S i:IH t:T ies:IY+Z', 'stories': 's:S t:T or:AO+R ies:IY+Z', 'countries': 'c:K ou:AH n:N t:T r:R ies:IY+Z', 'police': 'p:P o:AH l:L i:IY c:S e:-',
    'cookie': 'c:K oo:UH k:K ie:IY', 'monkey': 'm:M o:AH n:NG k:K ey:IY', 'favorite ': '', 'thousand': 'th:TH ou:AW s:Z a:AH n:N d:D', 'Tuesday': 't:T ue:UW s:Z d:D ay:EY', 'Thursday': 'th:TH ur:ER s:Z d:D ay:EY',
    'seahorse': 's:S ea:IY h:HH or:AO+R se:S', 'alone': 'a:AH l:L o:OW n:N e:-', 'Saturday': 'S:S a:AE t:T ur:ER d:D ay:EY', 'around': 'a:AH r:R ou:AW n:N d:D', 'calm': 'c:K a:AA l:- m:M', 'to': 't:T o:UW', 'direction': 'd:D i:AH r:R e:EH c:K tion:SH+AH+N', 'forty': 'f:F or:AO+R t:T y:IY', 'four': 'f:F our:AO+R',
    'video': 'v:V i:IH d:D e:IY o:OW', 'question': 'qu:K+W e:EH s:S tion:CH+AH+N', 'television': 't:T e:EH l:L e:AH v:V i:IH sion:ZH+AH+N', 'computer': 'c:K o:AH m:M p:P u:Y+UW t:T er:ER', 'newspaper': 'n:N ew:UW s:Z p:P a:EY p:P er:ER',
    'sandwich': 's:S a:AE n:N d:D w:W i:IH ch:CH', 'grandmother': 'g:G r:R a:AE n:N d:D m:M o:AH th:DH er:ER', 'eleven': 'e:IH l:L e:EH v:V e:AH n:N', 'second': 's:S e:EH c:K o:AH n:N d:D', 'hundred': 'h:HH u:AH n:N d:D r:R e:AH d:D',
    'weekend': 'w:W ee:IY k:K e:EH n:N d:D', 'peanut': 'p:P ea:IY n:N u:AH t:T', 'something': 's:S o:AH m:M e:- th:TH i:IH ng:NG', 'homework': 'h:HH o:OW m:M e:- w:W or:ER k:K', 'airplane': 'air:EH+R p:P l:L a:EY n:N e:-',
}


def cut(word, phones):
    """The cheapest way to share the sounds of a word among its letters: (cost, [(letters, sounds)])."""
    w = word.lower()

    @lru_cache(None)
    def go(i, j):
        if i == len(w):
            return (0, ()) if j == len(phones) else (99, ())
        best = (99, ())

        def take(cost, letters, sounds, ni, nj):
            nonlocal best
            c, rest = go(ni, nj)
            if cost + c < best[0]:
                best = (cost + c, ((letters, sounds),) + rest)

        for n in (1, 2, 3, 4, 5):
            g = w[i:i + n]
            if len(g) < n:
                break
            if j < len(phones):
                ways = T.get(phones[j], '').split(' ')
                if g in ways:
                    take(0.1 + 0.03 * ways.index(g) + (0.0 if n > 1 else 0.05), g, phones[j], i + n, j + 1)
            for seq in MULTI.get(g, []):
                s = seq.split(' ')
                if phones[j:j + len(s)] == s:
                    take(0.16, g, '+'.join(s), i + n, j + len(s))
            if g in QUIET and not (n == 1 and i + 1 < len(w) and w[i + 1] == g and False):
                take(QUIET[g] + (0 if g != 'e' or i + n == len(w) else 0.4), g, '-', i + n, j)
        return best

    return go(0, 0)


def main():
    import cmudict
    d = cmudict.dict()
    book, _ = content.load(check=False)
    words = [w['w'] for z in book['zones'] for s in z['secrets'] for w in s['words']]
    out, lost = {}, []
    for w in words:
        if HAND.get(w):
            g = HAND[w]
        else:
            tries = [[re.sub(r'\d', '', p) for p in ph] for ph in d.get(w.lower(), [])]
            got = min((cut(w, tuple(t)) if False else cut(w, t) for t in tries), key=lambda x: x[0], default=(99, ()))
            if got[0] >= 50:
                lost.append((w, tries))
                continue
            g = ' '.join(f'{a}:{b}' for a, b in got[1])
        # the capital letters of the word are kept
        k, parts = 0, []
        for x in g.split(' '):
            a, _, b = x.rpartition(':')
            parts.append(w[k:k + len(a)] + ':' + b)
            k += len(a)
        out[w] = ' '.join(parts)
    (ROOT / 'src/typo/phones.json').write_text(json.dumps(out, ensure_ascii=False, indent=0) + '\n', encoding='utf-8')
    for z in book['zones']:
        for s in z['secrets']:
            print(s['id'] + ': ' + ' · '.join(re.sub(r':-', '°', out.get(w['w'], '??' + w['w'])).replace('+', '') for w in s['words']))
    print('no cut found for:', lost)


if __name__ == '__main__':
    main()
