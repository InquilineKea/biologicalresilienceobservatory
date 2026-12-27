"""Independent equations for the three deterministic proportional-allocation sweeps."""
def H(x,k=.25):
    return x/(x+k)

def deriv(x,stimulus,dna,abundant,B,first,second,pool=1,res=(1,1,1),inputs=None,relaxed=False,boost=None,ceiling=None,meter=False):
    m,o,c,l,q,h,d,r,p,n,u,a,i,f,y=x
    use_split=B and not dna
    gx=pool/2-2*q if use_split else pool-l-2*q
    gc=pool/2-l if use_split else gx
    induced=0 if abundant and not dna else f
    adduct=0 if abundant and not dna else .26*H(c)
    ogg=.62*H(d,.35)*(first if dna else 1)
    contact=0 if dna and B else .28*H(ogg)
    drive=H(r,.24)+contact
    stim_c,stim_o,stim_d=(.15,.55,1.1) if dna else (first,second,.22)
    if inputs is not None:stim_c,stim_o,stim_d=inputs
    work=[
        .19*H(m)*(1+induced),.66*H(o)*H(gx,.28)**2,.94*H(c,.32)*H(gc,.2),
        .73*.65*H(l,.24),.75*H(q,.18)*H(h)*(1+induced),.5*res[1]*(1-h)*(1+induced),
        ogg,.53*(.72 if dna else 1)*H(r,.28)*(.35+.9*H(p)),
        .52*(second if dna else 1)*H(n,.22)*drive,.52*res[0]*(1-n)*(1+induced/2),
        .34*H(u)*(1+induced),.36*H(a),.4*H(i),.52*H(o+c+u,.35)*(1-f),.39*H(y)]
    supply=(3 if abundant or relaxed else 1.5*res[2])*(1+.65*n)/1.65/(1+1.4*m)
    cost=[.9,.09,.08,.05,.22,.24,.14,.52,.08,.44,.48,.34,.33,.25,.45]
    if boost is not None:
        for idx,inc in zip((7,2,3,4,1,8),boost):work[idx]*=1+inc
    if ceiling is not None:supply=min(supply,ceiling)
    demand=sum(v*k for v,k in zip(work,cost))*(.1 if abundant or relaxed else 1)
    frac=min(1,supply/demand)
    v=[z*frac for z in work]
    parcel=.18*H(u)
    return (.015+.16*H(o)-v[0]-.025*m,
        .04+stim_o*stimulus+.22*H(m)+.21*H(i)-v[1]-.12*o,
        .025+stim_c*stimulus-v[2]-adduct-.06*c,
        v[2]-v[3],v[1]-v[4],v[5]-v[4]-.045*h,
        .012+stim_d*stimulus+.19*H(o)-v[6],v[6]+.008-v[7],
        v[8]-.78*p,v[9]-v[8]-.038*n,
        .025+adduct+.07*H(o)-v[10]-parcel,parcel-v[11],
        .012+.38*H(r+u,.35)+.15*H(y,.35)-v[12]-.06*i,v[13]-.24*f,v[11]-v[14])+((min(supply,demand),) if meter else ())

