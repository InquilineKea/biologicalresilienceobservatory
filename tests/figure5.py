"""Render the paired contrasts directly from the released estimates."""
from pathlib import Path
from html import escape
import json
groups=json.loads(Path('benchmarks/cohorts/atlas.json').read_text())['groups']
ink='#163145'
muted='#486073'
blue='#2855a6'
green='#007667'
orange='#a54325'
out=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1140 690" width="1140" height="690" role="img" aria-labelledby="title desc">',
 '<title id="title">What does feedback add to timing?</title>',
 '<desc id="desc">Paired differences from a time-only plan. Work metering adds 0.96 points overall and 2.80 under low reserve and late pulses. The 95% bootstrap interval for biomarkers includes zero in each group.</desc>',
 '<rect width="1140" height="690" rx="16" fill="#f7fafc"/>',
 '<g font-family="system-ui, sans-serif">']
def text(x,y,value,size=17,color=ink,weight=400,anchor='start'):
    out.append(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" font-weight="{weight}" text-anchor="{anchor}">{escape(str(value))}</text>')
def line(x,y,X,Y,color,w=1):
    out.append(f'<path d="M{x} {y} L{X} {Y}" stroke="{color}" stroke-width="{w}" stroke-linecap="round"/>')
def fmt(x):return f'{x:+.2f}'.replace('-','−')
def pos(q):return 310+113*(q+1)
text(40,43,'THE RESILIENCE OBSERVATORY    /    05     •     SYNTHETIC COHORTS',14,green,700)
text(40,88,'What does feedback add to timing?',34,ink,750)
text(40,119,'Gain over the time-only plan in normalized cumulative damage reduction, percentage points',19,muted)
for x,c,name in [(42,blue,'Biomarkers'),(212,green,'Work meter')]:
    line(x,153,x+32,153,c,3)
    out.append(f'<circle cx="{x+16}" cy="153" r="6" fill="{c}"/>')
    text(x+42,159,name,16,c,650)
text(1097,159,'Paired mean  [95% interval]',16,muted,600,'end')
out.append('<rect x="24" y="506" width="1092" height="80" rx="9" fill="#e4eef4"/>')
for t in range(-1,5):
    x=pos(t)
    line(x,199,x,583, '#899dab' if not t else '#d5e0e6',2 if not t else 1)
    text(x,191,'0' if not t else f'{t:+d}'.replace('-','−'),15,muted,500,'middle')
for j,g in enumerate(groups[:5]):
    y=234+78*j
    text(40,y+5,g['name'] if j!=3 else 'Low reserve, late pulses',17,ink,720 if j==4 else 550)
    for k,c,dy in [('adaptive',blue,-14),('meter',green,14)]:
        v,lo,hi,*_=g['contrasts'][k+'-clock']
        line(pos(lo),y+dy,pos(hi),y+dy,c,3)
        for p in (lo,hi):line(pos(p),y+dy-5,pos(p),y+dy+5,c,1.8)
        out.append(f'<circle cx="{pos(v)}" cy="{y+dy}" r="6.5" fill="{c}" stroke="#fff" stroke-width="1.3"/>')
        text(1097,y+dy+5,f'{fmt(v)}  [{fmt(lo)}, {fmt(hi)}]',16,c,650,'end')
line(40,602,1098,602,'#bbcbd5')
text(40,632,'384 organisms  ·  96 per group  ·  2 matched episodes each  ·  2,000 stratified bootstrap draws',17,ink,600)
text(40,662,'No sensing fees. The work meter leads on area but scores −3.10% on normalized final damage.',16,orange,500)
out.append('</g></svg>')
Path('dist').mkdir(exist_ok=True)
Path('dist/cohorts.svg').write_text('\n'.join(out)+'\n')
