// Coordinate ascent with at most one observed split per interval.
const Learn5=(()=>{
 function fit(train,actions,settings,initial,features){
 const C=Cohort,simulate=C.simulate
 const log=[],argmax=a=>a.indexOf(Math.max(...a))
 const score=(s,rules)=>C.delta(simulate(s.ep,rules,settings).auc,s.ref.auc)
 function optimize(initial,adaptive){
  const rules=initial.slice()
  for(let block of [5,4,3,2,1,0,0,1,2,3,4,5]){
   let z=adaptive&&block?train.map(s=>simulate(s.ep,rules,settings,true).Z[block]):null
   let cf=actions.map(w=>{let q=rules.slice();q[block]={w};return train.map(s=>score(s,q))})
   let values=cf.map(C.mean),i=argmax(values),w=actions[i],rule={w},v=values[i]
   const before=C.mean(train.map(s=>score(s,rules)))
   if(z)for(let j of features){
    const order=z.map((a,t)=>t).filter(t=>z[t][j]!==null).sort((l,r)=>z[l][j]-z[r][j])
    let L=cf.map(()=>0),R=cf.map(a=>C.sum(order.map(t=>a[t]))),missing=values[i]*train.length-R[i]
    for(let k=1;k<=order.length-16;k++){
     for(let a=0;a<cf.length;a++){let x=cf[a][order[k-1]];L[a]+=x;R[a]-=x}
     if(k<16||z[order[k-1]][j]===z[order[k]][j])continue
     const l=argmax(L),r=argmax(R),value=(L[l]+R[r]+missing)/train.length
     if(value>v&&value>values[i]+.025){
      rule={w,j,cut:(z[order[k-1]][j]+z[order[k]][j])/2,left:actions[l],right:actions[r],counts:[k,order.length-k,train.length-order.length]};v=value
     }
    }
   }
   const replay=C.mean(train.map((s,k)=>cf[actions.indexOf(C.decision(rule,z?z[k]:[]))][k]))
   if(Math.abs(v-replay)>1e-8)throw Error('Split score mismatch '+v+' vs '+replay)
   if(v>before+1e-9)rules[block]=rule
   log.push({adaptive,block,before,values,rule:rules[block],value:Math.max(before,v),cf,z})
  }
  return rules
 }
 return {rules:optimize(initial,features.length>0),log}
 }
 return {fit}
})()
