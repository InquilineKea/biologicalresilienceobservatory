// Coupled open-system hypotheses. All parameters and activities are synthetic.
// First fifteen states have their own module. Every transfer is evaluated once.
const BioNet=(()=>{
 const version='2.0.0', T=24
 const modules=[
 // title, displayed quantity, outgoing process or maintenance function
 ['Mitochondria','Mitochondrial damage','Restore supply capacity'],
 ['Redox','Oxidants','GPx-like peroxide clearance'],
 ['Carbonyls','Free carbonyls','GSH-dependent capture'],
 ['GLO2','Conjugated GSH','Release GSH from the conjugate'],
 ['Glutathione','GSSG','Reduce GSSG using NADPH'],
 ['NADPH','NADPH','Replenish reducing power'],
 ['OGG1','Oxidized bases','Initiate base excision'],
 ['BER','Repair intermediates','Complete downstream repair'],
 ['PARP1','PAR signal','Generate PAR, consuming NAD⁺'],
 ['NAD⁺','NAD⁺','Regenerate NAD⁺'],
 ['Proteostasis','Protein damage','Refold damaged protein'],
 ['Autophagy','Cargo backlog','Deliver cargo for degradation'],
 ['Inflammation','Inflammatory drive','Resolve inflammatory drive'],
 ['Adaptation','Adaptive response','Induce compensation'],
 ['Lysosome','Lysosomal cargo','Complete degradation']
 ]
 const names=modules.map(m=>m[1]).concat(['Free GSH','GSH for GPx','GSH for capture','Capture flux','GSH return flux','GPx flux','GSSG reduction','OGG1 flux','BER completion','PARP1 flux','Energy supply','Energy used','Unmet demand','DNA burden','Degradation flux','Total GSH equivalents'])
 const params={
  carbon:['Carbonyl input',1.2,0,3],oxid:['Oxidant input',.75,0,3],dna:['Lesion input',.22,0,3],pool:['GSH inventory',1,.2,3],
  capture:['GLO1 capacity',1,0,3],release:['GLO2 capacity',.65,0,3],gr:['GSH reductase',1,0,3],gpx:['GPx capacity',1,0,3],
  ogg:['OGG1 activity',1,0,3],parp:['PARP1 activity',1,0,3],finish:['BER capacity',1,0,3],salvage:['NAD⁺ salvage',1,0,3],
  energy:["Energy ceiling",1.5,0,3],split:['Share for GPx',.5,.1,.9],gain:['Adaptation gain',1,0,3],K:['Signal threshold',.35,.05,2],
  cost:['Work cost',1,.1,3],sigma:['Input variation',0,0,1],onset:['Onset',3,0,16],duration:['Pulse width',2,.5,6],spacing:['Pulse spacing',7,1,12],count:['Pulse count',2,1,5],
  seed:['Seed',4217,0,2147483647]
 }
 const loops={
  mito:['Mitochondrial oxidants',.22],inflammation:['Inflammatory oxidants',.21],damage:['Damage → inflammation',.38],
  adaptation:['Adaptive regulation',1],adduct:['Carbonyl → protein',.26],direct:['OGG1 → PARP1',.28],
  assist:['PAR → BER support',.9],nad:['NAD⁺ → energy supply',.65],oxidation:['Oxidants → DNA',.19],
  leak:['Oxidants → mitochondria',.16],cargo:['Cargo → inflammation',.15]
 }
 const factors=['carbon','oxid','dna','pool','capture','release','gr','gpx','ogg','parp','finish','salvage','energy','gain','cost']
 const contrasts={split:'Separate GSH pools',budget:'Dedicated energy quotas',direct:'No direct OGG1 signal',assist:'No PAR support',parp:'PARP1 off',ogg:'OGG1 off',adaptation:'No compensation',carbon:'No carbonyl pulse',oxid:'No oxidant pulse',quiet:'No pulses'}
 const vec=v=>Array(modules.length).fill(v)
 function config(mode='carbon'){
  let c={version,mode,policy:'proportional',segregated:false,contrast:mode==='carbon'?'split':'direct',dt:.025,
   ...Object.fromEntries(Object.entries(params).map(([k,v])=>[k,v[1]])),
   edges:Object.fromEntries(Object.entries(loops).map(([k,v])=>[k,v[1]])),tau:vec(1),work:vec(1),priority:vec(1),external:vec(0),jitter:vec(1)}
  if(mode==='dna')Object.assign(c,{carbon:.15,oxid:.55,dna:1.1,parp:1.45,finish:.72})
  return c
 }
 function validate(c){
  const ok=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b
  function need(b,k){if(!b)throw Error('Check '+k)}
  need(c&&c.version===version&&['carbon','dna'].includes(c.mode),'network version or preset')
  need(['proportional','dedicated','priority','equal','burden'].includes(c.policy)&&typeof c.segregated==='boolean'&&Object.keys(contrasts).includes(c.contrast),'resource settings')
  need([.05,.025,.0125].includes(c.dt),'timestep')
  for(let [k,[name,,lo,hi]] of Object.entries(params))need(ok(c[k],lo,hi),name)
  for(let k of ['seed','count'])need(Number.isInteger(c[k]),k)
  for(let k of ['duration','onset','spacing'])need(Number.isInteger(2*c[k]),k+' (steps of 0.5)')
  need(c.onset+c.duration+c.spacing*(c.count-1)<=T,'pulse train. The last pulse must end by t = 24.')
  for(let k of Object.keys(loops))need(ok(c.edges?.[k],0,3),loops[k][0])
  for(let [k,a,b] of [['tau',.5,5],['work',0,2],['external',0,2],['priority',.1,5],['jitter',0,2]])
   need(Array.isArray(c[k])&&c[k].length===modules.length&&c[k].every(x=>ok(x,a,b)),k)
  return c
 }
 function compare(c){
  let b=JSON.parse(JSON.stringify(c)),k=c.contrast
  if(k==='split')b.segregated=!c.segregated
  else if(k==='budget')b.policy=c.policy==='dedicated'?'proportional':'dedicated'
  else if(k==='quiet'){b.carbon=b.dna=b.oxid=0;b.external=vec(0)}
  else if(k in loops)b.edges[k]=0
  else b[k]=0
  return b
 }
 const initial=()=>[.06,.055,.02,0,0,.9,.05,.015,.05,.93,.07,.05,.045,.08,.04]
 // Work-conserving policies redistribute spare capacity. Dedicated quotas never do.
 function allocate(demand,budget,policy,weights){
  let total=demand.reduce((s,v)=>s+v,0)
  if(policy==='dedicated')return demand.map(v=>Math.min(v,budget/demand.length))
  if(total<=budget)return demand.slice()
  if(policy==='proportional')return demand.map(v=>budget*v/total)
  let grants=demand.map(()=>0),open=demand.map((_,i)=>i),left=budget
  while(open.length&&left>1e-14){
   let sum=open.reduce((s,j)=>s+weights[j],0),unit=left/sum
   let small=open.filter(j=>demand[j]<=weights[j]*unit)
   if(!small.length){for(let j of open)grants[j]=weights[j]*unit;break}
   for(let j of small){grants[j]=demand[j];left-=demand[j]}
   open=open.filter(j=>!small.includes(j))
  }
  return grants
 }
 const sat=(x,K=.25)=>x/(K+x)
 const channelCosts=[.9,.09,.08,.05,.22,.24,.14,.52,.08,.44,.48,.34,.33,.25,.45]
 function inventory(c,x){
  let q=2*x[4],l=x[3],free=c.pool-l-q
  return [free,c.segregated?c.pool*c.split-q:free,c.segregated?c.pool*(1-c.split)-l:free]
 }
 function checkState(c,x){
  if(x.some(z=>!Number.isFinite(z)||z<0||z>1e4)||[5,9,13].some(i=>x[i]>1)||inventory(c,x).some(v=>v<0))throw Error('State outside domain. Reduce step or forcing.')
 }
 function rates(c,x,env,detail=false,limit=Infinity){
  checkState(c,x)
  const [m,o,z,l,q,h,d,b,p,n,u,a,i,f,y]=x,E=c.edges,[free,red,carb]=inventory(c,x)
  const induced=c.gain*E.adaptation*f,activation=sat(o+z+u,c.K)
  const mito=E.mito*sat(m),infl=E.inflammation*sat(i),lesions=E.oxidation*sat(o)
  const injury=E.leak*sat(o),adduct=E.adduct*sat(z)
  const alarm=E.damage*sat(b+u,c.K),cargo=E.cargo*sat(y,c.K)
  const supply=Math.min(limit,c.energy*(1-E.nad/(1+E.nad)*(1-n))/(1+1.4*m))
  const speed=x.map((_,j)=>c.work[j]/c.tau[j])
  const excision=.62*c.ogg*sat(d,.35)*speed[6]
  // Direct signaling depends on OGG1 engagement, separately from the break burden.
  const contact=E.direct*sat(excision),breakSignal=sat(b,.24),support=E.assist*sat(p)
  // Requested rates are fluxes, including shared cofactors before energy allocation.
  const wanted=[
   .19*sat(m)*(1+induced),.66*c.gpx*sat(o)*sat(red,.28)**2,
   .94*c.capture*sat(z,.32)*sat(carb,.2),.73*c.release*sat(l,.24),
   .75*c.gr*sat(q,.18)*sat(h)*(1+induced),.5*(1-h)*(1+induced),
   excision,.53*c.finish*sat(b,.28)*(.35+support),
   .52*c.parp*sat(n,.22)*(breakSignal+contact),
   .52*c.salvage*(1-n)*(1+induced*.5),.34*sat(u)*(1+induced),
   .36*sat(a),.4*sat(i),.52*activation*(1-f),.39*sat(y)
  ].map((v,j)=>j===6?v:v*speed[j])
  let demand=wanted.map((v,j)=>v*channelCosts[j]*c.cost)
  let weights=c.policy==='priority'?c.priority:c.policy==='burden'?x.map((v,j)=>.05+sat([5,9].includes(j)?1-v:v)):vec(1)
  let grants=allocate(demand,supply,c.policy,weights)
  let v=grants.map((g,j)=>g/(channelCosts[j]*c.cost))
  const [fix,gpx,bind,release,gr,ph,ogg,ber,par,salvage,refold,delivery,resolve,adapt,degrade]=v
  const send=.18*sat(u)*speed[11],s=env.map((v,j)=>v*c.external[j])
  const dx=[
   .015+injury+s[0]-fix-.025*m,
   .04+c.oxid*env[1]+s[1]+mito+infl-gpx-.12*o,
   .025+c.carbon*env[2]+s[2]-bind-adduct-.06*z,
   bind-release-s[3]*l,
   gpx-gr-s[4]*q,
   ph-gr-(.045+s[5])*h,
   .012+c.dna*env[6]+s[6]+lesions-ogg,
   ogg+.008+s[7]-ber,
   par-(.78+s[8])*p,
   salvage-par-(.038+s[9])*n,
   .025+adduct+.07*sat(o)+s[10]-refold-send,
   send+s[11]-delivery,
   .012+alarm+cargo+s[12]-resolve-.06*i,
   adapt-(.24+s[13])*f,
   delivery+s[14]-degrade
  ]
  if(!detail)return dx
  const used=grants.reduce((s,v)=>s+v,0),requested=demand.reduce((s,v)=>s+v,0)
  // Edge rates are the actual terms entering destination derivatives. Split fluxes
  // use the realized energy fraction, not the pre-allocation target.
  const part=(j,val,total)=>total?v[j]*val/total:0
  const links=[
   [0,1,mito,'Mitochondrial oxidants','mito'],[1,0,injury,'Mitochondrial injury','leak'],
   [12,1,infl,'Secondary oxidants','inflammation'],[1,6,lesions,'Base oxidation','oxidation'],
   [2,10,adduct,'Adduct formation','adduct'],[10,12,alarm,'Damage alarm (protein + BER)','damage'],
   [14,12,cargo,'Cargo alarm','cargo'],[10,11,send,'Cargo formation'],[11,14,delivery,'Cargo delivery'],
   [2,3,bind,'GSH capture'],[3,15,release+s[3]*l,'GSH released'],[3,15,-bind,'GSH committed to conjugate'],
   [1,4,gpx,'GSSG production'],[15,1,-gpx,'GPx oxidant removal'],[4,15,2*gr+2*s[4]*q,'GSH regenerated'],
   [5,4,-gr,'GSSG reduction'],[4,5,-gr,'NADPH spent'],
   [6,7,ogg,'Excision → intermediate'],[7,8,part(8,breakSignal,breakSignal+contact),'Break signaling'],
   [6,8,part(8,contact,breakSignal+contact),'Direct OGG1 signal','direct'],[8,7,-part(7,support,.35+support),'PAR-assisted repair','assist'],
   [8,9,-par,'NAD⁺ spent on PAR'],[1,13,adapt,'Induction (oxidants + carbonyls + protein)'],
   [13,4,-part(4,induced,1+induced),'Induced GSSG reduction','adaptation'],
   [13,0,-part(0,induced,1+induced),'Induced mitochondrial repair','adaptation'],
   [13,10,-part(10,induced,1+induced),'Induced refolding','adaptation'],
   [9,0,supply-c.energy/(1+1.4*m),'Supply lost to NAD⁺ deficit','nad']
  ]
  // GSH sink is a term of the free pool, not of the conjugate.
  links.push([4,15,-2*gpx,'GSH committed to oxidation'],[15,2,-bind,'Carbonyl capture'],[13,5,part(5,induced,1+induced),'Induced NADPH supply','adaptation'],[13,9,part(9,induced*.5,1+induced*.5),'Induced salvage','adaptation'])
  return {dx,values:x.concat([free,red,carb,bind,release,gpx,gr,ogg,ber,par,supply,used,requested-used,d+b,degrade,free+l+2*q]),links,demand,grants,wanted,v,env}
 }
 function forcing(c){
  let g=normals(c.seed)
  return Array.from({length:T*2+1},(_,k)=>{
   let count=0
   for(let j=0;j<c.count;j++){
    const t=k/2-c.onset-j*c.spacing
    if(t>=0&&t<c.duration)count++
   }
   return c.jitter.map(j=>{let s=c.sigma*j;return count*(s?Math.exp(s*g()-s*s/2):1)})
  })
 }
 function simulate(c,keep=true,limit=Infinity){
  validate(c)
  let x=initial(),pulse=forcing(c),frames=[],dt=c.dt,steps=Math.round(T/dt)
  let min,max,auc=names.map(()=>0),maxBudgetError=0,maxGshError=0
  let step=0
  try{
   for(;step<=steps;step++){
    const env=pulse[Math.floor(step/Math.round(.5/dt))]
    const row=rates(c,x,env,true,limit),v=row.values
    if(keep)frames.push(row)
    if(!step){min=v.slice();max=v.slice()}
    for(let j=0;j<v.length;j++){
     min[j]=Math.min(min[j],v[j]);max[j]=Math.max(max[j],v[j])
     auc[j]+=v[j]*dt*(step===0||step===steps?.5:1)
    }
    maxBudgetError=Math.max(maxBudgetError,v[26]-v[25])
    maxGshError=Math.max(maxGshError,Math.abs(v[30]-c.pool))
    if(step===steps) return {frames,min,max,auc,end:v,maxBudgetError,maxGshError}
    x=advance(x,(state,p,s)=>rates(p,state,s,false,limit),c,env,step*dt,dt,true)
   }
  }catch(e){throw Error('t = '+(step*dt).toFixed(4)+' · '+e.message)}
 }
 const axes={carbon:['carbon','oxid'],dna:['ogg','parp']}
 function sweep(c,X,Y,n,send=()=>{}){
  validate(c)
  if(!factors.includes(X)||!factors.includes(Y)||X===Y||![5,7,9,13].includes(n))throw Error('Use two distinct supported factors and a supported grid.')
  let grid=[],failed=0
  for(let j=0;j<n;j++){
   let row=[]
   for(let i=0;i<n;i++){
    let x=params[X][2]+i*(params[X][3]-params[X][2])/(n-1),y=params[Y][2]+j*(params[Y][3]-params[Y][2])/(n-1)
    let trial={...c,[X]:x,[Y]:y}
    try{
     let a=simulate(trial,false),b=simulate(compare(trial),false)
     row.push({x,y,a,b})
    }catch(e){row.push({x,y,error:e.message});failed++}
   }
   grid.push(row);send((j+1)/n)
  }
  return {grid,n,X,Y,failed,configuration:c}
 }
 function effect(s,i,j,key,out,mode){
  const cell=(x,y)=>{
   let r=s.grid[y][x]
   return r.error?null:r[mode][key][out]
  }
  const corners=[cell(i,j),cell(i,0),cell(0,j),cell(0,0)]
  return {v:corners[0],corners,I:corners.includes(null)?null:(!i||!j)?0:(corners[0]-corners[1])-(corners[2]-corners[3])}
 }
 return {version,T,modules,names,params,loops,factors,contrasts,config,validate,compare,initial,allocate,inventory,rates,forcing,simulate,axes,sweep,effect,channelCosts}
})()
