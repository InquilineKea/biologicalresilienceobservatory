// Controls are configurations, not cached outcomes. Recompute on each load.
function networkControl(mode,condition){
 const c=BioNet.config(mode),carbon=mode==='carbon'
 if(carbon){c.carbon=1;c.oxid=1}
 else {c.ogg=1;c.parp=condition===0?1:1.5}
 if(condition===2){
  c.cost=.1;c.energy=3
  if(carbon){c.edges.adduct=0;c.edges.adaptation=0}
 }
 if(carbon&&condition===1){c.carbon=2.5;c.oxid=1.5}
 return c
}
