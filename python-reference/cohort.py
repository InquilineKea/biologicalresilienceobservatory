"""Independent midpoint replay of selected hidden-network subjects and analytic filter/design checks."""
import math,json,gzip
from pathlib import Path
B=Path('benchmarks/cohorts')
def data(n):return json.load(gzip.open(B/(n+'.json.gz')))
rules=json.loads((B/'rules.json').read_text())
def H(x,k=.25):return x/(k+x)
def derivative(p,x,w,force,cap):
    m,o,z,l,q,h,d,b,y,n,u,a,i,f,c,W=x
    red=p['pool']-l-2*q
    ox,car,les=force
    N,P,E,O,B,G,L,R,X,A=[.3*v for v in w]
    act=1+p['gain']*f
    cut=.62*p['ogg']*(1+O)*H(d,.35)
    rates=[.19*p['repair']*H(m)*act,.66*p['gpx']*H(o)*H(red,.28)**2*(1+X),
      .94*p['capture']*(1+G)*H(z,.32)*H(red,.2),.73*p['release']*(1+L)*H(l,.24),
      .75*p['gr']*H(q,.18)*H(h)*act*(1+R),.5*(p['ph']+P)*(1-h)*act,
      cut,.53*p['finish']*(1+B)*H(b,.28)*(.35+.9*H(y)),
      .52*p['parp']*(1+A)*H(n,.22)*(H(b,.24)+.28*H(cut)),.26*(p['salvage']+N)*(1-n)*(act+1),
      .34*H(u)*act,.36*H(a),.4*H(i),.52*H(o+z+u,.35)*(1-f)/p['tau'],.39*H(c)]
    prices=[.9,.09,.08,.05,.22,.24,.14,.52,.08,.44,.48,.34,.33,.25,.45]
    need=sum(k*r for k,r in zip(prices,rates))
    supply=1.5*(p['mito']+E)*(1-.65*(1-n)/1.65)/(1+1.4*m)
    grant=min(need,cap,supply)
    v=[r*grant/need for r in rates]
    return [.015+.16*H(o)-.025*m-v[0],.04+ox+.22*H(m)+.21*p['edge']*H(i)-.12*o-v[1],
        .025+car-.26*H(z)-.06*z-v[2],v[2]-v[3],v[1]-v[4],v[5]-v[4]-.045*h,
        .012+les+.19*H(o)-v[6],.008+v[6]-v[7],v[8]-.78*y,v[9]-v[8]-.038*n,
        .025+.26*H(z)+.07*H(o)-.18*H(u)-v[10],.18*H(u)-v[11],.012+.38*H(b+u,.35)+.15*H(c,.35)-.06*i-v[12],
        v[13]-.24*f,v[11]-v[14],grant]
def step(x,r,h):return [v+h*d for v,d in zip(x,r)]
def replay(e,n=200):
    p=e['p'];x=p['x']+[0];area=[0]*4;mem=[[],[],[]];commands=[]
    h=1/n
    for k in range(24*n):
        if k%(4*n)==0:
            q=rules['adaptive'][k//(4*n)];w=q['w']
            if 'j' in q:
                j=q['j'];a=mem[j%3]
                if a:w=q['left'] if (max(a) if j>=3 else a[-1])<=q['cut'] else q['right']
            commands.append(w)
        if k%n==0:
            # Stored only after action, first usable at the next whole time.
            obs=e['sensors'][k//n]
            for j,v in enumerate((x[2],x[6]+x[7],x[10])):
                if obs[j+3]>=.15:mem[j].append(v+obs[j]*[.18,.3,.07][j])
        force=e['pulse'][2*k//n];cap=max(0,(7.252-x[-1])/h)
        mid=step(x,derivative(p,x,w,force,cap),h/2)
        x=step(x,derivative(p,mid,w,force,cap),h)
        area=step(area,[mid[6]+mid[7],mid[2],mid[1],mid[10]],h)
    return x,commands,area
reports=[]
for case in data('fixtures'):
    x,cmd,auc=replay(case['e']);v=case['v']
    err=max(abs(a-b) for a,b in zip(v['auc'],auc))
    reports.append(dict(id=case['e']['p']['seed'],error=err,area=auc,work=x[-1],orders=cmd))
    assert cmd==v['orders'] and err<.01 and x[-1]<=7.252000001,(err,cmd)
inference=data('inference')
# Independent precision-form recursion for the two-sensor linear limit.
m=.5;v=.09;kal=0
for row,pred in zip(inference['exact']['rows'],inference['exact']['estimates'][0]['series']):
    t=row['t']
    if t:m=.96*m+(-.45 if t in [4,5,11,12] else .06);v=.96**2*v+.08**2
    prec=1/v+1/.18**2+1/.144**2
    m=(m/v+row['y'][0]/.18**2+row['y'][1]/.144**2)/prec;v=1/prec
    kal=max(kal,abs(m-pred['m']),abs(v-pred['v']))
assert kal<1e-9
# Check Fisher determinant by the sum of all squared 2x2 minors.
fisher=0
for r in inference['designs']:
    J=[[s/a['sd'] for s in a['sens']] for a in r['selected']]
    det=sum((x*v-y*u)**2 for j,(x,y) in enumerate(J) for u,v in J[:j])
    fisher=max(fisher,abs(r['info']['det']-det)/max(det,1))
assert fisher<1e-7,fisher
fit=inference['measured']
post=[math.exp(-.5*q['loss']) for q in fit['cells']]
assert max(abs(v/sum(post)-q['mass']) for v,q in zip(post,fit['cells']))<1e-10
record=dict(midpoint=reports,max_error=max(q['error'] for q in reports),kalman=kal,fisher=fisher,designs=len(inference['designs']))
print({k:v for k,v in record.items() if k!='midpoint'})
(B/'independent.json').write_text(json.dumps(record,indent=2)+'\n')
