// Gaussian sensor design on the actual 15-state network. Local θ = (mitochondrial supply, BER completion).
const Design=(()=>{
 const C=Cohort,{sum,mean}=C
 const names=['Carbonyls','DNA burden','BER intermediates','Protein damage','Oxidants','NAD⁺','Free GSH','NADPH']
 const sd=[.10,.18,.09,.05,.10,.035,.04,.035],cost=[1,2,2,1,1,2,1,2]
 const pulses=['Combined','Carbonyl','DNA','Oxidants','Quiet']
 const pairs=[[[.42,.72],[.86,.72]],[[.6,.45],[.6,1.05]],[[.46,.94],[.86,.52]]]
 const criteria=['Information gain','D-optimal','A-optimal','Discriminate']
 const base={stress:0,panel:-1,begin:3,gap:2,span:12,budget:8,criterion:0,twins:2,noise:1,seed:1241}
 const grid=Array.from({length:17},(_,i)=>.30+i*.05)
 const center=[.60,.72],precision=25
 function path(theta,stress,dt=.05){
  let e=C.matched()
  e.p.mito=theta[0];e.p.finish=theta[1]
  if(stress)e.pulse=e.pulse.map(a=>a.map((v,i)=>i===[-1,1,2,0,-1][stress]?v:0))
  let r=C.simulate(e,C.fixed(C.neutral),{dt},true)
  return {x:r.states.map(x=>[x[2],x[6]+x[7],x[7],x[10],x[1],x[9],1-x[3]-2*x[4],x[5]]),auc:r.auc,burden:sum(r.auc)}
 }
 const cache=new Map()
 function at(q,s){
  let k=q.join(',')+'-'+s
  if(!cache.has(k))cache.set(k,path(q,s))
  return cache.get(k)
 }
 function info(items){
  let u=0,v=0,w=0,disc=0
  for(let {sens:[x,y],sd:r,sep} of items){
   u+=x*x/(r*r);v+=x*y/(r*r);w+=y*y/(r*r);disc+=sep
  }
  const det=items.length<2?0:Math.max(0,u*w-v*v),post=(u+precision)*(w+precision)-v*v
  const trace=(u+w+2*precision)/post
  return {F:[[u,v],[v,w]],det,trace,corr:-v/Math.sqrt((u+precision)*(w+precision)),
    scores:[.5*Math.log(post/precision**2),Math.sqrt(det),-trace,disc],rank:u+w<1e-12?0:det<=1e-9*(u+w)**2?1:2}
 }
 function design(opts={}){
  const o={...base,...opts},s=o.stress,[a,b]=pairs[o.twins].map(v=>at(v,s)),h=.001
  const shifted=[0,1].map(j=>[-h,h].map(v=>at(center.map((z,i)=>z+(i===j?v:0)),s)))
  const pool=[]
  for(let t=o.begin;t<=Math.min(24,o.begin+o.span);t+=o.gap)names.forEach((n,j)=>{
   if(o.panel>=0&&o.panel!==j)return
   let noise=sd[j]*o.noise
   pool.push({j,t,cost:cost[j],sd:noise,sens:shifted.map(([l,r])=>(r.x[t][j]-l.x[t][j])/(2*h)),sep:((a.x[t][j]-b.x[t][j])/noise)**2})
  })
  let selected=[],left=o.budget,steps=[]
  // For a singular D design, start with the largest weighted gradient per credit.
  while(true){
   let old=info(selected),ranked=pool.filter(v=>!selected.includes(v)&&v.cost<=left).map(v=>{
    let news=info([...selected,v])
    let gain=(news.scores[o.criterion]-old.scores[o.criterion])/v.cost
    return {...v,ref:v,gain,traceGain:(news.F[0][0]+news.F[1][1]-old.F[0][0]-old.F[1][1])/v.cost}
   }).sort((a,b)=>b.gain-a.gain||b.traceGain-a.traceGain||a.t-b.t)
   if(!ranked.length||ranked[0].gain<1e-11&&(o.criterion!==1||ranked[0].traceGain<1e-11))break
   const item=ranked[0];left-=item.cost;selected.push(item.ref)
   steps.push({t:item.t,j:item.j,gain:item.gain,traceGain:item.traceGain,cost:item.cost,after:info(selected)})
  }
  // The fewest independent observations achieving 95% equal-prior classification
  // under a cost ceiling. Dynamic programming by count and spend.
  let dp=[Array(o.budget+1)];dp[0][0]={v:0,set:[]}
  for(let item of pool)for(let k=Math.min(o.budget,dp.length);k>0;k--){
   dp[k]??=Array(o.budget+1)
   for(let j=o.budget;j>=item.cost;j--){
    let last=dp[k-1][j-item.cost]
    if(last&&(!dp[k][j]||dp[k][j].v<last.v+item.sep))dp[k][j]={v:last.v+item.sep,set:last.set.concat(item)}
   }
  }
  let minimal=dp.flat().find(r=>r&&r.v>=3.289707254**2)||null
  return {o,selected,steps,left,info:info(selected),pool,minimal,a,b}
 }
 function fit(plan,truth=[.55,.85],exact=false){
  const {o,selected}=plan,g=normals(o.seed),truePath=at(truth,o.stress)
  const observations=selected.map(q=>({...q,y:truePath.x[q.t][q.j]+(exact?0:q.sd*g())}))
  const cells=grid.flatMap((u,i)=>grid.map((v,j)=>{
   let pred=at([u,v],o.stress)
   const chi=sum(observations.map(q=>((pred.x[q.t][q.j]-q.y)/q.sd)**2))
   return {i,j,u,v,chi,loss:chi+precision*((u-center[0])**2+(v-center[1])**2)}
  }))
  const best=cells.reduce((a,b)=>a.chi<=b.chi?a:b),min=Math.min(...cells.map(q=>q.loss))
  let mass=cells.map(c=>Math.exp((min-c.loss)/2)),z=sum(mass)
  cells.forEach((q,k)=>q.mass=mass[k]/z)
  const marg=['i','j'].map((key,i)=>{
   let p=grid.map((_,k)=>sum(cells.filter(q=>q[key]===k).map(q=>q.mass)))
   let profile=grid.map((_,k)=>Math.min(...cells.filter(q=>q[key]===k).map(q=>q.chi))-best.chi)
   function quantile(t){let c=0;return grid.find((v,k)=>(c+=p[k])>=t)}
   return {p,profile,mu:C.dot(grid,p),lo:quantile(.025),hi:quantile(.975)}
  })
  return {truth,observations,best,marg,cells}
 }
 return {names,pulses,pairs,criteria,base,grid,center,info,path,design,fit}
})()
