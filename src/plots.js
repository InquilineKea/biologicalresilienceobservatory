const css=k=>getComputedStyle(document.body).getPropertyValue('--'+k).trim()
const color=i=>css(ids[i].toLowerCase())
const clip=(x,a,b)=>Math.min(b,Math.max(a,x))
function canvas(id){
 let el=$(id),w=el.clientWidth,h=el.clientHeight,s=Math.min(2.5,Math.max(2,devicePixelRatio))
 if(el.width!==Math.round(w*s)||el.height!==Math.round(h*s)){el.width=Math.round(w*s);el.height=Math.round(h*s)}
 let g=el.getContext('2d')
 g.setTransform(s,0,0,s,0,0);g.clearRect(0,0,w,h)
 return {g,w,h}
}
function stroke(g,pts,c,size=1,dash=[],fill=null){
 g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
 if(fill){g.fillStyle=fill;g.fill()}
 if(c){g.lineWidth=size;g.strokeStyle=c;g.setLineDash(dash);g.stroke();g.setLineDash([])}
}
function word(g,s,x,y,c=css('dim'),align='center',size=11,weight=400){
 g.font=weight+' '+size+'px -apple-system,BlinkMacSystemFont,Arial,sans-serif'
 g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y)
}
function orb(g,x,y,c,r=5){
 g.save();g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.shadowBlur=r*2.6;g.shadowColor=c;g.fillStyle=c;g.fill()
 g.shadowBlur=0;g.lineWidth=1.4;g.strokeStyle='white';g.stroke();g.restore()
}
function marker(g,x,y,j,w,h){
 let c=color(j),off=j===1?1:j===2?0:-1,tx=clip(x+off*22,14,w-14),ty=clip(y+(j===2?27:-27),12,h-12)
 stroke(g,[[x,y],[tx,ty]],c,1)
 orb(g,x,y,c,6)
 g.beginPath();g.roundRect(tx-10,ty-10,20,20,5);g.fillStyle=c;g.fill()
 word(g,ids[j],tx,ty+.5,document.body.classList.contains('light')?'white':'#04172a','center',12,700)
}
function extent(v,margin=.09){
 let a=Math.min(...v),b=Math.max(...v),d=(b-a||1)*margin
 return [a-d,b+d]
}
const tick=x=>Math.abs(x)<1e-7?'0':Number(x.toPrecision(3)).toString()
function axes(g,w,h,xs,ys,nx=6,ny=4,pad=24){
 let L=46,R=w-15,T=14,B=h-pad,X=x=>L+(x-xs[0])/(xs[1]-xs[0])*(R-L),Y=y=>B-(y-ys[0])/(ys[1]-ys[0])*(B-T)
 let grid=css('grid'),dim=css('dim')
 for(let i=0;i<=ny;i++){
  let v=ys[0]+(ys[1]-ys[0])*i/ny,y=Y(v)
  word(g,tick(v),L-9,y,dim,'right',10.5);stroke(g,[[L,y],[R,y]],grid)
 }
 for(let i=0;i<=nx;i++){
  let v=xs[0]+(xs[1]-xs[0])*i/nx,x=X(v)
  word(g,tick(v),x,B+15,dim,'center',10.5);stroke(g,[[x,T],[x,B]],grid,.7,[3,4])
 }
 return {X,Y,L,R,T,B}
}
let timelineBox
function drawTrace(){
 let {g,w,h}=canvas('trace'),k=$('variable').value
 const values=r=>r.X.map((row,i)=>k==='ref'?r.Y[i][0]:k==='diff'?row[0]-r.Y[i][0]:k==='sensor'?r.obs[i]:row[+k])
 let series=runs.map(values),all=series.flat(),bands=k==='0'&&summary
 if(bands)for(let b of bands)for(let a of b.band)if(a)all.push(a[0],a[1])
 let lo=Math.min(0,...all),hi=Math.max(0,...all),step=10**Math.floor(Math.log10((hi-lo||1)/4))
 let delta=Math.ceil((hi-lo||1)/4/step*2)*step/2
 let ys=[Math.floor(lo/delta)*delta,Math.ceil(hi/delta)*delta||delta]
 if(ys[1]===ys[0])ys[1]+=delta
 const {X,Y,L,R,T,B}=timelineBox=axes(g,w,h,[0,C.T],ys,w<450?4:6,Math.min(6,Math.round((ys[1]-ys[0])/delta)))
 for(let [s,f] of pulses(C)){
  g.fillStyle=css('c')+'24';g.fillRect(X(s),T,X(f)-X(s),B-T)
  stroke(g,[[X(s),B],[X(s),T],[X(f),T],[X(f),B]],css('c')+'aa',1,[3,3])
 }
 series.forEach((a,j)=>{
  let c=color(j)
  if(bands){
   let band=bands[j].band.filter(Boolean)
   stroke(g,band.map((r,i)=>[X(i*.1),Y(r[0])]).concat(band.map((r,i)=>[X(i*.1),Y(r[1])]).reverse()),null,0,[],c+'20')
  }
  let pts=a.map((v,i)=>[X(i*C.dt),Y(v)])
  stroke(g,pts,c,1.9,j===1?[6,2]:[])
 })
 let x=X(index*C.dt)
 stroke(g,[[x,T-3],[x,B]],css('text')+'99',1.1,[3,3])
 series.forEach((a,j)=>{if(index<a.length)orb(g,x,Y(a[index]),color(j),3.8)})
}
let az=.26,tilt=.42
function mesh(g,w,h){
 const p=C.groups[0],state=current(0),t=C.dt*index
 let maxX=Math.max(1.45,...runs.flatMap(r=>r.X.map(a=>a[0]*1.06)))
 const f=(x,r)=>models.damage.drift([x,state[1],r,state[3],state[4]],p,0,t)[0]
 const z=(x,r)=>Math.log1p((f(x,r)/.1)**2)
 let N=80,M=52,grid=[],top=0
 for(let j=0;j<=M;j++){
  let row=[]
  for(let i=0;i<=N;i++){let a=z(i/N*maxX,j/M);row.push(a);top=Math.max(a,top)}
  grid.push(row)
 }
 top=top||1
 let project=(u,v,q)=>[(w*.87)*((1-az)*u+az*v)+w*.062,h*(.71+.14*u-tilt*v-.46*q)]
 let a=1,b=0
 grid.forEach((r,j)=>r.forEach((q,i)=>{
  let y=project(i/N,j/M,q/top)[1]/h;a=Math.min(a,y);b=Math.max(b,y)
 }))
 let point=(u,v,q)=>{
  let [x,y]=project(u,v,q)
  return [x,22+(y/h-a)/(b-a)*(h-63)]
 }
 let floor=(u,v)=>point(u,v,0)
 const light=document.body.classList.contains('light'),dim=css('dim'),edges=css('edge')
 for(let i=0;i<=16;i++){
  stroke(g,[floor(0,i/16),floor(1,i/16)],edges,.6)
  stroke(g,[floor(i/16,0),floor(i/16,1)],edges,.6)
 }
 for(let i=0;i<4;i++){
  let f=i/4
  stroke(g,[point(0,0,f),point(0,1,f),point(1,1,f)],edges+'90',.7,[3,5])
 }
 const palette=[[17,34,82],[33,65,151],[41,108,194],[31,167,201],[64,212,194],[178,246,210]]
 function ramp(x){
  let u=clip(x,0,.999)*5,k=Math.floor(u)
  return 'rgb('+palette[k].map((v,i)=>Math.round(v+(palette[k+1][i]-v)*(u-k))).join(',')+')'
 }
 const pts=grid.map((r,j)=>r.map((q,i)=>point(i/N,j/M,q/top)))
 for(let j=M;j>0;j--){
  for(let i=0;i<N;i++){
   let quad=[pts[j][i],pts[j][i+1],pts[j-1][i+1],pts[j-1][i],pts[j][i]]
   let q=(grid[j][i]+grid[j-1][i+1])/2/top,paint=ramp(q**.85)
   stroke(g,quad,paint,.85,[],paint)
   if(j%2===0)stroke(g,quad.slice(0,2),'#c0fff685',.66)
   if(i%2===0)stroke(g,quad.slice(1,3),'#b1f2ff70',.57)
  }
 }
 stroke(g,pts[0],'#7de8f4',1.1)
 for(let i=0;i<=4;i++){
  let [x,y]=floor(i/4,0)
  word(g,tick(maxX*i/4),x,y+13,dim,'center',10)
  let [u,v]=floor(1,i/4)
  if(i)word(g,i/4,u+8,v+5,dim,'left',10)
 }
 let [x0,y0]=floor(.5,0),[x1,y1]=floor(1,.56)
 function axis(x,y,str,a){g.save();g.translate(x,y);g.rotate(a);word(g,str,0,0,dim,'center',11.5,500);g.restore()}
 axis(x0,y0+29,'Dysfunction  x',Math.atan2(floor(1,0)[1]-floor(0,0)[1],floor(1,0)[0]-floor(0,0)[0]))
 axis(x1+36,y1+12,'Reserve  r',Math.atan2(floor(1,1)[1]-floor(1,0)[1],floor(1,1)[0]-floor(1,0)[0]))
 let bar=g.createLinearGradient(0,17,0,92)
 palette.forEach((_,i)=>bar.addColorStop(i/5,ramp(1-i/5)))
 g.fillStyle=bar;g.fillRect(3,17,5,75)
 word(g,tick(.1*Math.sqrt(Math.expm1(top))),14,21,dim,'left',10)
 word(g,'0',14,89,dim,'left',10)
 runs.forEach((run,j)=>{
  let c=color(j),pt=([x,d,r])=>point(x/maxX,r,z(x,r)/top)
  let line=run.X.slice(0,index+1).map(pt)
  stroke(g,line,'#02152bab',4.4);stroke(g,line,c,2.5,j===1?[6,2]:[])
  let [x,y]=line.at(-1)
  if(index<run.X.length)marker(g,x,y,j,w,h)
 })
}
function drawLand(){
 let {g,w,h}=canvas('land'),m=C.model,t=index*C.dt,M=models[m],k=$('dim').value
 if(view==='surface'&&m==='damage')return mesh(g,w,h)
 let xs,ys,lines=[],pins=[],xname=M.vars[0],yname
 if(view==='surface'){
  let range=runs.flatMap(r=>r.X.map(v=>v[0]))
  xs=extent([...range,...(m==='fold'?[-1.2,1.2]:m==='ou'?[-1,1]:[0,1])],.13)
  let pv=(p,x)=>potential(m,p,x,t)
  let curves=C.groups.map(p=>Array.from({length:301},(_,i)=>{let x=xs[0]+i*(xs[1]-xs[0])/300;return [x,pv(p,x)]}))
  ys=extent(curves.flat().map(v=>v[1]),.12);yname='Potential V(x)'
  C.groups.forEach((p,j)=>{
   let u=p.mu-p.ramp*t
   let roots=m==='fold'?(u>0?[-Math.sqrt(u),Math.sqrt(u)]:[]):m==='ou'?[p.set+p.drift*t]:[0,p.theta,1]
   roots.forEach(x=>pins.push([x,pv(p,x),j,m==='fold'?x<0:x===p.theta]))
   lines.push(curves[j])
  })
 }else{
  lines=runs.map((r,j)=>r.X.map((v,i)=>[v[0],k==='drift'?M.drift(v,C.groups[j],0,i*C.dt)[0]:v[+k]]))
  xs=extent(lines.flat().map(v=>v[0]));ys=extent(lines.flat().map(v=>v[1]))
  yname=k==='drift'?'Unforced drift':M.vars[+k]
 }
 let {X,Y}=axes(g,w,h,xs,ys,5,5,42)
 word(g,yname,46,6,css('dim'),'left');word(g,xname,w/2,h-6)
 lines.forEach((line,j)=>{
  let c=color(j),pt=([x,y])=>[X(x),Y(y)],points=line.map(pt)
  stroke(g,points,view==='surface'?c:c+'50',2,j===1?[7,4]:[])
  if(view!=='surface')stroke(g,points.slice(0,index+1),c,2)
  let x=current(j)[0],y=view==='surface'?potential(m,C.groups[j],x,t):line[Math.min(index,line.length-1)][1]
  if(index<runs[j].X.length)marker(g,X(x),Y(y),j,w,h)
 })
 pins.forEach(([x,y,j,u])=>orb(g,X(x),Y(y),u?css('c'):color(j),3.5))
}
