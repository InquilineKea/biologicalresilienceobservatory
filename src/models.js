// State order defines the rows and columns of the drift Jacobian.
const version='1.0.0', ids=['A','B','C','D']
const base={kx:1,ad:.8,as:1,ba:1.2,br:.5,g:1.5,Kx:.5,n:3,p0:.02,px:.1,ps:.2,vr:.8,Kd:.3,rr:.5,cr:.8,dr:.05,Kr:.4,ra:1,da:.3,Ka:.3,pe:1,cx:.5,ca:.2,cd:.3,ed:.01,er:.1,ea:.5,ee:.2}
const labels={kx:'Damping kₓ',ad:'Damage drive αd',as:'Stress drive αs',ba:'Adaptation βa',br:'Reserve effect βr',g:'Feedback γₓ',Kx:'Half activation Kₓ',n:'Hill exponent n',p0:'Production p₀',px:'Dysfunction pₓ',ps:'Stress pₛ',vr:'Repair speed vᵣ',Kd:'Saturation Kd',rr:'Replenish ρr',cr:'Consumption cr',dr:'Reserve loss δr',Kr:'Half cost Kr',ra:'Activation ρa',da:'Adaptation loss δa',Ka:'Half response Ka',pe:'Supply pₑ',cx:'Stress cost cₓ',ca:'Response cost ca',cd:'Repair cost cd',ed:'Damage εd',er:'Reserve εr',ea:'Adaptation εa',ee:'Energy εe',r:'Repair reserve',d:'Initial damage',e:'Initial energy',a:'Initial adaptation',x:'Initial dysfunction',k:'Recovery rate k',set:'Setpoint x*',theta:'Threshold θ',mu:'Fold distance μ',shear:'Coupling b',k2:'Driver decay ℓ',sigma:'Process noise σ',corr:'Noise correlation',measure:'Measurement σ',loss:'Repair decline',rise:'Noise growth',ramp:'Fold approach',drift:'Setpoint drift'}
const hill=(x,K,n)=>x**n/(K**n+x**n)
const models={
 damage:{name:'Damage, repair & reserve',vars:['Dysfunction','Damage','Reserve','Adaptation','Energy'],main:['r','br','vr'],defaults:{r:.9,x:.035,d:.055,a:.04,e:.96,sigma:.06,corr:.25,loss:0,...base},
 init:p=>[p.x,p.d,p.r,p.a,p.e],
 drift:([x,d,r,a,e],p,s,t)=>[
 -p.kx*x+p.ad*d+p.as*s-p.ba*a*x-p.br*r*x+p.g*hill(x,p.Kx,p.n),
 p.ed*(p.p0+p.px*x+p.ps*s-p.vr*Math.exp(-p.loss*t)*r*e*d/(p.Kd+d)),
 p.er*(p.rr*e*(1-r)-p.cr*r*hill(d,p.Kr,2)-p.dr*r),
 p.ea*(p.ra*hill(x,p.Ka,2)*(1-a)-p.da*a),
 p.ee*(p.pe*(1-e)-p.cx*e*x-p.ca*e*a-p.cd*e*r*hill(d,p.Kd,1))],
 equation:'ẋ = −(kₓ + βₐa + βᵣr)x + αdd + αₛs + γₓH(x)'},
 ou:{name:'Ornstein–Uhlenbeck',vars:['State'],main:['k','set'],defaults:{k:1,set:0,sigma:.15,rise:0,drift:0},init:p=>[p.set],
 drift:([x],p,s,t)=>[-p.k*(x-p.set-p.drift*t)+s],equation:'dx = [−k(x − x* − vt) + s]dt + σ(1 + αt)dW'},
 cubic:{name:'Bistable cubic',vars:['Dysfunction'],main:['theta','k'],defaults:{k:4,theta:.5,sigma:.035,rise:0},init:()=>[0],
 drift:([x],p,s)=>[-p.k*x*(x-p.theta)*(x-1)+s],equation:'dx = [−kx(x − θ)(x − 1) + s]dt + σ(1 + αt)dW'},
 fold:{name:'Fold bifurcation',vars:['State'],main:['mu','ramp'],defaults:{mu:.25,ramp:0,sigma:.006},init:p=>[Math.sqrt(p.mu)],
 drift:([x],p,s,t)=>[p.mu-p.ramp*t-x*x-s],equation:'dx = [μ − αt − x² − s]dt + σdW'},
 shear:{name:'Non-normal linear',vars:['Response','Driver'],main:['shear','k','k2'],defaults:{k:1,k2:1,shear:1,sigma:.025},init:()=>[0,0],
 drift:([x,y],p,s)=>[-p.k*x+p.shear*y,-p.k2*y+s],equation:'ẋ = −kx + by,  ẏ = −ℓy + s  (independent additive noise)'}
}
function bounds(key,m){
 const ranges={k:[.05,10],k2:[.05,5],theta:[.01,.99],mu:[.001,2],set:[-3,3],shear:[0,15],sigma:[0,m==='damage'?.6:3],n:[1,6],ramp:[0,.1],rise:[0,.3],drift:[-.1,.1],loss:[0,.5]}
 return ranges[key]||(['a','r','e','corr','ed','er','ee','ea'].includes(key)?[0,1]:[key[0]==='K'?.05:0,5])
}
const freezeKeys=['','ed','er','ea','ee']
function active(m,p){return models[m].vars.map((_,j)=>j).filter(j=>m!=='damage'||!j||p[freezeKeys[j]]>0)}
function potential(m,p,x,t){
 if(m==='ou')return p.k*(x-p.set-p.drift*t)**2/2
 if(m==='cubic')return p.k*(x**4/4-(1+p.theta)*x**3/3+p.theta*x*x/2)
 if(m==='fold')return x**3/3-(p.mu-p.ramp*t)*x
}
function config(m='damage',over=[{},{}],event={},extras={}){
 return {version,model:m,groups:over.map(o=>({...models[m].defaults,...o})),events:[{start:3,width:1,amp:.85,count:1,gap:5,...event}],seed:4217,T:24,dt:.025,N:64,method:'rk',tol:.05,hold:1,measure:0,...extras}
}
function validate(c){
 const check=(v,a,b,int=false)=>Number.isFinite(v)&&v>=a&&v<=b&&(!int||Number.isInteger(v))
 function need(v,msg){if(!v)throw Error(msg)}
 need(c&&c.version===version&&typeof c.model==='string'&&Object.hasOwn(models,c.model),'Unknown model or version')
 need(Array.isArray(c.groups)&&[2,3].includes(c.groups.length),'Expected two or three organisms')
 for(let p of c.groups){
  need(p&&Object.keys(p).length===Object.keys(models[c.model].defaults).length,'Parameter count mismatch')
  for(let key of Object.keys(models[c.model].defaults))need(check(p[key],...bounds(key,c.model),key==='n'),'Check '+labels[key])
 }
 need(check(c.seed,0,2147483647,true)&&[.05,.025,.0125,.00625].includes(c.dt)&&[16,32,64,128,256,512].includes(c.N)&&['rk','em'].includes(c.method),'Invalid solver, seed or sample size')
 need(check(c.T,5,100,true)&&check(c.tol,.001,1)&&check(c.hold,.1,5)&&check(c.measure,0,2),'Check horizon, tolerance, dwell or sensor noise')
 need(Array.isArray(c.events)&&c.events.length>0&&c.events.length<=8,'Use one to eight pulse trains')
 for(const e of c.events){
  for(const key of ['start','width','gap'])need(check(e[key],key==='start'?0:.1,100)&&Math.abs(e[key]*10-Math.round(e[key]*10))<1e-6,'Times use 0.1 increments')
  need(check(e.count,1,25,true)&&check(e.amp,.001,5)&&e.start+e.width+(e.count-1)*e.gap<=c.T+1e-8,'Check pulse amplitude and count. The last pulse must finish by T.')
 }
 return c
}
