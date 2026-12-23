#!/usr/bin/env python3
"""Which wording does Robo say right? Records every wording as the voice tools would, listens to it twice (ear.py's sounds, and what
Whisper writes down when it hears it) and prints both, so a line with a word he keeps getting wrong can be reworded in one go.

  AZURE_SPEECH_KEY=dummy .ear/venv/bin/python3 tools/arabic-ear/ask.py wordings.json        [["wording", "wording", ...], ...]
  .ear/venv/bin/python3 tools/arabic-ear/ask.py --write judged.json [--min 2] [--all]       writes down the doubtful clips of ear.py's file

"✔" is a wording with no wrong word that Whisper writes down as it is. Whisper spells by ear, so its line is a hint, not a verdict:
«أرزنة» for «أَرُزًّا» is only the ending read aloud, while «انعاطف» for «اِنْعَطِفْ» or «قبق» for «طَبَقٌ» is a wrong sound.
"""
import argparse
import json
import re
import sys
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
import ear  # noqa: E402  (sets one thread for numpy before it is loaded)


def bare(t):
    """the letters of a text without its marks, spelled one way"""
    t = re.sub('[\u064b-\u0652\u0670ـ]', '', re.sub(r'[^\u0621-\u0652\u0670]', '', t))
    return re.sub('[إأآٱ]', 'ا', t).replace('ى', 'ي').replace('ة', 'ه').replace('ؤ', 'و').replace('ئ', 'ي')


PEN = []


def pen(clips):
    """what Whisper writes when it hears each clip, one clip at a time; a short clip gets a short window, five times as fast as 30 s"""
    import ctranslate2
    import numpy as np
    if not PEN:
        from faster_whisper import WhisperModel
        from faster_whisper.tokenizer import Tokenizer
        w = WhisperModel(ear.MODEL, device='cpu', compute_type='int8', cpu_threads=1)
        PEN.extend([w, Tokenizer(w.hf_tokenizer, True, task='transcribe', language='ar')])
    w, tok = PEN
    out = []
    for c in clips:
        x = ear.load_audio(str(c))[:480000]
        n = min(3000, max(500, (len(x) // 160 + 299) // 200 * 200))        # its length and a second or more of silence
        f = w.feature_extractor(np.pad(x, (0, n * 160 - len(x))) if n * 160 > len(x) else x[:n * 160], padding=0)[:, :n].astype('float32')
        r = w.model.generate(ctranslate2.StorageView.from_array(np.ascontiguousarray(f[None])),
                             [list(tok.sot_sequence) + [tok.no_timestamps]], beam_size=2, max_length=200)
        out.append(tok.decode(r[0].sequences_ids[0]).strip())
    return out


def write(clips, workers=4):
    parts = [clips[k:k + 8] for k in range(0, len(clips), 8)]
    with ProcessPoolExecutor(workers) as ex:
        return [t for g in ex.map(pen, parts) for t in g]


def heard(e):
    return ' '.join(f'{w["w"]}:{w["say"]}>{w["m"]}~{w["n"]}' for w in e['words'] if w['bad'] or w['one'] >= 1.5)


def ask(a):
    import brian_sounds as bs
    import fix
    import voice_batch as vb
    groups = json.loads(Path(a.file).read_text(encoding='utf-8'))
    texts = list(dict.fromkeys(t for g in groups for t in g))
    clip = {t: fix.take_file(bs.ssml(t), 'ask') for t in texts}
    need = [(t, bs.ssml(t)) for t in texts if not clip[t].exists()]
    for batch in vb.batches(need, 20, 900):
        vb.record(batch, vb.BRIAN, lambda t, pcm: vb.level(pcm, clip[t], fix.LUFS, fix.KBPS))
    K = {e['text']: e for e in ear.listen([(t, clip[t]) for t in texts])}
    P = dict(zip(texts, write([clip[t] for t in texts])))
    for g in groups:
        for t in g:
            e = K[t]
            same = bare(t) == bare(P[t])
            print('✔' if same and not any(w['bad'] for w in e['words']) else ' ', f'{e["score"]:5}', t, '→', P[t], '|', heard(e))
        print()
    print(f'{len(texts)} wordings, {vb.usage()} characters billed')


def doubtful(a):
    t0 = time.time()
    K = json.loads(Path(a.write).read_text(encoding='utf-8'))
    L = sorted([e for e in K if a.all or e['score'] >= a.min and any(w['bad'] for w in e['words'])], key=lambda e: -e['score'])
    ok = 0
    for e, t in zip(L, write([e['clip'] for e in L])):
        same = bare(e['text']) == bare(t)
        ok += same
        if not (a.all and same):
            print('  ' if same else '✗ ', e['score'], e['text'], '→', t, '|', heard(e))
    print(f'{ok} of {len(L)} written down as they are; {time.time() - t0:.0f}s')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('file', nargs='?')
    p.add_argument('--write')
    p.add_argument('--min', type=float, default=2)
    p.add_argument('--all', action='store_true')
    a = p.parse_args()
    doubtful(a) if a.write else ask(a)
