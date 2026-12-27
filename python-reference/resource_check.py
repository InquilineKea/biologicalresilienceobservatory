"""Re-run each nonzero sign bracket and the complete four-corner comparison."""
from pathlib import Path
import json,gzip,csv,math,runpy
from functools import lru_cache
root=Path(__file__).resolve().parents[1]/'benchmarks/dynamics'
f=runpy.run_path(str(Path(__file__).with_name('midpoint_model.py')))['deriv']
@lru_cache(None)
def area(res,dna,carbon,oxid,damage,pool,ogg,parp,B):
    v=[.06,.055,.02,0,0,.9,.05,.015,.05,.93,.07,.05,.045,.08,.04]
    args=(dna,False,B,ogg if dna else carbon,parp if dna else oxid,pool,res,(carbon,oxid,damage))
    a=[x/2 for x in v]
    for i in range(4800):
        pulse=int(600<=i<1000 or 2000<=i<2400)
        p=f(v,pulse,*args)
        q=f([x+s/400 for x,s in zip(v,p)],pulse,*args)
        v=[x+s/200 for x,s in zip(v,q)]
        for j,x in enumerate(v):a[j]+=x if i!=4799 else x/2
    return [x/200 for x in a]
def dna_auc(x):return x[6]+x[7]
def joint(res,k):
    def obs(c,d):
        z=area(res,True,c,.55,d,1,1,1.5,False)
        return dna_auc(z) if k==28 else z[k]
    return obs(2,1.1)-obs(2,0)-obs(0,1.1)+obs(0,0)
def diff(res,line,x):
    if line==0:
        v=lambda c,p:area(res,False,c,.75,.22,p,1,1,False)[1]
        return v(x,1.6)-v(x,.2)-v(0,1.6)+v(0,.2)
    if line==1:
        v=lambda o,p:area(res,True,.15,.55,1.1,1,o,p,False)[6]
        return v(x,1.5)-v(x,0)-v(0,1.5)+v(0,0)
    if line==2:
        v=lambda b:area(res,False,x,1.5,.22,1,1,1,b)[1]
    else:
        v=lambda b:dna_auc(area(res,True,.15 if line==3 else 2,.55,1.1,1,1,x,b))
    return v(False)-v(True)
errors=[]
def record(name,lo,hi,a,b,l,h):
    err=max(abs(a-l),abs(b-h))
    errors.append([name,lo,hi,a,b,l,h,err,a*l>0 and b*h>0])
for item in json.loads((root/'thresholds.json').read_text()):
    for t in item['roots']:
        def evaluate(x):return joint((1,1,x) if item['j']==2 else (x,x,x),t['k'])
        record('joint-%d-%d'%(item['j'],t['k']),t['lo'],t['hi'],t['left'],t['right'],evaluate(t['lo']),evaluate(t['hi']))
for item in json.loads((root/'atlas.json').read_text()):
    res=tuple(item['res'])
    for i,s in enumerate(item['scans']):
        for t in s['roots']:
            record('slice-%d-%s-%d'%(item['j'],item['r'],i),t['lo'],t['hi'],t['a'],t['b'],diff(res,i,t['lo']),diff(res,i,t['hi']))
with (root/'replication.csv').open('w') as out:
    w=csv.writer(out)
    w.writerow(['case','lo','hi','RK4_left','RK4_right','midpoint_left','midpoint_right','max_error','both_signs_agree'])
    w.writerows(errors)
print(len(errors),'brackets. Max difference',max(e[-2] for e in errors),area.cache_info())
print('Discrepancies',[e for e in errors if not e[-1]])
assert max(e[-2] for e in errors)<.001

