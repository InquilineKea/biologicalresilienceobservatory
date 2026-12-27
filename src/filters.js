// Scalar filtering benchmark with known dynamics and online delivery. Independent of policy fitting.
const StateFilter=(()=>{
 const C=Cohort,{mean,sum}=C
 const methods=['Linear Kalman','Extended Kalman','Unscented Kalman','Particle','Ensemble Kalman']
 const base={seed:817,nonlinear:1,sd:.18,missing:.15,gap:1,irregular:1,delay:1,batch:0,confound:0,sensor:2,N:512}
 const q=.08**2,prior=[.5,.3**2]
 const input=t=>[4,5,11,12].includes(t)?-.45:.06
 const f=(x,o,t)=>.72*x+.24*(o.nonlinear?Math.tanh(x):x)+input(t)
 const df=(x,o)=>.72+.24*(o.nonlinear?1-Math.tanh(x)**2:1)
 const obs=(x,j,o)=>j&&o.nonlinear?Math.tanh(1.6*x):x
 const dh=(x,j,o)=>j&&o.nonlinear?1.6*(1-Math.tanh(1.6*x)**2):1
 const R=(j,o)=>o.sd**2*(j?.8:1)**2
 function data(o){
  let truth=normals(o.seed),noise=normals(o.seed^92845),u=C.rng(o.seed^425),x=prior[0]+Math.sqrt(prior[1])*truth()
  return Array.from({length:25},(_,t)=>{
   if(t)x=f(x,o,t)+Math.sqrt(q)*truth()
   const due=t%o.gap===0&&(!o.irregular||u()>.22)
   let y=[0,1].map(j=>{
    const value=obs(x,j,o)+Math.sqrt(R(j,o))*noise()+o.batch*+(t>=12)+o.confound*Math.sin(t*.5)
    return u()>=o.missing&&due&&(o.sensor===2||o.sensor===j)?value:null
   })
   return {x,y,t}
  })
 }
 function ut(m,v,g){
  let d=Math.sqrt(3*v),x=[m,m-d,m+d],y=x.map(g),a=[2/3,1/6,1/6],mu=C.dot(a,y)
  return [mu,sum(y.map((z,i)=>a[i]*(z-mu)**2)),sum(y.map((z,i)=>a[i]*(z-mu)*(x[i]-m)))]
 }
 function predict([m,v],o,t,k){
  if(k===0)return [.96*m+input(t),.96**2*v+q]
  if(k===2){let [a,b]=ut(m,v,z=>f(z,o,t));return [a,b+q]}
  return [f(m,o,t),df(m,o)**2*v+q]
 }
 function update([m,v],o,j,y,k){
  const H=k===0?1:dh(m,j,o),[a,b,c]=k===2?ut(m,v,z=>obs(z,j,o)):[k===0?m:obs(m,j,o),H*H*v,H*v]
  let gain=c/(b+R(j,o))
  return [m+gain*(y-a),Math.max(0,v-gain*c)]
 }
 const moments=x=>{let a=mean(x);return [a,sum(x.map(v=>(v-a)**2))/(x.length-1)]}
 function filter(data,o,k){
  const g=normals(o.seed^83834),u=C.rng(o.seed^10807)
  let p=prior,x=k<3?[]:Array.from({length:o.N},()=>prior[0]+Math.sqrt(prior[1])*g()),ess=[]
  const hist=data.map(({t,y})=>{
   if(k<3){
    if(t)p=predict(p,o,t,k)
    y.forEach((v,j)=>{if(v!==null)p=update(p,o,j,v,k)})
    return p
   }
   if(t)x=x.map(a=>f(a,o,t)+Math.sqrt(q)*g())
   if(k===3&&y.some(v=>v!==null)){
    const log=x.map(v=>-sum(y.map((a,j)=>a===null?0:(obs(v,j,o)-a)**2/R(j,o)))/2)
    const peak=Math.max(...log),w=log.map(v=>Math.exp(v-peak)),total=sum(w)
    ess.push(total*total/C.dot(w,w))
    let r=u()/x.length,i=0,c=w[0]/total
    x=x.map((a,l)=>{while(r+l/x.length>c&&i<x.length-1)c+=w[++i]/total;return x[i]})
   }
   if(k===4)y.forEach((v,j)=>{
    if(v===null)return
    const b=x.map(a=>obs(a,j,o)),[mu,variance]=moments(b),s=mean(x)
    const gain=sum(x.map((a,i)=>(a-s)*(b[i]-mu)))/(x.length-1)/(variance+R(j,o))
    x=x.map((a,i)=>a+gain*(v+Math.sqrt(R(j,o))*g()-b[i]))
   })
   return moments(x)
  })
  // Prefix assimilation through t-delay. No later observations enter these forecasts.
  function now(t,last){
   let p=last>=0?hist[last]:prior
   for(let a=Math.max(1,last+1);a<=t;a++)p=predict(p,o,a,k)
   return p
  }
  let series=data.map(({t,x})=>{
   let [m,v]=now(t,t-o.delay),pred=now(t,t-o.delay-1)[0]
   return {t,m,v,lo:m-1.96*Math.sqrt(v),hi:m+1.96*Math.sqrt(v),err:m-x,pre:pred-x}
  })
  return {name:methods[k],series,rmse:Math.sqrt(mean(series.map(v=>v.err**2))),forecast:Math.sqrt(mean(series.map(v=>v.pre**2))),
    coverage:mean(series.map((v,i)=>+(v.lo<=data[i].x&&data[i].x<=v.hi))),ess:ess.length?Math.min(...ess):null}
 }
 function demo(opts={}){
  const o={...base,...opts},rows=data(o)
  return {o,rows,estimates:methods.map((_,k)=>filter(rows,o,k))}
 }
 return {methods,base,data,filter,demo,ut}
})()
