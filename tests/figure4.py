"""Static companion to the interactive allocation screen."""
from pathlib import Path
from html import escape
import json
a=json.loads(Path('benchmarks/interventions/atlas.json').read_text())
rows=a['panels'][0]['rows']
out=['<svg xmlns="http://www.w3.org/2000/svg" width="1110" height="805" viewBox="0 0 1110 805" role="img"><title>How the maintenance budget changes damage through time</title><rect width="1110" height="805" fill="#f7f7f3"/>']
ink='#142c40';grey='#4e6271';teal='#067761';rust='#b44929';blue='#32609b'
def text(x,y,s,size=16,c=ink,b=400,anchor='start'):
    out.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="Helvetica, Arial, sans-serif" font-size="{size}" font-weight="{b}" fill="{c}">{escape(s)}</text>')
def line(x,y,u,v,c='#dce2e3',w=1):
    out.append(f'<path d="M{x} {y} L{u} {v}" fill="none" stroke="{c}" stroke-width="{w}"/>')
text(40,40,'RESILIENCE OBSERVATORY    /    04     •     SIMULATED COMBINED DAMAGE',14,teal,700)
text(40,84,'Spending early reduces accumulated damage, at a cost',34,ink,700)
text(40,117,'60% retained capacity    ·    0.30 investment    ·    7.252 total work    ·    two pulses    ·    24 time units',18,grey)
for x,label in [(40,'Allocation'),(410,'Cumulative reduction'),(704,'Reduction at time 24'),(960,'Exhaustion')]:text(x,166,label,17,ink,700)
names=['75% mitochondrial supply + 25% GLO2','Mitochondrial supply','Equal thirds across resources','50% GLO1 + 50% GLO2','GLO1','25% BER + 25% GLO1 + 50% GLO2']
for i,(k,n) in enumerate(zip([4,1,2,6,3,5],names)):
    y=201+38*i
    q=next(q for q in rows if all(abs(w/sum(q[0])-v)<1e-6 for w,v in zip(q[0],[[0,0,.75,0,0,0,.25,0,0,0],[0,0,1,0,0,0,0,0,0,0],[1/3]*3+[0]*7,[0,0,0,0,0,.5,.5,0,0,0],[0,0,0,0,0,1,0,0,0,0],[0,0,0,0,.25,.25,.5,0,0,0]][i])))
    line(40,y-22,1065,y-22)
    text(40,y,n,16)
    for origin,x,j,scale in [(410,650,1,14),(815,925,6,4.3)]:
        v=q[j];color=teal if v>=0 else rust
        line(origin,y-6,origin+scale*v,y-6,color,12)
        line(origin,y-17,origin,y+5,grey)
        text(x,y,f'{v:+.2f}%',16,color,700,'end')
    text(1010,y,'—' if q[8] is None else f'{q[8]:.2f}',16,ink,400,'middle')
text(40,438,'Positive values indicate lower burden than untreated. The final score gives each burden equal weight, even when small.',15,grey)
for left,col,title,Ymax in [(72,1,'Work spent',8),(615,5,'Protein damage',2)]:
    text(left,491,title,21,ink,700)
    X=lambda t:left+430*t/24
    Y=lambda v:696-180*v/Ymax
    for k in range(5):
        v=Ymax*k/4;line(left,Y(v),left+430,Y(v));text(left-12,Y(v)+5,f'{v:g}',14,grey,400,'end')
    for k in range(0,25,4):text(X(k),717,str(k),14,grey,400,'middle')
    for t in (3,10):out.append(f'<rect x="{X(t)}" y="516" width="{X(2)-left}" height="180" fill="#a78d4a" opacity=".12"/>')
    for k,c in [(0,grey),(4,rust),(5,blue)]:
        pts=' '.join(f'{X(q[0]):.2f},{Y(q[col]):.2f}' for q in a['trace'][k])
        out.append(f'<polyline points="{pts}" stroke="{c}" fill="none" stroke-width="3" stroke-dasharray="{"6 4" if k==0 else "none"}"/>')
    text(left+430,739,'Time',14,grey,400,'end')
for x,n,c in [(50,'Untreated',grey),(212,'Mitochondrial supply + GLO2',rust),(540,'BER + GLO1 + GLO2',blue),(820,'Damage pulses','#c7b98c')]:
    line(x,769,x+28,769,c,5);text(x+39,774,n,15,ink,500)
out.append('</svg>')
Path('dist/maintenance.svg').write_text(''.join(out))

