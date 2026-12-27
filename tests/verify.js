const assertions=[]
function check(condition,name){
 if(!condition)throw Error(name)
 assertions.push(name)
}
const near=(a,b,tol=1e-8)=>Math.abs(a-b)<tol
const data=guides.map(g=>{
 let c=validate(g.make()),replay=validate(JSON.parse(JSON.stringify(c)))
 let results=c.groups.map((p,j)=>{
  let run=path(c,p,c.seed),stats=metrics(c,run),again=path(replay,replay.groups[j],replay.seed)
  check(!stats.failed&&stats.full,g.title+' '+j+' representative completed')
  check(JSON.stringify(run)===JSON.stringify(again),g.title+' '+j+' configuration replay')
  let ops=diagnostics(c.model,p,run.X[0],0),l=ops.l
  check(l&&near(l.reduce((v,z)=>v+z[0],0),trace(ops.J),1e-6),g.title+' '+j+' eigenvalue sum')
  return {stats,ops,refinement:refinement(c,p),final:run.X.at(-1)}
 })
 return {configuration:c,results}
})
let ou=config('ou',[{sigma:0},{sigma:0}]),p=ou.groups[0]
let ouPulse=path(ou,p,3),peak=ouPulse.X[160][0]
check(near(peak,ou.events[0].amp*(1-Math.exp(-1)),1e-8),'OU rectangular input')
check(near(ouPulse.X[200][0]/peak,Math.exp(-1),1e-8),'OU relaxation')
check(near(diagnostics('ou',p,[0],0).tau,1),'OU equilibrium tau')
let noisy={...p,sigma:1},arr=Array.from({length:70},(_,j)=>path({...ou,T:100},noisy,j*3571).Y.slice(400).map(x=>x[0]))
let sum=0,lag=0,n=0
for(let a of arr)for(let i=40;i<a.length;i++){sum+=a[i]**2;lag+=a[i]*a[i-40];n++}
check(near(sum/n,.5,.035),'OU stationary second moment, pooled paths')
check(near(lag/sum,Math.exp(-1),.04),'OU lag-one-time-unit correlation')
let cubic=models.cubic.defaults
for(let x of [0,.5,1]){
 check(models.cubic.drift([x],cubic,0,0)[0]===0,'Cubic root '+x)
 let V=x=>potential('cubic',cubic,x,0),h=.0001
 check(near(jacobian('cubic',cubic,[x],0)[0][0],-(V(x+h)+V(x-h)-2*V(x))/(h*h),1e-6),'J = −H at '+x)
}
for(let mu of [.25,.0625,.01])check(near(diagnostics('fold',{mu,ramp:0},[Math.sqrt(mu)],0).tau,.5/Math.sqrt(mu)),'Fold scaling '+mu)
let shear=data[4].configuration.groups
let gains=shear.map(p=>amplification(p,24))
check(gains[1].peak>2.5&&near(gains[0].peak,1),'Non-normal gain')
for(let p of shear)check(eigen(jacobian('shear',p,[0,0],0)).every(lambda=>near(lambda[0],-1)),'Fixed shear spectrum '+p.shear)
let W=gramian(shear[1],2)
check(near(W.Wc[2],(1-Math.exp(-4))/2,1e-6)&&near(W.Wo[0],W.Wc[2]),'Scalar Gramian')
let a=data[0].configuration,ensembleResult=ensemble(a)
check(ensembleResult[0].ok===64&&ensembleResult[1].ok===10&&ensembleResult.every(b=>b.fail===0),'Default ensemble counts')
check(data[0].results[1].stats.t90===null,'Unobserved return remains censored')
let f={...a.groups[0],ed:0,ea:0,ee:0,er:0}
check(path(a,f,9).X.every(q=>q.slice(1).every((v,j)=>v===models.damage.init(f)[j+1])),'Freeze all slow states under noise')
let common=path(a,a.groups[0],3)
check(common.X.slice(0,121).every((x,i)=>x[0]===common.Y[i][0]),'Common innovations before stress')
let invalid=0
for(let changes of [{model:'__proto__'},{groups:[{},{}]},{seed:-1},{N:100000},{events:[]},{events:[{...a.events[0],count:9}]}]){
 try{validate({...a,...changes})}catch{invalid++}
}
check(invalid===6,'Reject invalid experiment files')
let train=config('ou',[{},{}],{start:1,width:1,gap:.5,count:3,amp:1})
check(near(schedule(train).reduce((s,x)=>s+x,0)*train.dt,3),'Overlapping pulse integral')
let stop=config('fold',[{},{}],{amp:4})
check(!metrics(stop,path(stop,stop.groups[0],1)).returned,'Fold exit is not a return')
let scenarios=probes.map(q=>organisms.map(o=>{
 let a=challenge(o,q),b=challenge(o,q,.005)
 return {area:a.area,peak:a.peak,final:a.x,fineArea:b.area}
}))
let ranks=scenarios.map(row=>row.map(v=>v.area).indexOf(Math.max(...row.map(v=>v.area))))
check(ranks.join()==='3,3,2,1','Probe-dependent worst group')
check(scenarios.every((row,i)=>row.every((v,j)=>v.fineArea<=row[ranks[i]].fineArea)),'Halving step preserves rankings')
let smooth=path(a,{...a.groups[0],sigma:0},1).X.filter((_,i)=>i%40===0)
let raw=path(a,a.groups[0],a.seed)
let coarse=data[0].results[0].ops
let spectrum=diagnostics('damage',a.groups[0],raw.X[240],6)
check(data[0].results.every(v=>v.refinement<1e-5),"Default deterministic drift refinement")
let unstable=config('cubic',[{k:10,sigma:3},{k:10,sigma:3}],{amp:5,width:4},{dt:.05,method:'em'})
let failed=path(unstable,unstable.groups[0],21)
 check(failed.failed&&!metrics(unstable,failed).eligible,"Numerical failure excluded")
JSON.stringify({version,assertions,ou:{peak,moment:sum/n,correlation:lag/sum,n},W,gains,organisms,probes,scenarios,ranks,smooth,spectrum,data,ensembleResult,stressTest:{configuration:unstable,stats:metrics(unstable,failed)}},null,1)
