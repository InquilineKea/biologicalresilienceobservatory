"""Vector figure from archived RK4 samples and checked brackets."""
from pathlib import Path
from xml.etree import ElementTree as E
import json
base=Path(__file__).resolve().parents[1]
data=json.loads((base/'benchmarks/dynamics/decline.json').read_text())
svg=E.Element('svg',xmlns='http://www.w3.org/2000/svg',width='1120',height='775',viewBox='0 0 1120 775')
E.SubElement(svg,'title').text='Shared reserve decline, interaction reversals and absolute burden'
ink='#152e40';muted='#4c6474';teal='#047a73';rust='#b7441c'
def rect(x,y,w,h,c,r=0):
    E.SubElement(svg,'rect',x=str(x),y=str(y),width=str(w),height=str(h),fill=c,rx=str(r))
def text(x,y,s,size=16,c=ink,w=500,anchor='start'):
    E.SubElement(svg,'text',x=str(x),y=str(y),fill=c,**{'font-size':str(size),'font-weight':str(w),'font-family':'Helvetica Neue,Arial,sans-serif','text-anchor':anchor}).text=s
def line(x,y,u,v,c,weight=1,dash=''):
    el=E.SubElement(svg,'line',x1=str(x),y1=str(y),x2=str(u),y2=str(v),stroke=c,**{'stroke-width':str(weight)})
    if dash:el.set('stroke-dasharray',dash)
def chart(x,y,title,ticks,series,markers):
    rect(x,y,529,292,'white',12)
    text(x+18,y+30,title,19,ink,650)
    X=lambda a:x+60+440*(1-a)/.6
    Y=lambda b:y+235-163*(b-ticks[0])/(ticks[-1]-ticks[0])
    for a in ticks:
        line(X(1),Y(a),X(.4),Y(a),'#96a9b8' if a==0 else '#dce5eb',1.6 if a==0 else 1)
        text(x+48,Y(a)+5,str(a),14,muted,500,'end')
    for a in [1,.9,.8,.7,.6,.5,.4]:
        text(X(a),y+256,f'{a:.0%}',14,muted,500,'middle')
    text(x+280,y+278,'Capacity retained  →',14,muted,500,'middle')
    for a in markers:
        line(X(a),y+66,X(a),y+235,'#708799',1.4,'4 4')
    for i,(points,k,label) in enumerate(series):
        c=[teal,rust][i]
        dx=x+22+244*i
        line(dx,y+51,dx+28,y+51,c,3,'5 3' if i else '')
        text(dx+35,y+56,label,15,c,600)
        el=E.SubElement(svg,'polyline',points=' '.join(f'{X(row[0]):.2f},{Y(row[k]):.2f}' for row in points),stroke=c,fill='none',**{'stroke-width':'3.2','stroke-linejoin':'round'})
        if i:el.set('stroke-dasharray','7 4')
        for row in points:
            if abs(row[0]*10-round(row[0]*10))<1e-9:
                E.SubElement(svg,'circle',cx=str(X(row[0])),cy=str(Y(row[k])),r='3.4',fill=c)
rect(0,0,1120,775,'#edf3f5')
text(27,31,'RESILIENCE OBSERVATORY     /     DYNAMICS     /     SYNTHETIC MODEL',14,muted,700)
text(26,72,'Less reserve changes the sign of the response',32,ink,660)
text(27,100,'NAD⁺ salvage, NADPH replenishment and mitochondrial energy capacity decline together from left to right.',17,muted)
p,q=data['curves'];j=data['joint']
chart(23,121,'Direct OGG1 signal · change in DNA burden',[-2.4,-1.6,-.8,0,.8,1.6],[(p,3,'Carbonyl 0.15'),(q,3,'Carbonyl 2.0')],[(t['lo']+t['hi'])/2 for t in data['roots']])
chart(568,121,'DNA burden with direct signaling',[60,70,80,90,100,110],[(p,1,'Carbonyl 0.15'),(q,1,'Carbonyl 2.0')],[])
print('combined extrema',[(min(v[i] for v in j),max(v[i] for v in j)) for i in range(1,5)])
chart(23,427,'Carbonyl × DNA pulse interaction',[-18,-12,-6,0,6,12,18],[(j,1,'DNA burden'),(j,2,'Oxidants')],[(t['lo']+t['hi'])/2 for t in data['thresholds']])
chart(568,427,'Combined exposure · absolute burden',[0,30,60,90,120],[(j,3,'DNA burden'),(j,4,'Oxidants')],[])
text(27,744,'Top row   •   PARP1 0.2. The left panel subtracts indirect-only signaling. Vertical guides show numerical crossings.',15,muted)
text(27,765,'Bottom row   •   PARP1 1.5. Each interaction uses a separate four-exposure comparison. All burdens integrate over 24 model units.',15,muted)
E.ElementTree(svg).write(base/'dist/decline.svg',encoding='utf-8',xml_declaration=True)
