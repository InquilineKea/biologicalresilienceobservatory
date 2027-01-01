"""Audit the raw results and reduce them to a small, portable browser atlas."""
from pathlib import Path
import math,csv,gzip,json
root=Path('benchmarks/calibration')
def read(name):
    return json.loads((root/(name+'.json')).read_text())
def read_gz(name):
    with gzip.open(root/(name+'.json.gz')) as f:return json.load(f)
def write(name,x):
    (root/(name+'.json')).write_text(json.dumps(x,ensure_ascii=False,allow_nan=False,separators=(',',':'))+'\n')
def csvout(name,header,rows):
    with (root/(name+'.csv')).open('w',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(header)
        w.writerows(rows)
keys=['auc3','at2','total','peak','excess']
D=read('measurements')
F=read('fit')
R=read('transfer')
T=D['rats']
assert len(T)==len(R)+1 and len(R)==8
err=lambda k:100*math.sqrt(sum((a[k]-a['measured'])**2 for a,b in zip(R,T[1:]) if b[9]=='transfer')/2)
def pct(z):return 100*(1-z)
csvout('rat-comparison',T[0]+['observed_pct_saved','reserves_only_pct_saved','age_gain_pct_saved','low_ph_age_pct_saved','gain'],
       [b+[pct(a['measured']),pct(a['shared']),pct(a['age']),pct(a['low']),a['gain']] for a,b in zip(R,T[1:])])
assert all(abs(1-a['measured']*b[5]/b[7])<1e-9 for a,b in zip(R,T[1:]))
assert all(t[0]=='rat18' for t in T[1:] if t[9]=='age fit')
assert F['mouse']['gain']==F['mouse']['sensitivity']['refine']['gain']
assert max(abs(a['refined']-a['age']) for a in R)<.001
S={'mouseGroups':len(D['mouse']['cuts']),'ageFitContrasts':2,'transferContrasts':2,'transferRMSEpp':{k:err(k) for k in ['shared','age']},'jsChecks':len(read('checks')),'scans':0,'rawArms':0,'maxRootShiftPP':0,'refinedRoots':0,'noRebracket':[],'maxHalfStepPP':0}
atlas=dict(data=D,fit=F,transfer=R,curves={},cases={},refined={},cube={})
def audit(scan):
    points=scan['points']
    raw=scan['records']
    assert len(raw)==len(points)==29
    S['scans']+=1
    S['rawArms']+=len(raw)
    for j,(p,z) in enumerate(zip(points,raw)):
        assert abs(p['cut']-j*.025)<1e-10 and abs(z['dose']-raw[0]['dose'])<1e-9
        assert all(math.isfinite(v) for v in [*p.values(),*z.values()])
        assert z['spent']<=z['supply']+1e-8
        for k in keys:
            assert abs(100*(1-z[k]/raw[0][k])-p[k])<1e-8
    return points
def windows(p,k='total',threshold=0):
    w=[]
    for a,b in zip(p,p[1:]):
        if (a[k]>threshold)==(b[k]>threshold):continue
        x=a['cut']+(b['cut']-a['cut'])*(threshold-a[k])/(b[k]-a[k])
        if b[k]>threshold:w.append([x,None])
        else:w[-1][1]=x
    return w
def val(w):
    return ' | '.join(f'{a*100:.3f} to '+(f'{b*100:.3f}' if b!=None else '70+') for a,b in w) or 'none'
def simple(s):
    return {k:s[k] for k in ['nad','ph','mito','gain','salvage','renewal']}
crossings=[];summary=[];allscans={}
for i in range(4):
    for key,scan in read_gz('sweep-'+str(i)).items():
        name,post=key.split('-')
        s=scan['settings']
        tag=f'{key}-{i}'
        assert s['stress']==i and s['post']==post
        pts=audit(scan)
        allscans[tag]=pts
        w=windows(pts)
        for q in scan['roots']:
            l,r,vl,vr=q['0.05']
            assert (vl>0)!=(vr>0) and r-l<.0001
            check=q['0.025']
            if check is None:S['noRebracket'].append(tag)
            else:
                S['refinedRoots']+=1
                ll,rr,al,ar=check
                assert (al>0)!=(ar>0)
                S['maxRootShiftPP']=max(S['maxRootShiftPP'],50*abs(l+r-ll-rr))
                crossings.append([name,post,i,q['type'],l,r,vl,vr,ll,rr,al,ar])
            idx=0 if q['type']=='enter' else 1
            keep=[pair for pair in w if pair[idx]!=None and q['coarse'][0]-1e-10<=pair[idx]<=q['coarse'][1]+1e-10]
            assert len(keep)==1
            keep[0][idx]=(l+r)/2
        atlas['cases'][name]=simple(s)
        atlas['curves'][tag]=[[round(row[k],6) for k in keys] for row in pts]
        atlas['refined'][tag]=w
        raw=scan['records']
        summary.append([name,post,i,*simple(s).values(),val(w),val(windows(pts,'total',10)),val(windows(pts,'peak')),raw[0]['total'],raw[14]['total'],pts[14]['total'],pts[14]['peak'],raw[0]['nad'],raw[0]['ph']])
csvout('windows',['case','after','source',*simple(s).keys(),'total_positive_pct_refined','total_over_10pct_grid','peak_positive_pct_grid','total_AL','total_at_35','pct_total_saved_at_35','pct_peak_saved_at_35','fed_nad','fed_nadph'],summary)
csvout('boundaries',['case','after','source','type','lo','hi','value_lo','value_hi','halfdt_lo','halfdt_hi','halfdt_value_lo','halfdt_value_hi'],crossings)
cube=[]
for i in [0,3]:
    for scan in read_gz('cube-'+str(i)):
        s=scan['settings'];pts=audit(scan);w=windows(pts)
        assert s['post']=='sustained'
        row=[i,s['nad'],s['ph'],s['mito']]
        cube.append(row+[val(w),pts[14]['total'],pts[14]['peak'],scan['records'][0]['total']])
        atlas['cube']['-'.join(map(str,row))]=w
assert len(cube)==len(atlas['cube'])==128
csvout('reserve-cube',['source','nad','ph','mito','positive_total_grid_pct','pct_total_saved_at_35','pct_peak_saved_at_35','full_supply_area'],cube)
changes=[]
for label,scan in read_gz('limits').items():
    pts=audit(scan);s=scan['settings']
    tag,variant=label.rsplit('-',1)
    if variant=='smallStep':
        S['maxHalfStepPP']=max(S['maxHalfStepPP'],max(abs(v['total']-w['total']) for v,w in zip(pts,allscans[tag])))
    changes.append([tag,variant,s['gain'],s['days'],s['dt'],val(windows(pts)),pts[14]['total']])
csvout('sensitivity',['case','variant','gain','days','dt','total_positive_pct_grid','pct_total_saved_at_35'],changes)
assert not S['noRebracket'] and S['maxRootShiftPP']<.1
S['nominalScans']=len(summary)
S['cubeScans']=len(cube)
S['sensitivityScans']=len(changes)
S['failedScans']=0
# Every audited scan belongs to exactly one of the three groups, and the nominal
# group covers every case under both feeding schedules and all four stress inputs.
S['checksComplete']=S['scans']==S['nominalScans']+S['cubeScans']+S['sensitivityScans']
assert S['checksComplete'],(S['scans'],S['nominalScans'],S['cubeScans'],S['sensitivityScans'])
assert S['nominalScans']==8*len(atlas['cases'])
atlas['verification']=S
write('atlas',atlas)
write('verification',S)
write('failures',[])
print(S)
def quant(v):
    x=sorted(v)
    return [x[round(q*(len(x)-1))] for q in (.025,.5,.975)]
draws=list(csv.reader((root/'parameter-draws.csv').read_text().splitlines()))[1:]
names=['young','old','oldFit','oldLowFit']
limits={}
for name in names:
    source=read_gz('draws-'+name)
    assert all(len(v['brackets'])==1 and v['brackets'][0][0]=='exit' and v['values'][1]>0 for v in source)
    limits[name]={x['gain']:50*sum(x['brackets'][0][1:]) for x in source}
bs=[]
for y,a,o in draws:
    r,s,t,u=[limits[k][float(o if k.endswith('Fit') else y)] for k in names]
    bs.append([r,s,t,u,s-r,t-r,t-s,u-t])
columns=names+['reserve_shift','age_shift','additional_age_shift','extra_nadph_shift']
csvout('boundary-draws',[k+'_pp' for k in columns],bs)
stats={k:quant(v) for k,v in zip(columns,zip(*bs))}
assert len(bs)==2000
write('uncertainty',dict(intervals=stats,draws=len(bs),unique_scans=sum(map(len,limits.values()))))
atlas['uncertainty']=stats
write('atlas',atlas)
print(stats)
