"""Independent recurrences, closed forms, and held-out rank calculations."""
from pathlib import Path
import gzip,json,math,csv,runpy
root=Path(__file__).resolve().parents[1]/'benchmarks/dynamics'
data=json.load(gzip.open(root/'operators.json.gz'))
results=[]
def check(label,value,bound):
    results.append([label,value,bound])
    assert value<bound,(label,value,bound)
def dot(x,y):
    return sum(a*b for a,b in zip(x,y))
def solve(A,b):
    # Tridiagonal Thomas sweep with Dirichlet rows.
    c=[];rhs=[]
    for i,row in enumerate(A):
        a=row[i-1] if i else 0
        pivot=row[i]-(c[-1]*a if i else 0)
        c.append(row[i+1]/pivot if i+1<len(A) else 0)
        rhs.append((b[i]-(a*rhs[-1] if i else 0))/pivot)
    for i in range(len(b)-2,-1,-1):rhs[i]-=c[i]*rhs[i+1]
    return rhs
for r in data['chains']:
    n=len(r['x'])-1
    a,b=r['A'],r['B']
    label=r['model']+str(n)
    eye=[[float(i==j) for j in range(n+1)] for i in range(n+1)]
    L=r['L']
    for kind in ['q','mfpt']:
        active=lambda i:i<b and (kind=='mfpt' or i>a)
        solution=solve([v if active(i) else eye[i] for i,v in enumerate(L)],
          [float(i>=b) if kind=='q' else -int(i<b) for i in range(n+1)])
        check(label+' '+kind,max(abs(x-y) for x,y in zip(solution,r[kind])),2e-7)
    for i,m in enumerate(r['modes']):
        phi=m['phi']
        check(label+' mode '+str(i),max(abs(dot(v,phi)-m['lambda']*x) for v,x in zip(r['P'],phi)),2e-7)
        check(label+' centered '+str(i),abs(dot(phi,r['pi'])),1e-8)
    p=eye[n//2]
    for _ in range(80):p=[dot(row,p) for row in zip(*r['P'])]
    check(label+' forward',max(abs(x-y) for x,y in zip(p,r['forecast']['p'])),1e-10)
    if r['model']=='flat':
        check(label+' exit',abs(r['mfpt'][n//2]-(.75**2-.5**2)/.024),1e-9)
    if r['model']=='well':
        check(label+' action',abs(max(r['action'][a:b+1])-.015625),1e-12)
    # Quadrature of continuum scale function and reflected MFPT.
    if r['model']!='flat':
        def V(x):return .125*(x-.25)**2 if r['model']=='ou' else 4*((x-.5)**2-.0625)**2
        h=1/8000
        mass=0;t=0;den=0;num=0
        for i in range(6000):
            x=h*(i+.5)
            f=math.exp(V(x)/r['D'])
            if i>=4000:t+=h*f*(mass+.5*h/f)/r['D']
            if i>=2000:den+=f
            if 2000<=i<4000:num+=f
            mass+=h/f
        check(label+' continuum q',abs(num/den-r['q'][n//2]),.009)
        check(label+' continuum passage relative',abs(t-r['mfpt'][n//2])/t,.03)
for r in data['shear']:
    b=r['J'][0][1]
    u=math.exp(-4)
    a=(1-u)/2;c=b*(1-5*u)/4;d=b*b*(1-13*u)/4
    check('shear Gramian '+str(b),max(abs(v-w) for v,w in zip(sum(r['Wc'],[])+sum(r['Wo'],[]),[d,c,c,a,a,c,c,d])),2e-6)
    t=math.sqrt(1-4/b**2) if b>2 else 0
    check('shear peak '+str(b),abs(math.exp(-t)*(math.hypot(2,b*t)+b*t)/2-r['peak']),.0003)
deriv=runpy.run_path(str(Path(__file__).with_name('midpoint_model.py')))['deriv']
for r,record in zip([1,.6],data['local']):
    x=record['values'][:15]
    def f(j,eps):
        y=x.copy();y[j]+=eps
        return deriv(y,0,True,False,False,1,1.5,1,(r,r,r),(2,.55,1.1))
    ref=[[ (u-v)/2e-6 for u,v in zip(f(j,1e-6),f(j,-1e-6)) ] for j in range(15)]
    check('network Jacobian '+str(r),max(abs(a-b) for a,b in zip(sum(ref,[]),[x for row in zip(*record['s']['J']) for x in row])),1e-6)
    # Independent quadrature of impulse/adjoint outer products by RK4.
    def evolve(A,start):
        v=[float(i==start) for i in range(15)]
        W=[[0.]*15 for _ in v]
        h=2/600
        def stage(k,s):return [dot(row,[a+s*b for a,b in zip(v,k)]) for row in A]
        for i in range(601):
            w=h*(.5 if i in (0,600) else 1)
            for j in range(15):
                for k in range(15):W[j][k]+=w*v[j]*v[k]
            p=[dot(row,v) for row in A];q=stage(p,h/2);l=stage(q,h/2);m=stage(l,h)
            v=[a+h*(b+2*c+2*d+e)/6 for a,b,c,d,e in zip(v,p,q,l,m)]
        return W
    for k,A,start in [('Wc',list(zip(*ref)),2),('Wo',ref,6)]:
        check(k+' network '+str(r),max(abs(a-b) for a,b in zip(sum(evolve(A,start),[]),sum(record['s'][k],[]))),.00001)
w=data['w']
train,test=w['groups']
with (root/'warnings.csv').open('w') as f:
    out=csv.writer(f)
    keys=['cut','auc','ap','brier','tp','fp','tn','fn','precision','recall','fpr','lead']
    out.writerow(['method']+keys)
    for j,r in enumerate(w['report']):
        v=lambda x:x['history'][-1][j]
        y=lambda x:any(min(x['states'][i:i+3])>.7 for i in range(128,190))
        if j==0:assert all(y(x)==(x['hit']>=0) for x in train+test)
        pos=[v(x) for x in test if x['hit']>=0]
        neg=[v(x) for x in test if x['hit']<0]
        auc=sum((a>b)+.5*(a==b) for a in pos for b in neg)/(len(pos)*len(neg))
        check('AUROC '+str(j),abs(auc-r['auc']),1e-12)
        cut=sorted(map(v,train))[int(.8*len(train))]
        assert (sum(a>=cut for a in pos),sum(a>=cut for a in neg))==(r['tp'],r['fp'])
        out.writerow([j]+[r[k] for k in keys])
(root/'operator-checks.json').write_text(json.dumps(results,indent=1))
print(len(results),'independent checks,',len(data['tests']),'JS checks')
print([row[:2] for row in results if 'continuum' in row[0] or 'network' in row[0]])
