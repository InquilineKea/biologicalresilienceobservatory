// Prospective landmark benchmark. Only data through sample 127 enter features.
const Warnings=(()=>{
 const families=['Fold approach','Rising process noise','Sensor drift in variance','Moving setpoint','Seasonal forcing','Red external noise','Stationary switching','Repair loss']
 const methods=['Variance','Lag-one correlation','Recovery time','Skewness','Low-frequency power','Flicker rate','Cross-correlation','Covariance λ₁','Network variability','Local slope †','Mean log stretch †','Recent high-state fraction']
 const sum=a=>a.reduce((s,x)=>s+x,0),mean=a=>sum(a)/a.length
 function metrics(obs,y,slopes){
  const n=obs.length,m=mean(obs),mu=mean(y),x=obs.map(v=>v-m),z=y.map(v=>v-mu)
  const cov=(a,b)=>mean(a.map((v,i)=>v*b[i]))
  const v=cov(x,x),w=cov(z,z),c=cov(x,z),rho=c/Math.sqrt(Math.max(v*w,1e-24))
  const lag=sum(x.slice(1).map((u,i)=>u*x[i]))/Math.max(1e-12,n*v)
  let low=0
  for(let k=1;k<=3;k++){
   const a=x.map((u,i)=>u*Math.cos(2*Math.PI*k*i/n)),b=x.map((u,i)=>u*Math.sin(2*Math.PI*k*i/n))
   low+=2*(mean(a)**2+mean(b)**2)
  }
  return [v,lag,-.25/Math.log(Math.max(.001,Math.min(.999,lag))),mean(x.map(t=>t**3))/Math.max(1e-12,v**1.5),low/Math.max(1e-12,v),
   sum(obs.slice(1).map((t,i)=>+((t>.55)!==(obs[i]>.55))))/(n-1),rho,(v+w+Math.hypot(v-w,2*c))/2,
   Math.sqrt((v+w)/2)*Math.abs(rho),mean(slopes),mean(slopes.map(s=>Math.log(Math.max(1e-10,Math.abs(1+.25*s)))/.25)),mean(obs.map(t=>+(t>.55)))]
 }
 function sample(group,seed,amp){
  const g=normals(seed),obs=[],y=[],slopes=[],states=[]
  let x=.2,z=.2,red=0
  for(let k=0;k<192;k++){
   const r=Math.min(1,k/175)*amp
   let a=group===5?.95*r:0
   red=a*red+Math.sqrt(1-a*a)*g()
   const drift=group===0?.068*r:group===4?.073*Math.sin(2*Math.PI*k/44):0
   const shift=group===3?.28*r:0,repair=group===7?1-.85*r:1
   const u=x-shift
   const force=2.5*repair*(u-.2)*(u-.6)*(1-u)+drift
   let slope=2.5*repair*((2*u-.8)*(1-u)-(u-.2)*(u-.6))
   let sigma=group===1?.072+.12*r:group===6?.139:.092
   x+=.25*force+sigma*.5*red
   z+=.25*(x-z)+.028*g()
   obs.push(x+(.015+(group===2?.18*r:0))*g())
   y.push(z+.015*g());states.push(x);slopes.push(slope)
  }
  const hit=states.findIndex((v,i)=>i>=128&&v>.7&&states[i+1]>.7&&states[i+2]>.7)
  // Was this path already over the threshold before the forecast? A future event on
  // such a path is a continuation, not an onset, and it is much easier to call.
  const prior=states.slice(0,128).some((v,i)=>i<125&&v>.7&&states[i+1]>.7&&states[i+2]>.7)
  const history=[64,80,96,112,128].map(t=>metrics(obs.slice(t-64,t),y.slice(t-64,t),slopes.slice(t-64,t)))
  return {group,seed,amp,hit,prior,history,obs,y,states,slopes}
 }
 // Area under the ROC curve over any subset, so first onsets can be scored separately.
 function area(set,val){
  const pos=set.filter(t=>t.hit>=0),neg=set.filter(t=>t.hit<0)
  if(!pos.length||!neg.length)return null
  const ordered=[...set].sort((a,b)=>val(b)-val(a))
  let tp=0,fp=0,auc=0,prev=[0,0]
  for(let k=0;k<ordered.length;k++){
   if(ordered[k].hit>=0)tp++;else fp++
   if(k+1<ordered.length&&val(ordered[k+1])===val(ordered[k]))continue
   const x=fp/neg.length,y=tp/pos.length
   auc+=(x-prev[0])*(prev[1]+y)/2;prev=[x,y]
  }
  return {auc,positives:pos.length,negatives:neg.length}
 }
 function assess(train,test,j){
  const val=r=>r.history[4][j]
  const sorted=train.map(val).sort((a,b)=>a-b),cut=sorted[Math.floor(.8*sorted.length)]
  const pos=test.filter(t=>t.hit>=0),neg=test.filter(t=>t.hit<0)
  function at(c){
   const tp=pos.filter(t=>val(t)>=c).length,fp=neg.filter(t=>val(t)>=c).length
   return {cut:c,tp,fp,fn:pos.length-tp,tn:neg.length-fp,recall:tp/pos.length,fpr:fp/neg.length,precision:tp+fp?tp/(tp+fp):null}
  }
  let ordered=[...test].sort((a,b)=>val(b)-val(a))
  const curve=[[0,0,1]]
  let tp=0,fp=0,auc=0,ap=0
  for(let k=0;k<ordered.length;k++){
   if(ordered[k].hit>=0)tp++;else fp++
   if(k+1<ordered.length&&val(ordered[k+1])===val(ordered[k]))continue
   let prev=curve[curve.length-1],x=fp/neg.length,y=tp/pos.length,p=tp/(tp+fp)
   auc+=(x-prev[0])*(prev[1]+y)/2;ap+=(y-prev[1])*p;curve.push([x,y,p])
  }
  const bins=Array.from({length:5},()=>[0,0,0,0])
  const bin=r=>[1,2,3,4].filter(b=>val(r)>=sorted[Math.floor(b*sorted.length/5)]).length
  for(let [set,i] of [[train,0],[test,2]])for(let r of set){let b=bins[bin(r)];b[i]++;b[i+1]+=+(r.hit>=0)}
  const scores=bins.map(([n,k,m,h])=>({n,m,p:(k+1)/(n+2),actual:m?h/m:null}))
  const brier=mean(test.map(r=>(scores[bin(r)].p-+(r.hit>=0))**2))
  const leads=pos.filter(t=>val(t)>=cut).map(t=>(t.hit-127)*.25)
  const byGroup=families.map((_,g)=>{
   const group=test.filter(t=>t.group===g),events=group.filter(r=>r.hit>=0)
   return [events.length,group.length,events.filter(r=>val(r)>=cut).length,group.filter(r=>r.hit<0&&val(r)>=cut).length]
  })
  // The same score restricted to paths that had not already crossed before the forecast.
  const firstOnset=area(test.filter(t=>!t.prior),val)
  const continuations=pos.filter(t=>t.prior).length
  return {...at(cut),auc,ap,brier,lead:leads.length?mean(leads):null,byGroup,scores,curve,firstOnset,continuations}
 }
 function benchmark(seed=7381,n=48){
  const groups=[[],[]]
  for(let s=0;s<=1;s++)for(let g=0;g<8;g++)for(let i=0;i<n;i++)
   groups[s].push(sample(g,seed+s*100000+g*1000+i,s?1:.9))
  // Open on a path that genuinely starts its first event in the forecast window.
  const example=groups[1].findIndex(t=>t.hit>=0&&!t.prior)
  return {seed,n,groups,example:example<0?0:example,report:methods.map((_,j)=>assess(groups[0],groups[1],j))}
 }
 return {families,methods,metrics,area,sample,assess,benchmark}
})()
