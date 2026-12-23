#!/usr/bin/env python3
"""Voices of Typo Hunters (typo-hunters.html): lists every line the page can say (src/typo/content.py), records the missing
ones with Azure, checks them with an offline recognizer, and packs them into typo-hunters/voices/.

The voices are the two cards she sent on 22 Dec 2026 («الاصوات هذه اريدها»), the ones of «اقرأ مع سارا ورايان» too:
  s  Sara  en-US-SaraNeural
  r  Ryan  en-US-RyanMultilingualNeural (the American Ryan, "Assistant, Gaming"), inside <lang xml:lang='en-US'>
Only the packs are kept in git (the site is near GitHub Pages' 1 GB). Single clips live in .voice-cache/typo/ (not in git);
when it is empty they are cut out of the packs again, so only a line that changed is recorded.

How Azure is asked:
- Lines go in batches, cut at the pauses between them only when every piece is there; otherwise the batch is halved and
  asked again. Single words are parted by <break/> (750 ms, 8 characters), sentences by one second, talk by two (a talk
  line has pauses of its own); tags count as characters of the monthly quota, so they are short.
- SAY gives the sound of made-up words (the wrong signs, pieces of words said like a robot), LONE the sound of a word that
  is read another way when it stands alone. {ck} in a lesson line is said letter by letter; the pieces in SOUND are said.
- A clip is trimmed to 50 ms of silence at each end and levelled to -16 LUFS (a limiter keeps the peaks clean).

packs.json: {"packs": {name: file?v=hash}, "c": {key: [pack, start, length]}, "t": {word key: letter times}, "done": bool};
a key is 's' or 'r' + the FNV-1a hash of the text (as fnv() in src/typo/js/voices.js), letters are 'ls' / 'lr' + the letter.
Letter times: for each sound of a word (src/typo/phones.json) the hundredths of a second where it ends in the clip, from a
forced alignment with pocketsphinx; the page lights the letters up in step with the voice.

usage: AZURE_SPEECH_KEY=dummy python3 tools/typo-voices.py --record   (the proxy of a cloud session puts the real key in)
       python3 tools/typo-voices.py                    (report what is missing, and pack)
       <python with pocketsphinx> tools/typo-voices.py --check [--only x-]   (recognize every clip among its neighbours; list the doubtful)
       <python with pocketsphinx> tools/typo-voices.py --times   (align the words; writes typo-hunters/voices/times.json)
"""
import concurrent.futures as cf
import hashlib
import importlib.util
import json
import math
import re
import subprocess
import sys
import threading
import time
import urllib.error
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


gv = module('gv', ROOT / 'tools/game-voices.py')
content = module('typo_content', ROOT / 'src/typo/content.py')
VOICE = {'s': 'en-US-SaraNeural', 'r': 'en-US-RyanMultilingualNeural'}
CACHE = ROOT / '.voice-cache/typo'
OUT = ROOT / 'typo-hunters/voices'
RATE, LUFS, EDGE = 24000, -16.0, 0.05
# kind -> lines in a batch, the pause asked between two lines, the pause (seconds) where the batch is cut
KIND = {'word': (20, '<break/>', 0.42), 'letter': (13, '<break/>', 0.42), 'sent': (12, '<break time="1s"/>', 0.8),
        'talk': (6, '<break time="2s"/>', 1.6), 'ui': (12, '<break time="2s"/>', 1.6)}

