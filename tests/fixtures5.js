;(()=>{
 let rows=[],C=Cohort
 for(let g=0;g<4;g++)for(let i=0;i<4;i++){
  let id=200000+1000*g+i,e=C.episode(C.subject(id,g,i),id*10)
  rows.push({e,v:C.simulate(e,policy5.adaptive,{dt:.025},true)})
 }
 return JSON.stringify(rows)
})()
