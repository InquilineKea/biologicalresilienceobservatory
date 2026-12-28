"""Report complete matched simulations, all failures, bootstrap contrasts and step checks."""
import json,gzip,math,csv,random,statistics as st
from pathlib import Path
B=Path('benchmarks/restriction')
def read(n):return json.loads((B/(n+'.json')).read_text())
def packed(n):return json.load(gzip.open(B/(n+'.json.gz')))
def save(n,rows):
    with (B/(n+'.csv')).open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=rows[0].keys())
        w.writeheader()
        w.writerows(rows)
def gain(r,k,ref='acute',arm='adapted'):
    x=r['arms']
    return 100*(1-x[arm][k]/x[ref][k]) if x[ref][k]>1e-9 else None
names=['oxidant','carbonyl','lesion','combined']
raw=packed('trials')
(B/'failures.json').write_text(json.dumps(raw['failures'],indent=2)+'\n')
assert not raw['failures']
assert len(raw['results'])==824 and len(raw['cohort'])==192
measurements=['pulsePeak','peak','auc','total']
out=[]
for r in raw['results']+raw['cohort']:
    p=r['protocol']
    a=r['arms']
    row=dict(group=r['group'],id=r['id'],source=names[p['stress']],**p)
    assert max(v['dose'] for v in a.values())-min(v['dose'] for v in a.values())<1e-8
    assert abs(a['memory']['baseline']-a['acute']['baseline'])<1e-9
    for k,v in a.items():
        assert v['work']+v['build']+v['growth']<=v['supply']+1e-7
        assert abs(v['total']-v['unforced']-sum(v['parts']))<1e-8
        assert all(math.isfinite(v[j]) for j in measurements)
    row.update({ref+'_'+k+'_saved_pct':gain(r,k,ref) for ref in ['acute','fed'] for k in measurements})
    row.update(matched_start_saved_pct=gain(r,'pulsePeak','acute','memory'),
      growth_reduction_pct=gain(r,'preGrowth'),defense_at_zero=a['adapted']['defense'],
      peak_adapted=a['adapted']['pulsePeak'],peak_acute=a['acute']['pulsePeak'],peak_fed=a['fed']['pulsePeak'],
      area_adapted=a['adapted']['total'],area_acute=a['acute']['total'],area_fed=a['fed']['total'])
    out.append(row)
save('comparisons',out)
rng=random.Random(39106)
stats=[]
for cut in [.2,.5]:
    cases=[v for v in raw['cohort'] if v['protocol']['cut']==cut]
    assert len(cases)==len({r['id'] for r in cases})==96
    # The same subject indices are used within each paired difference.
    draws=[[rng.randrange(96) for _ in range(96)] for _ in range(2000)]
    for ref in ['acute','fed']:
        for k in measurements:
            vals=[gain(r,k,ref) for r in cases]
            boot=sorted(sum(vals[i] for i in ix)/96 for ix in draws)
            stats.append(dict(cut=cut,metric=k,relative_to=ref,n=96,mean_percent=st.mean(vals),median_percent=st.median(vals),
                             lo=boot[49],hi=boot[1949],better=sum(v>1e-8 for v in vals),worse=sum(v< -1e-8 for v in vals)))
save('heterogeneity',stats)
roots=read('brackets')
save('reversals',[dict(source=names[r['stress']],**r) for r in roots])
assert len(roots)%2==0 and all(r['bracket'] for r in roots)
dc=max(abs(a['l']-b['l']) for a,b in zip(roots[::2],roots[1::2]))
steps=[r for r in raw['results'] if r['group']=='refinement']
errors={}
for k in measurements:
    diffs=[abs(gain(a,k,ref)-gain(b,k,ref)) for a,b in zip(steps[::3],steps[2::3]) for ref in ['acute','fed']]
    errors[k]=max(diffs)
t=read('tolerance')
save('thresholds',[dict(source=names[x['stress']],cut=x['cut'],dt=x['dt'],arm=k,**{j:y for j,y in v.items() if j!='points'}) for x in t for k,v in x['results'].items()])
dtol=max(abs(a['results'][k]['level']-b['results'][k]['level']) for a,b in zip(t[::2],t[1::2]) for k in a['results'])
samples=packed('paths')
a=samples['moderate']
save('moderate-paths',[dict(arm=k,**dict(zip(a['fields'],r))) for k,v in a['runs'].items() for r in v['rows']])
for key,entry in samples.items():
    for v in entry['runs'].values():
        assert len(v['rows'])==301
        assert abs(max(r[4] for r in v['rows'] if 0<=r[0]<=2)-v['pulsePeak'])<.001
info=dict(protocol_comparisons=len(out),failed=len(raw['failures']),paired_subjects=96,supply_sign_changes=len(roots)//2,
          javascript_checks=len(read('checks')['checks']),threshold_step_difference=dtol,max_step_change_pp=errors,
          maximum_change_in_bracket_lower_bound=dc,midpoint_max_differences=read('independent')['maxima'])
(B/'verification.json').write_text(json.dumps(info,indent=2)+'\n')
print(info)
for q in stats:
    if q['relative_to']=='acute' and q['metric'] in ('pulsePeak','total'):print(q)
