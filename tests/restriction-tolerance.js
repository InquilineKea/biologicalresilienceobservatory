;(()=>{
 const trials=[]
 for(let stress=0;stress<4;stress++)for(let cut of [.2,.5])for(let dt of [.05,.025]){
  const t=Restriction.tolerance({stress,cut,dt})
  for(let v of Object.values(t.results)){
   if(v.level!==null&&!(v.lowPeak<t.target&&v.highPeak>=t.target&&v.hi-v.lo<.00004))throw Error('Invalid crossing')
   if(v.level===null&&v.points.some(q=>q[1]>=t.target))throw Error('Missed crossing')
  }
  trials.push({stress,cut,dt,...t})
 }
 return JSON.stringify(trials)
})()