SAY = {
    'fich': 'ˈfɪtʃ', 'snak': 'ˈsnæk', 'rane': 'ˈreɪn', 'bote': 'ˈboʊt', 'berd': 'ˈbɝd', 'flouers': 'ˈflaʊɚz', 'lites': 'ˈlaɪts', 'buk': 'ˈbʌk', 'bukes': 'ˈbjuks',
    'febuary': 'ˈfɛbjuˌɛri', 'washt': 'ˈwɑʃt', 'playd': 'ˈpleɪd', 'swiming': 'ˈswaɪmɪŋ', 'swy': 'ˈswaɪ', 'ming': 'mɪŋ', 'rideing': 'ˈraɪdɪŋ', 'happyest': 'ˈhæpiɪst',
    'kuh': 'kə', 'nee': 'ˈni', 'nife': 'ˈnaɪf', 'nock': 'ˈnɑk', 'casle': 'ˈkæsəl', 'foto': 'ˈfoʊtoʊ', 'pensil': 'ˈpɛnsəl', 'jiant': 'ˈdʒaɪənt', 'toi': 'ˈtɔɪ', 'boi': 'ˈbɔɪ',
    'smoll': 'ˈsmoʊl', 'harecuts': 'ˈhɛrkʌts', 'tabel': 'təˈbɛl', 'unusal': 'ʌnˈjuzəl', 'choclate': 'ˈtʃɑklət', 'stashon': 'ˈsteɪʃən', 'naybor': 'ˈneɪbɚ', 'shel': 'ˈʃɛl',
    'fri': 'ˈfraɪ', 'wed': 'ˈwɛd', 'nes': 'ˈnɛs', 'feb': 'ˈfɛb', 'ru': 'ˈru', 'ary': 'ˈɛri', 'ute': 'ˈjut', 'swer': 'ˈswɝ', 'veg': 'ˈvɛdʒ', 'ble': 'ˈbəl', 'ter': 'ˈtɝ', 'est': 'ˈɛst',
    'ing': 'ˈɪŋ', 'cher': 'ˈtʃɝ', 'ul': 'ˈʌl', 'choc': 'ˈtʃɑk', 'wensday': 'ˈwɛnzdeɪ', 'frij': 'ˈfrɪdʒ', 'fram': 'ˈfræm', 'bizza': 'ˈbitsə', 'kin': 'ˈkɪn', 'es': 'ˈɛz', 'minits': 'ˈmɪnɪts',
    'boxs': 'ˈbɑksss', 'swi': 'ˈswaɪ', 'brrr': 'ˈbɝ', 'ar': 'ˈɑr', 'min': 'ˈmɪn', 'ty': 'ˈti', 'ow': 'ˈaʊ', 'freind': 'ˈfrɛnd', 'dont': 'ˈdoʊnt',
}
SOUND = {'un': 'ʌn', 're': 'ri', 'dis': 'dɪs', 'mis': 'mɪs', 'ful': 'fəl', 'less': 'lɛs', 'ly': 'li', 'ing': 'ɪŋ'}
LONE = {'excuse': 'ɪkˈskjuz', 'does': 'ˈdʌz', 'close': 'ˈkloʊz', 'using': 'ˈjuzɪŋ', 'to': 'ˈtu', 'a': 'ˈeɪ', 'live': 'ˈlɪv', 'lives': 'ˈlɪvz', 'read': 'ˈrid', 'wind': 'ˈwɪnd'}
PLACE = {   # whole phrases whose sound must be given
    'ch, ch, ch': '<phoneme alphabet="ipa" ph="tʃə">ch</phoneme>, <phoneme alphabet="ipa" ph="tʃə">ch</phoneme>, <phoneme alphabet="ipa" ph="tʃə">ch</phoneme>',
    'sounds like id': 'sounds like <phoneme alphabet="ipa" ph="ɪd">id</phoneme>', 'Veg, e, ta,': '<phoneme alphabet="ipa" ph="ˈvɛdʒ">Veg</phoneme>, <phoneme alphabet="ipa" ph="ˈɛ">e</phoneme>, <phoneme alphabet="ipa" ph="ˈtə">ta</phoneme>,',
}


def ph(word, ipa):
    return f'<phoneme alphabet="ipa" ph="{ipa}">{escape(word)}</phoneme>'


def names(letters):
    """ck -> C K, said as letter names. An A among them is given its sound, or it may be read as the word «a»."""
    return ' '.join(ph('A', 'ˈeɪ') if c == 'a' else c.upper() for c in letters if c.isalpha())


