// Two assumptions behind the published policy ranking, examined on held-out organisms.
//
// 1. One work cap, 7.252, is shared by every organism however much maintenance it
//    needs. This scores the frozen policies again with the cap scaled to each
//    organism's own untreated demand, keeping the average cap the same.
// 2. The episode is 24 model units, which is also what the policies were trained for.
//    This scores them over shorter and longer horizons.
;(()=>{
 const C=Cohort,base={...C.defaults,dt:.1}
 const names=ARGS.policies||['meter','adaptive','clock','static','resource','enzyme','mito']
 const n=ARGS.holdout||48
 const rules=Object.fromEntries(names.map(k=>[k,policy5[k]]))
 const people=[]
 for(let g=0;g<4;g++)for(let i=0;i<n;i++){
  const id=200000+1000*g+i
  people.push({g,p:C.subject(id,g,i%4),ids:[id*10,id*10+1]})
 }
 // What each organism would spend on maintenance with no cap at all.
 const demand=people.map(q=>C.mean(q.ids.map(seed=>
   C.simulate(C.episode(q.p,seed),C.fixed(C.neutral),{...base,limit:1e9}).work)))
 const meanDemand=C.mean(demand)
 const share=C.mean(demand.map(v=>+(v>C.defaults.limit)))
 const sorted=[...demand].sort((a,b)=>a-b)
 function score(opts,capOf){
  const totals=names.map(()=>0)
  let count=0
  people.forEach((q,idx)=>{
   const limit=capOf?capOf(demand[idx]):opts.limit
   q.ids.forEach(seed=>{
    const e=C.episode(q.p,seed),s={...base,...opts,limit}
    const ref=C.simulate(e,C.fixed(C.neutral),s)
    names.forEach((k,j)=>{totals[j]+=C.delta(C.simulate(e,rules[k],{...s,meter:k==='meter'}).auc,ref.auc)})
    count++
   })
  })
  return Object.fromEntries(names.map((k,j)=>[k,totals[j]/count]))
 }
 const k=C.defaults.limit/meanDemand
 const out={
  holdout:people.length,
  demand:{mean:meanDemand,min:sorted[0],max:sorted[sorted.length-1],shareAboveSharedCap:share,scale:k},
  sharedCap:score({limit:C.defaults.limit},null),
  ownCap:score({},v=>k*v),
  horizons:Object.fromEntries([12,24,48].map(T=>[T,score({horizon:T,limit:C.defaults.limit},null)]))
 }
 return JSON.stringify(out)
})()
