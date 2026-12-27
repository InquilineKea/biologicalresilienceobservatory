const D=Dynamics,R=Reserves
const tests=[]
function check(q,s){if(!q)throw Error(s);tests.push(s)}
const near=(a,b,eps=1e-8)=>Math.abs(a-b)<eps
let chains=[]
for(let model of ['flat','ou','well'])for(let n of [20,40,80]){
 const c=D.chain(model,.012,.25,.75,1,n),p=D.forecast(c,n/2,80)
 check(Math.max(...Object.values(c.residual))<1e-7&&Math.min(...c.P.flat())>=0,model+n+' operator residuals')
 check(c.modes.every(m=>m.residual<1e-9),model+n+' eigenfunctions')
 check(c.q[c.A]===0&&c.q[c.B]===1&&c.q.every((z,i)=>z>=0&&z<=1&&(!i||z>=c.q[i-1])),model+n+' harmonic boundary')
 check(p.survival.every((z,i)=>!i||z<=p.survival[i-1]+1e-14)&&near(p.p.reduce((a,b)=>a+b),1),model+n+' forecast')
 if(model==='flat'){
  check(c.q.every((v,i)=>near(v,Math.max(0,Math.min(1,2*i/n-.5)))),n+' exact Brownian q')
  check(c.mfpt.every((v,i)=>near(v,Math.max(0,.75**2-(i/n)**2)/.024)),n+' exact Brownian passage')
  check(near(c.modes[0].lambda,1-2*c.dt*.012*n*n*(1-Math.cos(Math.PI/n))),n+' reflecting cosine mode')
 }
 if(model==='well')check(near(c.action[n/2],.015625)&&near(c.q[n/2],.5)&&near(c.action[c.B],.015625),n+' barrier and symmetry')
 chains.push({...c,forecast:p})
}
let shear=[]
for(let b of [0,2,5]){
 let s=D.linear([[-1,b],[0,-1]],1,0,2,96)
 check(near(s.Wc[1][1],(1-Math.exp(-4))/2,2e-8)&&near(s.Wo[0][0],s.Wc[1][1]),'Gramian '+b)
 check(near(s.peak,Math.max(...s.series.map(([t])=>Math.exp(-t)*(Math.hypot(b*t,2)+b*t)/2))),'sigma '+b)
 check((s.energy===null)===(b===0),'unreachable '+b)
 shear.push(s)
}
const local=[]
for(let r of [1,.6]){
 let c=R.scenario([r,r,r],4,1.5),row=BioNet.simulate(c).frames[200]
 let s=D.local(c,row,2,6,2),v=D.linear(s.J,2,6,2,96)
 const change=Math.max(...['Wc','Wo'].flatMap(k=>s[k].flat().map((x,i)=>Math.abs(x-v[k].flat()[i]))))
 check(change<.0001,'matrix step check '+r)
 local.push({s,change,values:row.values,env:row.env})
}
const w=Warnings.benchmark()
check(w.report.every(s=>s.auc>=0&&s.auc<=1&&s.tp+s.fp+s.tn+s.fn===384),'all held-out paths retained')
check(w.groups[0].every(x=>x.seed<w.groups[1][0].seed),'seed split')
JSON.stringify({tests,chains,shear,local,w})
