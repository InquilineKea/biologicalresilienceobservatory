"""Independent midpoint reconstruction for the nominal restriction experiments."""
import json,gzip
from pathlib import Path
B=Path('benchmarks/restriction')
cases=json.load(gzip.open(B/'trials.json.gz'))['results']
pulses=[(.85,0,0),(0,.85,0),(0,0,.85),(.55,.7,.55)]
def h(x,k=.25):return x/(k+x)
def derivative(x,r,source,off):
    m,o,z,l,q,p,d,b,y,n,u,a,i,f,c,s,g=x
    growth_capacity=1.5*(1-r)*(1-(1-n)*.65/1.65)/(1+1.4*m)
    remaining=max(.2*growth_capacity,growth_capacity-.35*(1-.85*s))
    induction=min(remaining/.45,(1-g)*s*.25)
    pool=1-l-2*q
    cut=.62*h(d,.35)
    rates=[.19*h(m)*(1+f),.66*(1+1.35*g)*h(o)*h(pool,.28)**2,
           .94*(1+.32*g)*h(z,.32)*h(pool,.2),.73*.65*(1+.68*g)*h(l,.24),
           .75*h(q,.18)*h(p)*(1+f)*(1+.9*g),.5*(1+.55*g-.60*r)*(1-p)*(1+f),
           cut,.53*(1+.42*g)*h(b,.28)*(.35+.9*h(y)),.52*1.2*h(n,.22)*(h(b,.24)+.28*h(cut)),
           .52*(1+.15*g)*(1-n)*(1+.5*f),.34*h(u)*(1+f),.36*h(a),.4*h(i),
           .52*h(o+z+u,.35)*(1-f),.39*h(c)]
    price=[.9,.09,.08,.05,.22,.24,.14,.52,.08,.44,.48,.34,.33,.25,.45]
    share=min(1,max(0,remaining-.45*induction)/sum(k*j for k,j in zip(price,rates)))
    v=[j*share for j in rates]
    return [.015+.16*h(o)-v[0]-.025*m,.04+source[0]+.22*h(m)+.21*h(i)-v[1]-.12*o,
            .025+source[1]-v[2]-.26*h(z)-.06*z,v[2]-v[3],v[1]-v[4],v[5]-v[4]-.045*p,
            .012+source[2]+.19*h(o)-v[6],.008+v[6]-v[7],v[8]-.78*y,v[9]-v[8]-.038*n,
            .025+.26*h(z)+.07*h(o)-.18*h(u)-v[10],.18*h(u)-v[11],
            .012+.38*h(b+u,.35)+.15*h(c,.35)-.06*i-v[12],v[13]-.24*f,v[11]-v[14],
            ((0 if off else r/(.18+r))-s)/.8,induction-g/8]
def burden(x):return x[1]+x[2]+x[6]+x[7]+x[10]
def simulate(cut,source,arm,fed,n=200):
    x=[.06,.055,.02,0,0,.9,.05,.015,.05,.93,.07,.05,.045,.08,.04,0,0]
    quiet=[0]*3
    def update(state,r,force):
        def change(base,scale):return [a+v*scale/n for a,v in zip(state,derivative(base,r,force,arm=='blocked'))]
        return change(change(state,.5),1)
    for k in range(-16*n,0):
        x=update(x,cut if arm not in ('fed','acute') and k>=-10*n else 0,quiet)
    if arm=='memory':x[:15]=fed[:15]
    y=x.copy()
    start=x.copy()
    area=peak=total=0.
    r=0 if arm=='fed' else cut
    for k in range(14*n+1):
        w=(.5 if k in (0,14*n) else 1)/n
        diff=max(0,burden(x)-burden(y))
        if k<=2*n:peak=max(peak,diff)
        area+=w*diff
        total+=w*burden(x)
        if k<14*n:
            x=update(x,r,source if k<2*n else quiet)
            y=update(y,r,quiet)
    return start,dict(pulsePeak=peak,auc=area,total=total)
results=[]
for stress,pulse in enumerate(pulses):
    for cut in [.2,.5]:
        expected=next(v['arms'] for v in cases if v['group']=='refinement' and v['protocol']['stress']==stress and v['protocol']['cut']==cut and v['protocol']['dt']==.0125)
        fed=None
        for arm in ['fed','acute','adapted','blocked','memory']:
            start,values=simulate(cut,[.75*i for i in pulse],arm,fed)
            if arm=='fed':fed=start
            err={k:abs(v-expected[arm][k]) for k,v in values.items()}
            results.append(dict(stress=stress,cut=cut,arm=arm,values=values,errors=err))
maxima={k:max(q['errors'][k] for q in results) for k in ['pulsePeak','auc','total']}
(B/'independent.json').write_text(json.dumps(dict(maxima=maxima,rows=results),indent=2)+'\n')
print('Midpoint versus refined RK4',maxima)
assert maxima['pulsePeak']<.001 and max(maxima.values())<.01
