// The v2 network stays unchanged. Decline acts on rates, not initial stocks.
const Reserves=(()=>{
 const N=BioNet,levels=[1,.8,.6,.4],labels=['NAD⁺ salvage','NADPH replenishment','Mitochondrial capacity','All three']
 function setting(j,r){return [0,1,2].map(i=>i===j||j===3?r:1)}
 function config(res,mode='carbon',values={}){
  let c=Object.assign(N.config(mode),values)
  c.salvage=res[0];c.work[5]=res[1];c.energy=1.5*res[2]
  return c
 }
 // The four v2 slices and an extra direct-signal comparison with both insults.
 const lines=[
  ['GSH interaction','Carbonyl input','Oxidants','GSH inventory 1.6 · oxidant input 0.75'],
  ['Base interaction','OGG1 activity','Oxidized bases','PARP1 1.5 · direct signal enabled'],
  ['GSH sharing','Carbonyl input','Oxidants','Shared − split · oxidant input 1.5'],
  ['Direct signal','PARP1 activity','DNA burden','Direct − indirect · OGG1 1 · carbonyl 0.15'],
  ['Signal under co-stress','PARP1 activity','DNA burden','Direct − indirect · OGG1 1 · carbonyl 2']
 ]
 function scenario(res,line,x){
  if(line===0)return config(res,'carbon',{carbon:x,pool:1.6})
  if(line===1)return config(res,'dna',{ogg:x,parp:1.5})
  if(line===2)return config(res,'carbon',{carbon:x,oxid:1.5})
  return config(res,'dna',{ogg:1,parp:x,carbon:line===3?.15:2})
 }
 function contrast(res,line,x,run){
  const c=scenario(res,line,x),k=[1,6,1,28,28][line],v=q=>run(q).auc[k]
  if(line>1)return v(c)-v(N.compare(c))
  const [X,Y,y0]=line?['ogg','parp',0]:['carbon','pool',.2]
  return (v(c)-v({...c,[Y]:y0}))-(v({...c,[X]:0})-v({...c,[X]:0,[Y]:y0}))
 }
 function scan(res,run,range=12,depth=8,xmax=3){
  return lines.map((_,line)=>{
   const fn=x=>contrast(res,line,x,run)
   const points=Array.from({length:range+1},(_,i)=>[xmax*i/range,fn(xmax*i/range)])
   const roots=[]
   let prev
   for(let [x,f] of points){
    if(Math.abs(f)<1e-9)continue
    if(prev&&prev[1]*f<0){
     let [lo,a]=prev,hi=x,b=f
     for(let h=0;h<depth;h++){
      let mid=(lo+hi)/2,m=fn(mid)
      if(m*a>0){lo=mid;a=m}else{hi=mid;b=m}
     }
     roots.push({lo,hi,a,b})
    }
    prev=[x,f]
   }
   return {points,roots}
  })
 }
 function joint(res,carbon,dna,run){
  // All four corners share fixed oxidant exposure, BER, OGG1 and PARP1.
  return [[0,0],[carbon,0],[0,dna],[carbon,dna]].map(([a,b])=>run(config(res,'dna',{carbon:a,dna:b,parp:1.5})))
 }
 const effect=(arr,read)=>(read(arr[3])-read(arr[1]))-(read(arr[2])-read(arr[0]))
 return {levels,labels,lines,setting,config,scenario,contrast,scan,joint,effect}
})()
