"""Fit aggregate log contrasts. Uses only Python's standard library."""
from pathlib import Path
import csv,json,math,random,statistics
root=Path('benchmarks/calibration')
def load(name):
    return json.loads((root/(name+'.json')).read_text())
def save(name,x):
    (root/(name+'.json')).write_text(json.dumps(x,allow_nan=False,ensure_ascii=False,indent=2)+'\n')
def table(name,headers,rows):
    with (root/(name+'.csv')).open('w',newline='') as f:
        out=csv.writer(f,lineterminator='\n')
        out.writerow(headers)
        out.writerows(rows)
D=load('measurements')
P=load('profiles')
m=D['mouse']
bars=[m['zero']-y for y in m['y']]
sem=[y-cap for y,cap in zip(m['y'],m['cap'])]
ratios=[v/bars[0] for v in bars]
doses=m['cuts'][1:]
log=math.log
obs=[log(v) for v in ratios[1:]]
# Variance of each log arm mean. One additional independent px of readout noise.
var=[(e**2+1)/v**2 for v,e in zip(bars,sem)]
def grid_loss(grid,variances,skip=None):
    w=[1/a if i!=skip else 0 for i,a in enumerate(variances[1:])]
    s=1/variances[0]+sum(w)
    # inverse of diag(v_treated) + v_control * 11' via a rank-one update
    def q(res):
        return sum(t*t*b for t,b in zip(res,w))-sum(t*b for t,b in zip(res,w))**2/s
    def loss(y):
        return [q([a-b for a,b in zip(y,row)]) for row in grid]
    return loss
def fitgrid(grid,v=var,skip=None):
    f=grid_loss([[log(a) for a in row[1:]] for row in grid],v,skip)
    score=f(obs)
    best=min(range(len(grid)),key=score.__getitem__)
    inside=[r[0] for r,q in zip(grid,score) if q<=score[best]+3.841459]
    return dict(gain=grid[best][0],Q=score[best],support=[min(inside),max(inside)],pred=grid[best][1:]),f
def rms(z):
    return 100*math.sqrt(statistics.mean((a-b)**2 for a,b in zip(z,ratios[1:])))
main=P['mouse']['main']
fit,qloss=fitgrid(main)
g=fit['gain']
fit['observed']=ratios[1:]
fit['sem']=[e/bars[0] for e in sem]
fit['seLog']=[math.sqrt(var[0]+v) for v in var[1:]]
fit['logVariance']=var
fit['doses']=doses
fit['original']=main[50][1:]
fit['noDefense']=main[0][1:]
fit['loo']=[]
fit['looGain']=[]
for j in range(len(doses)):
    cv,_=fitgrid(main,skip=j)
    fit['loo'].append(cv['pred'][j])
    fit['looGain'].append(cv['gain'])
fit['rmsePP']={k:rms(fit[k]) for k in ['pred','loo','original','noDefense']}
fit['rmsePP']['flat']=rms([1]*len(doses))
# Does the fifteen-state network earn its place on this dose series? Two one-parameter
# curves get the same loss, the same data and the same leave-one-out treatment.
half=0.18
baselines={
 'saturating':[[a/500]+[math.exp(-(a/500)*d/(d+half)) for d in doses] for a in range(0,1501)],
 'constant':[[c/1000]+[c/1000]*len(doses) for c in range(300,1201)],
}
fit['baselines']={}
for name,grid in baselines.items():
    b,_=fitgrid(grid)
    loo=[]
    for j in range(len(doses)):
        cv,_=fitgrid(grid,skip=j)
        loo.append(cv['pred'][j])
    fit['baselines'][name]=dict(parameter=b['gain'],Q=b['Q'],rmsePP=rms(b['pred']),looRmsePP=rms(loo),pred=b['pred'],loo=loo)