def body(line):
    t, kind = line['t'], line['kind']
    if kind == 'letter':
        return f'<say-as interpret-as="characters">{t}</say-as>'
    if kind == 'word':
        return ph(t, LONE[t.lower()]) if t.lower() in LONE else escape(t)
    if kind == 'sent':
        return escape(t)
    out, pos = [], 0
    for m in re.finditer('|'.join(re.escape(k) for k in PLACE) + r"|\{[^}]*\}|[A-Za-z]+(?:'[A-Za-z]+)?", t):
        out.append(escape(t[pos:m.start()]))
        w = m.group(0)
        if w in PLACE:
            out.append(PLACE[w])
        elif w[0] == '{':
            k = w[1:-1]
            out.append(ph(k, SOUND[k]) if k in SOUND else names(k))
        elif w.lower() in SAY:
            out.append(ph(w, SAY[w.lower()]))
        else:
            out.append(escape(w))
        pos = m.end()
    out.append(escape(t[pos:]))
    return ''.join(out)


def clip(line):
    return CACHE / (hashlib.sha1(f"{line['who']}\n{body(line)}".encode()).hexdigest()[:14] + '.mp3')


def fnv36(text):
    h = 2166136261
    for ch in text:
        h ^= ord(ch)
        h = (h * 16777619) & 0xFFFFFFFF
    digits, out = '0123456789abcdefghijklmnopqrstuvwxyz', ''
    while True:
        h, r = divmod(h, 36)
        out = digits[r] + out
        if not h:
            return out


def key_of(line):
    return 'l' + line['who'] + line['t'] if line['kind'] == 'letter' else line['who'] + fnv36(line['t'])


def ff(args, data):
    return subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'info', *args], input=data, capture_output=True)


PCM = ['-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', 'pipe:0']
lock, last = threading.Lock(), [0.0]


def ask(key, region, who, kind, group):
    inner = KIND[kind][1].join(body(x) for x in group)
    if who == 'r':
        inner = f"<lang xml:lang='en-US'>{inner}</lang>"
    ssml = f"<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='{VOICE[who]}'>{inner}</voice></speak>"
    return gv.azure(key, region, 'v1', ssml.encode())


def split(pcm, n, cut):
    err = ff([*PCM, '-af', f'silencedetect=noise=-45dB:d={cut}', '-f', 'null', '-'], pcm).stderr.decode()
    starts = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', err)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
    total, bounds, t = len(pcm) / 2 / RATE, [], 0.0
    for a, b in zip(starts, ends + [total] * (len(starts) - len(ends))):
        if a > t + 0.05:
            bounds.append((t, a))
        t = b
    if total > t + 0.08:
        bounds.append((t, total))
    if len(bounds) != n:
        return None
    out = [pcm[int(max(0, a - 0.06) * RATE) * 2:int(min(total, b + 0.06) * RATE) * 2] for a, b in bounds]
    return None if any(len(x) < RATE * 2 * 0.15 for x in out) else out


def save(pcm, dest):
    cut = f'silenceremove=start_periods=1:start_threshold=-50dB:start_silence={EDGE}'
    trimmed = ff([*PCM, '-af', f'{cut},areverse,{cut},areverse', '-f', 's16le', 'pipe:1'], pcm).stdout or pcm
    probe = trimmed * max(1, math.ceil(1.2 / max(len(trimmed) / 2 / RATE, 0.05)))
    found = re.findall(r'I:\s+(-?[\d.]+) LUFS', ff([*PCM, '-af', 'ebur128', '-f', 'null', '-'], probe).stderr.decode())
    gain = LUFS - float(found[-1]) if found and float(found[-1]) > -70 else 0
    ff(['-y', *PCM, '-af', f'volume={gain:.1f}dB,alimiter=limit=0.794:level=0', '-codec:a', 'libmp3lame', '-b:a', '48k', str(dest)], trimmed)


def record(key, region, who, kind, group, log):
    with lock:   # about 20 requests a minute are allowed; the waiting itself is done by gv.azure
        time.sleep(max(0, last[0] + 0.4 - time.time()))
        last[0] = time.time()
    pcm = ask(key, region, who, kind, group)
    parts = split(pcm, len(group), KIND[kind][2]) if len(group) > 1 else [pcm]
    if parts:
        for x, p in zip(group, parts):
            save(p, clip(x))
        log(len(group))
        return
    mid = len(group) // 2
    record(key, region, who, kind, group[:mid], log)
    record(key, region, who, kind, group[mid:], log)


