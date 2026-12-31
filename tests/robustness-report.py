"""Reduce the jittered refits to the ranges and the survival fractions we publish."""
from pathlib import Path
import csv,gzip,json
root=Path('benchmarks/calibration')
LOSS=9.49   # chi-square 0.95 point on 4 degrees of freedom: five doses, one fitted gain
NAMES=['young','old','weak']
COLS=['gain_mouse','gain_old','loss','young_limit_pct','old_limit_pct','weak_limit_pct',
      'young_saved_at_35_pct','old_saved_at_35_pct','weak_saved_at_35_pct']

def quantiles(values):
    x=sorted(values)
    return [round(x[round(q*(len(x)-1))],4) for q in (.025,.5,.975)]

nominal=json.loads((root/'robustness-nominal.json').read_text())
out={'step':nominal['dt'],'lossCutoff':LOSS,'nominal':nominal,'modes':{}}
rows=[]
for mode,label in (('cr','restriction constants'),('crnet','restriction and network constants')):
    drawn=[]
    for seed in (1,2,3,4):
        with gzip.open(root/('robustness-%s-%d.json.gz'%(mode,seed))) as f:
            chunk=json.load(f)
        assert chunk['mode']==mode and chunk['dt']==nominal['dt']
        drawn+=chunk['rows']
    kept=[r for r in drawn if r and r[2]<LOSS]
    assert len(kept)>50,(mode,len(kept))
    out['modes'][mode]={
        'label':label,
        'drawn':len(drawn),
        'unusable':sum(r is None for r in drawn),
        'fitsData':len(kept),
        'limits':{n:quantiles([r[3+i] for r in kept]) for i,n in enumerate(NAMES)},
        'savedAt35':{n:quantiles([r[6+i] for r in kept]) for i,n in enumerate(NAMES)},
        'ordered':round(sum(r[3]>=r[4]>=r[5] for r in kept)/len(kept),4),
        'weakHarmedAt35':round(sum(r[8]<0 for r in kept)/len(kept),4),
        'oldSavedAt35':round(sum(r[7]>0 for r in kept)/len(kept),4),
        'youngSavedAt35':round(sum(r[6]>0 for r in kept)/len(kept),4),
    }
    rows+=[[mode,'kept' if r[2]<LOSS else 'dropped']+[round(v,6) for v in r] for r in drawn if r]
with (root/'robustness.csv').open('w',newline='') as f:
    w=csv.writer(f,lineterminator='\n')
    w.writerow(['mode','used']+COLS)
    w.writerows(rows)
(root/'robustness.json').write_text(json.dumps(out,allow_nan=False,separators=(',',':'))+'\n')
atlas=json.loads((root/'atlas.json').read_text())
atlas['robustness']=out
(root/'atlas.json').write_text(json.dumps(atlas,ensure_ascii=False,allow_nan=False,separators=(',',':'))+'\n')
for mode,v in out['modes'].items():
    print(mode,v['fitsData'],'of',v['drawn'],'fit the data |',
          ' '.join('%s %.1f-%.1f'%(n,v['limits'][n][0],v['limits'][n][2]) for n in NAMES),
          '| ordered %.0f%% weak harmed %.0f%% older saved %.0f%%'%(
              100*v['ordered'],100*v['weakHarmedAt35'],100*v['oldSavedAt35']))
