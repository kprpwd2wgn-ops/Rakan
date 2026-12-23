#!/usr/bin/env python3
"""Records again the Arabic lines that sound wrong, each in a few ways, listens to every try and keeps the best one.

  AZURE_SPEECH_KEY=dummy .ear/venv/bin/python3 tools/arabic-ear/fix.py judged.json out.json [--rounds 1,2] [--min 2] [--also list.json]
  .ear/venv/bin/python3 tools/arabic-ear/fix.py judged.json out.json --hand hand.json     hand.json: {line: [SSML to try, ...]}
  .ear/venv/bin/python3 tools/arabic-ear/fix.py out.json --choose mine.json                mine.json: {line: SSML already tried}, kept whatever it scored
  .ear/venv/bin/python3 tools/arabic-ear/fix.py --apply out.json

judged.json is what ear.py wrote for the clips there are now. Every line of it with a wrong word and a score of at least --min, or that
is named in --also [[text, [word numbers]], ...], is asked for again. out.json holds, for each such line, its best try (what was sent, the clip,
the score) and the words still wrong; run again with the same out.json, it goes on from there (say, with other --rounds).
--apply puts the tries that beat the old clip in its place: the sound beside the old clip under its new name, and what was sent in
tools/brian-lines.json (nothing there when the plain line came right this time).

The ways of asking (she hears only the sound; the page shows the line as it is written):
  round 1  again   the line as it is: Azure does not always read a line the same way among other lines
           ipa     the wrong words in <phoneme> (as g2p.py reads them)
  round 2  spell   the endings Brian swallows before a stop, spelled out (spell() below): الْأَذْكَا for الْأَذْكَى, هَادِئْءْ for هَادِئٌ
           bang    ! at the end in place of . (or . in place of !)
           strong  as ipa, with the consonant at the end of a word before a stop doubled, and a hamza there tripled
  round 3  compact no short vowel before its own long letter: خُبْزي for خُبْزِي
           sukun   the last word before a stop ends in a sukun
           ipa3    the wrong words and the ones beside them in IPA
  round 4  whole   every word in IPA
  round 5  stress  the wrong words in IPA with the stress marked: where it falls decides how long the vowels and doubled consonants sound
           firm    stress and strong together
           gap     stress, with a tiny break before a wrong word that begins with a hamza (Brian drops it: يَلْعَبُ أَلْعَابَ)
           beat    every word in IPA with the stress marked
  round 6  lead    the wrong word and every word before it back to the last pause in one tag, the stress marked (joined() below)
           one     the whole phrase with the wrong word, from pause to pause, in one tag: the best way for a short phrase, not for a long one
           hah     the ة of a word before a stop as ه: الْقُمَامَهْ
  round 7  tah     lead, with a light t before the ط of the wrong word: the second listener wrote «معقفا», «نشقة», «المحقة» for مِعْطَفًا, نَشِطَةً,
                   الْمَحَطَّةِ, and the right word this way (the t is about 90 ms long then, not 60: far from a doubled one)
What was learned by hand on 23 Dec 2026: a word that loses its hamza after another word (يَلْعَبُ أَلْعَابَ) keeps it after a comma or
<break strength="weak"/>, and in no other way; ظ at the end wants a shadda (لَاحِظّْ).
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import sys
from pathlib import Path
from xml.sax.saxutils import escape

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path[:0] = [str(HERE), str(HERE.parent)]
import brian_sounds as bs  # noqa: E402
import ear  # noqa: E402
import g2p  # noqa: E402
import voice_batch as vb  # noqa: E402

TAKES = ROOT / '.ear/takes'
LUFS, KBPS = -14.5, 48
IPA = {"'": 'ʔ', 'b': 'b', 't': 't', '^': 'θ', 'j': 'dʒ', 'H': 'ħ', 'x': 'x', 'd': 'd', '*': 'ð', 'r': 'r', 'z': 'z', 's': 's', '$': 'ʃ',
       'S': 'sˤ', 'D': 'dˤ', 'T': 'tˤ', 'Z': 'ðˤ', 'E': 'ʕ', 'g': 'ɣ', 'f': 'f', 'q': 'q', 'k': 'k', 'l': 'l', 'm': 'm', 'n': 'n', 'h': 'h',
       'w': 'w', 'y': 'j', 'G': 'ɡ', 'a': 'a', 'i': 'i', 'u': 'u', 'A': 'aː', 'I': 'iː', 'U': 'uː'}
SUKUN = '\u0652'


def ipa(phones):
    out = []
    for p in phones:
        out.append(out[-1] if p == ':' else IPA[p])   # ':' doubles the consonant before it
    return ''.join(out)


ARTICLE = re.compile('^(?:[\u0648\u0641]\u064e)?(?:(?:\u0628\u0650|\u0643\u064e)?\u0627\u064e?|\u0644\u0650)\u0644(?![\u064e\u064f]|\u0650(?!\u0627))')   # (وَ/فَ)(بِ/كَ)ال, لِل


def beat(phones, word):
    """(where the stressed syllable begins, the phones with every doubled consonant written twice). It is the last syllable when that ends in
    a long vowel and a consonant or in two consonants, else the one before it when it is long or closed, else the one before that; never the article."""
    P = []
    for p in phones:
        P.append(P[-1] if p == ':' else p)
    V = [i for i, p in enumerate(P) if p in 'aiuAIU']
    if not V:
        return 0, P
    starts = [0] + [max(v - 1, V[k] + 1) for k, v in enumerate(V[1:])]
    ends = starts[1:] + [len(P)]
    weight = [(2 if P[v] in 'AIU' else 1) + ends[k] - v - 1 for k, v in enumerate(V)]
    n = len(V)
    at = n - 1 if n == 1 or weight[-1] >= 3 else n - 2 if n == 2 or weight[-2] >= 2 else n - 3
    if at == 0 and n > 1 and V[0] > 0 and ARTICLE.match(word):
        at = 1
    return starts[at], P


TA = re.compile('\u0629[\u064b-\u0652]*$')


def say(phones, word, stop, mark=False, hold=False):
    """The IPA of one word. stop: a pause comes after it, and its last a is held, since Brian drops a short one there; a word in ة ends in a clear ah
    (الْقُمَامَةَ, مَدْرَسَةٌ), which both listeners hear better than a long a.
    mark: with the stress marked. hold: its last consonant before a stop is doubled, and a hamza there tripled: Brian swallows it."""
    at, P = beat(phones, word) if mark else (0, phones)
    last = phones[-1]
    end = '' if not stop else ('h' if TA.search(word) else 'ː') if last == 'a' else '' if not hold or last in ':aiuAIU' else IPA[last] * (2 if last == "'" else 1)
    return ipa(P[:at]) + ('ˈ' if mark else '') + ipa(P[at:]) + end


def tagged(text, words, mark=False, hold=False, gap=False):
    """The line with these words (by number) said from IPA, and the g-words of brian_sounds.py as always. gap: a tiny break before such a
    word when it begins with a hamza."""
    W, out, at = g2p.phones(text), [], 0
    g = {m.start(): bs.sound(m.group(), first, last) for m, first, last in bs._words(text) if bs._has_stem(m.group())}
    for k, w in enumerate(W):
        stop = w['pause'] is not None
        P = w['pause'] if stop else w['full']
        sound = g.get(w['at']) or (say(P, w['w'], stop, mark, hold) if k in words else None)
        if sound is None:
            continue
        rest = '<break strength="weak"/>' if gap and k in words and k and P[0] == "'" and W[k - 1]['pause'] is None else ''
        out.append(escape(text[at:w['at']]) + rest + f'<phoneme ph="{sound}">ا</phoneme>')   # ipa is the default alphabet: 15 characters less
        at = w['at'] + len(w['w'])
    return ''.join(out) + escape(text[at:])


def joined(text, words, whole=False):
    """The line with these words said from IPA in one tag with every word before them back to the last pause (whole: to the next pause too), the
    stress marked. A tag that begins in the middle of a phrase makes Brian stop before it and swallow the vowel there («نَرَى الْبَرَاكِينَ» was
    «نرت البراكين»); one that begins after a pause does not, and a whole phrase in one tag comes out as it is written."""
    W, out, at = g2p.phones(text), [], 0
    g = {m.start(): bs.sound(m.group(), first, last) for m, first, last in bs._words(text) if bs._has_stem(m.group())}
    k = 0
    while k < len(W):
        end = next(j for j in range(k, len(W)) if W[j]['pause'] is not None or j == len(W) - 1)
        hit = [j for j in words if k <= j <= end]
        if hit:
            last = end if whole else max(hit)
            said = []
            for w in W[k:last + 1]:
                stop = w['pause'] is not None
                said.append(g.get(w['at']) or say(w['pause'] if stop else w['full'], w['w'], stop, True))
            out.append(escape(text[at:W[k]['at']]) + f'<phoneme ph="{" ".join(said)}">ا</phoneme>')
            at = W[last]['at'] + len(W[last]['w'])
        k = end + 1
    return ''.join(out) + escape(text[at:])


def compact(t):
    t = re.sub('\u064e(?=\u0627(?![\u064b-\u0652]))', '', t)
    t = re.sub('\u064e(?=\u0649)', '', t)
    t = re.sub('\u0650(?=\u064a(?![\u064b-\u0651]))', '', t)
    return re.sub('\u064f(?=\u0648(?![\u064b-\u0651]))', '', t)


def sukun(t):
    """a word before a stop: its short ending becomes a sukun (its -an stays)"""
    return re.sub('[\u064c\u064d\u064e\u064f\u0650](?=\\s*(?:$|[.،؟!:؛]))', SUKUN, t)


def spell(t):
    """the endings Brian swallows before a stop, spelled out"""
    stop = '(?=\\s*(?:$|[.،؟!:؛]))'
    t = re.sub('(?:\u064e\u0649|\u064b\u0649|\u0649\u064b)' + stop, '\u064e\u0627', t)            # -ى, and -ًى
    t = re.sub('\u0626[\u064b-\u0650]' + stop, '\u0626' + SUKUN + '\u0621' + SUKUN, t)              # -ئٌ
    return re.sub('\u0638[\u064b-\u0650\u0652]' + stop, '\u0638\u0651' + SUKUN, t)                   # -ظ


def hah(t):
    """the ة of a word before a stop as the ه it is there: الْقُمَامَهْ"""
    return re.sub('\u0629[\u064b-\u0652]?(?=\\s*(?:$|[.،؟!:؛]))', '\u0647' + SUKUN, t)


def tah(ssml):
    """every ط of the IPA with a light t before it (a doubled one: the first half light)"""
    ssml = re.sub('tˤ(ˈ?)tˤ', lambda m: 't' + m.group(1) + 'T', ssml)
    return re.sub('(?<!t)(?<!tˈ)tˤ', 'tT', ssml).replace('T', 'tˤ')


def bang(t):
    return t[:-1] + '.' if t.endswith('!') else t if t.endswith('؟') else re.sub(r'[\s.،:؛]+$', '', t) + '!'


def forms(text, wrong, rnd):
    W = g2p.phones(text)
    near = {k + d for k in wrong for d in (-1, 0, 1) if 0 <= k + d < len(W)}
    if rnd == 1:
        out = [('again', bs.plain(text)), ('ipa', tagged(text, wrong))]
    elif rnd == 2:
        out = [('spell', bs.plain(spell(text))), ('bang', bs.plain(bang(text))), ('strong', tagged(text, wrong, hold=True))]
    elif rnd == 3:
        out = [('compact', bs.plain(compact(text))), ('sukun', bs.plain(sukun(text))), ('ipa3', tagged(text, near))]
    elif rnd == 4:
        out = [('whole', tagged(text, set(range(len(W)))))]
    elif rnd == 6:
        out = [('lead', joined(text, wrong)), ('one', joined(text, wrong, True)), ('hah', bs.plain(hah(text)))]
    elif rnd == 7:
        out = [('tah', tah(joined(text, wrong)))] if any('\u0637' in W[k]['w'] for k in wrong) else []
    else:
        out = [('stress', tagged(text, wrong, True)), ('firm', tagged(text, wrong, True, True)), ('gap', tagged(text, wrong, True, gap=True)),
               ('beat', tagged(text, set(range(len(W))), True))]
    seen, uniq = {s for r in range(1, rnd) for _, s in forms(text, wrong, r)}, []   # what an earlier round has sent already
    for name, s in out:
        if s not in seen:
            seen.add(s)
            uniq.append((name, s))
    return uniq


def take_file(ssml, name):
    return TAKES / f'{hashlib.sha1((name + ":" + ssml).encode()).hexdigest()[:16]}.mp3'


def wrong_words(entry):
    return {w['i'] for w in entry['words'] if w['bad']} or {w['i'] for w in entry['words'] if w['one'] >= 2}


def run(a):
    out_file = Path(a.out)
    state = json.loads(out_file.read_text(encoding='utf-8')) if out_file.exists() else {}
    if a.judged != a.out:
        also = {t: set(ws) for t, ws in json.loads(Path(a.also).read_text(encoding='utf-8'))} if a.also else {}
        for e in json.loads(Path(a.judged).read_text(encoding='utf-8')):
            if e['text'] not in state and (e['text'] in also or e['score'] >= a.min and any(w['bad'] for w in e['words'])):
                state[e['text']] = dict(old=e['clip'], was=e['score'], best=e['score'], ssml=None, take=None, form='old', tried=[],
                                        wrong=sorted(wrong_words(e) | also.get(e['text'], set())), words=e['words'])
    hand = json.loads(Path(a.hand).read_text(encoding='utf-8')) if a.hand else None
    for rnd in [0] if hand else map(int, a.rounds.split(',')):
        if hand:
            jobs = [(t, 'hand-' + hashlib.sha1(s.encode()).hexdigest()[:6], s) for t, tries in hand.items() if t in state for s in tries]
            jobs = [j for j in jobs if j[1] not in state[j[0]]['tried']]
        else:
            jobs = [(t, name, s) for t, st in state.items() if st['best'] >= a.good for name, s in forms(t, set(st['wrong']), rnd) if name not in st['tried']]
        need = [(i, s) for i, (_, name, s) in enumerate(jobs) if not take_file(s, name).exists()]
        print(f'round {rnd}: {len({t for t, _, _ in jobs})} lines, {len(jobs)} tries, {len(need)} to record ({sum(len(s) for _, s in need)} characters)', flush=True)
        if a.dry:
            continue
        for batch in vb.batches(need, 20, 900):
            vb.record(batch, vb.BRIAN, lambda i, pcm: vb.level(pcm, take_file(jobs[i][2], jobs[i][1]), LUFS, KBPS))
        print(f'  recorded, {vb.usage()} characters billed so far', flush=True)
        for (t, name, s), e in zip(jobs, ear.listen([(t, take_file(s, name)) for t, name, s in jobs])):
            st = state[t]
            st['tried'].append(name)
            if hand:
                print(f'  {e["score"]:5} {t[:30]} | {s[:110]} | ' + ' '.join(f'{w["say"]}>{w["m"]}~{w["n"]}' for w in e['words'] if w['bad'] or w['one'] >= 2))
            if e['score'] < st['best'] - (0 if name == 'again' else .3):
                st.update(best=e['score'], ssml=s, take=e['clip'], form=name, words=e['words'])
        out_file.write_text(json.dumps(state, ensure_ascii=False, indent=1), encoding='utf-8')
        done = sum(st['best'] < a.good for st in state.values())
        print(f'  right now: {done} of {len(state)}; by way: ' + ', '.join(f'{f} {sum(st["form"] == f for st in state.values())}' for f in sorted({st['form'] for st in state.values()})), flush=True)


def apply(a):
    state = json.loads(Path(a.judged).read_text(encoding='utf-8'))
    lines, n = dict(bs.LINES), 0
    for t, st in state.items():
        if not st['take'] or st.get('applied'):
            continue
        plain = st['ssml'] == bs.plain(t)
        if plain:
            lines.pop(t, None)
        else:
            lines[t] = st['ssml']
        bs.LINES.clear()
        bs.LINES.update(lines)
        old = Path(st['old'])
        head = re.match(r'(.*?)[0-9a-f]{12}$', old.stem).group(1)
        new = old.with_name(head + hashlib.sha1((bs.tag(t) + t).encode()).hexdigest()[:12] + '.mp3')
        shutil.copyfile(st['take'], new)
        if new != old and old.exists():
            old.unlink()
        st.update(applied=True, old=str(new))
        n += 1
    bs.LINES_FILE.write_text(json.dumps(dict(sorted(lines.items())), ensure_ascii=False, indent=0) + '\n', encoding='utf-8')
    Path(a.judged).write_text(json.dumps(state, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'{n} clips replaced; {len(lines)} lines in {bs.LINES_FILE.name}')


def choose(a):
    state = json.loads(Path(a.judged).read_text(encoding='utf-8'))
    for t, s in json.loads(Path(a.choose).read_text(encoding='utf-8')).items():
        name = 'hand-' + hashlib.sha1(s.encode()).hexdigest()[:6]
        f = take_file(s, name)
        if not f.exists():
            sys.exit(f'not tried yet: {t} | {s}')
        state[t].update(ssml=s, take=str(f), form=name, best=0, words=[])
    Path(a.judged).write_text(json.dumps(state, ensure_ascii=False, indent=1), encoding='utf-8')


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('judged')
    p.add_argument('out', nargs='?')
    p.add_argument('--rounds', default='1,2')
    p.add_argument('--min', type=float, default=2.0)
    p.add_argument('--good', type=float, default=1.0)
    p.add_argument('--also')
    p.add_argument('--hand')
    p.add_argument('--choose')
    p.add_argument('--dry', action='store_true')
    p.add_argument('--apply', action='store_true')
    a = p.parse_args()
    apply(a) if a.apply else choose(a) if a.choose else run(a)
