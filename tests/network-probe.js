let N=BioNet,out=[]
for(let mode of ['carbon','dna']){
 let c=N.config(mode)
 for(let k of Object.keys(N.contrasts)){
 let p=N.compare({...c,contrast:k}),s=N.simulate(p),r=N.simulate(c)
 let ids=[1,2,3,4,5,6,7,8,9,10,15,24,27,28]
 out.push([mode,k,ids.map(j=>Number((s.auc[j]-r.auc[j]).toFixed(3)))])
 }
 let a=N.simulate(c)
 out.push([mode,a.min.map(x=>+x.toFixed(2)),a.max.map(x=>+x.toFixed(2)),a.end.map(x=>+x.toFixed(2))])
}
JSON.stringify(out)
