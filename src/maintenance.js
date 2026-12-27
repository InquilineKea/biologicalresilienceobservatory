// Investment in capacity is separate from the cost of realized flux.
const Maintenance=(()=>{
 const N=BioNet, names=['NAD⁺ salvage','NADPH renewal','Mitochondrial supply','OGG1','BER completion','GLO1','GLO2','GSH reductase','GPx','PARP1'],
 metrics=['Composite','DNA burden','Free carbonyls','Oxidants','Protein damage'],indices=[28,2,1,10],sum=a=>a.reduce((v,w)=>v+w,0)
 const base={r:.6,budget:.3,price:1,carbon:2,dna:1.1,policy:'proportional',sigma:0,seed:4217,dt:.025,mode:'supply',cost:1}
 const single=j=>names.map((_,i)=>+(i===j)),split=names.map((_,i)=>i<3?1/3:0)
 function setup(opts={},weights=single(-1)){
  let o={...base,...opts},z=sum(weights)
  if(weights.length!==names.length||!weights.every(v=>Number.isFinite(v)&&v>=0)||!(o.price>0&&o.budget>=0))throw Error('Invalid investment')
  const q=weights.map((v,i)=>z?o.budget*v/z/(i<3?o.price:1):0)
  let c=Reserves.config([o.r+q[0],o.r+q[1],o.r+(o.mode==='supply'?q[2]:0)],'dna',{carbon:o.carbon,dna:o.dna,parp:1.5,policy:o.policy,sigma:o.sigma,seed:o.seed,dt:o.dt,cost:o.cost})
  if(o.mode==='repair')c.work[0]+=q[2]
  for(let [i,j] of [6,7,2,3,4,1,8].entries())c.work[j]+=q[i+3]
  return N.validate(c)
 }
 function run(o,w){
  let a=N.simulate(setup(o,w),false,o?.limit??Infinity)
  return {burden:indices.map(i=>a.auc[i]),energy:a.auc[26],unmet:a.auc[27],end:a.end,min:a.min,max:a.max,err:[a.maxBudgetError,a.maxGshError]}
 }
 function score(a,ref){
  let d=a.burden.map((v,i)=>100*(1-v/ref.burden[i]))
  return [sum(d)/d.length,...d]
 }
 const title=w=>names.map((n,i)=>w[i]?n+(w[i]===sum(w)?'':' '+Math.round(100*w[i]/sum(w))+'%'):'').filter(Boolean).join(' + ')||'Untreated'
 function panel(opts,plans){
  const o={...base,...opts},ref=run(o)
  let rows=plans.map(w=>{try{let a=run(o,w);return {w,a,s:score(a,ref)}}catch(err){return {w,error:err.message}}})
  return {o,ref,rows}
 }
 function grid(n=4){
  let out=[]
  function rec(a,b){if(a.length===names.length-1)out.push(a.concat(b));else for(let i=0;i<=b;i++)rec(a.concat(i),b-i)}
  rec([],n);return out
 }
 return {names,metrics,indices,base,single,split,setup,run,score,title,panel,grid}
})()
