// Refine interaction A for oxidants vs carbonyl and GSH inventory, and
// oxidized bases vs OGG1 and PARP1. Cache common reference corners by (x,y).
const N=BioNet,records=[]
for(let mode of ['carbon','dna'])for(let dt of [.025,.0125]){
 const carbon=mode==='carbon',out=carbon?1:6,Y=carbon?'pool':'parp',X=carbon?'carbon':'ogg'
 const y0=N.params[Y][2],cache={},rows=[]
 function value(x,y){
  const key=[x,y].join(',')
  if(!cache[key])cache[key]=N.simulate({...N.config(mode),dt,[X]:x,[Y]:y},false)
  return cache[key].auc[out]
 }
 function interaction(x,y){
  return (value(x,y)-value(x,y0))-(value(0,y)-value(0,y0))
 }
 for(let j=1;j<=6;j++){
  const fixed=y0+j*(3-y0)/6
  const samples=Array.from({length:6},(_,i)=>interaction((i+1)/2,fixed))
  for(let k=0;k<5;k++){
   if(samples[k]*samples[k+1]>=0)continue
   let lo=(k+1)/2,hi=lo+.5
   for(let iter=0;iter<10;iter++){
    let mid=(lo+hi)/2
    if(interaction(mid,fixed)*samples[k]>0)lo=mid;else hi=mid
   }
   rows.push({fixed,lo,hi,left:interaction(lo,fixed),right:interaction(hi,fixed)})
  }
 }
 records.push({mode,dt,X,Y,y0,out,cache,rows})
}
JSON.stringify(records)
