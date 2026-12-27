;(()=>{
 const C=Cohort,e=C.matched(),assert=(q,msg)=>{if(!q)throw Error(msg)}
 let max=0
 for(let w of [C.neutral,C.guard,C.resources,C.mix,...C.channels.map((_,i)=>Maintenance.single(i))]){
  const a=C.simulate(e,C.fixed(w),{dt:.025},true),b=Ledger.run(Maintenance.base,w,7.252)
  max=Math.max(max,...a.auc.map((v,j)=>Math.abs(v-b.burden[j])),Math.abs(a.work-b.energy))
 }
 assert(max<1e-8,'v4 cross-solver error '+max)
 let err=0
 for(let k=0;k<24;k++){
  const p=C.subject(k,k%4,k%5),ep=C.episode(p,k+120),c=Maintenance.setup({},C.mix)
  for(let key of ['salvage','ogg','parp','finish','capture','release','gr','gpx','gain','pool'])c[key]=p[key]
  c.work[0]=p.repair;c.work[5]=p.ph;c.energy=1.5*(p.mito+.225);c.tau[13]=p.tau;c.edges.inflammation*=p.edge
  let x=C.simulate(ep,C.fixed(C.mix),{},true).states[6].slice(0,15),d=[]
  C.rate(x,d,p,C.mix.map(v=>.3*v),[0,0,0],.71)
  let r=BioNet.rates(c,x,Array(15).fill(0),true,.71)
  err=Math.max(err,...r.dx.concat(r.values[26]).map((v,j)=>Math.abs(v-d[j])))
 }
 assert(err<1e-10,'heterogeneous derivative error '+err)
 return JSON.stringify({max,err})
})()