fit['sensitivity']={k:fitgrid(v)[0] for k,v in P['mouse'].items() if k!='main'}
fit['sensitivity']['threePx']=fitgrid(main,[(e**2+9)/v**2 for e,v in zip(sem,bars)])[0]
fit['sensitivity']['noControlError']=fitgrid(main,[1e-12]+var[1:])[0]
table('mouse',['cut','mean_pct_AL','sem_pct_AL','fit_pct_AL','loo_pct_AL','gain_without_dose','original_pct_AL','fit_residual_pp'],
      [[0,100,100*fit['sem'][0],100,'','',100,0]]+[[d,100*y,100*e,100*p,100*u,a,100*b,100*(p-y)] for d,y,e,p,u,a,b in zip(doses,ratios[1:],fit['sem'][1:],fit['pred'],fit['loo'],fit['looGain'],fit['original'])])
# The rat study tests a second, explicitly empirical degree of freedom.
# Fit the old gain (h) to two uncontested 2018 contrasts. Adult is on the log midpoint.
r=D['rats'][1:]
ages=[i for i,row in enumerate(r) if row[9]=='age fit']
assert [r[i][1] for i in ages]==['adult','old'] and all(r[i][0]=='rat18' for i in ages)
ry=[log(r[i][7]/r[i][5]) for i in ages]
rv=[(r[i][6]/r[i][5])**2+((r[i][8]**2+(.11 if i==ages[1] else 0)**2)/r[i][7]**2) for i in ages]
def log_at(arr,z):
    j=min(99,int(z*25))
    return arr[j]+(arr[j+1]-arr[j])*(z*25-j)
def agefit(regime='main',v=rv):
    a,b=[[log(x[1]) for x in P['rats'][f'{i}-{regime}']] for i in ages]
    def evaluate(g,y,detail=False):
        def score(h):
            return (log_at(a,math.sqrt(h*g))-y[0])**2/v[0]+(log_at(b,h)-y[1])**2/v[1]
        scores=[score(j/100) for j in range(401)]
        h=scores.index(min(scores))/100
        if not detail:return h
        inside=[j/100 for j,q in enumerate(scores) if q<=min(scores)+3.841459]
        return dict(gain=h,adult=math.sqrt(h*g),Q=score(h),reserveOnlyQ=score(g),support=[min(inside),max(inside)])
    return evaluate
af=agefit()
age=af(g,ry,True)
age['sensitivity']={k:agefit(k)(g,ry,True) for k in ['low','none']}
age['sensitivity']['figureControlSE']=agefit(v=[rv[0],rv[1]+(3.55**2-6.9**2)/59.4**2])(g,ry,True)
age['logVariance']=rv
# Aggregate normal approximation. Resample one shared mouse control per replicate.
rng=random.Random(37015)
draws=[]
for i in range(2000):
    control=rng.gauss(0,math.sqrt(var[0]))
    z=[rng.gauss(y,math.sqrt(s))-control for y,s in zip(obs,var[1:])]
    q=qloss(z)
    gg=main[q.index(min(q))][0]
    hh=af(gg,[rng.gauss(y,math.sqrt(s)) for y,s in zip(ry,rv)])
    draws.append((gg,math.sqrt(hh*gg),hh))
table('parameter-draws',['young_gain','adult_gain','old_gain'],draws)
def percentiles(vals):
    vals=sorted(vals)
    return [vals[round(p*(len(vals)-1))] for p in [.025,.5,.975]]
out=dict(mouse=fit,age=age,draws=len(draws),seed=37015,intervals={k:percentiles(a) for k,a in zip(['young','adult','old'],zip(*draws))},
         bounds={k:sum(x==0 or x==4 for x in a) for k,a in zip(['young','adult','old'],zip(*draws))})
save('fit',out)
print('Mouse',g,fit['Q'],fit['rmsePP'],fit['pred'])
print('Baselines',{k:{a:round(b,3) for a,b in v.items() if a!='pred' and a!='loo'} for k,v in fit['baselines'].items()})
print('Age',age)
print('Approximate sampling intervals',out['intervals'],out['bounds'])
