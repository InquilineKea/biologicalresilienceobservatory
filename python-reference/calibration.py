"""Separate midpoint solver for the reserve perturbations and marker timing."""
from pathlib import Path
import json,gzip
root=Path('benchmarks/calibration')
pulses=[(.85,0,0),(0,.85,0),(0,0,.85),(.55,.7,.55)]
def h(x,k=.25):return x/(k+x)
def derivative(x,r,source,cfg):
    m,o,z,l,q,p,d,b,y,n,u,a,i,f,c,s,g=x
    growth_capacity=1.5*cfg["mito"]*(1-r)*(1-(1-n)*.65/1.65)/(1+1.4*m)
    remaining=max(.2*growth_capacity,growth_capacity-.35*(1-.85*s))
    induction=min(remaining/.45,(1-g)*s*.25)
    g*=cfg["gain"]
    pool=1-l-2*q
    cut=.62*h(d,.35)
    rates=[.19*h(m)*(1+f),.66*(1+1.35*g)*h(o)*h(pool,.28)**2,
           .94*(1+.32*g)*h(z,.32)*h(pool,.2),.73*.65*(1+.68*g)*h(l,.24),
           .75*h(q,.18)*h(p)*(1+f)*(1+.9*g),.5*cfg["renewal"]*(1+.55*g-.60*r)*(1-p/cfg["ph"])*(1+f),
           cut,.53*(1+.42*g)*h(b,.28)*(.35+.9*h(y)),.52*1.2*h(n,.22)*(h(b,.24)+.28*h(cut)),
           .52*(cfg["salvage"]+.15*g)*(1-n/cfg["nad"])*(1+.5*f),.34*h(u)*(1+f),.36*h(a),.4*h(i),
           .52*h(o+z+u,.35)*(1-f),.39*h(c)]
    price=[.9,.09,.08,.05,.22,.24,.14,.52,.08,.44,.48,.34,.33,.25,.45]
    share=min(1,max(0,remaining-.45*induction)/sum(k*j for k,j in zip(price,rates)))
    v=[j*share for j in rates]
    return [.015+.16*h(o)-v[0]-.025*m,.04+source[0]+.22*h(m)+.21*h(i)-v[1]-.12*o,
            .025+source[1]-v[2]-.26*h(z)-.06*z,v[2]-v[3],v[1]-v[4],v[5]-v[4]-.045*p,
            .012+source[2]+.19*h(o)-v[6],.008+v[6]-v[7],v[8]-.78*y,v[9]-v[8]-.038*n,
            .025+.26*h(z)+.07*h(o)-.18*h(u)-v[10],.18*h(u)-v[11],
            .012+.38*h(b+u,.35)+.15*h(c,.35)-.06*i-v[12],v[13]-.24*f,v[11]-v[14],
            (r/(.18+r)-s)/.8,induction-x[-1]/8]
def burden(x):return x[1]+x[2]+x[6]+x[7]+x[10]
def simulate(cfg,cut,n=160):
    x=[.06,.055,.02,0,0,.9*cfg["ph"],.05,.015,.05,.93*cfg["nad"],.07,.05,.045,.08,.04,0,0]
    quiet=[0]*3
    def update(state,r,force):
        def change(base,scale):return [a+v*scale/n for a,v in zip(state,derivative(base,r,force,cfg))]
        return change(change(state,.5),1)
    for k in range(-(9+cfg["days"])*n,0):
        x=update(x,cut if k>=-cfg["days"]*n else 0,quiet)
    y=x.copy()
    pulse=[cfg["load"]*v for v in pulses[cfg["stress"]]]
    peak=total=short=0.
    r=0 if cfg["post"]=='refeed' else cut
    for k in range(14*n+1):
        d=burden(x)
        if k==2*n:at2=d
        if k<=3*n and k%n==0:short+=d*(.5 if k in (0,3*n) else 1)
        if k<=2*n:peak=max(peak,d-burden(y))
        total+=(.5 if k in (0,14*n) else 1)*d/n
        if k<14*n:
            x=update(x,r,pulse if k<2*n else quiet)
            if k<2*n:y=update(y,r,quiet)
    return dict(peak=peak,auc3=short,at2=at2,total=total)
rows=[]
for stress in [0,3]:
    with gzip.open(root/f'sweep-{stress}.json.gz') as f:source=json.load(f)
    for case in ['young-refeed','old-sustained','oldLowFit-sustained','oldFit-refeed','salvage-sustained','renewal-sustained']:
        scan=source[case]
        for idx in [0,14,20]:
            cut=scan['points'][idx]['cut']
            q=simulate(scan['settings'],cut)
            target=scan['records'][idx]
            err={k:abs(v-target[k]) for k,v in q.items()}
            rows.append(dict(case=case,stress=stress,cut=cut,midpoint=q,absolute_error=err))
maxima={k:max(row['absolute_error'][k] for row in rows) for k in q}
print('Independent midpoint comparisons',len(rows),maxima)
(root/'independent.json').write_text(json.dumps(dict(maxima=maxima,rows=rows),indent=2)+'\n')
assert max(maxima.values())<.01
