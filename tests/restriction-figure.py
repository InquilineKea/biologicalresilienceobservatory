"""Render the primary paired histories and the absolute-burden control."""
from pathlib import Path
from html import escape
import json,gzip,csv
B=Path('benchmarks/restriction')
s=json.load(gzip.open(B/'paths.json.gz'))['moderate']['runs']
c=list(csv.DictReader((B/'heterogeneity.csv').open()))
ink='#112e3d';dim='#496477';grid='#d2e1e8';teal='#007e72';amber='#c25621';blue='#345da1'
out=['<svg xmlns="http://www.w3.org/2000/svg" width="1140" height="760" viewBox="0 0 1140 760" role="img" aria-labelledby="t d">',
 '<title id="t">Resistance under the same reduced supply</title>',
 '<desc id="d">The induced response precedes the oxidant pulse. In this synthetic example prior restriction reduces the peak by 17.7%. Under deeper deprivation, total burden rises for 71 of 96 cells.</desc>',
 '<rect width="1140" height="760" rx="18" fill="#f7fafb"/>','<g font-family="system-ui,sans-serif">']
def text(x,y,t,size=16,col=ink,w=450,a='start'):
    out.append(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" text-anchor="{a}" fill="{col}">{escape(str(t))}</text>')
def line(x,y,u,v,col=grid,w=1):
    out.append(f'<path d="M{x} {y}L{u} {v}" stroke="{col}" stroke-width="{w}"/>')
def rect(x,y,w,h,col):
    out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{col}"/>')
def dot(x,y,r,col):
    out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col}"/>')
text(40,41,'RESILIENCE OBSERVATORY    /    NUTRIENT HISTORY',14,teal,750)
text(40,87,'Same shortage, different resistance',35,ink,770)
text(40,119,'Both simulated cells receive 80% supply and the same oxidant pulse from time 0.',19,dim)
for x,label,col in [(42,'Preconditioned for 10 units',teal),(320,'Sudden restriction at 0',amber)]:
 line(x,152,x+24,152,col,4)
 text(x+34,158,label,16,col,650)
X=lambda t:100+(t+12)*23
for top,height,idx,cap,name in [(206,90,6,.6,'Induced defense'),(365,142,4,1.2,'Excess damage')]:
 text(40,top-13,name,17,ink,660)
 rect(X(-10),top,230,height,'#e1f1ed')
 rect(X(0),top,46,height,'#fbe9d9')
 Y=lambda v:top+height-height*v/cap
 for tick in [0,cap/2,cap]:
  line(100,Y(tick),X(14),Y(tick))
  text(87,Y(tick)+5,f'{tick:.1f}',14,dim,450,'end')
 for k,col in [('acute',amber),('adapted',teal)]:
  points=' '.join(f'{X(r[0]):.2f},{Y(r[idx]):.2f}' for r in s[k]['rows'] if r[0]>=-12)
  out.append(f'<polyline fill="none" stroke="{col}" stroke-width="3.2" stroke-linejoin="round" points="{points}"/>')
  dot(X(0 if idx==6 else 2),Y(s[k]['defense' if idx==6 else 'pulsePeak']),4.6,col)
for tick in [-12,-10,-6,-2,0,2,6,10,14]:
 text(X(tick),531,str(tick).replace('-','−'),14,dim,450,'middle')
text(402,557,'Model time',14,dim,550,'middle')
text(250,321,'Conditioning',14,teal,600,'middle')
text(399,321,'Pulse',14,amber,600,'middle')
line(734,181,734,544)
for y,metric,label,explain in [(223,'pulsePeak','less peak excess damage','at the same pulse strength'),(350,'auc','less excess area','over the full follow-up'),(477,'preGrowth','less growth work','before the pulse')]:
 v=100*(1-s['adapted'][metric]/s['acute'][metric])
 text(772,y,f'{v:.1f}%',39,teal if metric!='preGrowth' else amber,760)
 text(772,y+29,label,19,ink,640)
 text(772,y+54,explain,16,dim)
line(40,579,1100,579)
text(40,611,'When does lower peak damage hide a cost?',20,ink,740)
text(40,638,'Virtual cells with less total damage after conditioning, compared with sudden restriction',16,dim)
for y,cut in [(669,.2),(705,.5)]:
 v=int(next(r['better'] for r in c if r['relative_to']=='acute' and r['metric']=='total' and float(r['cut'])==cut))
 text(40,y+4,f'{100*cut:.0f}% less supply',16,ink,620)
 rect(206,y-10,720,16,'#dae6eb')
 rect(206,y-10,720*v/96,16,teal if cut==.2 else amber)
 text(949,y+4,f'{v} of 96',16,ink,670)
text(40,741,'Synthetic stress test. The supply percentages do not specify a diet.',14,dim)
out.append('</g></svg>')
Path('dist').mkdir(exist_ok=True)
Path('dist/restriction.svg').write_text('\n'.join(out)+'\n')
