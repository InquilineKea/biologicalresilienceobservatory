;(()=>{
 const M=Maintenance,L=Ledger,S=M.single
 const guard=[0,0,0,0,1,1,2,0,0,0],best=[0,0,3,0,0,0,1,0,0,0]
 const plans=[S(2),M.split,S(5),best,guard,[0,0,0,0,0,2,2,0,0,0],[0,0,0,0,0,1,3,0,0,0],[0,0,85,0,0,0,15,0,0,0]]
 let demo=L.panel({...M.base,trace:true},plans),fine=L.panel({...M.base,dt:.0125},plans)
 let noise=Array.from({length:32},(_,i)=>L.panel({...M.base,seed:50010+i,sigma:.3},plans))
 let roots=[]
 for(let dt of [.025,.0125])for(let w of [M.split,S(2)])for(let key of ['fraction','price']){
  const o={...M.base,dt},ref=L.run(o),trace=[]
  let lo=key==='fraction'?.5:1,hi=key==='fraction'?1:20
  function diff(v){
   const price=key==='price'?v:1,E=ref.energy*(key==='fraction'?v:1)
   const c=L.run(o,undefined,E),a=L.run({...o,price},w,E),b=L.run(o,S(5),E)
   let y=M.score(a,c)[0]-M.score(b,c)[0]
   trace.push({v,y,a,b,c});return y
  }
  let sign=Math.sign(diff(lo))
  if(sign*Math.sign(diff(hi))>=0)throw Error('Unbracketed')
  for(let i=0;i<14;i++){let m=(lo+hi)/2;if(Math.sign(diff(m))===sign)lo=m;else hi=m}
  roots.push({key,dt,w,lo,hi,trace})
 }
 return JSON.stringify({demo,fine,noise,roots})
})()
