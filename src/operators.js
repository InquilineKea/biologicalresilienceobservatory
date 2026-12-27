function jacobian(m,p,x,t){
 const idx=active(m,p),f=models[m].drift
 return idx.map(i=>idx.map(j=>{
  let u=x.slice(),v=x.slice(),h=1e-5*Math.max(1,Math.abs(x[j]))
  u[j]+=h;v[j]-=h
  return (f(u,p,0,t)[i]-f(v,p,0,t)[i])/(2*h)
 }))
}
function multiply(A,B){return A.map(r=>B[0].map((_,j)=>r.reduce((s,a,i)=>s+a*B[i][j],0)))}
function trace(A){return A.reduce((s,r,i)=>s+r[i],0)}
// For at most five active coordinates. Faddeev–LeVerrier followed by
// simultaneous complex root iteration. Return no spectrum on non-convergence.
function eigen(A){
 let n=A.length,scale=Math.max(1,...A.flat().map(Math.abs))
 if(A.every((r,i)=>r.slice(0,i).every(x=>x===0)))return A.map((r,i)=>[r[i],0]).sort((a,b)=>b[0]-a[0])
 let M=A.map(r=>r.map(x=>x/scale)),B=M,coeff=[]
 for(let k=1;k<=n;k++){
  let c=-trace(B)/k
  coeff.push(c)
  B=multiply(M,B.map((r,i)=>r.map((v,j)=>i===j?v+c:v)))
 }
 let roots=M.map((_,i)=>[1.4*Math.cos(6.283185307*(i+.17)/n),1.4*Math.sin(6.283185307*(i+.17)/n)])
 for(let iter=0;iter<160;iter++){
  let delta=0
  roots=roots.map(([x,y],i)=>{
   let a=1,b=0,c=1,d=0
   for(let j=0;j<n;j++){
    ;[a,b]=[a*x-b*y+coeff[j],a*y+b*x]
    if(i!==j){
     let u=x-roots[j][0],v=y-roots[j][1]
     ;[c,d]=[c*u-d*v,c*v+d*u]
    }
   }
   let denom=c*c+d*d,dx=(a*c+b*d)/denom,dy=(b*c-a*d)/denom
   delta=Math.max(delta,Math.abs(dx),Math.abs(dy))
   return [x-dx,y-dy]
  })
  if(delta<1e-11)return roots.map(([x,y])=>[x*scale,Math.abs(y)<1e-9?0:y*scale]).sort((a,b)=>b[0]-a[0])
 }
 return null
}
function diagnostics(m,p,x,t){
 let J=jacobian(m,p,x,t),l=eigen(J),d=models[m].drift(x,p,0,t)
 let eq=Math.hypot(...d)<1e-7&&!(p.ramp||p.drift||p.loss)
 return {J,l,tau:eq&&l&&l[0][0]<0?-1/l[0][0]:null}
}
function propagator(p,t){
 let a=Math.exp(-p.k*t),b=Math.exp(-p.k2*t)
 return [a,p.shear*(p.k===p.k2?t*a:(b-a)/(p.k-p.k2)),b]
}
function amplification(p,T){
 let peak=1,time=0
 for(let i=0;i<=1000;i++){
  let t=T*i/1000,[a,b,d]=propagator(p,t),q=a*a+b*b+d*d
  let g=Math.sqrt((q+Math.sqrt(Math.max(0,q*q-4*a*a*d*d)))/2)
  if(g>peak){peak=g;time=t}
 }
 return {peak,time}
}
function gramian(p,T,n=800){
 // Single driver input and response-only observation.
 let Wc=[0,0,0],Wo=[0,0,0]
 for(let i=0;i<n;i++){
  let [a,b,d]=propagator(p,T*(i+.5)/n)
  ;[b*b,b*d,d*d].forEach((v,j)=>Wc[j]+=v*T/n)
  ;[a*a,a*b,b*b].forEach((v,j)=>Wo[j]+=v*T/n)
 }
 return {Wc,Wo}
}
function refinement(c,p){
 let run=h=>{let b={...c,dt:h};return path(b,{...p,sigma:0},b.seed)}
 let a=run(c.dt),b=run(c.dt/2)
 if(a.failed||b.failed||a.X.length*2-1!==b.X.length||a.X.length!==Math.round(c.T/c.dt)+1)return null
 return Math.max(...a.X.map((x,i)=>Math.abs(x[0]-b.X[2*i][0])))
}
