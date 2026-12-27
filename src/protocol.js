const Protocol=(()=>{
 const N=BioNet,M=Maintenance
 const catalog=[
 ['Output mask','Scale reported burden only'],
 ['Disturbance prevention','Attenuate pulse amplitudes'],
 ['Damage removal','Withdraw carbonyls and damaged bases'],
 ['Repair enhancement','Raise BER completion capacity'],
 ['Resource restoration','Divide capacity equally across the three reserves'],
 ['Noise suppression','Reduce lognormal input dispersion at fixed mean'],
 ['Feedback damping','Weaken inflammatory oxidant generation'],
 ['Adaptive activation','Raise adaptive gain'],
 ['Reserve protection','Reduce basal NAD⁺ loss'],
 ['Regulatory reset','Lower activation threshold'],
 ['Network rewiring','Reduce direct OGG1 signaling to PARP1'],
 ['Redundant pathway','Add a parallel carbonyl sink independent of GSH'],
 ['Cell clearance','Remove a one-way persistent cell burden proxy'],
 ['Structural restoration','Reduce mitochondrial damage directly'],
 ['Targeted control','Withdraw protein damage above 0.2'],
 ['Measurement improvement','Reduce observation noise only'],
 ...M.names.map(n=>[n,'Increase '+n+' capacity'])]
 const modes=['Pulse','Sustained','Periodic','Triggered','Feedback']
 const outcomes=['Damage integral','DNA integral','Carbonyl integral','Mean reserve','Control energy','Final damage','Final cell proxy']
 const harm=x=>x[1]+x[2]+x[6]+x[7]+x[10],reserve=x=>(x[5]+x[9]+1/(1+1.4*x[0]))/3
 const plan=(id,dose=.3,on=1,width=7,mode=0,decay=0)=>({id,dose,on,width,mode,decay})
 function run(plans=[],opts={}){
  let c=M.setup({r:.6,sigma:.2,...opts}),dt=c.dt,steps=1/dt/2,x=N.initial().concat(0)
  const sensor=normals(c.seed^80451),shock=normals(c.seed),drug=normals(c.seed^83019)
  const efficacy=catalog.map(()=>Math.max(0,Math.min(2,1+drug()*(opts.uncertainty??0))))
  let rows=[],energy=0,cost=0,work=0,auc=0,dna=0,carbon=0,cap=0
  for(let k=0;k<=48;k++){
   let t=k/2,y=harm(x),u=catalog.map(()=>0)
   for(let a of plans){
    let age=t-a.on
    if(age<0||age>=a.width&&a.mode!==1||k===48)continue
    let g=[1,1,+(age%2<1),+(y>2),y/(2+y)][a.mode]
    let v=a.dose*g*Math.exp(-a.decay*age)
    u[a.id]+=v*efficacy[a.id];cost+=.5*v;energy+=.5*v*v
   }
   const p={...c,work:c.work.slice(),edges:{...c.edges}}
   let z=u.slice(16);for(let j=0;j<3;j++)z[j]+=u[4]/3
   p.salvage+=z[0];p.work[5]+=z[1];p.energy+=1.5*z[2]
   ;[6,7,2,3,4,1,8].forEach((j,i)=>p.work[j]+=z[i+3])
   p.work[7]+=u[3];p.edges.inflammation/=1+u[6];p.gain+=u[7];p.K/=1+u[9];p.edges.direct/=1+u[10]
   const sig=c.sigma/(1+u[5]),pulse=+(t>=3&&t<5||t>=10&&t<12)
   let env=x.slice(0,15).map(()=>pulse*Math.exp(sig*shock()-sig*sig/2)/(1+u[1]))
   let observed=(y+(opts.sensor??.1)*sensor()/(1+u[15]))/(1+u[0])
   rows.push({t,y,observed,reserve:reserve(x),x,u})
   if(k===48)break
   function rhs(s){
    let d=N.rates(p,s.slice(0,15),env)
    d[2]-=(u[2]+u[11])*s[2];d[6]-=u[2]*s[6];d[9]+=.038*s[9]*u[8]/(1+u[8])
    d[0]-=u[13]*s[0];d[10]-=u[14]*Math.max(s[10]-.2,0)
    d.push(.06*s[10]-(.016+u[12])*s[15])
    return d
   }
   for(let j=0;j<steps;j++){
    let old=x
    work+=dt*N.rates(p,x.slice(0,15),env,true).values[26]
    x=advance(x,rhs,p,env,t+j*dt,dt,true)
    for(let a of [old,x]){
     auc+=dt*harm(a)/2;dna+=dt*(a[6]+a[7])/2;carbon+=dt*a[2]/2;cap+=dt*reserve(a)/48
    }
   }
  }
  const ret=rows.find(q=>q.t>=12&&q.y<=1.1*rows[20].y)
  return {rows,metrics:[auc,dna,carbon,cap,energy,harm(x),x[15]],x,cost,work,recovery:ret?ret.t-12:null,escape:+rows.some(q=>q.t>=10&&q.y> (opts.escape??12))}
 }
 function contrast(a,b){
  const diff=i=>b.rows[i].y-a.rows[i].y,area=(start,end)=>b.rows.slice(start,end).reduce((v,r,i)=>v-.25*(diff(i+start)+diff(i+start+1)),0)
  return {observed:a.rows[10].observed-b.rows[10].observed,acute:-diff(10),baseline:-diff(20),reserve:b.rows[20].reserve-a.rows[20].reserve,
   recovery:b.recovery===null||a.recovery===null?null:b.recovery-a.recovery,escape:b.escape-a.escape,energy:b.metrics[4]-a.metrics[4],
   saved:a.metrics[0]-b.metrics[0],persistent:area(20,48),rebound:Math.max(0,...a.rows.slice(16).map((r,i)=>diff(i+16)))}
 }
 function trial(id,opts={},style={}){
  const ids=[...new Set([0,1,2,3,4,id])],a=run([],opts)
  const b=ids.map(j=>run([{...plan(j),...style}],opts))
  return {ids,a,b,deltas:b.map(q=>contrast(a,q))}
 }
 function cube(v){
  const bits=i=>[1,2,4].filter(b=>b&i).length
  let coefficients=v.map((_,j)=>v.reduce((s,y,i)=>s+y*(-1)**bits(j&i),0)/8)
  let variance=coefficients.slice(1).reduce((s,b)=>s+b*b,0)
  let components=coefficients.map((b,j)=>j&&variance>1e-24?b*b/variance:null)
  let effects=[1,2,4].map(bit=>{
   let shapley=0,total=0
   for(let j=0;j<8;j++)if(bit&j)total+=components[j]||0
   else shapley+=(v[j+bit]-v[j])/(bits(j)===1?6:3)
   return {shapley,first:components[bit],total:variance>1e-24?total:null}
  })
  return {v,coefficients,variance,components,effects,triple:v[7]-v[6]-v[5]-v[3]+v[4]+v[2]+v[1]-v[0]}
 }
 function interactions(ids=[18,20,16],opts={},dose=.3){
  const memo=new Map()
  function get(a){
   a=a.filter(q=>q.dose).sort((x,y)=>x.id-y.id)
   const k=JSON.stringify(a)
   if(!memo.has(k)){let {metrics,x}=run(a,opts);memo.set(k,{plans:a,metrics,x})}
   return memo.get(k)
  }
  const p=(j,d=dose,t=2)=>plan(ids[j],d,t,4),ref=get([]).metrics
  function pair(a,b){
   const A=get([a]).metrics,B=get([b]).metrics,both=get([a,b])
   return {...both,add:ref.map((x,i)=>both.metrics[i]-A[i]-B[i]+x),mult:ref.map((x,i)=>x>0?both.metrics[i]-A[i]*B[i]/x:null),
    log:ref.map((x,i)=>Math.min(x,A[i],B[i],both.metrics[i])>0?Math.log(both.metrics[i]*x/(A[i]*B[i])):null)}
  }
  let doses=[0,.25,.5,.75,1].map(v=>v*dose)
  const grid=doses.map(b=>doses.map(a=>pair(p(0,a),p(1,b))))
  const delays=[0,1,2,3,4,5,6,7,8].map(l=>{
   let ab=pair(p(0),p(1,dose,2+l)),ba=pair(p(0,dose,2+l),p(1))
   return {l,ab,ba,dx:ab.x.map((x,i)=>x-ba.x[i])}
  })
  const factorial=Array.from({length:8},(_,i)=>get(ids.map((_,j)=>p(j)).filter((a,j)=>i&(1<<j))).metrics)
  return {ids,doses,grid,delays,anova:ref.map((_,i)=>cube(factorial.map(r=>r[i]))),raw:Array.from(memo.values())}
 }
 return {catalog,modes,outcomes,run,trial,contrast,cube,plan,interactions}
})()
