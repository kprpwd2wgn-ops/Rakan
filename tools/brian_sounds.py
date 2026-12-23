"""Words that Brian says wrongly from their spelling, and how they are sent to Azure instead.

Brian is en-US-BrianMultilingualNeural, told to speak Saudi Arabic. He reads every ج as in «جمل». On 19 Dec 2026 she said
that Robo in «روبو يشرح We Can! 3» gets «الإنجليزية» wrong («روبو الانجليزي لا ينطق كلمة الانجليزية بالعربي صحيح ينطقها
بالجيم»): Saudis say it with a g, like «إنقليزي». The same goes for golf and gram. These words now go to Azure inside
<phoneme alphabet="ipa">, with their sound. Two other spellings were tried first: with گ Azure dropped the letter, and with
ك it said a k. With IPA, a spectrogram shows no ج hiss there any more. Only the ج is changed: every other sound is the
one Azure gives the vowelled spelling, so «جُولْف» keeps its long u.

ssml(text) gives the escaped text with those words wrapped. tag(text) is '' for a line with none of them and 'g:'
otherwise ('g2:' with such a word ending in ة before a pause): the voice tools put it in front of the text when naming its clip,
so a clip made before this fix is recorded again. unknown(text) lists words that hold one of the stems but cannot be read (a new prefix or ending): add them
before recording, or Brian says them with ج again. Run this file to see how every such word in the lessons is sent.

How a word is read: an optional prefix (بِ وَ فَ كَ), an optional «ال», the stem, an optional alif of the tanween. The
ending comes from the word's last haraka. «ال» loses its a after another word («فِي الْإِنْجِلِيزِيَّةِ» = fi l-ʔingilīziyyati),
and the last word before a pause (the end, or . ، ؟ ! : ؛) drops its case ending, as Azure does with plain text. There the a of a
final ة is given as a long one: from a short one Brian said «al-ingiliziyy», with no a at all (heard on 23 Dec 2026 by the checker
and seen in a spectrogram), and from the long one he says it as he says «الْعَرَبِيَّةُ» from plain text.

LINES (tools/brian-lines.json) holds whole lines that came out wrong and how each one is sent instead: {line: SSML}. On
22 Dec 2026 she said that Robo gets many Arabic words wrong («هناك الكثير من الكلمات العربيه ينطقها بشكل خاطئ / تأكد من كل
كلمه»), so every recorded line was listened to by a checker (tools/arabic-ear/, which writes this table): a wrong word is
sent in <phoneme alphabet="ipa">, or the line with another spelling or mark, and the try that sounds right is kept. Such a
line's clip carries 'l<hash of what was sent>:' in its name, so it is remade only when its entry here changes.
"""
import hashlib
import json
import re
import sys
import unicodedata
from pathlib import Path
from xml.sax.saxutils import escape

# the stem without harakat -> its sound in IPA; a stem ending in ة takes t before a case ending
STEMS = {
    'إنجليزية': 'ʔinɡiliːzijja',   # the English language
    'إنجليز': 'ʔinɡiliːz',          # the English people
    'جولف': 'ɡuːlf',               # the vowel as Azure reads «جُولْف» (an «o» was said too short to hear)
    'كيلوجرام': 'kiːluːɡraːm',
    'جرام': 'ɡraːm',
    'إنجليزي': 'ʔinɡiliːzijj',      # English (masculine)
    'برجر': 'barɡar',
    'مانجو': 'maːnɡuː',
    'جريب': 'ɡreːb',                # grapefruit: «جْرِيبْ فْرُوتْ»
}
PAUSED = {'إنجليزي': 'ʔinɡiliːziː'}   # a stem said another way at a pause
EXACT = {'جريب'}                      # found inside Arabic words too (تَجْرِيب): only the whole word counts
LINES_FILE = Path(__file__).with_name('brian-lines.json')
LINES = json.loads(LINES_FILE.read_text(encoding='utf-8')) if LINES_FILE.exists() else {}
PREFIX = {'ب': 'bi', 'و': 'wa', 'ف': 'fa', 'ك': 'ka'}
ENDING = {'\u064f': 'u', '\u064e': 'a', '\u0650': 'i', '\u064c': 'un', '\u064b': 'an', '\u064d': 'in'}
HARAKA = re.compile('[\u064b-\u0652\u0670]')
WORD = re.compile('[\u0621-\u063a\u0641-\u064a\u064b-\u0652\u0670]+')
PAUSE = re.compile(r'\s*(?:$|[.،؟!:؛,?;])')
PARSE = re.compile('(%s)?(ال)?(%s)(ا)?' % ('|'.join(PREFIX), '|'.join(sorted(STEMS, key=len, reverse=True))))


