;(()=>{
 let C=Cohort,rows=[]
 const options={meterLight:{meter:true,overhead:.005,switchCost:.01},meterHeavy:{meter:true,overhead:.025,switchCost:.05}}
 for(let g=0;g<4;g++)for(let i=0;i<96;i++){
   const id=200000+1000*g+i
   for(let rep=0;rep<2;rep++){
    const e=C.episode(C.subject(id,g,i%4),id*10+rep)
    let out={}
    for(let k of Object.keys(options)){
     let {states,Z,orders,...y}=C.simulate(e,policy5.meter,options[k],true)
     out[k]=y
    }
    rows.push({id,rep,out})
   }
 }
 return JSON.stringify({options,rows})
})()
