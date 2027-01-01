"""Stratified paired analysis. Retain each subject's two episodes as one cluster."""
from pathlib import Path
import csv,gzip,json,statistics as st,random,math
B=Path('benchmarks/cohorts')
def data(n):return json.load(gzip.open(B/(n+'.json.gz')))
def write(n,h,rows):
    with (B/(n+'.csv')).open('w',newline='') as f:
        w=csv.writer(f);w.writerow(h);w.writerows(rows)
def quant(a,t):
    b=sorted(a);x=t*(len(b)-1);j=int(x)
    return b[j]+(b[math.ceil(x)]-b[j])*(x-j)
def score(x,y):return 25*sum(1-i/j for i,j in zip(x,y))
def delta(q,r):return score(q['auc'],r['auc'])
def terminal(q,r):return score(q['end'],r['end'])
def same(q,r):return all(i<=j+1e-10 for k in ['auc','end'] for i,j in zip(q[k],r[k]))
def v4(q):return sum(q['auc'])
def arravg(a,b):return [(x+y)/2 for x,y in zip(a,b)]
def stats(a):
    return dict(mean=st.mean(a),sd=st.stdev(a),median=st.median(a),p10=quant(a,.1),p90=quant(a,.9))
raw=data('holdout');shuffle=data('shuffle')
(B/'failures.json').write_text(json.dumps(raw['failures']))
assert not raw['failures'],raw['failures'][:2]
assert len(raw['rows'])==len(shuffle['rows'])==768
fees=data('fees')
raw['configs'].update(fees['options'])
for row,charge in zip(raw['rows'],fees['rows']):
    assert (row['id'],row['rep'])==(charge['id'],charge['rep'])
    row['out'].update(charge['out'])
keys=[*raw['configs'],'shuffled']
rules=json.loads((B/'rules.json').read_text())
cohorts=['Mixed stress','Carbonyl dominant','Lesion dominant','Low reserve · late pulses']
paired={};records=[];nums=[];replay={};sensitivity=[];training=data('training')
unseen={z['ep']['p']['seed'] for z in training['train']}
for row,sh in zip(raw['rows'],shuffle['rows']):
    sid=row['id'];rep=row['rep'];g=row['g']
    assert sid==sh['id'] and rep==sh['rep'] and sid!=sh['donor'] and sid not in unseen
    out=row['out'];out['shuffled']=sh['other'];ref=out['none']
    assert (sid,rep) not in replay
    replay[sid,rep]=out
    if 'fine_none' in out:
        for k in ['adaptive','clock','static','enzyme','meter','joint']:
            sensitivity.append([sid,k,delta(out[k],ref),delta(out['fine_'+k],out['fine_none'])])
    for k in keys:
        q=out[k];score1=delta(q,ref);score2=terminal(q,ref)
        assert math.isfinite(score1+score2) and q['work']+q['spent']<=7.25200001
        t=next((j for j,v in enumerate(q.get('path',[])) if v>=10),None)
        affected=int(t is not None) if 'path' in q else None
        persistent=int(min(q['path'][-4:])>=10) if 'path' in q else None
        vec=[score1,score2,float(same(q,ref)),q['work'],q['spent'],float(q['empty']!=None),q['turn'],100*(1-v4(q)/v4(ref)),
             *[100*(1-a/b) for a,b in zip(q['auc'],ref['auc'])],sum(q['end']),affected,persistent]
        paired.setdefault((g,sid,k),[]).append(vec)
        records.append([cohorts[g],sid,rep,k,row['start'],row['repeat'],*vec,q['empty'],t,*q['auc'],*q['end']])
    if rep==0:nums.append([sid,g,*[v for k,v in row['params'].items() if k not in ('seed','group','x')]])
assert len(paired)==384*len(keys) and all(len(v)==2 for v in paired.values())
for k,a in paired.items():
    paired[k]=[None if x is None else (x+y)/2 for x,y in zip(*a)]
