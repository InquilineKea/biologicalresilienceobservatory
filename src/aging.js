// The response gain acts inside the nutrient-induced defense program.
// Absolute pool ceilings, renewal rates and available mitochondrial work are distinct.
const CRReserve=(()=>{
 const R=Restriction,zero=[0,0,0]
 const defaults={nad:1,ph:1,mito:1,salvage:1,renewal:1,days:7,day:1,post:'refeed',stress:0,gain:1,load:.75,dt:.05,half:.18,hormesis:0,hormesisHalf:.6}
 const baseKeys=['nad','ph','mito','salvage','renewal']
 function settings(opt={}){
  const o={...defaults,...opt}
  if(o.berLog!=null&&(!Number.isFinite(o.berLog)||Math.abs(o.berLog)>1))throw Error('Invalid repair input')
  for(const k of baseKeys)if(!Number.isFinite(o[k])||o[k]<.4||o[k]>1)throw Error('Invalid reserve '+k)
  if(![7,28,56].includes(o.days)||![.5,1,2].includes(o.day)||!['refeed','sustained'].includes(o.post)
    ||![0,1,2,3].includes(o.stress)||![.1,.05,.025,.0125].includes(o.dt))throw Error('Invalid experiment')
  for(const [k,a,b] of [['gain',0,4],['load',.05,2],['half',.05,1],['hormesis',0,4],['hormesisHalf',.05,4]])if(!Number.isFinite(o[k])||o[k]<a||o[k]>b)throw Error('Invalid '+k)
  return o
 }
 const initial=new Map()
 function prepare(o,p,step){
  const key=[o.dt,!!o.trackBER,o.hormesis,o.hormesisHalf,...baseKeys.map(k=>o[k])].join('|')
  if(initial.has(key))return initial.get(key).slice()
  const x=Float64Array.from([...p.x,0,0,0,0,0,0,0,...(o.trackBER?[0]:[])])
  x[5]*=p.phCap;x[9]*=p.nadCap
  // Common full-supply burn-in. With seven conditioning units this is exactly v6.
  for(let i=0;i<Math.round(9/o.dt);i++)step(x,0,zero)
  if(initial.size>128)initial.clear()
  initial.set(key,x.slice())
  return x
 }
 function run(options,cut,short=false){
  const o=settings(options)
  if(!Number.isFinite(cut)||cut<0||cut>.8)throw Error('Invalid reduction')
  const p={...R.base(),nadCap:o.nad,phCap:o.ph,mito:o.mito,salvage:o.salvage,ph:o.renewal}
  const h=o.dt,unit=Math.round(1/h),day=Math.round(unit*o.day)
  const step=R.integrator(p,{...R.defaults,dt:h,response:o.gain,half:o.half,berLog:o.berLog,trackBER:o.trackBER,hormesis:o.hormesis,hormesisHalf:o.hormesisHalf},false)
  const x=prepare(o,p,step),pulse=R.pulses[o.stress].map(v=>v*o.load)
  for(let j=0;j<day*o.days;j++)step(x,cut,zero)
  const beforeBER=x[22],beforeWork=x[15],y=x.slice(),during=o.post==='refeed'?0:cut,limit=short?3*day:R.end*unit
  let total=0,peak=0,excess=0,auc3=0,at2=0,base=R.damage(x),nad=x[9],ph=x[5],defense=x[17]
  for(let j=0;j<=limit;j++){
   const d=R.damage(x),w=(j===0||j===limit)?.5*h:h
   total+=d*w
   if(!short){
    const diff=d-R.damage(y)
    if(j<=R.width*unit)peak=Math.max(peak,diff)
    excess+=w*Math.max(0,diff)
   }
   if(j===2*day)at2=d
   if(j<=3*day&&j%day===0)auc3+=d*(j===0||j===3*day?.5:1)
   if(j===limit)break
   step(x,during,j<R.width*unit?pulse:zero)
   if(!short)step(y,during,zero)
  }
  const out={auc3,at2,base,nad,ph,defense,dose:x[21],supply:x[20],spent:x[15]+x[18]+x[19]}
  if(!short)Object.assign(out,{total,peak,excess})
  if(o.trackBER){
   const z=defense*o.gain
   Object.assign(out,{capacity:o.berLog==null?1+.42*z:Math.exp(o.berLog*z),completed:x[22]-beforeBER,postWork:x[15]-beforeWork})
  }
  if(!Object.values(out).every(Number.isFinite))throw Error('Nonfinite outcome')
  return out
 }
 const metrics=['auc3','at2','total','peak','excess']
 function contrast(o,cut,ref){
  const a=run(o,cut),b=ref||run(o,0),v={cut}
  if(Math.abs(a.dose-b.dose)>1e-8)throw Error('Unmatched dose')
  for(const k of metrics)v[k]=R.effect(a[k],b[k])
  if(o.trackBER)Object.assign(v,{capacity:a.capacity,completed:a.completed})
  return v
 }
 function curve(o,spacing=.025,max=.7){
  const base=run(o,0)
  return Array.from({length:1+Math.round(max/spacing)},(_,i)=>contrast(o,+(i*spacing).toFixed(6),base))
 }
 // Return every observed interval. Use null to indicate censoring at the grid edge.
 function windows(points,k,threshold=0){
  let start=null,intervals=[]
  for(let i=0;i<points.length;i++){
   const b=points[i],a=points[i-1],z=b[k]
   if(!Number.isFinite(z))throw Error('Invalid metric '+k)
   const cross=()=>a.cut+(b.cut-a.cut)*(threshold-a[k])/(z-a[k])
   if(z>threshold&&start===null)start=i?cross():b.cut
   if(z<=threshold&&start!==null){intervals.push([start,cross()]);start=null}
  }
  if(start!==null)intervals.push([start,null])
  return intervals
 }
 function live(o){
  const points=curve(o),roots=windows(points,'total')
  const fed=run(o,0)
  for(const pair of roots)for(let j=0;j<2;j++){
   const guess=pair[j]
   if(!guess)continue
   const idx=points.findIndex((b,i)=>i&&
    (points[i-1].total>0)===(j===1)&&(b.total>0)===(j===0)&&points[i-1].cut<=guess+1e-10&&guess<=b.cut+1e-10)
   if(idx<1)continue
   let a=points[idx-1].cut,b=points[idx].cut
   for(let t=0;t<8;t++){
    const mid=(a+b)/2
    if((contrast(o,mid,fed).total>0)===(j===0))b=mid;else a=mid
   }
   pair[j]=(a+b)/2
  }
  return {points,roots}
 }
 return {settings,defaults,metrics,run,contrast,curve,windows,live}
})()
