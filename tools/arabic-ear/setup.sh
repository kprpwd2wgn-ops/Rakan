#!/bin/bash
# Fetches what ear.py and english.py need into .ear/ (not in git): a Python with faster-whisper, and Whisper small (CTranslate2, int8, 248 MB).
# The model comes from npm in four packages, since a cloud session reaches package registries but not huggingface.
set -e
cd "$(dirname "$0")/../.."
mkdir -p .ear/dl && cd .ear
[ -x venv/bin/python3 ] || { python3 -m venv venv; venv/bin/pip -q install faster-whisper numpy cmudict num2words; }
if [ ! -s whisper-small/model.bin ]; then
  mkdir -p whisper-small
  for i in 0 1 2 3; do
    (cd dl && npm pack --silent "@tabatajahoda/clapia-whisper-small-p$i" > "p$i.name" && mkdir -p "p$i" && tar xzf "$(cat "p$i.name")" -C "p$i") &
  done; wait
  for i in 0 1 2 3; do cat "$(find "dl/p$i" -name "model.bin.part$i")"; done > whisper-small/model.bin
  for f in config.json preprocessor_config.json tokenizer.json vocabulary.json; do cp "$(find dl/p0 -name "$f" | head -1)" whisper-small/; done
  rm -rf dl
fi
echo "ready: .ear/venv/bin/python3 tools/arabic-ear/ear.py list.json out.json"
