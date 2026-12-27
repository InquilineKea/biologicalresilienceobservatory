"""Recompute the sign of each endpoint independently by explicit midpoint."""
import csv,math,runpy
from pathlib import Path
from functools import lru_cache
root=Path(__file__).resolve().parents[1]/'benchmarks/network'
deriv=runpy.run_path(str(Path(__file__).with_name('midpoint_model.py')))['deriv']
@lru_cache(None)
def integral(mode,x,y,B=False):
    dna=mode in ('bases','burden')
    pool=mode=='pool'
    args=(dna,False,B,x,.75 if pool else y,y if pool else 1)
    state=[.06,.055,.02,0,0,.9,.05,.015,.05,.93,.07,.05,.045,.08,.04]
    def obs(z):
        if mode=='burden':return z[6]+z[7]
        return z[6] if dna else z[1]
    total=.5*obs(state)
    for t in range(9600):
        pulse=int(1200<=t<2000 or 4000<=t<4800)
        k=deriv(state,pulse,*args)
        k2=deriv([v+j/800 for v,j in zip(state,k)],pulse,*args)
        state=[v+j/400 for v,j in zip(state,k2)]
        total+=obs(state)*(.5 if t==9599 else 1)
    return total/400
def contrast(mode,fixed,u):
    if mode in ('pool','bases'):
        y0=.2 if mode=='pool' else 0
        return math.fsum([integral(mode,u,fixed),-integral(mode,u,y0),-integral(mode,0,fixed),integral(mode,0,y0)])
    x,y=(u,fixed) if mode=='oxidants' else (fixed,u)
    return integral(mode,x,y)-integral(mode,x,y,True)
rows=list(csv.DictReader((root/'reversals.csv').open()))
with (root/'independent-crossings.csv').open('w') as f:
    w=csv.writer(f)
    w.writerow(['map','fixed','lo','hi','midpoint_lo','midpoint_hi','matched_signs','max_difference_from_dt0125'])
    errors=[]
    for r in rows:
        fixed=float(r['held_value'])
        a,b=[contrast(r['map'],fixed,float(r[k])) for k in ('lo','hi')]
        err=max(abs(a-float(r['at_lo_dt0125'])),abs(b-float(r['at_hi_dt0125'])))
        w.writerow([r['map'],fixed,r['lo'],r['hi'],a,b,a<0<b,err])
        errors.append(err)
print('Independent midpoint',integral.cache_info(),len(rows),'intervals. Max contrast difference',max(errors))
assert len(rows)==21 and all(r['matched_signs']=='True' for r in csv.DictReader((root/'independent-crossings.csv').open()))
