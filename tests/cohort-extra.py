"""Summarize the retraining runs and the budget study into one portable record."""
from pathlib import Path
import csv,glob,json
root=Path('benchmarks/cohorts')
runs=[]
for name in sorted(glob.glob(str(root/'retrain-*.json'))):
    runs+=json.loads(Path(name).read_text())['runs']
runs.sort(key=lambda r:r['seed'])
assert len(runs)>=8,len(runs)
names=list(runs[0]['scores'])
def paired(a,b):
    """How often does policy a beat policy b, trained side by side?"""
    diffs=[r['scores'][a]-r['scores'][b] for r in runs]
    return {'wins':sum(d>0 for d in diffs),'of':len(diffs),
            'mean':round(sum(diffs)/len(diffs),4),
            'min':round(min(diffs),4),'max':round(max(diffs),4)}
budget=json.loads((root/'budget.json').read_text())
out={'retraining':{
        'runs':len(runs),
        'policies':names,
        'mean':{k:round(sum(r['scores'][k] for r in runs)/len(runs),4) for k in names},
        'comparisons':{f'{a} over {b}':paired(a,b) for a,b in
                       [('meter','clock'),('adaptive','clock'),('meter','adaptive'),
                        ('adaptive','static'),('clock','static')]}},
     'budget':budget}
(root/'extra.json').write_text(json.dumps(out,allow_nan=False,separators=(',',':'))+'\n')
with (root/'retraining.csv').open('w',newline='') as f:
    w=csv.writer(f,lineterminator='\n')
    w.writerow(['training_set']+names)
    w.writerows([[r['seed']]+[round(r['scores'][k],6) for k in names] for r in runs])
for k,v in out['retraining']['comparisons'].items():
    print(k,'%d/%d  mean %+.2f  range %+.2f to %+.2f'%(v['wins'],v['of'],v['mean'],v['min'],v['max']))
print('shared cap',{k:round(v,2) for k,v in budget['sharedCap'].items()})
print('own cap   ',{k:round(v,2) for k,v in budget['ownCap'].items()})
