function runExperiment(stage,D,fit,args){
 const A=CRReserve,rows=D.rats.slice(1),controls=D.resources.scenarios
 const profile=(name,regime='main')=>{
  const [nad,ph,mito]=controls[name],settings={nad,ph,mito}
  if(regime==='low'&&name!=='young')settings.ph=name==='adult'?.85:.7
  if(regime==='none')return {nad:1,ph:1,mito:1}
  return settings
 }
 if(stage==='profile'){
  const doses=D.mouse.cuts.slice(1)
  function series(o,list,n,key){
   const fed=A.run(o,0,true)
   return Array.from({length:n+1},(_,j)=>{
    const gain=4*j/n
    return [gain,...list.map(c=>A.run({...o,gain},c,true)[key]/fed[key])]
   })
  }
  let out={mouse:{},rats:{}}
  for(let [key,changes] of Object.entries({main:{},halfDay:{day:.5},doubleDay:{day:2},halfLow:{half:.09},halfHigh:{half:.36},refine:{dt:.025}}))
    out.mouse[key]=series(changes,doses,key==='main'||key==='refine'?200:100,'auc3')
  for(let [id,r] of rows.entries()){
   if(r[9]!=='age fit')continue
   for(let regime of ['main','low','none']){
    out.rats[id+'-'+regime]=series({...profile(r[1],regime),days:r[3]},[r[4]],100,'at2')
   }
  }
  return out
 }
 const g=fit.mouse.gain,h=fit.age.gain,adult=fit.age.adult
 const cases=Object.fromEntries(Object.keys(controls).map(k=>[k,{...profile(k),gain:g}]))
 Object.assign(cases,{adultFit:{...cases.adult,gain:adult},oldFit:{...cases.old,gain:h},oldLowFit:{...cases.oldLow,gain:h},gainOnly:{...cases.young,gain:h},
    oldPerGramFit:{...cases.oldPerGram,gain:h},
    salvage:{...cases.young,salvage:.7},renewal:{...cases.young,renewal:.7}})
 if(stage==='transfer'){
  return rows.map(r=>{
   const o={...cases[r[1]],days:r[3]},v=A.run(o,0,true)
   const predict=(gain,dt=.05)=>A.run({...o,gain,dt},r[4],true).at2/A.run({...o,dt},0,true).at2
   const gain={young:g,adult,old:h}[r[1]]
   return {fed:v.at2,nad:v.nad,ph:v.ph,measured:r[7]/r[5],shared:predict(g),age:predict(gain),gain,refined:predict(gain,.025),low:A.run({...o,gain,ph:r[1]==='young'?1:r[1]==='old'?.7:.85},r[4],true).at2/A.run({...o,ph:r[1]==='young'?1:r[1]==='old'?.7:.85},0,true).at2}
  })
 }
 // Keep raw totals, reserve-matched controls and post-intervention diagnostics.
 function experiment(o,spacing=.025,refine=true){
  const fed=A.run(o,0),records=[],points=[]
  for(let i=0;i<=Math.round(.7/spacing);i++){
   const cut=+(i*spacing).toFixed(6),r=i?A.run(o,cut):fed
   const v={cut}
   for(const k of A.metrics)v[k]=Restriction.effect(r[k],fed[k])
   records.push(r);points.push(v)
  }
  const roots=[]
  if(refine)for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i]
   if((a.total>0)===(b.total>0)||a.cut===0)continue
   const pair=[a.cut,b.cut],root={type:a.total>0?'exit':'enter',coarse:pair}
   for(const dt of [.05,.025]){
    const cfg={...o,dt},control=dt===.05?fed:A.run(cfg,0)
    const value=x=>A.contrast(cfg,x,control).total
    let [l,r]=pair,vl=value(l),vr=value(r)
    if((vl>0)===(vr>0)){root[String(dt)]=null;continue}
    for(let j=0;j<8;j++){
     const m=(l+r)/2,vm=value(m)
     if((vm>0)===(vl>0)){l=m;vl=vm}else{r=m;vr=vm}
    }
    root[String(dt)]=[l,r,vl,vr]
   }
   roots.push(root)
  }
  return {settings:A.settings(o),records,points,roots}
 }
 if(stage==='sweep'){
  const stress=Number(args[0]),out={}
  for(const [name,opt] of Object.entries(cases))for(const post of ['refeed','sustained'])
    out[name+'-'+post]=experiment({...opt,post,stress})
  return out
 }
 if(stage==='cube'){
  const stress=Number(args[0]),out=[]
  for(const nad of [.55,.7,.85,1])for(const ph of [.55,.7,.85,1])for(const mito of [.55,.7,.85,1])
    out.push(experiment({nad,ph,mito,stress,post:'sustained',gain:g},.025,false))
  return out
 }
 if(stage==='limits'){
  const out={}
  for(const name of ['young','old','oldLow','oldFit','oldLowFit','oldPerGram','oldPerGramFit']){
   const bounds=fit.intervals[name.endsWith('Fit')?'old':'young']
   for(const post of ['refeed','sustained'])for(const stress of [0,3]){
    const base={...cases[name],stress,post}
    const variations={lowGain:{gain:bounds[0]},highGain:{gain:bounds[2]},length28:{days:28},smallStep:{dt:.025},original:{gain:1}}
    for(let [variant,delta] of Object.entries(variations))out[[name,post,stress,variant].join('-')]=experiment({...base,...delta},.025,false)
   }
  }
  return out
 }
 if(stage==='checks'){
  let checks=[]
  function check(ok,k){if(!ok)throw Error(k);checks.push(k)}
  const near=(a,b)=>Math.abs(a-b)<1e-9
  for(const key of ['ph','nad','mito','salvage','renewal','gain','stress','day','days','dt','load','post','half']){
   let thrown=false
   try{A.run({[key]:-1},.2)}catch(_){thrown=true}
   check(thrown,'reject '+key)
  }
  for(const post of ['sustained','refeed'])for(const stress of [0,1,2,3]){
   const cfg={post,stress}
   const a=A.run(cfg,.2),b=Restriction.simulate({leadTime:7,stress,during:post==='refeed'?0:null},'adapted')
   check(near(a.total,b.total)&&near(a.peak,b.pulsePeak)&&near(a.excess,b.auc),'v6 '+post+stress)
   check(near(a.auc3,[160,170,180,190].reduce((s,i)=>s+b.rows[i][2]*([160,190].includes(i)?.5:1),0))&&near(a.at2,b.rows[180][2]),'timing '+post+stress)
  }
  for(const [key,q] of Object.entries(cases)){
   const a=A.run(q,0),b=A.run(q,.35)
   check(a.nad<=q.nad&&a.ph<=q.ph&&near(a.dose,b.dose)&&b.spent<=b.supply+1e-9,'resources '+key)
   check(near(a.auc3,A.run({...q,gain:0},0,true).auc3),'zero restriction '+key)
  }
  // The restriction benefit is not emergent. Switch off the nutrient-triggered defense
  // program and an unchallenged cell gains nothing from eating less, at any dose.
  for(const cut of [.1,.2,.35,.5,.6]){
   const quiet={gain:0,post:'sustained',stress:0,load:.05},saved=A.contrast(quiet,cut).total
   check(saved<=.5,'no benefit without the defense program at '+cut)
   if(cut<=.35)check(saved>-.5,'and no cost either, at moderate doses: '+cut)
  }
  const test=A.windows([0,1,-1,2,2].map((v,i)=>({cut:i*.1,total:v})),'total')
  check(test.length===2&&near(test[0][0],0)&&near(test[0][1],.15)&&near(test[1][0],.2+.1/3)&&test[1][1]===null,'disjoint intervals')
  check(!A.windows([{cut:0,total:0},{cut:.1,total:-1}],'total').length,'empty interval')
  // Nothing published here may depend on the damage-driven defense, so the defaults
  // must stay off and an explicit zero must reproduce the default exactly.
  check(Restriction.defaults.hormesis===0,'damage-driven induction is off by default')
  check(A.defaults.hormesis===0,'the restriction study leaves it off by default')
  {
   const u=A.run({gain:2.06},.35,true).auc3,v=A.run({gain:2.06,hormesis:0,hormesisHalf:.6},.35,true).auc3
   check(Math.abs(u-v)<1e-12,'an explicit zero gain matches the default')
  }
  return checks
 }
 if(stage==='draws'){
  const name=args[0],o={...cases[name],post:'sustained',stress:0}
  const gains=JSON.parse(args[1]),out=[]
  for(const gain of gains){
   const cfg={...o,gain},fed=A.run(cfg,0),score=cut=>A.contrast(cfg,cut,fed).total
   const pp=Array.from({length:29},(_,j)=>score(j*.025)),brackets=[]
   for(let i=1;i<pp.length;i++){
    if((pp[i]>0)===(pp[i-1]>0)||i===1)continue
    let lo=(i-1)*.025,hi=i*.025
    for(let j=0;j<8;j++){
     const mid=(lo+hi)/2
     if((score(mid)>0)===(pp[i]>0))hi=mid;else lo=mid
    }
    brackets.push([pp[i]>0?'enter':'exit',lo,hi])
   }
   out.push({gain,values:pp,brackets})
  }
  return out
 }
 if(stage==='repair'){
  const d=D.repair,mode=args[0],stress=Number(args[1])
  const S=d.cut/(.18+d.cut),Dstar=2*S/(1+2*S)
  const b=mode==='original'?null:Math.log(d.fold[mode])/(Dstar*g)
  const fitted=b===null?1+.42*Dstar*g:Math.exp(b*Dstar*g)
  if(b!==null&&Math.abs(fitted-d.fold[mode])>1e-10)throw Error('Assay mismatch')
  const timing={berLog:b,trackBER:true}
  const out={mode,stress,Dstar,b,fitted,cases:{}}
  if(stress===0){
   const young={...cases.young,...timing}
   const fed=A.run(young,0)
   out.mouse=D.mouse.cuts.map(c=>A.run(young,c).auc3/fed.auc3)
   out.rats=rows.map(r=>{
    const opt={...cases[r[1]],...timing,gain:{young:g,adult,old:h}[r[1]],days:r[3]}
    return A.run(opt,r[4],true).at2/A.run(opt,0,true).at2
   })
   const eq=A.run({...young,days:56},d.cut)
   out.longFold=eq.capacity
   if(Math.abs(eq.capacity-fitted)>.00002)throw Error('Long-run assay discrepancy '+eq.capacity)
  }
  for(const name of ['young','old','oldFit','oldLowFit','adultFit','nad','ph','mito','triple']){
   for(const post of ['refeed','sustained']){
    const o={...cases[name],...timing,stress,post},q=experiment(o)
    const base=q.records[0]
    if(Math.abs(base.capacity-1)>1e-10||q.records.some(a=>a.completed<0||!(a.capacity>0)))throw Error('Invalid BER')
    out.cases[name+'-'+post]=q
   }
  }
  return out
 }
 throw Error('Bad stage '+stage)
}
