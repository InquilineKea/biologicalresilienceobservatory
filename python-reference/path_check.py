"""Verify the two direct-signal comparisons on the retained capacity axis."""
from pathlib import Path
import json,csv,runpy
root=Path(__file__).resolve().parents[1]/'benchmarks/dynamics'
f=runpy.run_path(str(Path(__file__).with_name('midpoint_model.py')))['deriv']
def area(r,line,B):
    state=[.06,.055,.02,0,0,.9,.05,.015,.05,.93,.07,.05,.045,.08,.04]
    args=(True,False,B,1,.2,1,(r,r,r),(.15 if line==3 else 2,.55,1.1))
    total=.5*(state[6]+state[7])
    n=800
    for i in range(n*24):
        p=int(3*n<=i<5*n or 10*n<=i<12*n)
        k=f(state,p,*args)
        l=f([v+w/(2*n) for v,w in zip(state,k)],p,*args)
        state=[v+w/n for v,w in zip(state,l)]
        total+=(state[6]+state[7])*(.5 if i==24*n-1 else 1)
    return total/n
z=json.loads((root/'resource-path.json').read_text())
for t in z['roots']:
    for end in ['lo','hi']:
        v=t[end]
        t['midpoint_'+end]=area(v,t['line'],False)-area(v,t['line'],True)
    print(t)
    assert max(t['a']*t['b'],t['fineA']*t['fineB'],t['midpoint_lo']*t['midpoint_hi'])<0
    assert t['midpoint_lo']*t['a']>0
curves=[]
with (root/'reserve-path.csv').open('w') as stream:
    writer=csv.writer(stream)
    writer.writerow(['capacity','carbonyl','direct_DNA','indirect_DNA','difference','direct_unmet','indirect_unmet'])
    for line in [3,4]:
        curve=[]
        for q in sorted(z['raw'],key=lambda a:a['r']):
            if q['line']!=line or q['dt']!=.025:continue
            row=[q['r'],q['a']['auc'][28],q['b']['auc'][28],q['delta'],q['a']['auc'][27],q['b']['auc'][27]]
            writer.writerow([row[0],.15 if line==3 else 2,*row[1:]])
            curve.append(row)
        curves.append(curve)
data=json.loads((root/'thresholds.json').read_text())
j=next(r for r in data if r['j']==3)
joint=sorted([[x,row['delta'][28],row['delta'][1],row['paths'][3]['auc'][28],row['paths'][3]['auc'][1]] for x,row in j['samples']])
(root/'decline.json').write_text(json.dumps(dict(roots=z['roots'],curves=curves,joint=joint,thresholds=j['roots'])))
