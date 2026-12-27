// Standalone numerical operators. Rows are states of the Markov chain.
const Dynamics=(()=>{
 const vec=(n,f)=>Array.from({length:n},(_,i)=>f(i))
 const mat=(n,f=()=>0)=>vec(n,i=>vec(n,j=>f(i,j)))
 const eye=n=>mat(n,(i,j)=>+(i===j))
 const tr=A=>mat(A.length,(i,j)=>A[j][i])
 const mul=(A,B)=>{
  const n=A.length,M=mat(n)
  for(let i=0;i<n;i++)for(let k=0;k<n;k++)for(let j=0;j<n;j++)M[i][j]+=A[i][k]*B[k][j]
  return M
 }
 const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0)
 const sum=a=>a.reduce((s,x)=>s+x,0)
 const maxabs=a=>Math.max(...a.map(Math.abs))
 // Cyclic Jacobi rotations on a symmetric matrix, eigenvectors returned by row.
 function spectral(A){
  const n=A.length,M=A.map(r=>r.slice()),V=eye(n)
  const tol=Math.max(1e-30,maxabs(A.flat()))*2e-14
  for(let step=0;step<60;step++){
   let done=true
   for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){
    const b=M[p][q]
    if(Math.abs(b)<=tol)continue
    done=false
    let tau=(M[q][q]-M[p][p])/(2*b),t=(tau<0?-1:1)/(Math.abs(tau)+Math.hypot(1,tau))
    let c=1/Math.hypot(1,t),s=t*c
    M[p][p]-=t*b;M[q][q]+=t*b;M[p][q]=M[q][p]=0
    for(let k=0;k<n;k++){
     if(k!==p&&k!==q){
      let a=M[k][p],d=M[k][q]
      M[k][p]=M[p][k]=c*a-s*d;M[k][q]=M[q][k]=s*a+c*d
     }
     let u=V[k][p],v=V[k][q]
     V[k][p]=c*u-s*v;V[k][q]=s*u+c*v
    }
   }
   if(done)return tr(V).map((v,i)=>({lambda:M[i][i],v})).sort((a,b)=>b.lambda-a.lambda)
  }
  throw Error('Symmetric eigensolver did not converge')
 }
 function expm(J,t){
  let n=J.length,h=t,scale=0,norm=Math.max(...J.map(r=>sum(r.map(Math.abs))))
  while(norm*h>.4){h/=2;scale++}
  let E=eye(n),term=eye(n)
  for(let i=1;i<=15;i++){
   term=mul(term,J).map(r=>r.map(v=>h*v/i))
   for(let j=0;j<n;j++)for(let k=0;k<n;k++)E[j][k]+=term[j][k]
  }
  while(scale-->0)E=mul(E,E)
  return E
 }
 function linear(J,driver,sensor,T=2,n=48,target=sensor){
  const d=J.length,h=T/n,H=expm(J,h),Wc=mat(d),Wo=mat(d),series=[]
  let F=eye(d),peak=-1,at,direction,response
  for(let k=0;k<=n;k++){
   let w=h/3*(k===0||k===n?1:k%2?4:2)
   for(let i=0;i<d;i++)for(let j=0;j<d;j++){
    Wc[i][j]+=w*F[i][driver]*F[j][driver]
    Wo[i][j]+=w*F[sensor][i]*F[sensor][j]
   }
   let sv=spectral(mul(tr(F),F))[0],g=Math.sqrt(sv.lambda)
   series.push([k*h,g,F[sensor][driver]])
   if(g>peak){
    peak=g;at=k*h;direction=sv.v;response=F.map(r=>dot(r,direction))
    if(response[sensor]<0){direction=direction.map(x=>-x);response=response.map(x=>-x)}
   }
   if(k<n)F=mul(F,H)
  }
  const c=spectral(Wc),o=spectral(Wo),use=a=>a.filter(x=>x.lambda>a[0].lambda*1e-9)
  const reach=use(c),hidden=Math.sqrt(sum(c.slice(reach.length).map(x=>x.v[target]**2)))
  const energy=hidden>1e-6?null:sum(reach.map(x=>x.v[target]**2/x.lambda))
  const abscissa=spectral(mat(d,(i,j)=>(J[i][j]+J[j][i])/2))[0].lambda
  const comm=mul(J,tr(J)),back=mul(tr(J),J)
  const nonnormal=Math.hypot(...mat(d,(i,j)=>comm[i][j]-back[i][j]).flat())
  return {J,Wc,Wo,series,direction,response,peak,at,energy,hidden,abscissa,nonnormal,rc:reach.length,ro:use(o).length,
   wc:c.map(z=>z.lambda),wo:o.map(z=>z.lambda),outputEnergy:Wc[target][target]>1e-14?1/Wc[target][target]:null}
 }
 function local(c,row,driver,sensor,T){
  let x=row.values.slice(0,15),d=row.dx
  const f=y=>BioNet.rates(c,y,row.env)
  let oneSided=0
  const J=tr(x.map((z,j)=>{
   const h=1e-5*Math.max(1,Math.abs(z))
   let l=x.slice(),r=x.slice(),a,b
   l[j]-=h;r[j]+=h
   try{a=f(l)}catch{}try{b=f(r)}catch{}
   if(!a&&!b)throw Error('No feasible local difference')
   if(!a||!b)oneSided++
   return d.map((v,i)=>((b||d)[i]-(a||d)[i])/(a&&b?2*h:h))
  }))
  return {...linear(J,driver,sensor,T),oneSided,slack:row.values[25]-sum(row.demand)}
 }
 // Reflected birth-death discretization with endpoint half-volume cells.
 function chain(model,D,a=.25,b=.75,strength=1,n=40){
  const h=1/n,x=vec(n+1,i=>i/n),V=x.map(u=>strength*(model==='flat'?0:model==='ou'?.125*(u-.25)**2:4*((u-.5)**2-.0625)**2))
  const volume=x.map((_,i)=>i===0||i===n?.5:1)
  let weights=V.map((v,i)=>volume[i]*Math.exp(-v/D)),Z=sum(weights),pi=weights.map(v=>v/Z)
  const L=mat(n+1)
  for(let i=0;i<n;i++){
   const w=D/(h*h)*Math.exp((V[i]-V[i+1])/(2*D))
   L[i][i+1]=w/volume[i];L[i+1][i]=(D/(h*h))**2/w/volume[i+1]
   L[i][i]-=L[i][i+1];L[i+1][i+1]-=L[i+1][i]
  }
  const dt=.46/Math.max(...L.map((r,i)=>-r[i]))
  const P=mat(n+1,(i,j)=>+(i===j)+dt*L[i][j])
  let A=Math.round(a*n),B=Math.round(b*n)
  if(A>=B)throw Error('Use disjoint targets')
  const R=vec(n,i=>1/(pi[i]*L[i][i+1])),den=sum(R.slice(A,B))
  let mass=0,mfpt=x.map(()=>0),q=x.map((_,i)=>i<=A?0:i>=B?1:sum(R.slice(A,i))/den)
  for(let i=0;i<B;i++){mass+=pi[i];mfpt[i]=mass*R[i]}
  for(let i=B-2;i>=0;i--)mfpt[i]+=mfpt[i+1]
  const modes=spectral(mat(n+1,(i,j)=>P[i][j]*Math.sqrt(pi[i]/pi[j]))).slice(1,4).map(({lambda,v})=>{
   let phi=v.map((u,i)=>u/Math.sqrt(pi[i]))
   if(phi[0]>0)phi=phi.map(z=>-z)
   const residual=Math.hypot(...P.map((r,i)=>Math.sqrt(pi[i])*(dot(r,phi)-lambda*phi[i])))
   return {lambda,phi,residual,tau:-dt/Math.log(lambda)}
  })
  // Geometric action in 1D, normalized to sqrt(2D) noise and speed 1/D.
  let anchor=Math.round(n*.25),action=x.map(()=>0)
  for(let step of [-1,1])for(let i=anchor+step;i>=0&&i<=n;i+=step)
   action[i]=action[i-step]+Math.max(0,V[i]-V[i-step])
  const residual={
   stochastic:maxabs(P.map(r=>sum(r)-1)),stationary:maxabs(tr(P).map((r,i)=>dot(r,pi)-pi[i])),
   harmonic:maxabs(L.map(r=>dot(r,q)).slice(A+1,B)),passage:maxabs(L.map(r=>dot(r,mfpt)+1).slice(0,B))
  }
  return {model,D,strength,A,B,x,V,pi,L,P,dt,q,mfpt,modes,action,residual,neglog:pi.map((p,i)=>-Math.log(p/volume[i]*Z))}
 }
 function forecast(c,start,steps){
  let p=c.x.map((_,i)=>+(i===start)),alive=p.map((v,i)=>i<c.B?v:0),survival=[sum(alive)]
  const propagate=(a,stop)=>a.map((_,i)=>i>=stop?0:c.P[i][i]*a[i]+(i?c.P[i-1][i]*a[i-1]:0)+(i+1<a.length?c.P[i+1][i]*a[i+1]:0))
  for(let k=0;k<steps;k++){
   p=propagate(p,p.length);alive=propagate(alive,c.B);survival.push(sum(alive))
  }
  return {p,survival}
 }
 return {spectral,linear,local,expm,chain,forecast}
})()
