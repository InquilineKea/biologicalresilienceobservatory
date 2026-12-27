const R=Reserves,records=[]
function screen(j,r){
 let res=R.setting(j,r),cache=new Map()
 function run(c){
  let key=JSON.stringify([c.mode,c.carbon,c.oxid,c.dna,c.pool,c.ogg,c.parp,c.segregated,c.edges.direct])
  if(!cache.has(key)){
   const {frames,...record}=BioNet.simulate(c,false)
   cache.set(key,record)
  }
  return cache.get(key)
 }
 const scans=R.scan(res,run)
 let grid=[]
 for(let i=0;i<=6;i++)for(let k=0;k<=6;k++){
  const carbon=i/2,dna=k*.4,paths=R.joint(res,carbon,dna,run)
  grid.push({carbon,dna,interaction:BioNet.names.map((_,a)=>R.effect(paths,p=>p.auc[a])),both:paths[3].auc})
 }
 const joint=R.joint(res,2,1.1,run)
 const record={j,r,res,scans,grid,joint,raw:[...cache].map(([key,value])=>[JSON.parse(key),value])}
 records.push(record)
}
screen(3,1)
for(let j=0;j<4;j++)for(const r of R.levels.slice(1))screen(j,r)
JSON.stringify(records)
