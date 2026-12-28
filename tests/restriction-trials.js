;(()=>{
 const R=Restriction,results=[],cohort=[],failures=[]
 const record=(group,options,id=null,p=R.base())=>{
  try{
   const {protocol,runs}=R.compare(options,false,p)
   const arms={}
   for(let [k,v] of Object.entries(runs)){
    const {initial,...summary}=v
    arms[k]=summary
   }
   const row={group,id,protocol,arms}
   if(id===null)results.push(row)
   else cohort.push({...row,subject:p})
  }catch(e){failures.push({group,options,id,reason:String(e)})}
 }
 for(let stress=0;stress<4;stress++){
  for(let load of [.5,.75,1,1.25])for(let i=0;i<=36;i++)record('supply',{cut:i/40,stress,load})
  for(let leadTime of [0,1,2,4,6,8,10,12])for(let gap of [0,2,4])record('duration',{stress,leadTime,gap})
  for(let reserve of [.4,.5,.6,.7,.8,.9,1,1.1,1.2])record('reserve',{stress,reserve})
  for(let o of [{sensing:false},{trade:0},{response:0},{during:0},{tau:1},{tau:8},{load:0}])record('mechanism',{stress,...o})
 }
 // Vary all inherited kinetics and stores. Use identical external challenges across policy arms.
 for(let j=0;j<96;j++){
  const id=830000+j,p=Cohort.subject(id,j%3,j%4)
  for(let k of ['mito','salvage','ph'])p[k]=Math.min(1.2,p[k]/.67)
  for(let cut of [.2,.5])record('heterogeneity',{cut},id,p)
 }
 for(let stress of [0,1,2,3])for(let cut of [0,.2,.35,.5,.7,.9])for(let dt of [.05,.025,.0125])record('refinement',{stress,cut,dt})
 return JSON.stringify({results,cohort,failures})
})()
