;(()=>{
 const R=Restriction,check=(b,t)=>{if(!b)throw Error(t);passed.push(t)},passed=[]
 const p=R.base(),o=R.settings(),q=R.compare(),{fed,acute,adapted,blocked,memory}=q.runs
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const near=(a,b)=>Math.abs(a-b)<1e-9
 const zero=R.compare({cut:0}),none=R.compare({load:0}),off=R.compare({sensing:false}),noLead=R.compare({leadTime:0})
 check(R.arms.every(k=>same(zero.runs[k].rows,zero.runs.fed.rows)),'zero restriction identity')
 check(same(noLead.runs.adapted.rows,noLead.runs.acute.rows),'no conditioning history')
 check(same(off.runs.adapted.rows,off.runs.blocked.rows),'sensor knockout')
 check(R.arms.every(k=>none.runs[k].auc===0&&none.runs[k].recovery===null&&none.runs[k].pulsePeak===0),'zero challenge response')
 check(R.effect(0,0)===null,'undefined percentage for absent control')
 check(same(acute.initial.slice(0,15),memory.initial.slice(0,15))&&same(memory.initial.slice(16,18),adapted.initial.slice(16,18)),'matched molecular state and retained nutrient program')
 check(near(acute.baseline,fed.baseline)&&adapted.defense>0&&acute.defense===0,'defense precedes challenge')
 check(adapted.pulsePeak<acute.pulsePeak&&adapted.pulsePeak<fed.pulsePeak&&memory.pulsePeak<acute.pulsePeak,'moderate modeled conditioning')
 check(adapted.build>0&&adapted.preGrowth<acute.preGrowth,'induction and growth costs')
 check(adapted.growth+adapted.work+adapted.build<=adapted.supply+1e-8,'budget')
 const deep=R.compare({cut:.50},false).runs
 check(deep.adapted.total>deep.acute.total&&deep.adapted.total>deep.fed.total,'severe restriction increases burden')
 for(let stress=0;stress<4;stress++){
  const v=R.compare({stress}).runs
  check(R.arms.every(k=>near(v[k].dose,2*.75*Cohort.sum(R.pulses[stress]))),'equal exogenous pulse '+stress)
  check(v.acute.rows.every((r,i)=>r[0]<0||r[1]===v.adapted.rows[i][1]),'equal shortage at challenge '+stress)
  check(R.arms.every(k=>near(Cohort.sum(v[k].parts),v[k].total-v[k].unforced)),'signed component identity '+stress)
 }
 for(let x of [{dt:.02},{cut:-.1},{during:1},{leadTime:13},{load:NaN},{tau:0},{gap:.03},{reserve:-1},{sensing:5},{stress:7}]){
  let failed=false
  try{R.settings(x)}catch(e){failed=true}
  check(failed,'invalid '+Object.keys(x)[0])
 }
 // Compare the optimized molecular RHS to the original network at several intervention times.
 let maxError=0
 for(let arm of [acute,adapted,blocked,memory])for(let x of [arm.initial,arm.final]){
  let r=o.cut,z=x[17],c=BioNet.config('dna')
  Object.assign(c,{energy:1.5,parp:p.parp,finish:p.finish*(1+.42*z),salvage:p.salvage+.15*z,capture:p.capture*(1+.32*z),
    release:p.release*(1+.68*z),gr:p.gr*(1+.90*z),gpx:p.gpx*(1+1.35*z),carbon:1,dna:1,oxid:1})
  c.work[5]=p.ph*(1+.55*z-.60*r)
  const d=[],pulse=[.1,.3,.6],env=Array(15).fill(0)
  env[1]=.1;env[2]=.3;env[6]=.6
  R.derivative(x,d,p,o,r,pulse,arm.key==='blocked')
  const y=BioNet.rates(c,x.slice(0,15),env,true,d[20]-d[18]-d[19])
  maxError=Math.max(maxError,...y.dx.concat(y.values[26]).map((v,j)=>Math.abs(v-d[j])))
 }
 check(maxError<1e-11,'original network derivative and work agreement')
 const cells=R.map({})
 check(cells.length===119&&cells.every(x=>x.leadTime!==0||Math.abs(x.acute.pulsePeak)<1e-12),'sweep dimensions and zero duration')
 check(near(cells.find(c=>c.cut===.2&&c.leadTime===10).acute.pulsePeak,R.effect(adapted.pulsePeak,acute.pulsePeak)),'sweep matches live readout')
 return JSON.stringify({checks:passed,maxError})
})()