write('parameters',['id','group',*[k for k in raw['rows'][0]['params'] if k not in ('seed','group','x')]],nums)
fields=['auc_pct','terminal_pct','no_worsening','work','fees','exhausted','turnover','raw_area_pct','dna_pct','carbonyl_pct','oxidant_pct','protein_pct','sum_end','ever_10','persistent_10']
write('episodes',['cohort','id','episode','policy','first','repeat',*fields,'empty_at','first_10','dna_area','carbonyl_area','oxidant_area','protein_area','dna_end','carbonyl_end','oxidant_end','protein_end'],records)
write('refinement',['id','policy','step_05','step_025'],sensitivity)
def compact(rows):return [[round(v,6) if isinstance(v,float) else v for v in r] for r in rows]
test=[('adaptive',k) for k in ['clock','static','resource','enzyme','single','thirds','mito','guard','mix','none','shuffled','blind','clean','sparse','carbon','dna','protein']]+[('light','clockLight'),('heavy','clockHeavy'),('light','static'),('heavy','static'),('sparse','clock'),('clean','clock'),('blind','clock'),('meter','clock'),('joint','clock'),('joint','meter'),('joint','adaptive'),('joint','static'),('joint','resource'),('joint','enzyme'),('joint','guard'),('joint','none'),('jointBlind','clock'),('jointLight','clockLight'),('jointHeavy','clockHeavy'),('meter','static'),('meter','resource'),('meter','enzyme'),('meter','none'),('meter','adaptive'),('meter','mito'),('meter','mix'),('meter','guard'),('meterLight','clockLight'),('meterHeavy','clockHeavy'),('joint','mito'),('joint','mix')]
rand=random.Random(90524);nboot=2000
def estimate(arr,ix):
    boot=[sum(arr[i] for i in a)/len(a) for a in ix]
    return [st.mean(arr),quant(boot,.025),quant(boot,.975),sum(x>1e-8 for x in arr),sum(x<-1e-8 for x in arr),st.median(arr)]
tables=[];comparisons=[];allocation=[]
for g,group in enumerate(cohorts+['All four','Training distribution']):
    groups=[[200000+1000*j+i for i in range(96)] for j in ([g] if g<4 else range(4 if g==4 else 3))]
    ids=sum(groups,[]);n=len(ids)
    ix=[[96*j+rand.randrange(96) for j in range(len(groups)) for i in range(96)] for _ in range(nboot)]
    values={key:[paired[(sid-200000)//1000,sid,key] for sid in ids] for key in keys}
    rows={}
    for key,vec in values.items():
        means=[None if v[0] is None else st.mean(v) for v in zip(*vec)]
        a=[r[0] for r in vec]
        rows[key]=dict(zip(fields,means),distribution=stats(a),terminalMedian=st.median(r[1] for r in vec))
        allocation.append([group,key,n,*means,st.median(a),st.median(r[1] for r in vec)])
    contrasts={}
    for a,b in test:
        arr=[u[0]-v[0] for u,v in zip(values[a],values[b])]
        res=estimate(arr,ix)
        contrasts[a+'-'+b]=res
        comparisons.append([group,a,b,n,*res])
    for b in ['static','clock','guard']:
        arr=[u[1]-v[1] for u,v in zip(values['adaptive'],values[b])]
        res=estimate(arr,ix)
        contrasts['terminal-'+b]=res
        comparisons.append([group,'adaptive terminal',b+' terminal',n,*res])
    pairedRows=[[sid,*[values[k][j][0] for k in ['adaptive','static','clock','resource','enzyme','meter','joint']]] for j,sid in enumerate(ids)]
    tables.append(dict(name=group,n=n,rows=rows,contrasts=contrasts,pairs=compact(pairedRows) if g<4 else []))
    print(group,*(round(rows[k]['auc_pct'],3) for k in ['adaptive','clock','static','resource','enzyme','thirds','guard']), 'delta vs clock',compact([contrasts['adaptive-clock']])[0])
write('contrasts',['stratum','first','second','n','paired_pp','ci025','ci975','wins','losses','median_pp'],comparisons)
write('policies',['stratum','policy','n',*fields,'median_auc_pct','median_terminal_pct'],allocation)
extra=json.loads((B/'extra.json').read_text()) if (B/'extra.json').exists() else None
summary=dict(rules=rules,groups=tables,configs=raw['configs'],settings=raw['settings'],fields=fields,nboot=nboot,failures=raw['failures'],extra=extra,
             refinementMax=max(abs(a-b) for _,_,a,b in sensitivity),refinementMean=st.mean(abs(a-b) for _,_,a,b in sensitivity))
(B/'atlas.json').write_text(json.dumps(summary,separators=(',',':'),allow_nan=False)+'\n')
print('Largest and mean paired score changes at half step',summary['refinementMax'],summary['refinementMean'])
