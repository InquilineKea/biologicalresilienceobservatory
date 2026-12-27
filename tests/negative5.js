// Distinct organisms matched within exposure stratum. Replay another subject's orders.
;(()=>{
 const C=Cohort,checks=[],rows=[]
 for(let g=0;g<4;g++)for(let i=0;i<96;i++){
  const id=200000+1000*g+i,donor=200000+1000*g+(i+37)%96
  for(let rep=0;rep<2;rep++){
   const e=C.episode(C.subject(id,g,i%4),id*10+rep),d=C.episode(C.subject(donor,g,((i+37)%96)%4),donor*10+rep)
   const r=C.simulate(d,policy5.adaptive,{},true),other=C.simulate(e,r.orders.map(w=>({w})))
   rows.push({id,rep,donor,other})
   if(i<2&&!rep){
    const a=C.simulate(e,policy5.adaptive,{},true)
    for(let j=0;j<6;j++){
     const alt={...e,sensors:e.sensors.map((v,k)=>k<4*j?v:[999,999,999,1,1,1]),pulse:e.pulse.map((v,k)=>k<8*j?v:[0,0,0])}
     const b=C.simulate(alt,policy5.adaptive,{},true)
     if(JSON.stringify(a.orders.slice(0,j+1))!==JSON.stringify(b.orders.slice(0,j+1)))throw Error('future leakage')
     checks.push({id,j})
    }
   }
  }
 }
 return JSON.stringify({checks,rows})
})()
