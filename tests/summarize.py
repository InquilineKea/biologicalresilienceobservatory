import gzip,json,csv
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'benchmarks'
sweep=json.loads(gzip.decompress((root/'sweep.json.gz').read_bytes()))
assert len(sweep)==80
with (root/'sweep.csv').open('w') as f:
    rows=csv.writer(f)
    rows.writerow(['reserve_effect','feedback','amplitude','initial_reserve','seed','peak','t90','final_delta','returned','failure'])
    totals={}
    for trial in sweep:
        c=trial['configuration']
        key=[]
        for p,r in zip(c['groups'],trial['runs']):
            m=r['metrics']
            rows.writerow([p['br'],p['g'],c['events'][0]['amp'],p['r'],c['seed'],m['peak'],m['t90'],m['residual'],m['returned'],m['failed']])
            key.append('failure' if m['failed'] else str(m['returned']))
        totals[tuple(key)]=1+totals.get(tuple(key),0)
print('Return statuses A,B',totals)
