;(()=>{
 const M=Maintenance,S=M.single
 const train=M.panel({},M.grid()),best=(test)=>train.rows.filter(a=>!a.error&&test(a.w.slice(0,3).reduce((x,y)=>x+y,0))).sort((a,b)=>b.s[0]-a.s[0])[0].w
 const locked=[...M.names.map((_,j)=>S(j)),M.split,best(z=>z===0),best(z=>z>0&&z<4),best(z=>z===4)]
 const cases=[{},...Array.from({length:12},(_,i)=>({r:[.4,.6,.8,1][i%4],carbon:i<4?0:2,dna:i<4||i>=8?1.1:0})),
 ...[.05,.1,.2,.4].map(budget=>({budget})),...[1.5,2,3,4,6,8,12,16,32].map(price=>({price})),{dt:.0125},{cost:.1},{mode:'repair'},...['equal','dedicated','burden'].map(policy=>({policy}))]
 const validation=cases.map(o=>M.panel(o,locked))
 const noise=Array.from({length:32},(_,i)=>M.panel({sigma:.3,seed:40201+i},locked))
 return JSON.stringify({names:M.names,metrics:M.metrics,train,validation,noise})
})()