def record_missing(lines):
    CACHE.mkdir(parents=True, exist_ok=True)
    key, region = gv.credentials()
    jobs = []
    for who in VOICE:
        for kind in ('ui', 'letter', 'word', 'talk', 'sent'):
            todo = [x for x in lines if x['who'] == who and x['kind'] == kind and not clip(x).exists()]
            n = KIND[kind][0]
            jobs += [(who, kind, todo[i:i + n]) for i in range(0, len(todo), n)]
    total, done, t0 = sum(len(j[2]) for j in jobs), [0], time.time()
    print(f'recording {total} lines in {len(jobs)} requests', flush=True)

    def log(n):
        done[0] += n
        print(f'  {done[0]}/{total}  {time.time() - t0:.0f}s', flush=True)

    with cf.ThreadPoolExecutor(3) as pool:
        for f in [pool.submit(record, key, region, *j, log) for j in jobs]:
            f.result()


def unpack_old(lines):
    p = OUT / 'packs.json'
    if not p.exists():
        return
    CACHE.mkdir(parents=True, exist_ok=True)
    old, bufs, n = json.loads(p.read_text(encoding='utf-8')), {}, 0
    for x in lines:
        dest, at = clip(x), old['c'].get(key_of(x))
        if dest.exists() or not at or old.get('b', {}).get(key_of(x)) != dest.stem[:6]:
            continue
        name, start, size = at
        if name not in bufs:
            bufs[name] = (OUT / f'pack-{name}.mp3').read_bytes()
        dest.write_bytes(bufs[name][start:start + size])
        n += 1
    if n:
        print(f'{n} clips taken from the packs')


