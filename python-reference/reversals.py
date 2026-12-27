"""Check new trajectories, reproduce corner arithmetic, and draw the release figure."""
from pathlib import Path
from xml.etree import ElementTree as ET
import csv, gzip, json, math
base=Path(__file__).resolve().parents[1]
root=base/'benchmarks/network'
def read(file):
    return json.loads((root/file).read_text())
carbon,dna=read('sweeps.json')
pool=read('pool-grid.json')
names=read('checks.json')['names']
def value(grid,i,j,k,scenario='a'):
    return grid['grid'][j][i][scenario]['auc'][k]
def interaction(grid,i,j,k,scenario='a'):
    return math.fsum(w*value(grid,x,y,k,scenario) for x,y,w in [(i,j,1),(i,0,-1),(0,j,-1),(0,0,1)])
assert all(s['failed']==0 for s in (carbon,dna,pool))
with gzip.open(root/'pool-states.json.gz') as f:
    raw=json.load(f)
assert len(raw)==len({(p['i'],p['j'],p['scenario']) for p in raw})==98
for p in raw:
    states=p['states']
    cell=pool['grid'][p['j']][p['i']]
    ref=cell[p['scenario']]
    assert ref['maxBudgetError']<1e-10 and ref['maxGshError']<1e-10
    assert len(states)==961 and states[-1]==ref['end'][:15]
    for k in range(15):
        area=math.fsum((a[k]+b[k])*.0125 for a,b in zip(states,states[1:]))
        assert abs(area-ref['auc'][k])<1e-9
with (root/'pool-grid.csv').open('w') as f:
    w=csv.writer(f)
    w.writerow(['carbon','pool','scenario','outcome','integral','integral_interaction','peak','minimum','at_24'])
    for j,row in enumerate(pool['grid']):
        for i,cell in enumerate(row):
            for m in 'ab':
                for k,name in enumerate(names):
                    w.writerow([cell['x'],cell['y'],m.upper(),name,cell[m]['auc'][k],interaction(pool,i,j,k,m),cell[m]['max'][k],cell[m]['min'][k],cell[m]['end'][k]])
# Verify every sign bracket directly from its two stored endpoints.
bounds={}
def save(key,fixed,dt,lo,hi,left,right):
    assert left<0<right and 0<hi-lo<.0005
    bounds.setdefault((key,fixed),{})[dt]=(lo,hi,left,right)
for row in read('crossings.json'):
    k=row['out']
    d={r['free']:r['a']['auc'][k]-r['b']['auc'][k] for r in row['steps']}
    lo,hi=row['lo'],row['hi']
    save('oxidants' if row['mode']=='carbon' else 'burden',row['fixed'],row['dt'],lo,hi,d[lo],d[hi])
for screen in read('interaction-crossings.json'):
    is_pool=screen['mode']=='carbon'
    k=screen['out']
    cache={tuple(map(float,key.split(','))):v['auc'][k] for key,v in screen['cache'].items()}
    def effect(x,y):
        y0=screen['y0']
        return math.fsum([cache[x,y],-cache[x,y0],-cache[0,y],cache[0,y0]])
    for r in screen['rows']:
        y=r['fixed']
        lo,hi=r['lo'],r['hi']
        save('pool' if is_pool else 'bases',y,screen['dt'],lo,hi,effect(lo,y),effect(hi,y))
    if screen['dt']==.025:
        sweep=pool if is_pool else dna
        for j,row in enumerate(sweep['grid']):
            for i,cell in enumerate(row):
                if i and j:
                    assert abs(effect(cell['x'],cell['y'])-interaction(sweep,i,j,k))<1e-9
assert len(bounds)==21
specs={
    'pool':('GSH inventory','Carbonyl input','Interaction A','Oxidants'),
    'bases':('PARP1 activity','OGG1 activity','Interaction A','Oxidized bases'),
    'oxidants':('Oxidant input','Carbonyl input','Shared minus split GSH','Oxidants'),
    'burden':('OGG1 activity','PARP1 activity','Direct minus indirect only','DNA burden')}
with (root/'reversals.csv').open('w') as f:
    w=csv.writer(f)
    w.writerow(['map','held_axis','varied_axis','contrast','integrated_outcome','held_value','lo','hi','at_lo_dt025','at_hi_dt025','at_lo_dt0125','at_hi_dt0125'])
    for (key,fixed),both in sorted(bounds.items()):
        a,b=both[.025],both[.0125]
        assert a[:2]==b[:2]
        w.writerow([key,*specs[key],fixed,*a,*b[2:]])
        print(key,round(fixed,3),a[0],a[1])
