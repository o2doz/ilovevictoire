"""Import both splits of DrivingVQA; see DATA.md for build instructions."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import csv
import io
import json
from pathlib import Path
import re
import threading
import urllib.request
import zipfile
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
REV = '02ce870cfe037b93cc034034cd747a7eecdd455c'
BASE = f'https://huggingface.co/datasets/EPFL-DrivingVQA/DrivingVQA/resolve/{REV}/'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('cache',type=Path)
parser.add_argument('--translations',type=Path)
parser.add_argument('--images-only',action='store_true')
args = parser.parse_args()
cache = args.cache / REV
cache.mkdir(parents=True, exist_ok=True)
for name in ('train.json','test.json','images.zip'):
    dest=cache/name
    if not dest.exists():
        temp=dest.with_suffix('.download'); urllib.request.urlretrieve(BASE+name,temp); temp.replace(dest)
with (ROOT/'data/fr.tsv').open(encoding='utf-8') as f:
    manual={r['id']:r for r in csv.DictReader(f, delimiter='\t')}
rows=[(key,split,r) for split in ('train','test') for key,r in json.loads((cache/(split+'.json')).read_text()).items() if r['exam_type']=='car']
assert len(rows)==len({key for key,_,_ in rows})==3778
# Preserve published URLs for the original selection, including old browser tabs.
legacy=set('5 15 35 37 40 42 45 59 67 72 88 93 119 138 141 145 154 192 217 246 251 295 308 337 345 351 360 403 526 566'.split())
local=threading.local()
def image_path(key):
    return 'scenes/'+(key if key in legacy else f'set-{int(key)//100:02d}/{key}')+'.webp'
def image(item):
    key,_,r=item; dest=ROOT/'public'/image_path(key)
    if dest.exists(): return
    if not hasattr(local,'archive'): local.archive=zipfile.ZipFile(cache/'images.zip')
    with Image.open(io.BytesIO(local.archive.read(r['img_filename']))) as im:
        im=ImageOps.exif_transpose(im).convert('RGB'); im.thumbnail((1400,1100))
        dest.parent.mkdir(parents=True,exist_ok=True)
        tmp=dest.with_suffix('.tmp'); im.save(tmp,format='WEBP',quality=84,method=2); tmp.replace(dest)
with ThreadPoolExecutor(max_workers=3) as pool: list(pool.map(image,rows))
if args.images_only: raise SystemExit(0)
if not args.translations: parser.error('pass --translations CACHE.jsonl (or --images-only)')
translations=dict(json.loads(line) for line in args.translations.read_text().splitlines())
glossary=json.loads((ROOT/'data/glossary.json').read_text())

def fr(text):
    text=text.strip()
    if not text: return ''
    override=glossary.get(text.lower().rstrip('.:?,! '))
    return override or translations[text].strip() or text

bank=[]
for key,split,r in rows:
    prompts=r['questions'] if isinstance(r['questions'],list) else [r['questions']]
    prompts=[p.strip() for p in prompts]; parts=[fr(p) or 'Dans cette situation, quelles propositions sont justes ?' for p in prompts]
    assert len(prompts) in (1,2)
    original_options=r['possible_answers']; correct=r['true_answers']
    assert correct and set(correct)<=original_options.keys()
    if len(parts)==2: assert list(original_options)==list('ABCD')
    options={k:fr(v) or f'Repère {k} sur la photo' for k,v in original_options.items()}
    q=dict(id=key,split=split,vehicle=r['exam_type'],image=image_path(key),correct=correct,options=options,text=' / '.join(parts))
    if len(parts)==2: q['parts']=parts
    # A binary yes/no (or true/false) part cannot have both or neither key.
    groups=['AB','CD'] if len(parts)==2 else [list(original_options)]
    if any({original_options[k].strip().lower().rstrip('.') for k in group} in ({'yes','no'},{'true','false'}) and len(set(correct).intersection(group))!=1 for group in groups):
        q['ungraded']=True
    if key in manual:
        m=manual[key];q.update(text=m['question'], options=dict(zip(original_options,m['options'].split('|'),strict=True)),explanation=m['explication'])
    else:
        q.update(explanation=' '.join(fr(p) for p in re.split(r'(?<=[.!?])\s+(?=[A-Z])',r['explanation'].strip())),original=dict(parts=prompts,options=original_options,explanation=r['explanation']))
    bank.append(q)
(ROOT/'src/lib/questions.json').write_text(json.dumps(bank, ensure_ascii=False, separators=(',',':'))+'\n')
print(f'{len(bank)} scenes imported')
