let rows=[]
for(let br of [.5,1,1.6])for(let g of [1.5,2,2.4])for(let amp of [.65,.8,1,1.2]){
 let c=config('damage',[{br,g,r:.92},{br,g,r:.12}],{amp})
 rows.push([br,g,amp,...c.groups.map(p=>{
 let a=path(c,p,c.seed),v=metrics(c,a)
 return [v.peak,v.t90,a.X[200][0],a.X[240][0],a.X[320][0],a.X[600][0]].map(x=>x===null?'—':x.toFixed(2)).join(' ')
 })].join('  |  '))
}
rows.join('\n')
