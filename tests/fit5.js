// Pre-specified training. No held-out records are read here.
;(()=>{
 const C=Cohort,M=Maintenance,simulate=C.simulate,fixed=C.fixed,settings={...C.defaults,dt:.1}
 const train=Array.from({length:96},(_,i)=>{
  const ep=C.episode(C.subject(11000+i,i%3,i%4),31000+i)
  return {ep,ref:simulate(ep,fixed(C.neutral),settings)}
 })
 const grid=M.grid().map(a=>a.map(v=>v/4)).concat([C.resources])
 const score=(s,rules)=>C.delta(simulate(s.ep,rules,settings).auc,s.ref.auc)
 const screen=grid.map(w=>{
  let rules=fixed(w),scores=train.slice(0,60).map(s=>score(s,rules))
  return {w,scores,value:C.mean(scores)}
 }).sort((a,b)=>b.value-a.value)
 const best=screen[0].w,enzyme=screen.find(q=>q.w.slice(0,3).every(v=>v===0)).w
 const resource=screen.find(q=>q.w.slice(3).every(v=>v===0)).w
 const single=screen.find(q=>q.w.slice(3).includes(1)).w
 const actions=[...C.channels.map((_,j)=>M.single(j)),C.mix,C.resources,C.guard,best,enzyme,resource].filter((w,i,a)=>i===a.findIndex(v=>String(v)===String(w)))
 const t=Learn5.fit(train,actions,settings,fixed(best),[])
 const clock=t.rules,adapt=Learn5.fit(train,actions,settings,clock,[0,1,2,3,4,5])
 const adaptive=adapt.rules,log=t.log.concat(adapt.log)
 const rules={adaptive,clock,static:fixed(best),resource:fixed(resource),enzyme:fixed(enzyme),single:fixed(single),thirds:fixed(C.resources),mito:fixed(M.single(2)),guard:fixed(C.guard),mix:fixed(C.mix),none:fixed(C.neutral)}
 return JSON.stringify({settings,train,screen,actions,log,rules})
})()
