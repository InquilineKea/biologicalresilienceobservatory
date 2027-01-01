// Does a mild stress before a larger one ever protect, and can the damage-driven
// induction make it protect without breaking the calorie restriction fit?
//
// The protocol is the one the preconditioning literature uses: a small pulse, a gap,
// then the full challenge. The applied dose is never discounted; only the cell's own
// defense capacity differs between arms. Both arms of every comparison get the same
// challenge, and the control gets the same settings with the pre-pulse removed.
;(()=>{
 const R=Restriction,h=.05,u=Math.round(1/h),zero=[0,0,0]
 const CR={nad:1,ph:1,mito:1,salvage:1,renewal:1}
 function episode(o){
  const {pre=0,gap=6,challenge=.75,src=0,csrc=src,cut=0,hormesis=0,hormesisHalf=.6,lead=30,chronic=0}=o
  const p={...R.base(),nadCap:1,phCap:1,mito:1,salvage:1,ph:1}
  const step=R.integrator(p,{...R.defaults,dt:h,response:2.06,half:.18,hormesis,hormesisHalf},false)
  const x=Float64Array.from([...p.x,0,0,0,0,0,0,0])
  const P=R.pulses[src],C=R.pulses[csrc]
  for(let i=0;i<9*u;i++)step(x,0,zero)
  let after=0,peak=0,before=0,defense=0
  for(let i=-lead*u;i<14*u;i++){
   const t=i/u
   if(i===0)defense=x[17]
   let F=P.map(v=>v*chronic)
   if(t>=-gap-2&&t<-gap)F=F.map((v,j)=>v+P[j]*pre)
   if(t>=0&&t<2)F=F.map((v,j)=>v+C[j]*challenge)
   step(x,cut,F)
   const d=R.damage(x)
   if(i<0)before+=h*d; else {after+=h*d;peak=Math.max(peak,d)}
  }
  return {after,peak,before,whole:after+before,defense}
 }
 const saved=(o)=>{
  const a=episode(o),b=episode({...o,pre:0})
  return {afterPct:100*(1-a.after/b.after),peakPct:100*(1-a.peak/b.peak),wholePct:100*(1-a.whole/b.whole),defense:a.defense,control:b.defense}
 }
 const pres=[.05,.1,.2,.4,.75],gaps=[1,3,6,12]
 const pairs=[[0,0,'oxidant then oxidant'],[1,1,'carbonyl then carbonyl'],[2,2,'lesion then lesion'],[0,2,'oxidant then lesion']]
 function grid(hormesis,hormesisHalf){
  const rows=[]
  let best=-Infinity,bestAt=null
  for(const [src,csrc,label] of pairs)for(const gap of gaps){
   const line={label,gap,values:pres.map(pre=>{
    const v=saved({pre,gap,src,csrc,hormesis,hormesisHalf})
    if(v.afterPct>best){best=v.afterPct;bestAt={label,gap,pre}}
    return +v.afterPct.toFixed(3)
   })}
   rows.push(line)
  }
  return {hormesis,hormesisHalf,pres,rows,best:+best.toFixed(3),bestAt}
 }
 const out={off:grid(0,.6),on:[]}
 for(const g of (ARGS.gains||[.25,.5,1,2,3]))for(const half of (ARGS.halves||[.2,.6,1.5]))out.on.push(grid(g,half))
 // What the switch does to the restriction result, at settings handed in by the fit.
 const A=CRReserve
 out.restriction=(ARGS.settings||[{hormesis:0,hormesisHalf:.6,gain:2.06}]).map(c=>{
  const row={...c,limits:{},at35:{}}
  for(const [name,prof,g] of [['young',{nad:1,ph:1,mito:1},c.gain],['old',{nad:.7,ph:1,mito:187.5/215},c.gain],
      ['weak',{nad:.7,ph:1,mito:187.5/215},c.gain*.46/2.06]]){
   const o={...prof,hormesis:c.hormesis,hormesisHalf:c.hormesisHalf,gain:g,post:'sustained',stress:0}
   const pts=A.curve(o),w=A.windows(pts,'total')
   row.limits[name]=w.length?+(100*(w[0][1]==null?.7:w[0][1])).toFixed(2):0
   row.at35[name]=+pts[14].total.toFixed(2)
  }
  return row
 })
 return JSON.stringify(out)
})()
