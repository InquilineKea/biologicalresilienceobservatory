"""Exploratory checks of endpoint scaling and uncertainty. No controller fitting."""
import csv, random, statistics as st
from pathlib import Path
B=Path('benchmarks/cohorts')
rows={}
with (B/'episodes.csv').open() as f:
    for r in csv.DictReader(f):
        k=(int(r['id']),int(r['episode']),r['policy'])
        assert k not in rows
        rows[k]=r
def mean(i,p,m):
    return st.mean(float(rows[i,t,p][m]) for t in range(2))
def q(v,p):
    x=p*(len(v)-1)
    j=int(x)
    return v[j]+(x-j)*(v[j+1]-v[j])
rng=random.Random(272198)
with (B/'endpoint-check.csv').open('w',newline='') as f:
    writer=csv.writer(f)
    writer.writerow(['population','controller','reference','metric','difference','lo','hi','wins','losses','ties'])
    for name,gs in [('all',range(4)),('training distribution',range(3)),('low reserve and late stress',[3])]:
        ids=[200000+1000*g+i for g in gs for i in range(96)]
        boot=[[rng.randrange(96)+96*j for j in range(len(gs)) for _ in range(96)] for _ in range(2000)]
        for a,b in [('meter','none'),('meter','clock'),('adaptive','clock'),('meter','adaptive'),('meter','mito'),('joint','meter'),('adaptive','static')]:
            for field in ['auc_pct','terminal_pct','raw_area_pct','sum_end','no_worsening']:
                # Positive always favors the controller. For raw final burden, report the amount avoided.
                sign=-1 if field=='sum_end' else 1
                v=[sign*(mean(i,a,field)-mean(i,b,field)) for i in ids]
                samples=sorted(sum(v[j] for j in ix)/len(v) for ix in boot)
                win=sum(x>1e-8 for x in v)
                loss=sum(x< -1e-8 for x in v)
                writer.writerow([name,a,b,'end_units_avoided' if field=='sum_end' else field,st.mean(v),q(samples,.025),q(samples,.975),win,loss,len(v)-win-loss])
print('Scored secondary endpoints independently using the public episode table.')

with (B/'final-components.csv').open('w',newline='') as f:
    writer=csv.writer(f)
    writer.writerow(['policy','component','min_reference','mean_reference','mean_treated','mean_paired_reduction_pct'])
    for policy in ['adaptive','meter','joint','clock','static','resource','enzyme','mito','guard','mix']:
        for k in ['dna_end','carbonyl_end','oxidant_end','protein_end']:
            ref=[float(v[k]) for (i,t,a),v in rows.items() if a=='none']
            y=[float(rows[i,t,policy][k]) for i,t,a in rows if a=='none']
            assert min(ref)>0 and len(y)==len(ref)==768
            writer.writerow([policy,k,min(ref),st.mean(ref),st.mean(y),st.mean(100*(1-b/a) for a,b in zip(ref,y))])
