;(()=>{
 const M=Maintenance,s=M.single,dual=s(5).map((v,i)=>v+s(6)[i])
 const ref=M.run({}),out=[]
 for(let dt of [.025,.0125])for(let w of [s(2),M.split])for(let comparator of [s(5),dual]){
  const a=M.run({dt},comparator),control=M.run({dt}),target=M.score(a,control)[0],trace=[]
  function diff(price){
   const y=M.run({price,dt},w),value=M.score(y,control)[0]-target
   trace.push({price,value,y});return value
  }
  let lo=1,hi=32
  if(!(diff(lo)>0&&diff(hi)<0))throw Error('No bracket')
  for(let j=0;j<17;j++){let m=(lo+hi)/2;if(diff(m)>0)lo=m;else hi=m}
  out.push({w,comparator,dt,lo,hi,trace,control,target})
 }
 return JSON.stringify(out)
})()
