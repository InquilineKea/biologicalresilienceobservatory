let sweep=[]
for(let br of [.5,1,1.2,1.6])for(let g of [1.5,2,2.32,2.4])for(let amp of [.65,.8,.9,1,1.2]){
 let c=config('damage',[.92,.12].map(r=>({br,g,r,sigma:.1})),{amp})
 let runs=c.groups.map(p=>{
  let run=path(c,p,c.seed)
  return {metrics:metrics(c,run),X:run.X,Y:run.Y}
 })
 sweep.push({configuration:c,runs})
}
JSON.stringify(sweep)
