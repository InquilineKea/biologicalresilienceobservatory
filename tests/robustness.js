// How much of the calorie restriction result survives the constants we never measured?
//
// The fitted gains carry a sampling interval already (see parameter-draws.csv). That
// interval moves one number. This file moves the rest: the restriction model's own
// shape constants and, optionally, the 59 rate coefficients inside the network. Each
// draw multiplies them by independent lognormal noise, refits both gains against the
// same rodent data, and recomputes the three window limits. Draws whose refit no
// longer fits the mouse dose series are dropped, so what remains is the set of
// parameter choices that the data cannot rule out.
//
// Nothing in src/ is modified on disk. The harness rewrites the two source files in
// memory to route each constant through a multiplier, and fails loudly if any
// expression it expects is missing, so a source edit cannot silently void the run.
//
//   osascript -l JavaScript tests/robustness.js <cr|crnet> <seed> <draws>
function run(args){
 ObjC.import('Foundation')
 const read=n=>ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(n,$.NSUTF8StringEncoding,null))

 // The restriction model's shape constants, as written in src/restriction.js.
 const CR={half:.18,tauS:.8,growShare:.80,growMax:.35,growSupp:.85,buildCost:.45,decay:8,tauD:4,
   salv:.15,phUp:.55,phDown:.60,ber:.42,glo1:.32,glo2:.68,gr:.90,gpx:1.35}
 // The leading coefficient of every rate expression inside Cohort's rate().
 const NET=['.19*H(m)','.66*p.gpx','.94*p.capture','.73*p.release','.75*p.gr','.5*(1-h/','.62*p.ogg','.53*p.finish','.52*p.parp','.52*(p.salvage','.34*H(u)*','.36*H(A)','.4*H(i)','.52*H(o+z+u','.39*H(c)',
  '.9*fix','.09*gpx','.08*bind','.05*release','.22*gr','.24*ph','.14*ogg','.52*ber','.08*par','.44*salv','.48*refold','.34*delivery','.33*resolve','.25*adapt','.45*degrade',
  '.26*H(z)','.18*H(u)','.015+','.16*H(o)','.025*m','.04+F','.22*H(m)','.21*p.edge','.12*o','.025+F','.06*z','.045*h','.012+F','.19*H(o)-s*ogg','.008+','.78*y','.038*n','.025+ad','.07*H(o)','.012+.38','.38*H(r+u','.15*H(c','.06*i','.24*f','.65*n','1.4*m','.28*H(ogg','.9*H(y)']

 function build(){
  let rs=read('src/restriction.js'),co=read('src/cohort.js')
  const sub=(s,a,b)=>{const n=s.split(a).length-1;if(n!==1)throw Error(n+' matches for '+a);return s.replace(a,b)}
  rs=sub(rs,'(o.half??.18)','(o.half===.18||o.half==null?K.half:o.half)')
  rs=sub(rs,'Math.min(.80*gross,.35*(1-.85*signal*o.trade))','Math.min(K.growShare*gross,K.growMax*(1-K.growSupp*signal*o.trade))')
  rs=sub(rs,'(1-protect)*signal/o.tau,build=Math.min(required,(gross-growth)/.45)','(1-protect)*signal/(o.tau===4?K.tauD:o.tau),build=Math.min(required,(gross-growth)/K.buildCost)')
  rs=sub(rs,'cost=.45*build','cost=K.buildCost*build')
  rs=sub(rs,'o.berLog==null?.42*z','o.berLog==null?K.ber*z')
  rs=sub(rs,'[.15*z,p.ph*(.55*z-.60*r),0,0,ber,.32*z,.68*z,.90*z,1.35*z,0]','[K.salv*z,p.ph*(K.phUp*z-K.phDown*r),0,0,ber,K.glo1*z,K.glo2*z,K.gr*z,K.gpx*z,0]')
  rs=sub(rs,'(target-signal)/.8','(target-signal)/K.tauS')
  rs=sub(rs,'build-protect/8','build-protect/K.decay')
  const a=co.indexOf('function rate('),b=co.indexOf('function domain(')
  if(a<0||b<a)throw Error('rate() not found in src/cohort.js')
  let body=co.slice(a,b),missing=[]
  NET.forEach((k,i)=>{
   if(body.split(k).length-1<1)return missing.push(k)
   const num=k.match(/^[0-9.]+/)[0],at=body.indexOf(k)
   body=body.slice(0,at)+'('+num+'*J['+i+'])'+k.slice(num.length)+body.slice(at+k.length)
  })
  if(missing.length)throw Error('rate expressions not found: '+missing.join(', '))
  co=co.slice(0,a)+body+co.slice(b)
  const src=['engine','network','reserves','maintenance','ledger'].map(n=>read('src/'+n+'.js')).join('\n')+'\n'+co+'\n'+rs+'\n'+read('src/aging.js')
  return new Function('K','J',src+'\n;return {A:CRReserve}')
 }
 const make=build()

 const D=JSON.parse(read('benchmarks/calibration/measurements.json'))
 const FIT=JSON.parse(read('benchmarks/calibration/fit.json'))
 const m=D.mouse,bars=m.y.map(y=>m.zero-y),sem=m.y.map((y,i)=>y-m.cap[i])
 const lv=bars.map((v,i)=>(sem[i]*sem[i]+1)/(v*v)),obs=bars.map(v=>Math.log(v/bars[0])).slice(1)
 // The same generalized least squares loss the primary fit uses, with one shared control.
 function gls(pred){
  const w=lv.slice(1).map(a=>1/a),s=1/lv[0]+w.reduce((a,b)=>a+b)
  let q=0,l=0
  pred.forEach((p,i)=>{const r=obs[i]-p;q+=r*r*w[i];l+=r*w[i]})
  return q-l*l/s
 }
 const S=D.resources.scenarios
 const PROF={young:{nad:S.young[0],ph:S.young[1],mito:S.young[2]},
             adult:{nad:S.adult[0],ph:S.adult[1],mito:S.adult[2]},
             old:{nad:S.old[0],ph:S.old[1],mito:S.old[2]}}
 function golden(f,a,b,n=9){
  let best=[Infinity,a],st=(b-a)/n
  for(let k=0;k<3;k++){
   st=(b-a)/n
   for(let i=0;i<=n;i++){const x=a+i*st,v=f(x);if(v<best[0])best=[v,x]}
   a=Math.max(0,best[1]-st);b=Math.min(4,best[1]+st)
  }
  return best
 }
 // One draw: refit both gains, then find where each profile's protective window ends.
 function study(K,J,dt){
  const A=make(K,J).A,cfg={dt,load:.75},cuts=m.cuts.slice(1)
  const base=A.run({...cfg,gain:0},0,true).auc3
  const [Q,g]=golden(x=>gls(cuts.map(c=>Math.log(A.run({...cfg,gain:x},c,true).auc3/base))),0,4)
  const rats=[['adult',53.2/71.3,FIT.age.logVariance[0]],['old',46.9/59.4,FIT.age.logVariance[1]]]
  const fed=rats.map(r=>A.run({...cfg,...PROF[r[0]],days:28},0,true).at2)
  const [,h]=golden(x=>rats.reduce((s,r,i)=>{
   const gain=i?x:Math.sqrt(x*g)
   const z=Math.log(A.run({...cfg,...PROF[r[0]],days:28,gain},.35,true).at2/fed[i])-Math.log(r[1])
   return s+z*z/r[2]
  },0),0,4)
  const limit=(prof,gain)=>{
   const q={...cfg,...prof,gain,post:'sustained',stress:0}
   const fedTotal=A.run(q,0).total,ev=c=>100*(1-A.run(q,c).total/fedTotal)
   const pts=[]
   for(let i=1;i<=28;i++)pts.push(ev(i*.025))
   if(pts[0]<=0)return {lim:0,at35:pts[13]}
   for(let i=1;i<28;i++)if(pts[i]<=0){
    let lo=i*.025,hi=(i+1)*.025
    for(let j=0;j<7;j++){const mid=(lo+hi)/2;ev(mid)>0?lo=mid:hi=mid}
    return {lim:50*(lo+hi),at35:pts[13]}
   }
   return {lim:70,at35:pts[13]}
  }
  return {g,h,Q,young:limit(PROF.young,g),old:limit(PROF.old,g),weak:limit(PROF.old,h)}
 }

 const mode=args[0]||'cr',seed=Number(args[1]||1),count=Number(args[2]||25)
 const dt=Number(args[3]||.1)
 if(!['cr','crnet','nominal'].includes(mode))throw Error('mode must be cr, crnet or nominal')
 let state=seed>>>0
 const uniform=()=>{state=(state+0x6d2b79f5)>>>0;let a=Math.imul(state^(state>>>15),1|state);a^=a+Math.imul(a^(a>>>7),61|a);return((a^(a>>>14))>>>0)/4294967296}
 const normal=()=>Math.sqrt(-2*Math.log(uniform()+1e-12))*Math.cos(2*Math.PI*uniform())
 const ones=NET.map(()=>1)
 if(mode==='nominal'){
  const s=study({...CR},ones,dt)
  return JSON.stringify({dt,gains:[s.g,s.h],Q:s.Q,limits:[s.young.lim,s.old.lim,s.weak.lim],at35:[s.young.at35,s.old.at35,s.weak.at35]})
 }
 const rows=[]
 for(let i=0;i<count;i++){
  const K={},J=ones.map(()=>mode==='crnet'?Math.exp(.25*normal()):1)
  for(const k in CR){
   let v=CR[k]*Math.exp(.25*normal())
   if(k==='growSupp')v=Math.min(1,v)   // a suppression fraction cannot exceed one
   K[k]=v
  }
  try{
   const s=study(K,J,dt)
   rows.push([s.g,s.h,s.Q,s.young.lim,s.old.lim,s.weak.lim,s.young.at35,s.old.at35,s.weak.at35])
  }catch(e){rows.push(null)}
 }
 return JSON.stringify({mode,seed,dt,rows})
}
