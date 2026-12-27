// Verify sign-changing intervals with fresh RK4 runs. Keep every trial's
// inputs, paired summaries and residuals for auditing the bracketing search.
const N=BioNet,rows=[]
for(const mode of ['carbon','dna']){
 const carbon=mode==='carbon',out=carbon?1:28
 for(let j=carbon?0:1;j<=6;j++)for(let dt of [.025,.0125]){
  let fixed=j/2,lo=carbon||j===1?1.5:1,hi=lo+.5,steps=[]
  function pair(free){
   const c={...N.config(mode),dt,...(carbon?{carbon:free,oxid:fixed}:{ogg:fixed,parp:free})}
   const a=N.simulate(c,false),b=N.simulate(N.compare(c),false)
   const diff=a.auc[out]-b.auc[out]
   steps.push({free,a,b,diff})
   return diff
  }
  if(!(pair(lo)<0&&pair(hi)>0))throw Error('Expected opposite signs')
  for(let k=0;k<10;k++){
   let m=(lo+hi)/2
   if(pair(m)<0)lo=m;else hi=m
  }
  rows.push({mode,dt,fixed,out,lo,hi,steps})
 }
}
JSON.stringify(rows)
