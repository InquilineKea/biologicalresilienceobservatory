// Frozen policies. Two matched episodes per organism. No test outcomes select controls.
;(()=>{
 const C=Cohort,Q=policy5,rows=[],failures=[]
 const contrasts={meter:{meter:true},joint:{meter:true},jointBlind:{meter:true,panels:0},jointLight:{meter:true,overhead:.005,switchCost:.01},jointHeavy:{meter:true,overhead:.025,switchCost:.05},blind:{panels:0},clean:{delay:0,noise:0,missing:0},sparse:{delay:3,noise:2,missing:.4,cadence:3},
  carbon:{panels:1},dna:{panels:2},protein:{panels:4},light:{overhead:.005,switchCost:.01},heavy:{overhead:.025,switchCost:.05}}
 const costs={clockLight:.01,clockHeavy:.05}
 const configs={...Object.fromEntries(Object.keys(Q).map(k=>[k,{}])),...contrasts,...Object.fromEntries(Object.entries(costs).map(([k,switchCost])=>[k,{switchCost}]))}
 for(let g=0;g<4;g++)for(let i=0;i<96;i++){
  const id=200000+1000*g+i,p=C.subject(id,g,i%4)
  for(let rep=0;rep<2;rep++){
   const e=C.episode(p,id*10+rep),key={id,g,rep},out={}
   try{
    const cache={}
    for(let [name,opts] of Object.entries(configs)){
     const rule=Q[name]||(costs[name]?Q.clock:name.startsWith('joint')?Q.joint:Q.adaptive),k=JSON.stringify([rule,opts])
     if(!cache[k]){
      const {states,orders,Z,...y}=C.simulate(e,rule,opts,true)
      cache[k]={...y,...(['adaptive','joint','meter'].includes(name)?{orders,Z}:{})}
     }
     out[name]=cache[k]
    }
    if(rep===0&&i<12){
     for(let name of ['none','adaptive','clock','static','enzyme','meter','joint']){
      const y=C.simulate(e,Q[name],{...configs[name],dt:.025})
      out['fine_'+name]=y
     }
    }
    rows.push({...key,start:e.start,repeat:e.repeat,params:p,out})
   }catch(err){failures.push({...key,message:String(err)})}
  }
 }
 return JSON.stringify({settings:C.defaults,configs,rows,failures})
})()
