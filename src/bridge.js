// Discrete finite-horizon KL projection on a reversible scalar chain.
const Bridge=(()=>{
 const sum=v=>v.reduce((x,y)=>x+y,0),dot=(a,b)=>sum(a.map((v,i)=>v*b[i]))
 const tv=(a,b)=>sum(a.map((v,i)=>Math.abs(v-b[i])))/2
 const forward=(a,P)=>{let b=a.map(()=>0);P.forEach((r,i)=>r.forEach((p,j)=>b[j]+=a[i]*p));return b}
 const normal=a=>{let z=sum(a);return a.map(p=>p/z)}
 function solve(P,a,b,T){
  const prop=(v,M)=>{for(let t=0;t<T;t++)v=forward(v,M);return v}
  const R=P.map((_,i)=>P.map(row=>row[i]))
  let g=a.map(()=>1),iter=0,err=1
  for(;iter<1500;iter++){
   let h=prop(g,R),y=prop(a.map((v,i)=>v/h[i]),P)
   err=tv(y.map((v,i)=>v*g[i]),b)
   if(err<1e-11)break
   g=normal(b.map((v,i)=>v/y[i]))
  }
  if(!(err<1e-11))throw Error('Endpoint tolerance missed')
  let h=g,rows=[]
  for(let t=0;t<T;t++){
   let prev=forward(h,R)
   rows.unshift(P.map((r,i)=>r.map((v,j)=>v*h[j]/prev[i])))
   h=prev
  }
  return {rows,iter,err,dual:dot(b,g.map(Math.log))-dot(a,h.map(Math.log))}
 }
 function make({model='well',D=.012,T=80,start=.75,goal=.25,width=.08,bound=.25,seed=321}={}){
  const {x,P,dt}=Dynamics.chain(model,D,.25,.75,1,20)
  const density=m=>normal(x.map(v=>Math.exp(-.5*((v-m)/width)**2)))
  const a=density(start),b=density(goal),sb=solve(P,a,b,T)
  // Available actuator diverts a fraction of the self-loop to a left step.
  function steer(r,i,u){let q=r.slice();if(i){q[i-1]+=r[i]*u;q[i]-=r[i]*u}return q}
  const projected=sb.rows.map(Q=>P.map((r,i)=>steer(r,i,i?Math.min(bound,Math.max(0,(Q[i][i-1]-r[i-1]-Q[i][i]+r[i])/(2*r[i]))):0)))
  const changed=P.map((r,i)=>steer(r,i,.08))
  const bad=p=>sum(p.slice(14)),distance=p=>tv(p,b)
  function scenario(name,kernel,reset=false){
   let p=a,series=[p],currents=[],kl=0,residual=0
   for(let t=0;t<T;t++){
    let K=kernel(t)
    currents.push(x.slice(1).map((_,j)=>p[j]*K[j][j+1]-p[j+1]*K[j+1][j]))
    K.forEach((r,i)=>{
     residual+=series[t][i]*tv(r,sb.rows[t][i])/T
     r.forEach((v,j)=>{if(v)kl+=p[i]*v*Math.log(v/P[i][j])})
    })
    p=forward(p,K);series.push(p)
   }
   if(reset){p=b;series[T]=p}
   const terminal=p,atT=bad(p),d=distance(p)
   let survivor=p.map((v,i)=>i>=14?0:v),risk=sum(survivor)
   for(let t=0;t<100;t++){
    survivor=forward(survivor,P).map((v,i)=>i>=14?0:v)
    p=forward(p,P);series.push(p)
   }
   return {name,series,terminal,currents:reset?null:currents,kl:reset?null:kl,residual:reset?null:residual,tv:d,atT,after:bad(p),returnRisk:1-sum(survivor)/risk}
  }
  const natural=scenario('Natural',()=>P),bridge=scenario('Bridge',t=>sb.rows[t]),fit=scenario('Bounded actuator',t=>projected[t])
  // Minimum squared input for a linear mean integrator. Apply that constant
  // input as an expected left step on the actual chain, subject to saturation.
  const delta=(dot(a,x)-dot(b,x))/T,meanCost=T*delta**2
  const mean=P.map((r,i)=>steer(r,i,Math.min(1,20*Math.max(0,delta)/r[i])))
  let scenarios=[natural,bridge,fit,scenario('Reset at T',()=>P,true),scenario('Mean control',()=>mean),scenario('Repair bias',()=>changed)]
  function sample(row){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   let u=(seed+.5)/4294967296
   for(let i=0;i<row.length;i++)if((u-=row[i])<=0)return i
   return row.length-1
  }
  let paths=Array.from({length:4},()=>{let i=sample(a);return [x[i],...sb.rows.map(Q=>x[i=sample(Q[i])])]})
  return {P,x,dt,T,a,b,dual:sb.dual,err:sb.err,iter:sb.iter,meanCost,scenarios,paths,Q:sb.rows,projected}
 }
 return {make,solve,tv}
})()
