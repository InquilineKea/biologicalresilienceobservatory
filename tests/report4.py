"""Recompute the tables, atlas and cross-checks from raw JavaScript runs."""
from pathlib import Path
import csv,gzip,json,statistics as st,math
B=Path('benchmarks/interventions')
def data(n):return json.load(gzip.open(B/(n+'.json.gz')))
def dump(n,obj):(B/(n+'.json')).write_text(json.dumps(obj,separators=(',',':'),allow_nan=False))
def write(n,header,rows):
    with (B/(n+'.csv')).open('w',newline='') as f:
        w=csv.writer(f);w.writerow(header);w.writerows(rows)
d=data('investment')
l=data('ledger')
s=data('stress')
p=data('protocol')
caps=data('caps')
names=d['names']
def term(a,ref):
    return 25*sum(1-a['end'][i]/ref['end'][i] for i in (28,2,1,10))
def label(w):return ' + '.join('%s %g%%'%(n,round(100*v/sum(w),3)) for n,v in zip(names,w) if v)
def group(w):
    if sum(w)<1.01 and sum(v!=0 for v in w)==3:return 'Equal thirds'
    if sum(w[:3])==0:return 'Individual enzyme' if max(w)==sum(w) else 'Enzyme mix'
    return 'Shared' if sum(w[3:])==0 else 'Mixed'
def cols(q,p):
    a=q['a']
    return [*q['s'],term(a,p['ref']),a['energy'],a.get('empty'),*a['burden'],*[a['end'][i] for i in (28,2,1,10)]]
def mini(p):
    return dict(ref=p['ref']['burden'],work=p['ref']['energy'],rows=[[q['w'],*cols(q,p)] for q in p['rows'] if 'a' in q])
panels=[l[0],dict(d['train'],rows=d['train']['rows']+[d['validation'][0]['rows'][10]]),*caps]
groups=['Total work','Investment only','Rate 0.35','Rate 0.50','Rate 0.65']
full=[];bad=[]
for groupname,ps in [('training',[d['train']]),('validation',d['validation']),('noise',d['noise']),('rate',caps),('ledger',l),('checks',s['checks']),('tight',s['tight']),('ledger-noise',s['noise']),('curve',[s['curve']])]:
    for j,panel in enumerate(ps):
        for q in panel['rows']:
            if 'error' in q:
                bad.append([groupname,j,q]);continue
            a=q['a']
            if 'allowance' in panel:assert a['energy']<=panel['allowance']+1e-8 and a['err']<1e-8
            else:assert max(a['err'])<1e-8
            assert abs(q['s'][0]-sum(q['s'][1:])/4)<1e-9
            full.append([groupname,j,json.dumps(panel['o']),panel.get('allowance'),label(q['w']),group(q['w']),*cols(q,panel)])
write('comparisons',['series','panel','options','allowance','allocation','class','composite_pct','dna_pct','carbonyl_pct','oxidants_pct','protein_pct','terminal_pct','work','exhaustion_time','dna_auc','carbonyl_auc','oxidant_auc','protein_auc','final_dna','final_carbonyl','final_oxidants','final_protein'],full)
dump('failures',bad)
print('Comparisons',len(full),'failures',len(bad))
assert not bad
for n,panel in zip(groups,panels):
    assert len({tuple(q['w']) for q in panel['rows']})==716
    print(n)
    for g in ['Shared','Equal thirds','Individual enzyme','Enzyme mix','Mixed']:
        q=max((q for q in panel['rows'] if group(q['w'])==g),key=lambda q:q['s'][0])
        if n==groups[0] or g=='Enzyme mix':print(label(q['w']),*[round(v,4) if v!=None else '-' for v in cols(q,panel)[:8]])
    t=max(panel['rows'],key=lambda q:term(q['a'],panel['ref']))
    print('terminal',label(t['w']),term(t['a'],panel['ref']))
def locked(p):
    return [q['s'][0] for q in p['rows']]
