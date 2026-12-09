"""Build the static French selection: python scripts/import_data.py CACHE_DIR (Pillow required)."""
import csv
import io
import json
from pathlib import Path
import sys
import urllib.request
import zipfile
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
REV = '02ce870cfe037b93cc034034cd747a7eecdd455c'
BASE = f'https://huggingface.co/datasets/EPFL-DrivingVQA/DrivingVQA/resolve/{REV}/'
cache = Path(sys.argv[1]) / REV
cache.mkdir(parents=True, exist_ok=True)
for name in ('test.json', 'images.zip'):
    dest = cache / name
    if not dest.exists():
        temp = dest.with_suffix('.download')
        urllib.request.urlretrieve(BASE + name, temp)
        temp.replace(dest)
source = json.loads((cache / 'test.json').read_text())
output = ROOT / 'public/scenes'
output.mkdir(parents=True, exist_ok=True)
bank = []
with zipfile.ZipFile(cache / 'images.zip') as archive, (ROOT/'data/fr.tsv').open(encoding='utf-8') as f:
    for row in csv.DictReader(f, delimiter='\t'):
        key = row['id']
        original = source[key]
        options = dict(zip(original['possible_answers'], row['options'].split('|'), strict=True))
        correct = original['true_answers']
        assert correct and set(correct) <= options.keys() and not original['has_multiple_questions']
        with Image.open(io.BytesIO(archive.read(original['img_filename']))) as im:
            im = ImageOps.exif_transpose(im).convert('RGB')
            im.thumbnail((1400, 1100))
            im.save(output/f'{key}.webp', quality=88, method=6)
        bank.append(dict(id=key, text=row['question'], options=options, correct=correct,
                         explanation=row['explication'], image=f'scenes/{key}.webp'))
assert len({q['id'] for q in bank}) == len(bank) >= 20
(ROOT/'src/lib/questions.json').write_text(json.dumps(bank, ensure_ascii=False, indent=2)+'\n')
print(f'{len(bank)} scenes imported')