def _bare(word):
    return HARAKA.sub('', word)


def _has_stem(word):
    bare = _bare(word).replace('أ', 'ا').replace('إ', 'ا')
    return any(s.replace('إ', 'ا') in bare if s not in EXACT else bool(PARSE.fullmatch(_bare(word))) for s in STEMS)


def sound(word, first, last):
    """The IPA of one word, or None when it is not one of these words or cannot be read."""
    word = unicodedata.normalize('NFC', word)
    m = PARSE.fullmatch(_bare(word))
    if not m:
        return None
    pre, al, stem, alif = m.groups()
    marks = [c for c in word if c in ENDING]
    end = ENDING[marks[-1]] if marks and HARAKA.sub('', word[word.rindex(marks[-1]) + 1:]) in ('', 'ا') else ''
    base = STEMS[stem]
    if last:   # a pause: no case ending; -an after an alif becomes a long a, and ة is silent
        end = 'aː' if end == 'an' and alif and not stem.endswith('ة') else ''
        base = base + 'ː' if stem.endswith('ة') else base if end else PAUSED.get(stem, base)
    if stem.endswith('ة') and end:
        base += 't'
    head = PREFIX.get(pre, '')
    if al:
        head += 'l' if (head or not first) else 'al'
    return head + base + end


def _words(text):
    out = []
    ms = list(WORD.finditer(text))
    for i, m in enumerate(ms):
        last = bool(PAUSE.match(text, m.end()))
        out.append((m, i == 0, last))
    return out


def ssml(text):
    """The text escaped for SSML, with these words inside <phoneme>; a line of LINES as it is sent there."""
    if text in LINES:
        return LINES[text]
    return plain(text)


def plain(text):
    """As ssml(), without looking in LINES."""
    parts, at = [], 0
    for m, first, last in _words(text):
        ipa = sound(m.group(), first, last) if _has_stem(m.group()) else None
        if ipa is None:
            continue
        parts.append(escape(text[at:m.start()]))
        parts.append(f'<phoneme alphabet="ipa" ph="{ipa}">{escape(m.group())}</phoneme>')
        at = m.end()
    parts.append(escape(text[at:]))
    return ''.join(parts)


def tag(text):
    if text in LINES:
        return 'l' + hashlib.sha1(LINES[text].encode()).hexdigest()[:8] + ':'
    held = [(m.group(), last) for m, _, last in _words(text) if _has_stem(m.group())]
    return '' if not held else 'g2:' if any(last and 'ة' in w for w, last in held) else 'g:'


def unknown(text):
    if text in LINES:
        return []
    return [m.group() for m, first, last in _words(text) if _has_stem(m.group()) and sound(m.group(), first, last) is None]


if __name__ == '__main__':
    import glob
    root = Path(__file__).resolve().parents[1]
    bad = 0
    for f in sorted(glob.glob(str(root / 'src/wecan/content/*.txt')) + glob.glob(str(root / 'src/wecan2/content/*.txt'))
                    + [str(root / 'src/wecan2/words.txt')] + glob.glob(str(root / 'src/science/content/*.txt'))):
        for line in Path(f).read_text(encoding='utf-8').splitlines():
            if line.startswith('#'):
                continue
            for piece in re.split(r'[|‹›]', line):
                if not tag(piece):
                    continue
                for m, first, last in _words(piece):
                    if _has_stem(m.group()):
                        ipa = sound(m.group(), first, last)
                        bad += ipa is None
                        print(f'{Path(f).parent.parent.name}/{Path(f).name}: {m.group()} -> {ipa or "?? cannot read"}')
    sys.exit(1 if bad else 0)