for ps in [s['checks'],s['tight']]:
    for j,q in enumerate(ps):print(j,[round(z,3) for z in locked(q)[:5]])
peak=max(s['curve']['rows'],key=lambda q:q['s'][0])
print('Peak',label(peak['w']),peak['s'][0])
def summary(ps,a,b):
    z=[locked(q)[a]-locked(q)[b] for q in ps]
    return [st.mean(z),st.stdev(z),min(z),max(z),sum(v>0 for v in z)]
noise=[summary(s['noise'],a,b) for a,b in [(4,0),(0,2),(1,2),(4,3)]]
print('Noise',noise)
esc=[sum(t['a']['escape'] for t in p['noise'])]+[sum(t['b'][i]['escape'] for t in p['noise']) for i in range(6)]
print('Escapes',esc)
k=p['factorial']
print('Pair',k['grid'][-1][-1]['add'][0],k['grid'][-1][-1]['mult'][0],k['delays'][4]['ab']['metrics'][0]-k['delays'][4]['ba']['metrics'][0])
dump('atlas',dict(groups=groups,panels=list(map(mini,panels)),noise=noise,escape=esc,curve=[[q['w'][2]*100,q['s'][0]] for q in s['curve']['rows']],tight=[[100*q['allowance']/l[0]['allowance'],*locked(q)] for q in s['tight']],prices=[[q['o']['price'],*locked(q)] for q in d['validation'] if q['o']['price']>1 or q is d['validation'][0]],bridge=[[v['model'],v['T'],v['scenarios'][1]['kl'],v['err']] for v in data('bridge')]))


paths=data('paths')
demo=paths['demo']
atlas=json.loads((B/'atlas.json').read_text())
atlas['trace']=[a['trace'] for a in [demo['ref']]+[q['a'] for q in demo['rows']]]
atlas['refEnd']=[[p['ref']['end'][i] for i in (28,2,1,10)] for p in panels]
constraints=[]
def clean(q,panel):
    return min(q['s'][1:])>=0 and all(q['a']['end'][i]<=panel['ref']['end'][i] for i in (28,2,1,10))
for panel in panels:
    safe=[q for q in panel['rows'] if clean(q,panel)]
    constraints.append([len(safe),max(safe,key=lambda q:q['s'][0])['w'] if safe else None])
print('No deterioration',constraints)
def successes(j):
    return sum(clean(q['rows'][j],q) for q in paths['noise'])
print('All eight, fresh noise',[successes(j) for j in range(8)])
print('Mixed over mito, fresh',summary(paths['noise'],3,0),'85/15',summary(paths['noise'],7,0))
print('Tight paired',summary(paths['noise'],1,2))
print('Largest score change at half step',max(abs(a['s'][0]-b['s'][0]) for a,b in zip(demo['rows'],paths['fine']['rows'])))
for q in paths['roots']:print(q['dt'],q['key'],label(q['w']),round(q['lo'],6),round(q['hi'],6))
write('crossings',['rule','resource_plan','comparator','parameter','step','low','high'],[['total work',label(q['w']),'GLO1',q['key'],q['dt'],q['lo'],q['hi']] for q in paths['roots']]+[['investment only',label(q['w']),label(q['comparator']),'price',q['dt'],q['lo'],q['hi']] for q in data('price')])
write('held-out',['seed','plan','composite_pct','terminal_pct','passes_eight','work','exhaustion'],[[r['o']['seed'],label(q['w']),q['s'][0],term(q['a'],r['ref']),clean(q,r),q['a']['energy'],q['a']['empty']] for r in paths['noise'] for q in r['rows']])
for p in [demo,paths['fine'],*paths['noise']]:
    assert all(q['a']['energy']<=p['allowance']+1e-9 and q['a']['err']<1e-9 for q in p['rows'])
atlas['safety']=[successes(j) for j in range(8)]
dump('atlas',atlas)

