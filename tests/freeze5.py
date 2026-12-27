"""Select fixed comparators exclusively on development organisms and freeze them with the controllers."""
import json,gzip,hashlib
from pathlib import Path
B=Path('benchmarks/cohorts')
def load(n):return json.load(gzip.open(B/(n+'.json.gz')))
a=load('training');tail={tuple(q['w']):q for q in load('extra-grid')}
assert len(tail)==716
rows=sorted([(sum(q['scores'])+sum(tail[tuple(q['w'])]['scores']))/96 for q in a['screen']])
grid=sorted([[(sum(q['scores'])+sum(tail[tuple(q['w'])]['scores']))/96,q['w']] for q in a['screen']],reverse=True)
r=a['rules']
for k,fn in [('static',lambda w:True),('resource',lambda w:sum(w[3:])==0),('enzyme',lambda w:sum(w[:3])==0),('single',lambda w:1 in w[3:])]:
    val,w=next(pair for pair in grid if fn(pair[1]))
    print(k,round(val,4),w,'same as initial screen',r[k][0]['w']==w)
    r[k]=[dict(w=w)]*6
print('Adaptive',r['adaptive'],'Timing',[q['w'] for q in r['clock']])
for name,rules in r.items():
    assert len(rules)==6
    for q in rules:
        for k in ['w','left','right']:
            if k in q:assert min(q[k])>=0 and abs(sum(q[k])-int(name!='none'))<1e-8
(B/'ranking.json').write_text(json.dumps(grid,separators=(',',':')))
b=json.dumps(r,separators=(',',':'),sort_keys=True)
(B/'start.json').write_text(b+'\n')
print('Rules SHA-256',hashlib.sha256((b+'\n').encode()).hexdigest())
