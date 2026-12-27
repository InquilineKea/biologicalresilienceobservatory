"""Recheck factorial arithmetic and prepare the compact in-app atlas."""
from pathlib import Path
import json,gzip,csv,math
root=Path(__file__).resolve().parents[1]/'benchmarks/dynamics'
read=lambda f:json.load(gzip.open(root/(f+'.json.gz')))
records=read('reserves')
joint=read('combined')
names=json.loads((root.parent/'network/checks.json').read_text())['names']
labels=['salvage','NADPH','mitochondria','all']
lines=['GSH interaction','base interaction','shared vs split','direct signal','signal with carbonyl']
def effect(paths,k):
    return math.fsum(a['auc'][k]*b for a,b in zip(paths,[1,-1,-1,1]))
assert len(records)==13 and len(joint)==39
with (root/'combined.csv').open('w') as f:
    out=csv.writer(f)
    out.writerow(['decline','fraction','control','outcome','neither','carbon','DNA','both','interaction'])
    for r in joint:
        for p in r['paths']:
            x=p.pop('states')
            assert len(x)==961 and p['end'][:15]==x[-1]
            for k in range(15):
                assert abs(math.fsum((a[k]+b[k])*.0125 for a,b in zip(x,x[1:]))-p['auc'][k])<1e-8
        for k,name in enumerate(names):
            out.writerow([labels[r['j']],r['r'],r['control'],name,*[p['auc'][k] for p in r['paths']],effect(r['paths'],k)])
        if r['control']=='low cost':assert max(p['max'][27] for p in r['paths'])<1e-9
atlas=[]
runs=0
for r,u in zip(records,read('low')):
    assert r['res']==u['res']
    runs+=len(u['raw'])
    assert all(p['maxBudgetError']<1e-10 and p['maxGshError']<1e-10 for _,p in u['raw'])
    for curve,more in zip(r['scans'],u['scans']):
        assert more['points'][-1]==curve['points'][1]
        curve['points']=more['points'][:-1]+curve['points'][1:]
        curve['roots']=more['roots']+curve['roots']

with (root/'boundaries.csv').open('w') as f,(root/'joint-grid.csv').open('w') as j:
    out=csv.writer(f);table=csv.writer(j)
    out.writerow(['decline','fraction','slice','lo','hi','left','right','sample_min_positive_axis','sample_max_positive_axis'])
    table.writerow(['decline','fraction','carbon','DNA','outcome','both','interaction'])
    for r in records:
        runs+=len(r['raw'])
        assert all(p['maxBudgetError']<1e-10 and p['maxGshError']<1e-10 for _,p in r['raw'])
        atlas.append(dict(j=r['j'],r=r['r'],res=r['res'],scans=r['scans'],grid=[g['interaction'] for g in r['grid']]))
        print(labels[r['j']],r['r'],[[round((q['lo']+q['hi'])/2,4) for q in s['roots']] for s in r['scans']], 'joint',*[round(effect(r['joint'],k),3) for k in (28,1,2,27)])
        for i,s in enumerate(r['scans']):
            vals=[y for x,y in s['points'] if x>0]
            for q in s['roots'] or [None]:
                if q:assert q['a']*q['b']<=0
                out.writerow([labels[r['j']],r['r'],lines[i],*([q[h] for h in ['lo','hi','a','b']] if q else ['']*4),min(vals),max(vals)])
        grid=r['grid']
        for n,g in enumerate(grid):
            for k,name in enumerate(names):
                val=g['interaction'][k]
                assert abs(val-(g['both'][k]-grid[n//7*7]['both'][k]-grid[n%7]['both'][k]+grid[0]['both'][k]))<1e-8
                table.writerow([labels[r['j']],r['r'],g['carbon'],g['dna'],name,g['both'][k],val])
        u=next(v for v in joint if v['j']==r['j'] and v['r']==r['r'] and v['control']=='standard')
        assert all(a['auc']==b['auc'] for a,b in zip(r['joint'],u['paths']))
(root/'atlas.json').write_text(json.dumps(atlas,separators=(',',':'),allow_nan=False))
print(runs,'simulated configurations.')