def pack(lines):
    packs, index, body_id, missing = {}, {}, {}, []
    for x in lines:
        p = clip(x)
        if not p.exists():
            missing.append(x)
            continue
        data, buf = p.read_bytes(), packs.setdefault(x['pack'], bytearray())
        index[key_of(x)] = [x['pack'], len(buf), len(data)]
        body_id[key_of(x)] = p.stem[:6]
        buf.extend(data)
    if not packs:
        return packs, missing
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('pack-*.mp3'):
        if old.stem[5:] not in packs:
            old.unlink()
    for name, buf in packs.items():
        (OUT / f'pack-{name}.mp3').write_bytes(bytes(buf))
    ver = {n: hashlib.sha1(bytes(b)).hexdigest()[:8] for n, b in packs.items()}
    times = json.loads((OUT / 'times.json').read_text()) if (OUT / 'times.json').exists() else {}
    out = {'packs': {n: f'pack-{n}.mp3?v={ver[n]}' for n in sorted(packs)}, 'c': index, 'b': body_id, 't': times.get('t', {}), 'done': not missing}
    (OUT / 'packs.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    return packs, missing


ARPA = {'tʃ': 'CH', 'dʒ': 'JH', 'aɪ': 'AY', 'aʊ': 'AW', 'eɪ': 'EY', 'oʊ': 'OW', 'ɔɪ': 'OY', 'ɚ': 'ER', 'ɝ': 'ER', 'ʃ': 'SH', 'ʒ': 'ZH', 'θ': 'TH', 'ð': 'DH', 'ŋ': 'NG', 'ɪ': 'IH', 'i': 'IY', 'ɛ': 'EH', 'æ': 'AE',
        'ʌ': 'AH', 'ə': 'AH', 'ɑ': 'AA', 'ɔ': 'AO', 'ʊ': 'UH', 'u': 'UW', 'ɹ': 'R', 'r': 'R', 'j': 'Y', 'h': 'HH', 'ɡ': 'G', 'g': 'G', **{c: c.upper() for c in 'bdfklmnpstvwz'}}
NAMES = dict(a='EY', b='B IY', c='S IY', d='D IY', e='IY', f='EH F', g='JH IY', h='EY CH', i='AY', j='JH EY', k='K EY', l='EH L', m='EH M', n='EH N', o='OW', p='P IY', q='K Y UW', r='AA R', s='EH S', t='T IY', u='Y UW',
             v='V IY', w='D AH B AH L Y UW', x='EH K S', y='W AY', z='Z IY')


def arpa(ipa):
    out, i = [], 0
    ipa = re.sub('[ˈˌ.]', '', ipa)
    while i < len(ipa):
        k = 2 if ipa[i:i + 2] in ARPA else 1
        out.append(ARPA[ipa[i:i + k]])
        i += k
    return ' '.join(out)


class Ear:
    """pocketsphinx, listening for one of a few known lines."""

    def __init__(self):
        import pocketsphinx
        self.ps, self.known = pocketsphinx, set()
        d = Path(pocketsphinx.get_model_path()) / 'en-us/cmudict-en-us.dict'
        self.base = {}
        for x in d.read_text().splitlines():
            w, _, p = x.partition(' ')
            self.base.setdefault(re.sub(r'\(\d+\)', '', w), []).append(p.strip())
        self.oov = set()

    def token(self, line):
        """A line as the words the recognizer knows; a word it does not know is given its sounds."""
        t, kind = line['t'], line['kind']
        if kind == 'letter':
            return ['name-' + t]
        out = []
        for m in re.finditer(r"\{[^}]*\}|[A-Za-z]+(?:'[A-Za-z]+)?", t):
            w = m.group(0)
            if w[0] == '{':
                k = w[1:-1]
                out += ['snd-' + k] if k in SOUND else ['name-' + c for c in k if c.isalpha()]
            elif kind == 'talk' and w.lower() in SAY:
                out.append('say-' + w.lower())
            else:
                out.append(w.lower())
        return out

    def sounds(self, tok):
        if tok.startswith('name-'):
            return [NAMES[tok[5:]]] + (['AH'] if tok[5:] == 'a' else [])
        if tok.startswith('snd-'):
            return [arpa(SOUND[tok[4:]])]
        if tok.startswith('say-'):
            return [arpa(SAY[tok[4:]])]
        if tok in self.base:
            return self.base[tok] + ([NAMES[tok]] if tok in NAMES else [])
        self.oov.add(tok)
        g = HAND_SOUNDS.get(tok)
        return [g] if g else []

    def decoder(self, lines, frate=100):
        toks = {id(x): self.token(x) for x in lines}
        words = {w: self.sounds(w) for v in toks.values() for w in v}
        lost = [w for w, p in words.items() if not p]
        for v in toks.values():
            v[:] = [w for w in v if w not in lost]
        d = Path(self.tmp) / 'd.dict'
        d.write_text(''.join(f"{w}{'' if i == 0 else f'({i + 1})'} {p}\n" for w, ps in sorted(words.items()) for i, p in enumerate(dict.fromkeys(ps))))
        dec = self.ps.Decoder(samprate=16000, loglevel='FATAL', lm=None, dict=str(d), bestpath=False)
        return dec, toks

    tmp = '/tmp'


HAND_SOUNDS = {'typo': 'T AY P OW', 'seahorse': 'S IY HH AO R S', "spider's": 'S P AY D ER Z', 'typos': 'T AY P OW Z', 'chibby': 'CH IH B IY', 'hachoo': 'HH AA CH UW', 'kikko': 'K IY K OW', 'gonk': 'G AA NG K', 'nabby': 'N AE B IY', 'oatso': 'OW T S OW', 'eekster': 'IY K S T ER', 'hidey': 'HH AY D IY',
               'flippo': 'F L IH P OW', 'uno': 'UW N OW', 'judgy': 'JH AH JH IY', 'laffy': 'L AE F IY', 'argo': 'AA R G OW', 'owchie': 'AW CH IY', 'nitey': 'N AY T IY', 'looloo': 'L UW L UW', 'yoyo': 'Y OW Y OW', 'shushu': 'SH UW SH UW',
               'mumbo': 'M AH M B OW', 'fony': 'F OW N IY', 'sissel': 'S IH S AH L', 'jiggs': 'JH IH G Z', 'boing': 'B OY NG', 'yawny': 'Y AO N IY', 'harey': 'HH EH R IY', 'postro': 'P OW S T R OW', 'triplo': 'T R IH P L OW', 'splitz': 'S P L IH T S',
               'undo': 'AH N D UW', 'fulla': 'F UH L AH', 'shunny': 'SH AH N IY', 'ughy': 'AH G IY', 'shhh': 'SH', 'sssss': 'S', 'mmm': 'M', 'hmm': 'HH M', 'eeek': 'IY K', 'rabit': 'R AE B IH T', 'ch': 'CH AH', 'wobbles': 'W AA B AH L Z', 'nibs': 'N IH B Z', 'stucky': 'S T AH K IY',
               'essie': 'EH S IY', 'hoppo': 'HH AA P OW', 'munch': 'M AH N CH', 'ryan': 'R AY AH N', 'waddle': 'W AA D AH L', 'mayday': 'M EY D EY', 'twisty': 'T W IH S T IY', 'riyadh': 'R IY AA D', 'jeddah': 'JH EH D AH', 'wale': 'W EY L', 'gurgle': 'G ER G AH L', 'abha': 'AA B HH AA',
               'lina': 'L IY N AH', 'omar': 'OW M AA R', 'hachoo': 'HH AH CH UW', 'hedgehog': 'HH EH JH HH AA G', 'crayon': 'K R EY AA N', 'happiest': 'HH AE P IY AH S T'}


def pcm16(path):
    return subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', str(path), '-af', 'volume=-5dB,adelay=250,apad=pad_dur=0.3', '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True).stdout