for i in range(1,7):
    for j in range(1,7):
        for m in 'ab':
            assert interaction(dna,i,j,28,m)<0
            assert interaction(carbon,i,j,1,m)>0
        assert value(pool,i,j,2)<value(pool,i,j,2,'b')
        assert abs(interaction(dna,i,j,28)-interaction(dna,i,j,28,'b')-(value(dna,i,j,28)-value(dna,i,j,28,'b')))<1e-9

# Plot sign categorically so near-zero values do not disappear.
svg=ET.Element('svg',xmlns='http://www.w3.org/2000/svg',viewBox='0 0 1160 1040',width='1160',height='1040')
ET.SubElement(svg,'title').text='Where two modeled interactions and two scenario differences change sign'
def rect(x,y,w,h,fill,r=5):
    ET.SubElement(svg,'rect',x=str(x),y=str(y),width=str(w),height=str(h),rx=str(r),fill=fill)
def text(x,y,s,size=16,color='#172f42',anchor='start',weight=500):
    el=ET.SubElement(svg,'text',x=str(x),y=str(y),fill=color)
    el.attrib.update({'text-anchor':anchor,'font-family':'Helvetica Neue, Arial, sans-serif','font-size':str(size),'font-weight':str(weight),'style':'font-variant-numeric:tabular-nums'})
    el.text=s
rect(0,0,1160,1040,'#eef3f7',0)
text(34,38,'RESILIENCE OBSERVATORY     /     NETWORK  2.0     /     SYNTHETIC MODEL',13,'#486073',weight=700)
text(32,83,'Where the sign changes',38,weight=700)
for idx,(label,fill) in enumerate([('Negative','#a44421'),('Zero','#dbe4eb'),('Positive','#076962')]):
    x=765+idx*128
    rect(x,61,20,20,fill)
    text(x+27,77,label,16)
text(34,118,'Top row   •   Interaction in A, measured against additivity at the lower bounds of both axes.',18)
text(34,145,'Bottom row   •   Difference between scenarios, measured as A minus B. Each outcome is integrated from 0 to 24.',18)
for idx,(s,k,title,subtitle,yaxis,xaxis) in enumerate([
 (pool,1,'Carbonyl × GSH inventory','Oxidants  ·  shared pool  ·  oxidant input 0.75','GSH inventory','Carbonyl input'),
 (dna,6,'OGG1 × PARP1','Oxidized bases  ·  direct signaling enabled','PARP1 activity','OGG1 activity'),
 (carbon,1,'Shared vs. split GSH','Oxidants  ·  shared minus equal split  ·  inventory 1','Oxidant input','Carbonyl input'),
 (dna,28,'Direct vs. indirect-only signaling','DNA burden  ·  direct signal enabled minus disabled','PARP1 activity','OGG1 activity')]):
    x=30+idx%2*560
    y=167+idx//2*404
    rect(x,y,540,389,'#fff',14)
    text(x+20,y+33,title,23,weight=700)
    text(x+20,y+57,subtitle,16,'#466075')
    text(x+20,y+84,'↑ '+yaxis,14,'#466075',weight=600)
    for j,row in enumerate(s['grid']):
        ty=y+95+(6-j)*34
        text(x+58,ty+21,f"{row[0]['y']:.2f}",14,'#466075','end')
        for i,cell in enumerate(row):
            tx=x+68+i*65
            z=interaction(s,i,j,k) if idx<2 else value(s,i,j,k)-value(s,i,j,k,'b')
            zero=abs(z)<1e-9
            rect(tx,ty,62,31,'#dbe4eb' if zero else '#a44421' if z<0 else '#076962')
            text(tx+31,ty+21,'0' if zero else f'{z:+.2f}'.replace('-','−'),15,'#546c7b' if zero else 'white','middle',600)
            if not j:
                text(tx+31,y+351,f"{cell['x']:g}",14,'#466075','middle')
    text(x+294,y+377,xaxis+' →',15,'#466075','middle',600)
text(34,990,'The reference axes are zero by construction in the top row. Color encodes sign only. Values are in model units.',16)
text(34,1016,'The refined intervals in reversals.csv were checked at two timesteps. They depend on the chosen model and outcome.',16)
ET.ElementTree(svg).write(base/'dist/reversals.svg',encoding='utf-8',xml_declaration=True)
print('Verified 98 additional paths, both interaction surfaces and all 21 refined sign brackets.')
