;(()=>{
 const D=Design,S=StateFilter,C=Cohort
 let checks=[]
 function check(q,n){if(!q)throw Error(n);checks.push(n)}
 const exact=S.demo({nonlinear:0,irregular:0,gap:1,delay:0,missing:0,N:4096})
 for(let j=1;j<=4;j++){
  const err=Math.max(...exact.estimates[0].series.map((v,k)=>Math.abs(v.m-exact.estimates[j].series[k].m)))
  check(err<(j<3?1e-9:.07),'linear filter '+j+' error '+err)
 }
 let standard=S.demo(),empty=S.demo({missing:1}),sparse=S.demo({delay:3,gap:3,batch:.25,confound:.2})
 let profile=D.design(),fit=D.fit(profile,undefined,true),measured=D.fit(profile)
 check(fit.best.chi<1e-10&&Math.abs(fit.best.u-.55)<1e-6&&Math.abs(fit.best.v-.85)<1e-6,'known parameters')
 check(Math.abs(C.sum(measured.cells.map(q=>q.mass))-1)<1e-9,'posterior mass')
 check(D.design({begin:0,span:0}).info.rank===0,'identical initial observations')
 let designs=[]
 for(let criterion=0;criterion<4;criterion++)for(let stress=0;stress<5;stress++){
  const plan=D.design({criterion,stress})
  check(plan.left>=0&&C.sum(plan.selected.map(q=>q.cost))+plan.left===plan.o.budget,'affordable '+criterion+' '+stress)
  check(new Set(plan.selected.map(q=>q.j+'-'+q.t)).size===plan.selected.length,'distinct draws '+criterion+' '+stress)
  designs.push(plan)
 }
 let pop=Population.generate({none:C.fixed(C.neutral),static:C.fixed(C.mix)},'none',0,4,[.55,1.25],8,10)
 check(pop.out.none.series.every(q=>q.selected===null||Math.abs(q.selected-pop.out.none.series[0].mean-q.selection-q.within)<1e-10),'selection identity')
 return JSON.stringify({checks,standard,empty,sparse,exact,profile,fit,measured,designs,pop})
})()
