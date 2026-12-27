;(()=>{
 const C=Cohort,settings={...C.defaults,dt:.1}
 const tail=Array.from({length:36},(_,k)=>{
  const i=60+k,ep=C.episode(C.subject(11000+i,i%3,i%4),31000+i)
  return {ep,ref:C.simulate(ep,C.fixed(C.neutral),settings)}
 })
 return JSON.stringify(Maintenance.grid().map(a=>a.map(v=>v/4)).concat([C.resources]).map(w=>{
  const r=C.fixed(w)
  return {w,scores:tail.map(s=>C.delta(C.simulate(s.ep,r,settings).auc,s.ref.auc))}
 }))
})()
