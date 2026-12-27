;(()=>{
 const P=Protocol,assert=(b,label)=>{if(!b)throw Error(label)}
 let demo=P.trial(18,{sigma:0,sensor:0}),noise=Array.from({length:48},(_,j)=>P.trial(18,{sigma:.3,seed:91001+j,uncertainty:.15}))
 let actions=P.catalog.map((_,i)=>P.run([P.plan(i)]))
 let schedules=P.modes.map((_,i)=>P.run([P.plan(18,.3,1,7,i,.05)]))
 for(let i of [0,15])assert(JSON.stringify(actions[i].x)===JSON.stringify(P.run().x),'sensor changed state')
 let factorial=P.interactions(undefined,{sigma:0})
 for(let r of factorial.anova){
  assert(Math.abs(r.effects.reduce((s,e)=>s+e.shapley,0)-(r.v[7]-r.v[0]))<1e-8,'Shapley')
  if(r.variance>1e-24)assert(Math.abs(r.components.reduce((x,y)=>x+y)-1)<1e-8,'ANOVA')
 }
 assert(factorial.delays[0].dx.every(x=>x===0),'simultaneous')
 assert(demo.a.metrics.slice(1,3).every((v,i)=>Math.abs(v-Maintenance.run({}).burden[i])<1e-9),'replication')
 return JSON.stringify({demo,noise,actions,schedules,factorial})
})()
