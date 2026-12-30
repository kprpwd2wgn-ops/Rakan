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

A word whose doubled last letter carries a tanween is said with it even at a pause: «قَوِيٌّ» came out as «qawiyyun», where Arabic
stops («qawiyy»), as he does by himself with every other word («قَمَرٌ» = qamar). Found on 23 Dec 2026 by a second listener (what
Whisper writes down: «قويون») and seen in a spectrogram. With one vowel in place of the tanween he stops as he should, so at a
pause «قَوِيٌّ» is sent as «قَوِيُّ» and «صَفٍّ» as «صَفِّ» (STOP); WEAK holds the few words with two last consonants that need it too.
The same for a word whose alif carries the tanween: «مُسْتَشْفًى» (heard «mustashfan») goes as «مُسْتَشْفَا»,
«عَصًا» as «عَصَا», and «جِدًّا», «حَقًّا», «غَنِيًّا», which he ended in «jiddna» in 30 lines of 44, as «جِدَّا», «حَقَّا», «غَنِيَّا» (other
words in «ًا» are right as they are: 8 of 240 were heard with an n).
A word in «اة» keeps its t at a pause («حَيَاةٌ» came out as «ḥayāt», heard by both listeners), so there it goes as IPA with an h
(AAH; elsewhere in a line its plain spelling is right). A line with one of these has a tag that ends in 'p:' ('p2:' with a word in «ًّا»).
A word that ends in a doubled letter and ى («تَتَغَذَّى», «حَتَّى», «يُسَمَّى») loses its last long a («tatagaththa»: both listeners, in half of such
lines, against one in ten for the same ending written with an alif), so it goes as «تَتَغَذَّا», wherever it stands, but not before «ال», where the a
is short anyway. A verb in «ُوَ» at a pause («لِيَنْمُوَ», heard «ليَنموى») goes as «لِيَنْمُو» (ENDS). A line with one of these has a tag that ends in 'y:'.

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
PAUSE = re.compile(r'\s*(?:$|[.،؟!:؛,?;…])')
TANWEEN = {'\u064c': '\u064f', '\u064d': '\u0650', '\u064b': '\u064e'}
WEAK = ('فِلْم', 'ضَخْم', 'شَخْص', 'جِسْم', 'عُشْب', 'لَحْم')
AAH = {'مباراة': 'mubaːˈraːh', 'فرشاة': 'furʃaːh', 'حياة': 'ħaˈjaːh', 'سلحفاة': 'sulaħˈfaːh', 'فتاة': 'faˈtaːh', 'صلاة': 'sˤaˈlaːh',
       'زكاة': 'zaˈkaːh', 'قضاة': 'quˈdˤaːh', 'رماة': 'ruˈmaːh'}
SUN = {'ت': 't', 'ث': 'θ', 'د': 'd', 'ذ': 'ð', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'ʃ', 'ص': 'sˤ', 'ض': 'dˤ', 'ط': 'tˤ', 'ظ': 'ðˤ', 'ل': 'l', 'ن': 'n'}
STOP = re.compile('(?:[\u0621-\u064a](?:\u0651[\u064c\u064d]|[\u064c\u064d]\u0651)|(?:\u0651\u064b|\u064b\u0651)ا|\u064bى|(?<=عَص)\u064bا|(?<![\u0621-\u0652])(?:و\u064e|ال)?(?:%s)[\u064c\u064d])%s'
                  % ('|'.join(WEAK), r'(?=\s*(?:$|[.،؟!:؛,?;…]))'))
DOUBLE_AN = re.compile('(?:\u0651\u064b|\u064b\u0651)ا')
ENDS = ((re.compile('(\u0651\u064e|\u064e\u0651)ى(?![\u0621-\u0652])(?!\\s+[\u0627\u0671])'), r'\1ا'),
        (re.compile('(?<![\u0621-\u0652])(?!(?:[وف]\u064e)?ه\u064fو\u064e)([\u0621-\u0652]+\u064f)و\u064e' + r'(?=\s*(?:$|[.،؟!:؛,?;…]))'), r'\1و'))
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


def aah(word, first):
    """The IPA of a word in «اة» before a pause («الْحَيَاةِ» = lħaˈjaːh, «لِلصَّلَاةِ» = lisˤsˤaˈlaːh), or None."""
    m = re.fullmatch('(%s)?(ال|لل)?(%s)' % ('|'.join(PREFIX), '|'.join(AAH)), _bare(unicodedata.normalize('NFC', word)))
    if not m:
        return None
    pre, al, stem = m.groups()
    head = PREFIX.get(pre, '')
    if al:
        head += ('li' if al == 'لل' else '' if head or not first else 'a') + SUN.get(stem[0], 'l')
    return head + AAH[stem]


def _words(text):
    out = []
    ms = list(WORD.finditer(text))
    for i, m in enumerate(ms):
        last = bool(PAUSE.match(text, m.end()))
        out.append((m, i == 0, last))
    return out


def stops(text):
    """The text with one vowel in place of the tanween where he would say it at a pause."""
    return STOP.sub(lambda m: re.sub('[\u064b-\u064d]', lambda t: TANWEEN[t.group()], m.group()).replace('ى', 'ا'), text)


def ends(text):
    """The text with its last long vowels written so that he holds them: «تَتَغَذَّا», «لِيَنْمُو»."""
    for r, to in ENDS:
        text = r.sub(to, text)
    return text


def ssml(text):
    """The text escaped for SSML, with these words inside <phoneme>; a line of LINES as it is sent there."""
    if text in LINES:
        return LINES[text]
    return plain(text)


def plain(text):
    """As ssml(), without looking in LINES."""
    text = ends(stops(text))
    parts, at = [], 0
    for m, first, last in _words(text):
        ipa = sound(m.group(), first, last) if _has_stem(m.group()) else aah(m.group(), first) if last else None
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
    paused = stops(text) != text or any(last and aah(m.group(), first) for m, first, last in _words(text))
    doubled = any(DOUBLE_AN.search(m.group()) for m in STOP.finditer(text))
    return ('' if not held else 'g2:' if any(last and 'ة' in w for w, last in held) else 'g:') + ('p2:' if doubled else 'p:' if paused else '') + ('y:' if ends(text) != text else '')


def unknown(text):
    if text in LINES:
        return []
    return [m.group() for m, first, last in _words(text)
            if (sound(m.group(), first, last) is None if _has_stem(m.group()) else last and _bare(m.group()).endswith('اة') and aah(m.group(), first) is None)]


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
