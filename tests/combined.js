const R=Reserves,results=[]
for(let j=0;j<4;j++)for(let r of R.levels){
 if(r===1&&j!==3)continue
 for(let control of ['standard','low cost','no direct']){
  const res=R.setting(j,r)
  const paths=R.joint(res,2,1.1,c=>{
   if(control==='low cost')c.cost=.1
   if(control==='no direct')c.edges.direct=0
   const {frames,...stats}=BioNet.simulate(c)
   return {config:c,...stats,states:frames.map(f=>f.values.slice(0,15))}
  })
  results.push({j,r,control,res,paths})
 }
}
JSON.stringify(results)
