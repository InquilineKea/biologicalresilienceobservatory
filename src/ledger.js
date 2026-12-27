// Spend at most E over the entire horizon. Integrate a separate work meter
// with the RK4 weights. No borrowing from future external investment.
const Ledger=(()=>{
 const N=BioNet,M=Maintenance
 function run(o,w,allowance=1e6){
  const c=M.setup(o,w),pulse=N.forcing(c),dt=c.dt
  let trace=[],x=N.initial().concat(0),auc=N.names.map(()=>0),min=[],max=[],end,empty=null,error=0
  for(let k=0;k<=24/dt;k++){
   let cap=Math.max(0,(allowance-x[15])/(o.paced?Math.max(dt,24-k*dt):dt)),env=pulse[Math.floor(k/Math.round(.5/dt))]
   if(cap<1e-9&&empty===null)empty=k*dt
   let a=N.rates(c,x.slice(0,15),env,true,cap);end=a.values
   if(!k){min=end.slice();max=end.slice()}
   end.forEach((v,j)=>{auc[j]+=dt*v*(!k||k===24/dt?.5:1);min[j]=Math.min(v,min[j]);max[j]=Math.max(v,max[j])})
   error=Math.max(error,x[15]-allowance,end[26]-end[25])
   if(o.trace&&k%Math.round(.1/dt)===0)trace.push([k*dt,x[15],...M.indices.map(i=>end[i]),...M.indices.map(i=>auc[i]-dt*end[i]*(k<24/dt?.5:0))])
   if(k===24/dt)break
   x=advance(x,s=>{
    let b=N.rates(c,s.slice(0,15),env,true,cap)
    return b.dx.concat(b.values[26])
   },c,env,k*dt,dt,true)
  }
  return {...(o.trace?{trace}:{}),burden:M.indices.map(i=>auc[i]),energy:x[15],empty,min,max,end,err:error}
 }
 function panel(o,plans,fraction=1){
  let allowance=run(o).energy*fraction,ref=run(o,undefined,allowance)
  return {o,allowance,ref,rows:plans.map(w=>{try{let a=run(o,w,allowance);return {w,a,s:M.score(a,ref)}}catch(e){return {w,error:e.message}}})}
 }
 return {run,panel}
})()
