"""Check two assay-specific links and package ages, fluxes and dose-response fits."""
import math,csv,json,gzip
from pathlib import Path
d=Path('benchmarks/calibration')
def read(n):return json.loads((d/(n+'.json')).read_text())
def unpack(n):
    with gzip.open(d/(n+'.json.gz')) as f:return json.load(f)
def save(n,v):(d/(n+'.json')).write_text(json.dumps(v,separators=(',',':'),allow_nan=False)+'\n')
data=read('repair-input')
base=read('atlas')
assay=dict(source=data,links={},curves={})
rows=[];equiv=[];worst=0;stalls=0
def rms(y,z):return 100*math.sqrt(sum((i-j)**2 for i,j in zip(y,z))/len(y))
for mode in ['original','nuclear','mitochondrial','none']:
    for stress in range(4):
        result=unpack(f'repair-{mode}-{stress}')
        assert result['mode']==mode and result['stress']==stress
        if stress==0:
            info={k:v for k,v in result.items() if k!='cases'}
            if mode!='original':assert abs(result['longFold']-data['fold'][mode])<2e-5
            info['mouseRMSE']=rms(info['mouse'][1:],base['fit']['mouse']['observed'])
            info['ratTransferRMSE']=rms(info['rats'][-2:],[x['measured'] for x in base['transfer'][-2:]])
            if mode=='nuclear':info['liverMismatchPP']=100*(info['fitted']-data['heldLiver'])
            assay['links'][mode]=info
        for tag,q in result['cases'].items():
            name,post=tag.split('-')
            k=tag+'-'+str(stress)
            r=q['records']
            assert len(r)==29 and len(q['roots'])==1
            b=q['roots'][0]
            assert b['type']=='exit'
            lo,hi,v,w=b['0.05']
            l,h,vl,vh=b['0.025']
            assert v>0>=w and vl>0>=vh
            worst=max(worst,50*abs(l+h-lo-hi))
            bound=(lo+hi)/2
            if mode=='original':
                assert abs(bound-base['refined'][k][0][1])<1e-12
            pts=[]
            for j,(z,t) in enumerate(zip(r,q['points'])):
                assert z['spent']<=z['supply']+1e-8 and abs(z['dose']-r[0]['dose'])<1e-8
                assert z['capacity']>0 and z['completed']>=0 and z['postWork']>=0
                assert .52*z['completed']<=z['postWork']+1e-9
                if z['completed']==0:
                    # Zero flux is admissible only if no maintenance was funded.
                    assert post=='sustained' and z['postWork']<1e-10 and t['total']<0
                    stalls+=1
                else:
                    assert z['postWork']>0
                curve=[round(t[metric],6) for metric in ['auc3','at2','total','peak','excess']]
                if mode=='original':assert curve==base['curves'][k][j]
                pts.append(curve+[round(z['capacity'],7),round(z['completed'],7)])
                if j in (8,14,16):
                    rows.append([mode,name,post,stress,t['cut'],100*bound,z['capacity'],z['completed'],r[0]['completed'],t['total'],t['peak']])
            assay['curves'][mode+'-'+k]=[bound,pts]
            equiv.append([mode,name,post,stress,lo,hi,l,h])
# four repair assumptions x four stress inputs x nine profiles x two feeding schedules
assert len(equiv)==4*4*9*2 and worst<.1
for file,cols,items in [('repair-effects',['link','case','after','stress','cut','total_limit_pct','capacity_fold_at_pulse','integrated_BER','control_integrated_BER','pct_total_saved','pct_peak_saved'],rows),('repair-crossings',['link','case','after','stress','lo','hi','halfstep_lo','halfstep_hi'],equiv)]:
    with (d/(file+'.csv')).open('w',newline='') as f:
        writer=csv.writer(f,lineterminator='\n')
        writer.writerow(cols)
        writer.writerows(items)
assay['verification']={'scans':len(equiv),'maxHalfStepShiftPP':worst,'runs':29*len(equiv),'legacyReproduced':72,'links':sorted(assay['links']),'zeroPostWorkAndFlux':stalls}
save('repair-atlas',assay)
save('repair-results',dict(links=assay['links'],verification=assay['verification']))
print(assay['verification'])
