"""Make the overview from the primary output table with no plotting dependency."""
import csv
from pathlib import Path
from html import escape

with Path('benchmarks/calibration/repair-effects.csv').open() as file:
    rows = {(r['case'], r['link']): r for r in csv.DictReader(file)
            if r['after']=='sustained' and r['stress']=='0' and float(r['cut'])==.35}

ink='#152e40'
dim='#516777'
green='#007b69'
blue='#265cab'
clay='#af431f'
els=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 506" width="1080" height="506" role="img" aria-labelledby="title description">',
     '<title id="title">When does energy restriction stop reducing damage?</title>',
     '<desc id="description">The upper limit contracts with lower reserves and a weaker stress response. At 35 percent reduction, the two repair models disagree on the sign in the older reserves profile.</desc>',
     '<rect width="1080" height="506" rx="16" fill="#f4f8fa"/>',
     '<g font-family="Helvetica, Arial, sans-serif">']
def label(x,y,txt,size=17,color=ink,weight=400,align='start'):
    els.append(f'<text x="{x}" y="{y}" text-anchor="{align}" fill="{color}" font-size="{size}" font-weight="{weight}">{escape(txt)}</text>')
def line(x,y,u,v,c,w=1,dash='none'):
    els.append(f'<line x1="{x}" y1="{y}" x2="{u}" y2="{v}" stroke="{c}" stroke-width="{w}" stroke-dasharray="{dash}" stroke-linecap="round"/>')
label(34,36,'MODEL PROJECTION    /    CONTINUED RESTRICTION    /    OXIDANT PULSE',14,dim,700)
label(34,77,'When does restriction stop reducing damage?',32,ink,700)
for x,txt,c in [(36,'Nuclear assay',green),(223,'Mitochondrial assay',blue)]:
    line(x,109,x+24,109,c,6)
    label(x+37,115,txt,17,c,600)
label(831,115,'Damage relative to control',16,dim,500)
line(34,135,1046,135,'#c3d2db')
label(34,166,'Reserve profile',17,ink,600)
label(326,166,'Upper limit of protection',17,ink,600)
label(1046,166,'At 35% restriction',17,ink,600,'end')
def pos(p):return 326+9.2*p
for p in [0,10,20,30,40,50]:
    line(pos(p),189,pos(p),398,'#d9e3e9')
    label(pos(p),421,str(p)+'%',15,dim,400,'middle')
line(pos(35),184,pos(35),400,'#8398a6',1.6,'4 5')
for j,(name,profile,desc) in enumerate([
    ('young','Young reference','Full reserves'),
    ('old','Older reserves','Lower NAD⁺ and work'),
    ('oldFit','Older + weaker response','Same reserves, lower gain')]):
    y=213+j*74
    label(34,y,profile,19,ink,600)
    label(34,y+23,desc,16,dim)
    for i,(mode,c) in enumerate([('nuclear',green),('mitochondrial',blue)]):
        row=rows[name,mode]
        bound=float(row['total_limit_pct'])
        saved=float(row['pct_total_saved'])
        h=y-5+i*23
        line(pos(0),h,pos(bound),h,c,8)
        label(pos(bound)+12,h+6,f'{bound:.1f}%',17,c,600)
        val='lower' if saved>0 else 'higher'
        label(1046,h+6,f'{abs(saved):.1f}% {val}',18,green if saved>0 else clay,600,'end')
line(34,441,1046,441,'#c3d2db')
label(34,468,'Each bar ends where total damage over 14 model units equals the full-supply control for that profile.',17)
label(34,491,'The two assays constrain separate versions of one repair step. These limits have no human dietary conversion.',16,dim)
Path('dist/calibration.svg').write_text('\n'.join(els+['</g></svg>','']))
