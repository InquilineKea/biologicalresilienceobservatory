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
 const scans=R.scan(res,run,8,8,.25)
 const record={j,r,res,scans,raw:[...cache].map(([key,value])=>[JSON.parse(key),value])}
 records.push(record)
}
screen(3,1)
for(let j=0;j<4;j++)for(const r of R.levels.slice(1))screen(j,r)
JSON.stringify(records)