def check_part(args):
    """Recognize each clip of a group of lines among the lines of the group; returns the doubtful ones."""
    import tempfile
    group, all_ = args
    ear = Ear()
    ear.tmp = tempfile.mkdtemp(prefix='typo')
    dec, toks = ear.decoder(group)
    names = {}
    alts = []
    for x in group:
        s = ' '.join(toks[id(x)])
        names[s] = x
        alts.append(s)
    dec.add_jsgf_string('g', ('#JSGF V1.0; grammar g; public <u> = ' + ' | '.join(dict.fromkeys(alts)) + ' ;').encode())
    dec.activate_search('g')
    bad = []
    for x in group:
        dec.start_utt()
        dec.process_raw(pcm16(clip(x)), full_utt=True)
        dec.end_utt()
        got = dec.hyp().hypstr if dec.hyp() else ''
        if got != ' '.join(toks[id(x)]):
            bad.append((x['who'], x['kind'], x['t'], names.get(got, {}).get('t', got)))
    return bad, sorted(ear.oov - set(HAND_SOUNDS))


def check(lines):
    import multiprocessing as mp
    groups = []
    for who in VOICE:
        for kind in ('ui', 'letter', 'word', 'talk', 'sent'):
            mine = [x for x in lines if x['who'] == who and x['kind'] == kind and clip(x).exists()]
            n = {'word': 24, 'letter': 26, 'sent': 16, 'talk': 10, 'ui': 20}[kind]
            groups += [(mine[i:i + n], None) for i in range(0, len(mine), n)]
    t0, bad, oov = time.time(), [], set()
    with mp.Pool(4) as pool:
        for b, o in pool.imap_unordered(check_part, groups):
            bad += b
            oov |= set(o)
    print(f'{sum(len(g[0]) for g in groups)} clips heard in {time.time() - t0:.0f}s, {len(bad)} doubtful')
    for b in sorted(bad):
        print('  ', *b, sep=' | ')
    if oov:
        print('words without sounds:', ' '.join(sorted(oov)))


