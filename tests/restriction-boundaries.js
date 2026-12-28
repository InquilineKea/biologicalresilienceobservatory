;(()=>{
 const R=Restriction,records=[]
 for(let stress=0;stress<4;stress++){
  const memo=new Map()
  function g(cut,dt){
   let k=cut+':'+dt
   if(memo.has(k))return memo.get(k)
   let o={cut,dt,stress},run=arm=>R.simulate(o,arm,false)
   let result={adapted:run('adapted'),acute:run('acute'),fed:cut===0?run('fed'):g(0,dt).fed}
   memo.set(k,result);return result
  }
  for(const ref of ['fed','acute'])for(const metric of ['pulsePeak','auc','total']){
   const diff=(x,h)=>{const a=g(x,h);return a[ref][metric]-a.adapted[metric]}
   let prior=0
   for(let i=1;i<=36;i++){
    let a=(i-1)/40,b=i/40,z=diff(b,.05)
    if(z*prior<0){
     for(let dt of [.025,.0125]){
      let l=a,h=b,x=diff(l,dt),y=diff(h,dt)
      if(x*y<0)for(let j=0;j<9;j++){
       const m=(l+h)/2,t=diff(m,dt)
       if(t*x>0){l=m;x=t}else{h=m;y=t}
      }
      records.push({stress,metric,ref,a,b,dt,l,h,x,y,bracket:x*y<=0})
     }
    }
    prior=z
   }
  }
 }
 return JSON.stringify(records)
})()
