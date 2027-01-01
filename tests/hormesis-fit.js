// Fit the damage-driven induction to the mouse dose series, hold doses out, and
// check the transfer to the rat contrasts. Both the restriction response gain and
// the hormesis gain are fitted together, so the comparison is like for like.
;(()=>{
 const A=CRReserve,m=DATA.mouse,R=DATA.rat18
 const bars=m.y.map(y=>m.zero-y),sem=m.y.map((y,i)=>y-m.cap[i])
 const lv=bars.map((v,i)=>(sem[i]*sem[i]+1)/(v*v))
 const all=bars.map(v=>Math.log(v/bars[0])),cuts=m.cuts
 function loss(pred,keep){
  const idx=keep,w=idx.map(i=>1/lv[i]),s=1/lv[0]+w.reduce((a,b)=>a+b,0)
  let q=0,l=0
  idx.forEach((i,k)=>{const r=all[i]-pred[k];q+=r*r*w[k];l+=r*w[k]})
  return q-l*l/s
 }
 const cache=new Map()
 function auc(gain,hormesis,hormesisHalf,cut){
  const k=[gain,hormesis,hormesisHalf,cut].join('|')
  if(!cache.has(k))cache.set(k,A.run({gain,hormesis,hormesisHalf},cut,true).auc3)
  return cache.get(k)
 }
 const pred=(gain,h,hh,idx)=>{const b=auc(0,h,hh,0);return idx.map(i=>Math.log(auc(gain,h,hh,cuts[i])/b))}
 // Golden-section on the response gain, for a fixed hormesis setting.
 function best(h,hh,keep){
  let a=0,b=4
  const g=(Math.sqrt(5)-1)/2
  let c=b-g*(b-a),d=a+g*(b-a)
  let fc=loss(pred(c,h,hh,keep),keep),fd=loss(pred(d,h,hh,keep),keep)
  for(let i=0;i<34;i++){
   if(fc<fd){b=d;d=c;fd=fc;c=b-g*(b-a);fc=loss(pred(c,h,hh,keep),keep)}
   else{a=c;c=d;fc=fd;d=a+g*(b-a);fd=loss(pred(d,h,hh,keep),keep)}
  }
  const gain=(a+b)/2
  return {gain,loss:loss(pred(gain,h,hh,keep),keep)}
 }
 const keepAll=m.cuts.map((c,i)=>i).slice(1)
 const out={half:ARGS.half,scan:[],loo:[]}
 for(const h of ARGS.gains){
  const f=best(h,ARGS.half,keepAll)
  const p=pred(f.gain,h,ARGS.half,keepAll)
  // Same units as the published baselines: percentage points on the ratio scale.
  const pp=Math.sqrt(p.reduce((s,v,i)=>s+(bars[keepAll[i]]/bars[0]-Math.exp(v))**2,0)/p.length)*100
  out.scan.push({hormesis:h,gain:+f.gain.toFixed(4),loss:+f.loss.toFixed(4),rmsePP:+pp.toFixed(3)})
 }
 // Leave one dose out: fit on three, predict the fourth.
 for(const h of ARGS.gains){
  let se=0
  const held=[]
  for(const drop of keepAll){
   const keep=keepAll.filter(i=>i!==drop)
   const f=best(h,ARGS.half,keep)
   const p=pred(f.gain,h,ARGS.half,[drop])[0]
   se+=(bars[drop]/bars[0]-Math.exp(p))**2
   held.push({cut:cuts[drop],gain:+f.gain.toFixed(3),observed:+(bars[drop]/bars[0]).toFixed(4),predicted:+Math.exp(p).toFixed(4)})
  }
  out.loo.push({hormesis:h,rmsePP:+(100*Math.sqrt(se/keepAll.length)).toFixed(3),held})
 }
 return JSON.stringify(out)
})()
