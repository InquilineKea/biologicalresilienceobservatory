// v5. Compact proportional-allocation kernel. The v2 general solver remains the reference.
const Cohort=(()=>{
 const M=Maintenance,N=BioNet, arms=['Mixed stress','Carbonyl dominant','Lesion dominant','Low reserve · late pulses']
 const channels=['NAD⁺ salvage','NADPH','Mito','OGG1','BER','GLO1','GLO2','GR','GPx','PARP1']
 const families=['Lognormal','Gamma','Beta','Gaussian','Custom'], clip=(v,a,b)=>Math.max(a,Math.min(v,b))
 const sum=a=>a.reduce((s,v)=>s+v,0),mean=a=>sum(a)/a.length
 function rng(seed){
  let x=seed>>>0
  return ()=>{x=(x+0x6d2b79f5)>>>0;let a=Math.imul(x^(x>>>15),1|x);a^=a+Math.imul(a^(a>>>7),61|a);return (((a^(a>>>14))>>>0)+.5)/4294967296}
 }
 function custom(str){
  const a=str.split(',').map(t=>Number(t.trim()))
  if(a.length<2||a.length>20||a.some(v=>!Number.isFinite(v)||v<.35||v>1.8))throw Error('Enter 2–20 comma-separated multipliers from 0.35 to 1.8.')
  return a
 }
 function subject(seed,group=0,family=0,points=[.65,.95,1.35]){
  if(!arms[group]||!families[family]||!Number.isInteger(seed))throw Error('Invalid generation settings')
  if(family===4)points=custom(points.join(','))
  const u=rng(seed),g=normals(seed^0x7883ce11),gamma=n=>{let s=0;while(n--)s-=Math.log(u());return s}
  function draw(){
   let a
   if(family===0)a=Math.exp(.24*g()-.0288)
   if(family===1)a=gamma(16)/16
   if(family===2){let b=gamma(4);a=.28+1.44*b/(b+gamma(4))}
   if(family===3)a=1+.24*g()
   if(family===4)a=points[Math.floor(points.length*u())]
   return clip(a,.35,1.8)
  }
  const latent=draw(),r=group===3?.42:.67
  const resource=()=>clip(r*(.55*latent+.45*draw()),.26,1.1),enzyme=()=>clip(.25*latent+.75*draw(),.5,1.6)
  const p={seed,group,family,latent,salvage:resource(),ph:resource(),mito:resource(),repair:enzyme(),ogg:enzyme(),parp:1.5*enzyme(),finish:.72*enzyme(),
   capture:enzyme(),release:.65*enzyme(),gr:enzyme(),gpx:enzyme(),gain:enzyme(),tau:clip(draw(),.55,1.65),edge:draw(),pool:clip(draw(),.55,1.55),
   load:clip(.7*draw()+.3*(2-latent),.5,1.65),sigma:.25*draw(),damage:draw()}
  p.carbon=clip([1.85,2.25,.28,1.65][group]*p.load*draw(),.08,3)
  p.dna=clip([1.12,.17,1.72,1.38][group]*p.load*draw(),.06,3)
  p.oxid=clip(.55*p.load*draw(),.12,1.4)
  p.x=N.initial().map((v,i)=>[0,1,2,6,7,10,11,14].includes(i)?v*p.damage:v)
  return p
 }
 function episode(p,seed,exact=false){
  const u=rng(seed),g=normals(seed^0x12345678),s=normals(seed^0x7711aa22),v=rng(seed^0x34567890)
  const start=exact?3:2+.5*Math.floor(5*u()),repeat=exact?10:(p.group===3?15:9)+.5*Math.floor(9*u())
  const pulse=Array.from({length:48},(_,i)=>{
   let on=i>=2*start&&i<2*start+4||i>=2*repeat&&i<2*repeat+4
   return [p.oxid,p.carbon,p.dna].map(x=>on?x*Math.exp(p.sigma*g()-p.sigma*p.sigma/2):0)
  })
  const sensors=Array.from({length:25},()=>[s(),s(),s(),v(),v(),v()])
  return {p,seed,start,repeat,pulse,sensors}
 }
 // horizon is the number of model units an episode is scored over. The published
 // results all use 24, the length the policies were trained for.
 const defaults={dt:.05,limit:7.252,budget:.30,noise:1,missing:.15,delay:1,cadence:1,overhead:0,switchCost:0,panels:7,horizon:24}
 const blockCount=6, features=['Carbonyls','DNA','Protein','Peak carbonyls','Peak DNA','Peak protein','Work spent']
 const neutral=M.single(-1),resources=M.split,guard=[0,0,0,0,.25,.25,.5,0,0,0],mix=[0,0,.75,0,0,0,.25,0,0,0]
 const fixed=w=>Array.from({length:blockCount},()=>({w}))
 const label=w=>channels.map((s,i)=>w[i]?s+(w[i]===1?'':' '+Math.round(100*w[i])+'%'):'').filter(Boolean).join(' + ')||'Untreated'
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
 function decision(rule,z){
  if(!rule.left)return rule.w
  const v=z[rule.j]
  return v==null?rule.w:v<=rule.cut?rule.left:rule.right
 }
 // Time and delivered biomarkers are the only decision inputs.
 function observe(rows,t,e,o){
  let z=[null,null,null,null,null,null]
  for(let k=0;k<=t-o.delay;k+=o.cadence){
   let v=rows[k],a=e.sensors[k]
   if(!a)continue   // a horizon longer than the sampled sensor record simply stops reporting
   for(let j=0;j<3;j++)if((o.panels&(1<<j))&&a[j+3]>=o.missing){
    const val=v[j]+o.noise*[.18,.30,.07][j]*a[j]
    z[j]=val;z[j+3]=z[j+3]===null?val:Math.max(val,z[j+3])
   }
  }
  return z
 }
 // Pure work-limited flux evaluation for the 15 network states plus cumulative work.
 const H=(v,K=.25)=>v/(v+K)
 function rate(x,d,p,b,F,limit){
  const m=x[0],o=x[1],z=x[2],l=x[3],q=x[4],h=x[5],a=x[6],r=x[7],y=x[8],n=x[9],u=x[10],A=x[11],i=x[12],f=x[13],c=x[14]
  const free=p.pool-l-2*q,ind=p.gain*f
  const fix=.19*H(m)*(1+ind)*p.repair,gpx=.66*p.gpx*H(o)*H(free,.28)**2*(1+b[8])
  const bind=.94*p.capture*H(z,.32)*H(free,.2)*(1+b[5]),release=.73*p.release*H(l,.24)*(1+b[6])
  // Optional pool ceilings change the amount available at saturation. The
  // maximal renewal rates remain distinct from the cofactor pools.
  const gr=.75*p.gr*H(q,.18)*H(h)*(1+ind)*(1+b[7]),ph=.5*(1-h/(p.phCap??1))*(1+ind)*(p.ph+b[1])
  const ogg=.62*p.ogg*H(a,.35)*(1+b[3]),ber=.53*p.finish*H(r,.28)*(.35+.9*H(y))*(1+b[4])
  const par=.52*p.parp*H(n,.22)*(H(r,.24)+.28*H(ogg))*(1+b[9]),salv=.52*(p.salvage+b[0])*(1-n/(p.nadCap??1))*(1+ind*.5)
  const refold=.34*H(u)*(1+ind),delivery=.36*H(A),resolve=.4*H(i),adapt=.52*H(o+z+u,.35)*(1-f)/p.tau,degrade=.39*H(c)
  const need=.9*fix+.09*gpx+.08*bind+.05*release+.22*gr+.24*ph+.14*ogg+.52*ber+.08*par+.44*salv+.48*refold+.34*delivery+.33*resolve+.25*adapt+.45*degrade
  const grant=Math.min(need,limit,1.5*(p.mito+b[2])*(1+.65*n)/1.65/(1+1.4*m)),s=grant/need
  const ad=.26*H(z),send=.18*H(u)
  d[0]=.015+.16*H(o)-s*fix-.025*m
  d[1]=.04+F[0]+.22*H(m)+.21*p.edge*H(i)-s*gpx-.12*o
  d[2]=.025+F[1]-s*bind-ad-.06*z
  d[3]=s*(bind-release);d[4]=s*(gpx-gr);d[5]=s*(ph-gr)-.045*h
  d[6]=.012+F[2]+.19*H(o)-s*ogg;d[7]=.008+s*(ogg-ber)
  d[8]=s*par-.78*y;d[9]=s*(salv-par)-.038*n
  d[10]=.025+ad+.07*H(o)-s*refold-send;d[11]=send-s*delivery
  d[12]=.012+.38*H(r+u,.35)+.15*H(c,.35)-s*resolve-.06*i
  d[13]=s*adapt-.24*f;d[14]=s*(delivery-degrade);d[15]=grant
  if(d.length===23)d[22]=s*ber
 }
 function domain(x,p){
  if(x[3]+2*x[4]>p.pool+1e-9||x[5]>1.00000001||x[9]>1.00000001||x[13]>1.00000001)throw Error('Pool violation')
  for(let j=0;j<16;j++)if(!(x[j]>=-1e-9&&x[j]<1e4))throw Error('State domain '+j)
 }
 function simulate(e,rules,opts={},keep=false){
  const o={...defaults,...opts},p=e.p,h=o.dt,n=Math.round(1/h),x=Float64Array.from(p.x.concat(0))
  const T=o.horizon
  if(![.1,.05,.025,.0125].includes(h)||!(o.budget>=0&&o.limit>=0&&o.cadence>=1&&o.delay>=0)||!(T>=4&&T%4===0))throw Error('Invalid protocol')
  const [a,b,c,d,m]=Array.from({length:5},()=>new Float64Array(16))
  const rows=[],states=[],orders=[],Z=[],auc=[0,0,0,0],path=[]
  let w=neutral,boost,empty=null,turn=0,switches=0,spent=0
  for(let k=0;k<=T*n;k++){
   if(k%n===0){
    const t=k/n
    rows.push([x[2],x[6]+x[7],x[10]])
    if(keep){path.push(x[1]+x[2]+x[6]+x[7]+x[10]);states.push(Array.from(x))}
    if(t<T&&t%4===0){
     let rule=rules[Math.min(rules.length-1,t/4)],z=rule.left||keep?observe(rows,t,e,o):null
     if(z&&o.meter)z.push(x[15]+spent)
     let next=decision(rule,z)
     if(t){
      const dist=.5*sum(w.map((v,j)=>Math.abs(v-next[j])))
      turn+=dist;switches+=+(dist>1e-9)
      spent+=Math.min(Math.max(0,o.limit-x[15]-spent),dist*o.switchCost)
     }
     if(o.overhead)spent+=Math.min(Math.max(0,o.limit-x[15]-spent),o.overhead)
     w=next;boost=w.map(v=>v*o.budget)
     if(keep){orders.push(w);Z.push(z)}
    }
   }
   const weight=k===0||k===T*n?.5*h:h
   auc[0]+=(x[6]+x[7])*weight;auc[1]+=x[2]*weight;auc[2]+=x[1]*weight;auc[3]+=x[10]*weight
   const cap=Math.max(0,(o.limit-x[15]-spent)/h)
   if(cap<1e-9&&empty===null)empty=k*h
   if(k===T*n)break
   const F=e.pulse[Math.floor(k*2/n)]||[0,0,0]
   rate(x,a,p,boost,F,cap)
   for(let j=0;j<16;j++)m[j]=x[j]+h*.5*a[j]
   rate(m,b,p,boost,F,cap)
   for(let j=0;j<16;j++)m[j]=x[j]+h*.5*b[j]
   rate(m,c,p,boost,F,cap)
   for(let j=0;j<16;j++)m[j]=x[j]+h*c[j]
   rate(m,d,p,boost,F,cap)
   for(let j=0;j<16;j++)x[j]+=h/6*(a[j]+2*b[j]+2*c[j]+d[j])
   domain(x,p)
  }
  if(x[15]+spent>o.limit+1e-8)throw Error('Work overspend')
  return {auc,end:[x[6]+x[7],x[2],x[1],x[10]],work:x[15],spent,empty,switches,turn,...(keep?{states,path,orders,Z}:{} )}
 }
 const delta=(a,r)=>25*sum(a.map((v,i)=>1-v/r[i]))
 const scores=(a,r)=>[delta(a.auc,r.auc),delta(a.end,r.end)]
 function matched(){
  let p=subject(0)
  Object.assign(p,{salvage:.6,ph:.6,mito:.6,repair:1,ogg:1,parp:1.5,finish:.72,capture:1,release:.65,gr:1,gpx:1,gain:1,tau:1,edge:1,pool:1,sigma:0,carbon:2,dna:1.1,oxid:.55,x:N.initial()})
  return episode(p,921,true)
 }
 return {M,N,dot,arms,channels,families,custom,mean,sum,clip,rng,subject,episode,defaults,blockCount,features,neutral,resources,guard,mix,fixed,label,decision,observe,rate,simulate,delta,scores,matched}
})()
