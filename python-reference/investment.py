"""Independent midpoint integration, explicit total-work meter and endpoint coupling."""
import json,gzip,math,runpy
from pathlib import Path
B=Path('benchmarks/interventions')
deriv=runpy.run_path('python-reference/midpoint_model.py')['deriv']
def load(name):return json.load(gzip.open(B/(name+'.json.gz')))
def solve(w,cap=1e5):
    a,b,c,o,*boost=[.3*v/(sum(w) or 1) for v in w]
    x=[.06,.055,.02,0,0,.9,.05,.015,.05,.93,.07,.05,.045,.08,.04]
    y=[0]*4
    dt=.0025
    used=0
    for k in range(9600):
        t=k*dt
        def f(z):
            return deriv(z,3<=t<5 or 10<=t<12,True,False,False,1+o,1.5,res=(.6+a,.6+b,.6+c),inputs=(2,.55,1.1),boost=boost,ceiling=max(0,(cap-used)/dt),meter=True)
        half=[v+.5*dt*d for v,d in zip(x,f(x))]
        rate=f(half)
        x=[v+dt*d for v,d in zip(x,rate)]
        used+=dt*rate[-1]
        y=[v+dt*d for v,d in zip(y,[half[6]+half[7],half[2],half[1],half[10]])]
    return y,used
w0=[0]*10
ref,amount=solve(w0)
report=[]
for limited,p in enumerate([load('investment')['train'],load('ledger')[0]]):
    for q in p['rows']:
        w=q['w']
        if max(w)!=4 and w not in [[0,0,3,0,0,0,1,0,0,0],[0,0,0,0,0,2,2,0,0,0]] and sum(w)>1.01:continue
        y,e=solve(w,amount if limited else 1e5)
        err=max(abs(a-b) for a,b in zip(y,q['a']['burden']))
        score=25*sum(1-a/b for a,b in zip(y,ref))
        report.append(dict(limited=limited,w=w,auc=y,work=e,score=score,error=err,score_error=abs(score-q['s'][0])))
        assert err<.01,(w,err)
print('Midpoint comparisons',len(report),'max AUC error',max(q['error'] for q in report),'max pp',max(q['score_error'] for q in report))
checks=[]
for data in load('bridge'):
    P=data['P']
    n=len(P)
    # Direct endpoint transport matrix using forward basis propagation
    K=[[float(i==j) for j in range(n)] for i in range(n)]
    for _ in range(data['T']):
        K=[[sum(row[k]*P[k][j] for k in range(max(j-1,0),min(j+2,n))) for j in range(n)] for row in K]
    prior=[[data['a'][i]*v for v in row] for i,row in enumerate(K)]
    joint=prior
    for _ in range(2000):
        joint=[[v*mass/sum(row) for v in row] for row,mass in zip(joint,data['a'])]
        col=list(map(sum,zip(*joint)))
        if max(abs(v-w) for v,w in zip(col,data['b']))<1e-13:break
        joint=[[v*mass/z for v,mass,z in zip(row,data['b'],col)] for row in joint]
    kl=sum(v*math.log(v/u) for row,r in zip(joint,prior) for v,u in zip(row,r) if v)
    delta=abs(kl-data['scenarios'][1]['kl'])
    assert delta<1e-7
    checks.append(dict(model=data['model'],T=data['T'],kl=kl,error=delta))
print('Endpoint KL',len(checks),'max error',max(c['error'] for c in checks))
(B/'independent.json').write_text(json.dumps(dict(reference=ref,allowance=amount,network=report,bridges=checks),indent=2))

