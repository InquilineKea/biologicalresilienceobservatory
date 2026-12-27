;(()=>{
 const M=Maintenance,L=Ledger,S=M.single
 const mix=(i,j,t)=>S(i).map((v,k)=>t*v+(1-t)*S(j)[k])
 const plans=[S(2),M.split,S(5),mix(5,6,.5),mix(2,6,.75),S(0),S(1),S(4)]
 const opts=[{paced:true},{mode:'repair'},{r:.4},{r:.8},{r:1},{carbon:0},{dna:0},{cost:.1},...[2,3,4,5,6,8,12,16].map(price=>({price}))]
 const checks=opts.map(o=>L.panel({...M.base,...o},plans))
 const tight=[.5,.6,.7,.75,.8,.85,.9,.95,1].map(f=>L.panel(M.base,plans,f))
 const noise=Array.from({length:32},(_,i)=>L.panel({...M.base,seed:40201+i,sigma:.3},plans))
 const curve=L.panel(M.base,Array.from({length:101},(_,i)=>mix(2,6,i/100)))
 return JSON.stringify({checks,tight,noise,curve})
})()
