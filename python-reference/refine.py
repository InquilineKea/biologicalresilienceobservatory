"""Investigate disagreement near weak direct PARP1 signaling."""
from pathlib import Path
import json,csv,runpy
root=Path(__file__).resolve().parents[1]/'benchmarks/dynamics'
f=runpy.run_path(str(Path(__file__).with_name('midpoint_model.py')))['deriv']
def solution(parp,B,n):
    x=[.06,.055,.02,0,0,.9,.05,.015,.05,.93,.07,.05,.045,.08,.04]
    args=(True,False,B,1,parp,1,(.4,.4,.4))
    val=(x[6]+x[7])/2
    for i in range(24*n):
        pulse=int(3*n<=i<5*n or 10*n<=i<12*n)
        k=f(x,pulse,*args)
        q=f([a+b/(2*n) for a,b in zip(x,k)],pulse,*args)
        x=[a+b/n for a,b in zip(x,q)]
        val+=(x[6]+x[7])*(.5 if i==24*n-1 else 1)
    return val/n
with (root/'refinement.csv').open('w') as out:
    w=csv.writer(out)
    w.writerow(['parp','RK4_.05','RK4_.025','RK4_.0125','midpoint_.005','midpoint_.0025','midpoint_.00125'])
    rows=[]
    for row in json.loads((root/'disputed.json').read_text()):
        x=row[0]
        row.extend(solution(x,False,n)-solution(x,True,n) for n in [200,400,800])
        print(row)
        w.writerow(row);rows.append(row)
assert max(rows[0][1:])<0 and min(rows[-1][1:])>0
# Retain the initial brackets in atlas.json, boundaries.csv and replication.csv.
atlas=json.loads((root/'atlas.json').read_text())
curve=next(v for v in atlas if v['j']==3 and v['r']==.4)['scans'][3]
assert curve['roots'][0]['hi']==rows[1][0]
curve['roots'][0]={'lo':rows[0][0],'hi':rows[2][0],'a':rows[0][2],'b':rows[2][2],'widened':True}
assert max(rows[0][1:])<0<min(rows[2][1:])
(root/'verified.json').write_text(json.dumps(atlas,separators=(',',':')))
with (root/'boundaries.csv').open() as raw,(root/'verified-boundaries.csv').open('w') as out:
    rd=csv.reader(raw);wr=csv.writer(out)
    for row in rd:
        if row[:3]==['all','0.4','direct signal']:
            row[4]=rows[2][0]
            row[6]=rows[2][2]
        wr.writerow(row)