def times_part(group):
    """Where each letter team of a word ends in its clip (hundredths of a second), from a forced alignment."""
    import pocketsphinx
    import tempfile
    d = Path(tempfile.mkdtemp(prefix='typo')) / 'd.dict'
    d.write_text(''.join(f"w{i} {' '.join(x for s in g for x in s)}\n" for i, (_, _, g) in enumerate(group)))
    out = {}
    for i, (k, path, g) in enumerate(group):
        dec = pocketsphinx.Decoder(samprate=16000, loglevel='FATAL', lm=None, dict=str(d), bestpath=False, frate=100)
        raw = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', path, '-af', 'volume=-5dB,adelay=200,apad=pad_dur=0.25', '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True).stdout
        try:
            dec.set_align_text(f'w{i}')
            for second in (False, True):
                if second:
                    dec.set_alignment()
                dec.start_utt()
                dec.process_raw(raw, full_utt=True)
                dec.end_utt()
            ph = [p for w in dec.get_alignment() if w.name.startswith('w') for p in w]
        except Exception as e:
            out[k] = str(e)[:60]
            continue
        ends = [p.start + p.duration - 20 for p in ph]
        if len(ends) != sum(len(x) for x in g):
            out[k] = 'phones do not match'
            continue
        res, at, prev = [], 0, 0
        for x in g:
            at += len(x)
            prev = max(prev, ends[at - 1]) if at else 0
            res.append(max(0, prev))
        out[k] = [max(0, ph[0].start - 20)] + res
    return out


def times(book, lines):
    """times.json: {key: [start, end of team 1, end of team 2, ...]}; a quiet letter ends where the letter before it does."""
    import multiprocessing as mp
    g = {w['w']: w['g'] for z in book['zones'] for s in z['secrets'] for w in s['words']}
    jobs = []
    for x in lines:
        if x['kind'] == 'word' and x['t'] in g and clip(x).exists():
            jobs.append((key_of(x), str(clip(x)), [[] if t.rsplit(':', 1)[1] == '-' else t.rsplit(':', 1)[1].split('+') for t in g[x['t']].split(' ')]))
    t0, out = time.time(), {}
    with mp.Pool(4) as pool:
        for r in pool.imap_unordered(times_part, [jobs[i:i + 20] for i in range(0, len(jobs), 20)]):
            out.update(r)
    bad = {k: v for k, v in out.items() if isinstance(v, str)}
    print(f'{len(out) - len(bad)} words aligned in {time.time() - t0:.0f}s; not aligned: {bad}')
    good = {k: v for k, v in sorted(out.items()) if not isinstance(v, str)}
    (OUT / 'times.json').write_text(json.dumps({'t': good}, separators=(',', ':')) + '\n')


def main():
    book, _ = content.load()
    lines = content.lines(book)
    for x in lines:
        x['t'] = x['t'].strip()
    unpack_old(lines)
    if '--list' in sys.argv:
        for x in lines:
            if x['kind'] in ('talk', 'ui'):
                print(x['who'], re.sub(r'<phoneme alphabet="ipa" ph="([^"]*)">([^<]*)</phoneme>', r'\2/\1/', body(x)))
        return
    if '--cost' in sys.argv:
        miss = [x for x in lines if not clip(x).exists()]
        print(len(miss), 'lines to record,', sum(len(body(x)) + len(KIND[x['kind']][1]) for x in miss), 'characters with their tags')
        return
    if '--missing' in sys.argv:   # only names the lines that have no clip in the packs; writes nothing
        have = json.loads((OUT / 'packs.json').read_text())['c']
        for x in lines:
            if key_of(x) not in have:
                print(x['who'], x['t'])
        return
    if '--check' in sys.argv:   # --only x-: just the packs whose name starts like this
        only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else ''
        return check([x for x in lines if x['pack'].startswith(only)])
    if '--times' in sys.argv:
        times(book, lines)
    if '--record' in sys.argv:
        record_missing(lines)
    packs, missing = pack(lines)
    print(f'{len(lines)} lines, {len(packs)} packs, {sum(len(b) for b in packs.values()) / 1e6:.1f} MB; {len(missing)} lines still without a clip')
    if missing:
        print('  e.g.', [(x['who'], x['t']) for x in missing[:4]])


if __name__ == '__main__':
    main()
