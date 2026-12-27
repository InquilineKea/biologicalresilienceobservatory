// Paired evaluation and discrete event summaries.
const Population=(()=>{
 const C=Cohort,{sum,mean}=C
 const titles={meter:'Meter only',joint:'Meter + biomarkers',jointBlind:'Meter + masked sensors',jointLight:'Combined · small fees',jointHeavy:'Combined · large fees',adaptive:'Biomarkers only',clock:'Time only',static:'Training winner · fixed',resource:'Fixed resources',enzyme:'Fixed enzymes',single:'Single enzyme',thirds:'Equal thirds',mito:'Mito only',guard:'BER + GLO1 + GLO2',mix:'75% mito + 25% GLO2',none:'Untreated',blind:'No readings',clean:'Perfect three sensors',sparse:'Sparse and noisy',carbon:'Carbonyl sensor',dna:'DNA sensor',protein:'Protein sensor',light:'Small fees',heavy:'Large fees',clockLight:'Time only · small fees',clockHeavy:'Time only · large fees'}

 function spread(a){
  let m=mean(a)
  return a.length<2?0:Math.sqrt(sum(a.map(v=>(v-m)**2))/(a.length-1))
 }
 function quant(a,p){
  if(!a.length)return null
  let b=a.slice().sort((x,y)=>x-y),k=(a.length-1)*p,i=Math.floor(k)
  return b[i]+(b[Math.ceil(k)]-b[i])*(k-i)
 }
 function event(y,e,level=10){
  let t=y.path.findIndex(v=>v>=level),b=Math.ceil(e.repeat+2),base=y.path[Math.floor(e.repeat)],end=y.path.findIndex((v,j)=>j>=b&&v<=1.1*base)
  return {t:t<0?null:t,persistent:+y.path.slice(-4).every(v=>v>=level),returnTime:end<0?null:end-e.repeat-2}
 }
 function population(paths,level=10){
  const f=paths.map(({y,e})=>event(y,e,level)),group=paths.map(({y})=>y.path)
  let risk=f.length
  const series=group[0].map((_,j)=>{
   let v=group.map(a=>a[j]),count=f.filter(q=>q.t===j).length,alive=v.filter((_,k)=>f[k].t===null||f[k].t>j)
   const prev=group.filter((_,k)=>f[k].t===null||f[k].t>j)
   let o={t:j,mean:mean(v),sd:spread(v),lo:quant(v,.1),hi:quant(v,.9),risk,events:count,hazard:risk?count/risk:null,survival:alive.length/f.length,selected:alive.length?mean(alive):null,
    within:alive.length?mean(prev.map(a=>a[j]-a[0])):null,selection:alive.length?mean(prev.map(a=>a[0]))-mean(group.map(a=>a[0])):null}
   risk-=count;return o
  })
  return {series,persistent:mean(f.map(q=>q.persistent)),returns:f.map(q=>q.returnTime),times:f.map(q=>q.t)}
 }
 function generate(rules,key,group,family,points,n,threshold,opts={},start=700000){
  const plans=[key,'static','none'].filter((v,i,a)=>a.indexOf(v)===i)
  let data=Object.fromEntries(plans.map(k=>[k,[]])),failed=[]
  for(let i=0;i<n;i++){
   const id=start+i,p=C.subject(id,group,family,points)
   for(let j=0;j<2;j++){
    let e=C.episode(p,10*id+j)
    try{
     const runs=plans.map(k=>C.simulate(e,rules[k],{...opts,meter:['joint','meter'].includes(k)},true))
     runs.forEach((y,l)=>data[plans[l]].push({e,y}))
    }catch(err){failed.push({id,j,error:String(err)})}
   }
  }
  if(failed.length)throw Error('Incomplete pairs '+JSON.stringify(failed))
  let out={}
  for(let k of plans){
   let rows=data[k],values=rows.map(({y},j)=>C.scores(y,data.none[j].y)[0])
   const at=rows.map(q=>q.y.path[24]),pairs=at.filter((_,i)=>i%2===0).map((v,i)=>[v,at[i*2+1]])
   out[k]={...population(rows,threshold),mean:mean(values),between:spread(pairs.map(mean)),within:Math.sqrt(mean(pairs.map(([a,b])=>(a-b)**2/2))),scores:values}
  }
  return {n,group,family,points,start,threshold,options:{...C.defaults,...opts},failed,out,params:data[key].filter((_,i)=>!(i%2)).map(o=>o.e.p)}
 }
 return {titles,spread,quant,event,population,generate}
})()
