let N=BioNet
let carbon=N.config(),dna=N.config('dna')
let out=[]
for(let mode of ['carbon','dna']){
 for(let isolated of [false,true]){
  let c=N.config(mode)
  if(isolated){c.cost=.1;c.energy=3;if(mode==='carbon'){c.edges.adduct=0;c.edges.adaptation=0}}
  for(let y of (mode==='carbon'?[0,1]:[0,1,1.5,2]))for(let x of [0,1]){
   let p={...c,[N.axes[mode][0]]:x,[N.axes[mode][1]]:y}
   for(let [j,q] of [p,N.compare(p)].entries()){
    let r=N.simulate(q),s=N.simulate({...q,dt:.0125},false)
    out.push({mode,isolated,x,y,group:'AB'[j],configuration:q,auc:r.auc,min:r.min,max:r.max,end:r.end,fine:s.auc,states:r.frames.map(f=>f.values)})
   }
  }
 }
}
JSON.stringify(out)
