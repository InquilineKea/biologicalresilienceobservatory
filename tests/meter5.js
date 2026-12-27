;(()=>{
 const C=Cohort,M=Maintenance,settings={...C.defaults,dt:.1,meter:true}
 const train=Array.from({length:96},(_,i)=>{
  const ep=C.episode(C.subject(11000+i,i%3,i%4),31000+i)
  return {ep,ref:C.simulate(ep,C.fixed(C.neutral),settings)}
 })
 const actions=[...C.channels.map((_,j)=>M.single(j)),C.mix,C.resources,C.guard,policy5.static[0].w,policy5.enzyme[0].w,policy5.resource[0].w].filter((w,i,a)=>i===a.findIndex(v=>String(v)===String(w)))
 const meter=Learn5.fit(train,actions,settings,policy5.clock,[6])
 const joint=Learn5.fit(train,actions,settings,policy5.clock,[0,1,2,3,4,5,6])
 return JSON.stringify({meter,joint,settings,actions})
})()
