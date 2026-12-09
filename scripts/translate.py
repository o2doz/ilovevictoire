"""Optional offline EN→FR build step. Usage: translate.py SPLIT_DIR MODEL_DIR CACHE.jsonl"""
import json
from pathlib import Path
import re
import sys
import ctranslate2
import sentencepiece as spm

source, model, outfile = map(Path, sys.argv[1:])
sp = spm.SentencePieceProcessor(model_file=str(model / 'source.spm'))
target = spm.SentencePieceProcessor(model_file=str(model / 'target.spm'))
mt = ctranslate2.Translator(str(model), device='cpu', compute_type='int8', intra_threads=4)
rows = [r for s in ('train','test') for r in json.loads((source / (s+'.json')).read_text()).values() if r['exam_type']=='car']
labels = [str(x).strip() for r in rows for x in ([r['questions']] if isinstance(r['questions'], str) else r['questions']) + list(r['possible_answers'].values())]
sentences = [s for r in rows for s in re.split(r'(?<=[.!?])\s+(?=[A-Z])',r['explanation'].strip())]
known = {json.loads(line)[0] for line in outfile.read_text().splitlines()} if outfile.exists() else set()
with outfile.open('a', encoding='utf-8') as out:
    for group in (labels, sentences):
        phrases = sorted(set(group) - known - {''}, key=lambda x:(len(x),x))
        for i in range(0,len(phrases),48):
            batch = phrases[i:i+48]
            tokens = [pieces + ['</s>'] for pieces in sp.encode(batch, out_type=str)]
            results = mt.translate_batch(tokens, beam_size=2, repetition_penalty=1.05, max_decoding_length=min(448,max(32,2*max(map(len,sp.encode(batch)))+16)))
            for en, result in zip(batch,results,strict=True):
                out.write(json.dumps([en, target.decode(result.hypotheses[0])],ensure_ascii=False)+'\n')
            out.flush()
        known.update(phrases)
