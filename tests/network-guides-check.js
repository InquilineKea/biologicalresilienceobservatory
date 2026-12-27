let N=BioNet,controls=[]
for(let mode of ['carbon','dna'])for(let k of [0,1,2]){
 const c=networkControl(mode,k),pair=[c,N.compare(c)].map(q=>{
  let {frames,...stats}=N.simulate(q)
  return stats
 })
 controls.push({mode,k,configuration:c,pair})
}
JSON.stringify(controls,null,1)
