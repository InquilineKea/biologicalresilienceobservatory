"""Independent deterministic implementation of the selected mechanism controls.
Uses explicit midpoint, aligned pulse edges and a direct proportional energy bound.
"""
import csv,gzip,json,math
from pathlib import Path

root=Path(__file__).resolve().parents[1]/'benchmarks/network'
tests=json.loads((root/'checks.json').read_text())
screens=json.loads((root/'sweeps.json').read_text())
with gzip.open(root/'contrasts.json.gz') as f:
    runs=json.load(f)
import runpy
deriv=runpy.run_path(str(Path(__file__).with_name('midpoint_model.py')))['deriv']
def key(p):
    return p['mode'],p['isolated'],p['group'],p['x'],p['y']
index={key(p):p for p in runs}
assert len(index)==48
errors=[]
for p in runs:
    mode,abundant,group,x,y=key(p)
    values=p['states']
    assert len(values)==961
    for j in [1,2,6,7,9,15,24,28]:
        integral=math.fsum((s[j]+t[j])*.0125 for s,t in zip(values,values[1:]))
        assert abs(integral-p['auc'][j])<1e-10
    if not x or not y:continue
    state=[.06,.055,.02,0,0,.9,.05,.015,.05,.93,.07,.05,.045,.08,.04]
    args=(mode=='dna',abundant,group=='B',x,y)
    err=0
    # 10 midpoint substeps for each stored interval.
    for t in range(9600):
        pulse=int(1200<=t<2000 or 4000<=t<4800)
        k=deriv(state,pulse,*args)
        k2=deriv([v+j/800 for v,j in zip(state,k)],pulse,*args)
        state=[v+j/400 for v,j in zip(state,k2)]
        if (t+1)%10==0:
            err=max(err,max(abs(u-v) for u,v in zip(state,values[(t+1)//10])))
    errors.append(dict(case=list(key(p)),max_error=err))
print('Midpoint vs RK4, max error',max(p['max_error'] for p in errors))
assert max(p['max_error'] for p in errors)<.0001
def contrast(p,k):
    m,a,g,x,y=key(p)
    return math.fsum(s*index[m,a,g,u,v]['auc'][k] for u,v,s in [(x,y,1),(x,0,-1),(0,y,-1),(0,0,1)])

with (root/'controls.csv').open('w') as f:
    w=csv.writer(f)
    w.writerow(['mode','isolation_control','group','x','y','oxidant_AUC','oxidant_interaction','carbonyl_AUC','free_GSH_min','lesions_AUC','intermediates_AUC','DNA_sum_AUC','DNA_interaction','PARP_flux_integral','NAD_min','energy_shortfall_peak','max_AUC_change_on_refinement'])
    for p in runs:
        a=p['auc']
        w.writerow([*key(p),a[1],contrast(p,1),a[2],p['min'][15],a[6],a[7],a[28],contrast(p,28),a[24],p['min'][9],p['max'][27],max(abs(x-y) for x,y in zip(p['fine'],a))])
assert abs(contrast(index['carbon',True,'B',1,1],1))<1e-10
assert contrast(index['carbon',True,'A',1,1],1)>2
for stat in ['auc','fine']:
    for isolated,y,sign in [(False,1,-1),(False,1.5,1),(True,1,-1),(True,1.5,-1)]:
        delta=index['dna',isolated,'A',1,y][stat][28]-index['dna',isolated,'B',1,y][stat][28]
        assert sign*delta>1
for name in ['carbon','dna']:
    sweep=next(s for s in screens if s['configuration']['mode']==name)
    assert sweep['failed']==0
    with (root/(name+'-grid.csv')).open('w') as f:
        w=csv.writer(f)
        w.writerow([sweep['X'],sweep['Y'],'scenario','outcome','integral','integral_interaction','peak','minimum','at_24'])
        for j,row in enumerate(sweep['grid']):
            for i,cell in enumerate(row):
                for abc in ['a','b']:
                    s=cell[abc]
                    assert s['maxBudgetError']<1e-10 and s['maxGshError']<1e-10
                    for k,label in enumerate(tests['names']):
                        z=math.fsum(mult*sweep['grid'][v][u][abc]['auc'][k] for u,v,mult in [(i,j,1),(i,0,-1),(0,j,-1),(0,0,1)])
                        w.writerow([cell['x'],cell['y'],abc.upper(),label,s['auc'][k],z,s['max'][k],s['min'][k],s['end'][k]])
    sample=index[name,False,'A',1,1]
    assert sample['auc']==sweep['grid'][2][2]['a']['auc']
    for group in 'AB':
        cfg=index[name,False,group,1,1]['configuration']
        (root/(name+'-'+group+'.json')).write_text(json.dumps(cfg,indent=2)+'\n')
(root/'reference-errors.json').write_text(json.dumps(errors,indent=2)+'\n')
print(len(tests['checks']),'JS checks.',len(errors),'independent midpoint paths.',len(index),'stored control trajectories.')
# Validate full reruns against summaries independently of the browser.
with gzip.open(root/'sweep-states.json.gz') as f:
    raw=json.load(f)
assert len(raw)==196
for row in raw:
    ss=screens[0 if row['mode']=='carbon' else 1]
    ref=ss['grid'][row['j']][row['i']][row['scenario']]
    assert len(row['states'])==961
    assert row['states'][-1]==ref['end'][:15]
    for k in range(15):
        integral=math.fsum((a[k]+b[k])*.0125 for a,b in zip(row['states'],row['states'][1:]))
        assert abs(integral-ref['auc'][k])<1e-9
print('All 196 stored grid paths have 961 samples. Verified all integrated state values.')
