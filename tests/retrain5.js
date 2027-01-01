// Does the feedback advantage hold up when the policies are trained again from scratch?
// The release trained once. This repeats the pre-specified training procedure on
// independent training sets and scores each resulting rule set on one common held-out
// set, so the comparison between policies is paired within a training run.
;(()=>{
 const C=Cohort,M=Maintenance,settings={...C.defaults,dt:.1}
 const seeds=ARGS.seeds,holdout=ARGS.holdout||48
 const grid=M.grid().map(a=>a.map(v=>v/4)).concat([C.resources])
 function trainOnce(s){
  const train=Array.from({length:96},(_,i)=>{
   const ep=C.episode(C.subject(11000+1000*s+i,i%3,i%4),31000+1000*s+i)
   return {ep,ref:C.simulate(ep,C.fixed(C.neutral),settings)}
  })
  const score=(t,rules)=>C.delta(C.simulate(t.ep,rules,settings).auc,t.ref.auc)
  const screen=grid.map(w=>[C.mean(train.slice(0,60).map(t=>score(t,C.fixed(w)))),w]).sort((a,b)=>b[0]-a[0])
  const best=screen[0][1]
  const enzyme=screen.find(q=>q[1].slice(0,3).every(v=>v===0))[1]
  const resource=screen.find(q=>q[1].slice(3).every(v=>v===0))[1]
  const actions=[...C.channels.map((_,j)=>M.single(j)),C.mix,C.resources,C.guard,best,enzyme,resource]
    .filter((w,i,a)=>i===a.findIndex(v=>String(v)===String(w)))
  const clock=Learn5.fit(train,actions,settings,C.fixed(best),[]).rules
  const adaptive=Learn5.fit(train,actions,settings,clock,[0,1,2,3,4,5]).rules
  const meter=Learn5.fit(train,actions,{...settings,meter:true},clock,[6]).rules
  return {clock,adaptive,meter,static:C.fixed(best),resource:C.fixed(resource),enzyme:C.fixed(enzyme)}
 }
 // One held-out set, shared by every training run, so differences are paired.
 function evaluate(rules){
  const names=Object.keys(rules),totals=names.map(()=>0)
  let count=0
  for(let g=0;g<4;g++)for(let i=0;i<holdout;i++){
   const id=200000+1000*g+i,p=C.subject(id,g,i%4)
   for(let rep=0;rep<2;rep++){
    const e=C.episode(p,id*10+rep)
    const ref=C.simulate(e,C.fixed(C.neutral),settings)
    names.forEach((k,j)=>{totals[j]+=C.delta(C.simulate(e,rules[k],{...settings,meter:k==='meter'}).auc,ref.auc)})
   }
   count+=2
  }
  return Object.fromEntries(names.map((k,j)=>[k,totals[j]/count]))
 }
 const runs=seeds.map(s=>({seed:s,scores:evaluate(trainOnce(s))}))
 return JSON.stringify({holdout,settings:{dt:settings.dt,horizon:settings.horizon},runs})
})()
