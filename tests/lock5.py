"""Merge the separately fitted meter policies. Seal without loading evaluation data."""
import json,gzip,hashlib
from pathlib import Path
B=Path('benchmarks/cohorts')
def load(n):return json.load(gzip.open(B/(n+'.json.gz')))
r=json.loads((B/'start.json').read_text())
m=load('feedback')
for name in ['meter','joint']:
    r[name]=m[name]['rules']
for k in ['clock','adaptive','meter','joint']:
    print(k,[(q.get('j'),round(q.get('cut',0),4)) if 'left' in q else q['w'] for q in r[k]])
for k in r:
    for q in r[k]:
        for w in [q[v] for v in ('left','right','w') if v in q]:
            assert min(w)>=0 and abs(sum(w)-int(k!='none'))<1e-9
b=(json.dumps(r,separators=(',',':'),sort_keys=True)+'\n').encode()
(B/'rules.json').write_bytes(b)
print('Frozen SHA-256',hashlib.sha256(b).hexdigest())
