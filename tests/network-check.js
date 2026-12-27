const N=BioNet
let checks=[],diagnostics=[],failures=[]
function check(b,s){if(!b)throw Error(s);checks.push(s)}
const near=(x,y)=>Math.abs(x-y)<1e-11
const sum=x=>x.reduce((a,b)=>a+b,0)
const carbon=N.config(),dna=N.config('dna'),env=Array(15).fill(1)
let x=[.2,.18,.22,.1,.05,.85,.19,.08,.13,.8,.16,.18,.16,.42,.16]
let base=N.rates(carbon,x,env,true)
for(let [j,[name]] of N.modules.entries()){
 const off=N.config(),slow=N.config(),extra=N.config()
 off.work[j]=0;slow.tau[j]=2;extra.external[j]=.2
 const a=N.rates(off,x,env,true),b=N.rates(slow,x,env,true),e=N.rates(extra,x,env,true)
 check(base.v[j]>0&&a.v[j]===0&&a.grants[j]===0,name+' zero activity')
 check(near(base.wanted[j],2*b.wanted[j]),name+' time multiplier')
 check(e.dx[j]!==base.dx[j],name+' external channel')
 check(near(base.grants[j],base.v[j]*N.channelCosts[j]),name+' energy to flux')
}
for(let k in carbon.edges){
 let d=N.config();d.edges[k]=0
 let a=N.rates(d,x,env,true)
 check(a.dx.some((v,j)=>!near(base.dx[j],v))||!near(a.values[25],base.values[25]),k+' switch changes corresponding rates or budget')
}
for(let policy of ['proportional','dedicated','priority','equal','burden']){
 for(let cap of [0,.3,1.5,3]){
  const p={...carbon,policy,energy:cap},r=N.simulate(p)
  check(r.frames.every(f=>sum(f.grants)<=f.values[25]+1e-11&&f.grants.every((v,j)=>v>=0&&v<=f.demand[j]+1e-11)),policy+' feasible, ceiling '+cap)
  if(policy!=='dedicated')check(r.frames.every(f=>near(sum(f.grants),Math.min(sum(f.demand),f.values[25]))),policy+' no unused demanded capacity '+cap)
  else check(r.frames.every(f=>f.grants.every(g=>g<=f.values[25]/15+1e-12)),'independent quota bound '+cap)
 }
}
let a=N.allocate([.1,2,2],1,'priority',[1,1,2])
check(near(a[0],.1)&&near(a[1],.3)&&near(a[2],.6),'weighted redistribution analytic allocation')
let equal=N.allocate([.1,2,2],1,'equal',[1,1,1])
check(near(equal[1],.45)&&near(equal[2],.45),'equal redistribution')
for(let p of [carbon,N.compare(carbon),dna,N.compare(dna)]){
 let r=N.simulate(p),fine=N.simulate({...p,dt:.0125}),code=p.mode+(p.segregated?' split':'')+(p.edges.direct?'':' indirect')
 const error=r.frames.reduce((m,f,i)=>Math.max(m,...f.values.map((v,j)=>Math.abs(v-fine.frames[2*i].values[j]))),0)
 check(error<.0001,code+' step error below 1e-4')
 check(r.maxBudgetError<1e-11&&r.maxGshError<1e-11,code+' resource accounting')
 check(r.frames.every(f=>near(f.dx[3],f.v[2]-f.v[3])&&near(f.dx[4],f.v[1]-f.v[4])&&near(f.values[15],p.pool-f.values[3]-2*f.values[4])),code+' GSH flux balance')
 check(r.frames.every(f=>near(f.dx[6]+f.dx[7],.02+p.dna*f.env[6]+f.links[3][2]-f.v[7])),code+' lesion transfer balance')
 check(r.frames.every(f=>near(f.dx[9],f.v[9]-f.v[8]-.038*f.values[9])&&near(f.v[8],f.links[18][2]+f.links[19][2])),code+' PAR and NAD balances')
 check(r.frames.every(f=>near(f.dx[11]+f.dx[14],f.links[7][2]-f.v[14])),code+' cargo transfer balance')
 check(r.frames.every(f=>f.values[16]>=0&&f.values[17]>=0&&(!p.segregated||near(f.values[16]+f.values[17],f.values[15]))),code+' accessible pools')
 diagnostics.push({code,error,maxBudgetError:r.maxBudgetError,maxGshError:r.maxGshError})
}
let nocapture=N.simulate({...carbon,capture:0})
check(nocapture.max[3]===0&&nocapture.max[18]===0,'no glyoxalase capture control')
check(N.simulate({...carbon,release:0}).max[19]===0,'no GLO2 return control')
check(N.simulate({...carbon,gpx:0}).max[4]===0,'no GPx oxidation control')
let noPAR=N.simulate({...dna,parp:0}),noOgg=N.simulate({...dna,ogg:0})
check(noPAR.max[24]===0&&noPAR.auc[23]>0,'BER continues with PARP1 off')
check(noOgg.max[22]===0&&noOgg.auc[24]>0,'background breaks with OGG1 off')
let indirect=N.simulate(N.compare(dna))
check(indirect.frames.every(f=>f.links[19][2]===0&&f.links[18][2]>0),'direct term can be silenced independently')
let noisy={...carbon,sigma:.2},r=N.simulate(noisy)
check(JSON.stringify(r.end)===JSON.stringify(N.simulate(JSON.parse(JSON.stringify(noisy))).end),'noisy file replay')
check(JSON.stringify(r.end)!==JSON.stringify(N.simulate({...noisy,seed:22}).end),'seed changes input')
check(JSON.stringify(N.forcing(noisy))===JSON.stringify(N.forcing(N.compare(noisy))),'paired noise')
let reject=[{dt:0},{pool:0},{tau:[]},{contrast:'__proto__'},{count:5},{work:Array(15).fill(-1)}]
for(let q of reject){
 let caught=false
 try{N.validate({...carbon,...q})}catch{caught=true}
 check(caught,'invalid '+Object.keys(q)[0]+' rejected')
}
const unstable={...carbon,pool:.2,split:.9,segregated:true,dt:.05,capture:3,work:carbon.work.map(()=>2),tau:carbon.tau.map(()=>.5),gpx:3,energy:3,cost:.1,carbon:3,release:3}
try{N.simulate(unstable)}catch(e){failures.push({configuration:unstable,message:e.message})}
let s=N.sweep(carbon,'carbon','oxid',5)
check(s.failed===0,'5 by 5 grid')
for(let k=0;k<5;k++)check(near(N.effect(s,0,k,'auc',1,'a').I,0)&&near(N.effect(s,k,0,'auc',1,'a').I,0),'null interaction at boundary '+k)
let z=N.effect(s,2,2,'auc',1,'a')
check(near(z.I,s.grid[2][2].a.auc[1]-s.grid[2][0].a.auc[1]-s.grid[0][2].a.auc[1]+s.grid[0][0].a.auc[1]),'interaction arithmetic')
s.grid[2][0].error='failure'
check(N.effect(s,2,2,'auc',1,'a').I===null,'failed corner withheld')
JSON.stringify({checks,diagnostics,failures,names:N.names,configs:[carbon,dna]},null,1)
