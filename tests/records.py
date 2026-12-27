"""Independently recompute the final-window test from every saved opening pair."""
from pathlib import Path
import gzip,json
root=Path(__file__).resolve().parents[1]/'benchmarks'
with gzip.open(root/'opening.json.gz') as f:
    raw=json.load(f)
c=raw['configuration']
counts=[]
for group in raw['paths']:
    assert len(group)==c['N']
    dwell=int(c['hold']/c['dt'])+1
    n=0
    for r in group:
        assert not r['failed'] and len(r['X'])==len(r['Y'])==1+int(c['T']/c['dt'])
        n+=max(abs(x[0]-y[0]) for x,y in zip(r['X'][-dwell:],r['Y'][-dwell:]))<=c['tol']
    counts.append(n)
print('Opening counts from raw arrays:',counts)
assert counts==[64,10]
data=json.loads((root/'results.json').read_text())
assert c==data['data'][0]['configuration']
(root/'opening.json').write_text(json.dumps({'configuration':c,'cursor':240},indent=2)+'\n')
