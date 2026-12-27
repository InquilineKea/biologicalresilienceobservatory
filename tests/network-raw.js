// Replay both full grids for compact archival of the integrated state at every step.
const N=BioNet,records=[]
for(const mode of ['carbon','dna']){
 const [X,Y]=N.axes[mode]
 for(let j=0;j<7;j++)for(let i=0;i<7;i++){
  let c={...N.config(mode),[X]:i/2,[Y]:j/2}
  for(let [id,cfg] of [c,N.compare(c)].entries()){
   let r=N.simulate(cfg)
   records.push({mode,i,j,scenario:'ab'[id],states:r.frames.map(f=>f.values.slice(0,15))})
  }
 }
}
JSON.stringify(records)
