const R=Reserves,records=[]
for(let j of [2,3]){
 let cache=new Map()
 function trial(r){
  if(!cache.has(r)){
   const paths=R.joint(R.setting(j,r),2,1.1,c=>BioNet.simulate(c,false))
   cache.set(r,{paths,delta:BioNet.names.map((_,k)=>R.effect(paths,p=>p.auc[k]))})
  }
  return cache.get(r)
 }
 let roots=[]
 for(let k of [1,28]){
  let v=x=>trial(x).delta[k]
  for(let i=8;i<20;i++){
   let lo=i/20,hi=(i+1)/20
   if(v(lo)*v(hi)>=0)continue
   for(let m=0;m<10;m++){
    let mid=(lo+hi)/2
    if(v(mid)*v(lo)>0)lo=mid;else hi=mid
   }
   roots.push({k,lo,hi,left:v(lo),right:v(hi)})
  }
 }
 records.push({j,roots,samples:[...cache]})
}
JSON.stringify(records)
