const N=BioNet,records=[]
for(let j=0;j<7;j++)for(let i=0;i<7;i++){
 const c={...N.config('carbon'),carbon:i/2,pool:.2+j*(3-.2)/6}
 for(let [id,cfg] of [c,N.compare(c)].entries()){
  const r=N.simulate(cfg)
  records.push({i,j,scenario:'ab'[id],states:r.frames.map(f=>f.values.slice(0,15))})
 }
}
JSON.stringify(records)
