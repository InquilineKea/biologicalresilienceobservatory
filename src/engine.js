function normals(seed){
 let z=seed>>>0,carry
 return ()=>{
  if(carry!==undefined){let v=carry;carry=undefined;return v}
  function rand(){z=(z+0x6d2b79f5)>>>0;let a=Math.imul(z^(z>>>15),1|z);a^=a+Math.imul(a^(a>>>7),61|a);return ((a^(a>>>14))>>>0)+.5}
  let r=Math.sqrt(-2*Math.log(rand()/4294967296)),a=rand()*Math.PI/2147483648
  carry=r*Math.sin(a);return r*Math.cos(a)
 }
}
function pulses(c){
 return c.events.flatMap(e=>Array.from({length:e.count},(_,i)=>[e.start+i*e.gap,e.start+i*e.gap+e.width,e.amp]))
}
function schedule(c){
 let a=new Float64Array(Math.round(c.T/c.dt))
 for(let [s,f,k] of pulses(c))for(let j=Math.round(s/c.dt);j<Math.round(f/c.dt);j++)a[j]+=k
 return a
}
function advance(x,f,p,s,t,h,rk){
 let a=f(x,p,s,t)
 if(!rk)return x.map((v,i)=>v+h*a[i])
 let b=f(x.map((v,i)=>v+h*a[i]/2),p,s,t+h/2)
 let c=f(x.map((v,i)=>v+h*b[i]/2),p,s,t+h/2)
 let d=f(x.map((v,i)=>v+h*c[i]),p,s,t+h)
 return x.map((v,i)=>v+h*(a[i]+2*b[i]+2*c[i]+d[i])/6)
}
// Same innovations for the paired control, challenge and corresponding groups.
// Every run stores the full time grid for its metrics. Ensemble summaries decimate later.
function path(c,p,seed,forcing=schedule(c)){
 let m=c.model,M=models[m],x=M.init(p),y=x.slice(),h=c.dt,g=normals(seed),sensor=normals(seed^0x586e1)
 let X=[x],Y=[y],obs=[x[0]+c.measure*sensor()],escaped=null,failed=null
 for(let i=0;i<forcing.length;i++){
  let t=i*h,u=advance(x,M.drift,p,forcing[i],t,h,c.method==='rk'),v=advance(y,M.drift,p,0,t,h,c.method==='rk')
  if(p.sigma){
   let shared=m==='damage'?Math.sqrt(p.corr)*g():0
   for(let j=0;j<u.length;j++){
    let w=p.sigma*(1+(p.rise||0)*t)*Math.sqrt(h)
    if(m==='damage'){
     if(j&&p[freezeKeys[j]]===0){g();continue}
     w*=shared+Math.sqrt(1-p.corr)*g()
     const scale=q=>j===0?q:j===1?.22*q:.3*q*(1-q)
     u[j]+=w*scale(x[j]);v[j]+=w*scale(y[j])
    }else{w*=g();u[j]+=w;v[j]+=w}
   }
  }
  if([u,v].some(row=>row.some((z,j)=>!Number.isFinite(z)||Math.abs(z)>1e5||(m==='damage'&&(z<0||(j>1&&z>1)))))){
   failed='Domain or solver failure at t = '+((i+1)*h).toFixed(3);break
  }
  x=u;y=v;X.push(x);Y.push(y);obs.push(x[0]+c.measure*sensor())
  if(m==='cubic'&&x[0]>=p.theta&&escaped===null)escaped=(i+1)*h
  if(m==='fold'&&(x[0]<=-2||y[0]<=-2)){escaped=(i+1)*h;break}
 }
 return {X,Y,obs,escaped,failed}
}
function metrics(c,path){
 let {X,Y,escaped,failed}=path,h=c.dt,err=X.map((x,i)=>x[0]-Y[i][0]),dev=err.map(Math.abs),last=dev.length-1
 let start=Math.round(Math.min(...pulses(c).map(e=>e[0]))/h),end=Math.round(Math.max(...pulses(c).map(e=>e[1]))/h)
 let peak=Math.max(...dev),ip=Math.max(start,dev.indexOf(peak)),from=Math.max(end,ip),dwell=Math.ceil(c.hold/h-1e-9),full=last===Math.round(c.T/h)&&!failed&&!(c.model==='fold'&&escaped!==null)
 function back(frac){
  if(peak<1e-10||failed)return null
  let n=0
  for(let i=from;i<=last;i++){
   n=dev[i]<=peak*frac?n+1:0
   if(n>dwell)return (i-dwell-end)*h
  }
  return null
 }
 return {peak,tp:(ip-start)*h,t50:back(.5),t90:back(.1),t95:back(.05),area:dev.reduce((a,v)=>a+v,0)*h-dev[last]*h/2,
 residual:full?dev[last]:null,returned:full&&last-dwell>=end&&dev.slice(last-dwell).every(v=>v<=c.tol),
 eligible:!failed&&last>=0&&(Math.round(c.T/h)-dwell>=end),escaped,failed,full}
}
function interval(k,n){
 if(!n)return null
 let z=1.95996398454,q=k/n,d=1+z*z/n,a=(q+z*z/(2*n))/d,b=z*Math.sqrt(q*(1-q)/n+z*z/(4*n*n))/d
 return [q,Math.max(0,a-b),Math.min(1,a+b)]
}
function ensemble(c,progress=()=>{}){
 let f=schedule(c),stride=Math.round(.1/c.dt),out=[]
 for(let p of c.groups){
  let ok=0,eligible=0,fail=0,exit=0,arr=Array.from({length:c.T*10+1},()=>[]),times=[]
  for(let n=0;n<c.N;n++){
   let a=path(c,p,(c.seed+Math.imul(n,0x9e3779b9))>>>0,f),v=metrics(c,a)
   if(v.failed)fail++
   else{
    if(v.eligible){eligible++;if(v.returned)ok++}
    if(v.escaped!==null)exit++
    if(v.t90!==null)times.push(v.t90)
    for(let i=0;i<a.X.length;i+=stride)arr[i/stride].push(a.X[i][0])
   }
   if(n%8===7)progress((out.length+(n+1)/c.N)/c.groups.length)
  }
  let band=arr.map(row=>{row.sort((a,b)=>a-b);return row.length?[row[Math.floor((row.length-1)*.05)],row[Math.ceil((row.length-1)*.95)],row.length]:null})
  out.push({ok,eligible,fail,exit,ci:interval(ok,eligible),band,times})
 }
 return out
}
