// Short-term conditioning extension of the proportional 15-state molecular network.
// A fresh work ledger is kept continuously. Exogenous damage is identical in every exposed arm.
const Restriction=(()=>{
 const C=Cohort,lead=16,end=14,width=2
 // hormesis is off by default, so every published result is unchanged. Switched on,
 // the same defense program that the nutrient signal drives is also driven by the
 // cell's own damage load, which is what makes a protective pre-dose possible at all.
 const defaults={cut:.2,during:null,leadTime:10,gap:0,stress:0,load:.75,sensing:true,reserve:1,response:1,trade:1,tau:4,dt:.05,hormesis:0,hormesisHalf:.6}
 const pulses=[[.85,0,0],[0,.85,0],[0,0,.85],[.55,.7,.55]]
 const names=['Oxidants','Carbonyls','DNA lesions','Combined']
 const arms=['fed','acute','adapted','blocked','memory']
 const labels={fed:'Full supply',acute:'Sudden shortage',adapted:'Preconditioned',blocked:'Sensing off',memory:'Matched start'}
 const base=()=>({...C.matched().p,mito:1,ph:1,salvage:1,finish:1,parp:1.2})
 const quiet=[0,0,0]
 const damage=x=>x[1]+x[2]+x[6]+x[7]+x[10]
 const effect=(a,b)=>b>1e-9?100*(1-a/b):null
 function settings(options={}){
  let o={...defaults,...options}
  for(let [key,lo,hi] of [['cut',0,.9],['leadTime',0,12],['gap',0,4],['load',0,2],['reserve',.4,1.2],['response',0,2],['trade',0,1],['tau',1,10],['hormesis',0,4],['hormesisHalf',.05,4]]){
   if(!Number.isFinite(o[key])||o[key]<lo||o[key]>hi)throw Error('Out of range '+key)
  }
  if(o.during!==null&&(!Number.isFinite(o.during)||o.during<0||o.during>.9))throw Error('Invalid shortage')
  if(typeof o.sensing!=='boolean')throw Error('Invalid sensor setting')
  if(!Number.isInteger(o.stress)||!pulses[o.stress]||![.1,.05,.025,.0125].includes(o.dt)||![o.leadTime,o.gap].every(v=>Number.isInteger(v*2)))throw Error('Invalid protocol')
  return o
 }
 // 0..14 network, 15 maintenance work, 16 nutrient signal, 17 defense capacity,
 // 18 growth work, 19 induction work, 20 total available supply, 21 incoming insult.
 function derivative(x,d,p,o,r,F,blocked){
  const signal=x[16],protect=x[17]
  // Damage-driven induction. The sensed load is the same damage sum the model scores,
  // so no new state and no new definition of damage is introduced. It adds to the
  // nutrient signal rather than replacing it, and the pair is capped at one.
  const load=x[1]+x[2]+x[6]+x[7]+x[10]
  const sensed=o.hormesis?o.hormesis*load/(o.hormesisHalf+load):0
  const target=Math.min(1,(blocked?0:r/((o.half??.18)+r))+sensed)
  const gross=1.5*p.mito*(1-r)*(1+.65*x[9])/1.65/(1+1.4*x[0])
  const growth=Math.min(.80*gross,.35*(1-.85*signal*o.trade))
  const required=(1-protect)*signal/o.tau,build=Math.min(required,(gross-growth)/.45)
  const cost=.45*build,available=Math.max(0,gross-growth-cost)
  const z=o.response*protect
  // Supply substrate falls with intake. Defense acts through capacities, never a pulse discount.
  // Matched-substrate assay scenarios change only the downstream BER capacity.
  const ber=o.berLog==null?.42*z:Math.expm1(o.berLog*z)
  const b=[.15*z,p.ph*(.55*z-.60*r),0,0,ber,.32*z,.68*z,.90*z,1.35*z,0]
  C.rate(x,d,p,b,F,available)
  d[16]=(target-signal)/.8
  d[17]=build-protect/8
  d[18]=growth;d[19]=cost;d[20]=gross;d[21]=F[0]+F[1]+F[2]
 }
 function integrator(p,o,blocked){
  const size=o.trackBER?23:22,h=o.dt,[a,b,c,d,m]=Array.from({length:5},()=>new Float64Array(size))
  return (x,r,F)=>{
   derivative(x,a,p,o,r,F,blocked)
   for(let j=0;j<size;j++)m[j]=x[j]+.5*h*a[j]
   derivative(m,b,p,o,r,F,blocked)
   for(let j=0;j<size;j++)m[j]=x[j]+.5*h*b[j]
   derivative(m,c,p,o,r,F,blocked)
   for(let j=0;j<size;j++)m[j]=x[j]+h*c[j]
   derivative(m,d,p,o,r,F,blocked)
   for(let j=0;j<size;j++){
    x[j]+=h*(a[j]+2*b[j]+2*c[j]+d[j])/6
    if(!Number.isFinite(x[j])||x[j]<-1e-9||x[j]>1e4)throw Error('Invalid state '+j)
   }
   if(x[3]+2*x[4]>p.pool+1e-9||[5,9,13,16,17].some(j=>x[j]>1.000000001))throw Error('Invalid pool')
   if(x[5]>(p.phCap??1)+1e-9||x[9]>(p.nadCap??1)+1e-9)throw Error('Cofactor ceiling exceeded')
   if(x[15]+x[18]+x[19]>x[20]+1e-8)throw Error('Work exceeds supply')
  }
 }
 const fields=['t','supply','burden','quiet','excess','signal','defense','freeGSH','NADPH','NAD','growth','maintenance','build','oxidants','carbonyls','dna','protein','quietOx','quietCarbon','quietDNA','quietProtein']
 function simulate(options={},key='adapted',keep=true,subject=base(),reference=null){
  const o=settings(options)
  if(!arms.includes(key))throw Error('Unknown arm')
  const p={...subject,mito:subject.mito*o.reserve,ph:subject.ph*o.reserve,salvage:subject.salvage*o.reserve}
  const h=o.dt,unit=Math.round(1/h),step=integrator(p,o,!o.sensing||key==='blocked')
  const before=['adapted','blocked','memory'].includes(key)?o.cut:0,during=key==='fed'?0:(o.during??o.cut)
  const x=Float64Array.from([...p.x,0,0,0,0,0,0,0]),pulse=pulses[o.stress].map(v=>o.load*v)
  let y=x,at=null,rows=[],peak=0,auc=0,total=0,unforced=0,maxTotal=0,peakAt=0
  let extras=[],parts=[0,0,0,0],atPeak=0,pulsePeak=0
  const cutStart=-(o.leadTime+o.gap)*unit,cutStop=-o.gap*unit
  for(let i=-lead*unit;i<=end*unit;i++){
   let t=i/unit,r=i>=0?during:(i>=cutStart&&i<cutStop?before:0)
   if(i===0){
    // Counterfactual intervention. Equalize all molecular states, preserving the two nutrient variables.
    if(key==='memory'){
     const fed=reference||simulate(o,'acute',false,subject).initial
     x.set(fed.slice(0,15),0)
    }
    at=Array.from(x);y=x.slice()
   }
   const actual=damage(x),ref=damage(y),v=actual-ref
   if(i>=0){
    if(i<=width*unit)pulsePeak=Math.max(pulsePeak,v)
    if(peak<v){peak=v;peakAt=t;atPeak=i}
    maxTotal=Math.max(maxTotal,actual)
    const w=(i===0||i===end*unit)?.5*h:h
    auc+=w*Math.max(0,v);total+=w*actual;unforced+=w*ref;extras.push(v)
    parts[0]+=w*(x[1]-y[1]);parts[1]+=w*(x[2]-y[2])
    parts[2]+=w*(x[6]+x[7]-y[6]-y[7]);parts[3]+=w*(x[10]-y[10])
   }
   if(keep&&i%(unit/10)===0)rows.push([t,1-r,actual,ref,v,x[16],x[17],p.pool-x[3]-2*x[4],x[5],x[9],x[18],x[15],x[19],x[1],x[2],x[6]+x[7],x[10],y[1],y[2],y[6]+y[7],y[10]])
   if(i===end*unit)break
   step(x,r,i>=0&&i<width*unit?pulse:quiet)
   if(i>=0)step(y,r,quiet)
  }
  let last=extras.length-1
  while(last>=Math.max(atPeak,width*unit)&&extras[last]<=.10*peak)last--
  const recovery=peak<1e-9||last===extras.length-1?null:(last+1)/unit-width
  return {key,pulsePeak,peak,peakAt,auc,total,unforced,maxTotal,baseline:damage(at),signal:at[16],defense:at[17],preGrowth:at[18],preSupply:at[20],preBuild:at[19],preWork:at[15],
   recovery,parts,dose:x[21],work:x[15],growth:x[18],build:x[19],supply:x[20],residual:extras.at(-1),
   initial:at,...(keep?{rows,final:Array.from(x),quietFinal:Array.from(y)}:{})}
 }
 function compare(options={},keep=true,p=base()){
  const o=settings(options),runs={}
  for(let k of arms)runs[k]=simulate(o,k,keep,p,runs.acute?.initial)
  return {protocol:o,fields,runs}
 }
 const cuts=Array.from({length:17},(_,i)=>i*.05).map(v=>+v.toFixed(2)),durations=[0,2,4,6,8,10,12]
 function map(options={},notify=()=>{}){
  const start=settings(options),fed=simulate(start,'fed',false),cells=[]
  for(let cut of cuts){
   const o={...start,cut},acute=simulate(o,'acute',false)
   for(let leadTime of durations){
    const adapted=leadTime?simulate({...o,leadTime},'adapted',false):acute
    const cell={cut,leadTime}
    for(let [label,other] of [['fed',fed],['acute',acute]]){
     cell[label]={}
     for(let k of ['pulsePeak','peak','auc','total'])cell[label][k]=effect(adapted[k],other[k])
    }
    cells.push(cell)
   }
   notify(cells.length)
  }
  return cells
 }
 // Resolve the first sampled upcrossing of a single, fixed damage threshold.
 function tolerance(options={}){
  const o=settings(options),target=1,results={}
  for(let k of ['fed','acute','adapted','blocked']){
   const at=load=>simulate({...o,load},k,false).pulsePeak
   let points=[[0,0]],lo=null,hi=null
   for(let i=1;i<=16;i++){
    const load=i/8,v=at(load)
    points.push([load,v])
    if(v>=target&&hi===null){lo=(i-1)/8;hi=load}
   }
   if(hi!==null)for(let j=0;j<12;j++){
    const m=(hi+lo)/2
    if(at(m)>=target)hi=m;else lo=m
   }
   results[k]={points,lo,hi,level:hi===null?null:(lo+hi)/2,lowPeak:lo===null?null:at(lo),highPeak:hi===null?null:at(hi)}
  }
  return {target,results}
 }
 return {tolerance,cuts,durations,map,defaults,settings,base,simulate,compare,derivative,integrator,effect,damage,names,labels,arms,fields,pulses,lead,end,width}
})()
