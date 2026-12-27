;(()=>{
 let runs=[]
 for(let model of ['flat','ou','well'])for(let T of [25,50,80,150]){
  let v=Bridge.make({T,model}),b=v.scenarios[1],err=Math.abs(b.kl-v.dual)
  if(!(b.tv<1e-10&&err<1e-8&&b.kl>=0))throw Error('KL endpoint')
  v.Q.forEach((K,t)=>K.forEach((r,i)=>{
   if(r.some((z,j)=>z<0||z>0&&!v.P[i][j])||Math.abs(r.reduce((x,y)=>x+y)-1)>1e-10)throw Error('support')
   let f=b.currents[t]
   if(Math.abs(b.series[t+1][i]-b.series[t][i]+(f[i]||0)-(f[i-1]||0))>1e-10)throw Error('current')
  }))
  runs.push({model,...v})
 }
 let q=Bridge.solve([[.5,.5],[.5,.5]],[.2,.8],[.8,.2],2)
 if(Math.abs(q.dual-.8*Math.log(1.6)-.2*Math.log(.4))>1e-9)throw Error('known bridge')
 return JSON.stringify(runs)
})()
