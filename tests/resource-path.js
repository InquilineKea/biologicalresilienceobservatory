// Follow the PARP1=0.2 slice continuously through a joint reserve decline.
const R=Reserves,cache=new Map()
function evalAt(r,line,dt=.025){
 const key=[r,line,dt].join(',')
 if(!cache.has(key)){
  const c=R.scenario([r,r,r],line,.2)
  c.dt=dt
  const a=BioNet.simulate(c,false),b=BioNet.simulate(BioNet.compare(c),false)
  cache.set(key,{r,line,dt,a,b,delta:a.auc[28]-b.auc[28]})
 }
 return cache.get(key)
}
const roots=[]
for(let line of [3,4]){
 for(let i=16;i<40;i++){
  let lo=i/40,hi=(i+1)/40
  const v=x=>evalAt(x,line).delta
  if(v(lo)*v(hi)>=0)continue
  for(let k=0;k<7;k++){
   let mid=(lo+hi)/2
   if(v(lo)*v(mid)>0)lo=mid;else hi=mid
  }
  roots.push({line,lo,hi,a:v(lo),b:v(hi),fineA:evalAt(lo,line,.0125).delta,fineB:evalAt(hi,line,.0125).delta})
 }
}
JSON.stringify({roots,raw:[...cache.values()]})
