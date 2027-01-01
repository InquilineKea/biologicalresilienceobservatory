// Shares the analysis workspace's visual primitives.
 const C5=Cohort,A5=cohortAtlas,PP=Population,S5=StateFilter,D5=Design
 const pages5={trial:'Policy comparison',replay:'Decision replay',population:'Virtual populations',filters:'State inference',design:'Experimental design'}
 const params5={group5:4,compare5:'clock',policy5:'adaptive',case5:0,person5:0,rep5:0,noise5:1,delay5:1,gap5:1,loss5:.15,fees5:0,panel5:7,
  size5:32,threshold5:10,family5:0,points5:'.65, .95, 1.35',start5:700000,method5:1,nonlin5:1,sd5:.18,irreg5:1,batch5:0,confound5:0,sensor5:2,seed5:817,
  demand5:0,marker5:-1,begin5:3,freq5:2,span5:12,amount5:8,goal5:0,hyp5:2,err5:1,answer5:0}
 Object.assign(s,params5)
 const info5={
  trial:'Four groups contain 96 new organisms each, with two matched stress histories per organism. Capacity additions total 0.30 in every active block. Each arm has a work limit of 7.252. Training used separate subjects. The primary score averages relative area reductions for DNA, carbonyls, oxidants and protein damage. Paired percentile intervals resample whole organisms within each stratum. The lower-reserve group was absent from training.',
  replay:'The six decisions are four time units apart. The fitted rule can use only a current or peak reading delivered by the decision time. A missing reading falls back to the last available one and eventually to a fixed action when the sensor has never reported. The meter variant can also observe cumulative work expenditure at decision time. None of these policies receives individual parameters, future insults or untreated paths.',
  population:'Positive correlated multipliers alter baseline damage, rate constants, reserve, pulse amplitude, noise, inflammatory coupling, adaptation timescale and gain. Threshold crossing is the first integer-time sample with combined burden at least the selected threshold. Persistence requires all four final observations above it. Each curve uses two replicates per subject. Return is first passage to 110% of the sampled pre-repeat level or below, after the second pulse. Non-returns are censored.',
  filters:'A separate scalar reserve benchmark has a known synthetic truth. Gaussian process and sensor errors drive the baseline model. Irregular sampling omits whole visits. Missingness hides individual readings. Delayed updates use only reports that have arrived. Batch and confounder are unknown to all five filters. The band is a normal approximation from estimated moments. The controllers in Policy comparison use direct readings, not these filters.',
  design:'The two unknowns are mitochondrial supply and downstream BER capacity. Sensitivities use central differences on the 15-state model. The design assumes independent Gaussian measurement errors. Greedy choices use incremental information per credit, conditional on previous selections. Parameter intervals integrate a discrete Gaussian prior over a 17 × 17 grid. The twin test separately minimizes sample count for equal-prior model discrimination under the cost ceiling.'
 }
 const T5=PP.titles, policyNames5=['adaptive','joint','meter','clock','static','resource','enzyme','thirds','mito','guard','mix','none']
 const title5=k=>T5[k]||k,options5=l=>choices(l,title5),fivePct=n=>n==null?'—':f(n*100,1)+'%',p5=v=>v==null?'—':plus(v)+'%',ci5=q=>'['+f(q[1],2)+', '+f(q[2],2)+']'
 const condition5=()=>select('case5','Exposure group',C5.arms)
 const choosePlan5=()=>select('policy5','Allocation policy',options5(['adaptive','joint','meter']))
 const loss5=()=>select('loss5','Missing readings',choices([0,.15,.35,.60,1],percent))
 const interval5=()=>select('gap5','Sample every',choices([1,2,3,4,6],x=>x+' units'))+select('delay5','Report lag',choices([0,1,2,3,5]))
 const palette5=(v)=>v<0?'b':'a'
 function forest5(rows){
  const edge=Math.max(.01,...rows.flatMap(([n,r])=>[Math.abs(r[1]),Math.abs(r[2])]))*1.08
  const x=v=>50+v*50/edge
  return rows.map(([n,q])=>`<div class="frow5"><span>${n}</span><div><i style="left:${x(q[1])}%;width:${x(q[2])-x(q[1])}%;background:var(--${palette5(q[0])})"></i><b style="left:${x(q[0])}%;background:var(--${palette5(q[0])})"></b></div><strong>${plus(q[0])}</strong></div>`).join('')+note('Paired gain in percentage points. The center marks zero. Lines show 95% bootstrap intervals.')
 }
 function trial5(){

  const group=A5.groups[s.group5],k=s.policy5,key=k+'-'+s.compare5,ref=group.rows[s.compare5],a=group.rows[k],dif=group.contrasts[key]
  const all=A5.groups.slice(0,4),comparators=['clock','static','resource','enzyme','mito','mix','none']
  record={...group,rules:A5.rules,settings:A5.settings,configs:A5.configs,groups:all.map(g=>[g.name,g.contrasts[key]])}
  let comparison=bar(select('group5','Held-out populations',A5.groups.map(g=>g.name))+select('policy5','Controller',options5(['adaptive','meter','joint']))+select('compare5','Compare against',options5(comparators)))
  const rows=policyNames5.map(n=>[n,group.rows[n]]).sort((u,v)=>v[1].auc_pct-u[1].auc_pct)
  const label=title5(k)
  const table=tab(['Strategy','Area ↓','Final ↓','Final sum','Work','Depleted','All 8 pass','Ever ≥ 10','Persistent'],rows.map(([n,v])=>[title5(n),p5(v.auc_pct),p5(v.terminal_pct),f(v.sum_end),f(v.work),fivePct(v.exhausted),fivePct(v.no_worsening),fivePct(v.ever_10),fivePct(v.persistent_10)]))
  return comparison+stats(stat(label,p5(a.auc_pct),'Cumulative burden saved')+stat(title5(s.compare5),p5(ref.auc_pct),'Same subjects and pulses')+stat('Paired difference',plus(dif[0])+' pp','95% interval '+ci5(dif))+stat('Individual wins',dif[3]+' / '+group.n,(group.n-dif[3]-dif[4])+' ties · two repeats each'))+
   note('Synthetic benchmark · fixed 0.30 capacity increment · 7.252 work units per run. Positive scores mean lower burden relative to untreated. Each estimate averages repeated episodes within an organism. <a href="#cohorts/replay">Follow an individual →</a>')+
   deck(card('Where does feedback help?',forest5(all.map(g=>[g.name,g.contrasts[key]]))+note('Four separate groups against '+title5(s.compare5)+'. The last has lower reserves and later pulses than the training groups.'))+
   card('What changes under the same budget?',tab(['Plan','DNA ↓','Carbonyls ↓','Oxidants ↓','Protein ↓'],[k,s.compare5,'guard'].map(n=>[title5(n),...['dna_pct','carbonyl_pct','oxidant_pct','protein_pct'].map(j=>p5(group.rows[n][j]))]))+note('Components are normalized separately. Without normalization the total area reductions are '+p5(a.raw_area_pct)+' and '+p5(ref.raw_area_pct)+', respectively.')))+
   card('All policies · '+group.name,table+note('Final gives equal weight to each component’s percentage reduction at time 24. Small reference values can amplify changes. Final sum adds the four levels in model units, where lower is better. The eight checks require no increase in any component area or final level. Depleted means no work left by 24. The impairment threshold is an unweighted damage sum ≥ 10 at an integer time. Persistent requires all four final samples.'))+
   deck(card('Is sensing worth its cost?',forest5((k==='adaptive'?[['Sensors vs time only','adaptive-clock'],['Noisy vs shuffled','adaptive-shuffled'],['Sparse vs time only','sparse-clock'],['Clean vs time only','clean-clock'],['Small fees vs time only','light-clockLight'],['Large fees vs time only','heavy-clockHeavy']]:k==='meter'?[['Meter vs time only','meter-clock'],['Meter vs biomarkers','meter-adaptive'],['Meter vs mito only','meter-mito'],['Small fees vs time only','meterLight-clockLight'],['Large fees vs time only','meterHeavy-clockHeavy']]:[['Combined vs time only','joint-clock'],['Combined vs meter','joint-meter'],['Combined vs biomarkers','joint-adaptive'],['Small fees vs time only','jointLight-clockLight'],['Large fees vs time only','jointHeavy-clockHeavy']]).map(([n,t])=>[n,group.contrasts[t]]))+note('Small / large fees charge 0.005 / 0.025 per decision and 0.01 / 0.05 for a complete switch. Time-only pays switching costs.'))+
   card('Fixed plans selected in training',tab(['Search space','Selected targets'],['static','resource','enzyme'].map(n=>[title5(n),C5.label(A5.rules[n][0].w)]))+note('One common fixed plan per search space. The screen covers 715 quarter-share allocations plus equal thirds. No test organism selects its own comparator.')))+
   deck(card('Does the ranking survive retraining?',(()=>{
    const e=A5.extra;if(!e)return note('Not available in this build.')
    const r=e.retraining,b=e.budget
    const rows=Object.entries(r.comparisons).map(([k,v])=>[k.replace(' over ',' over '),v.wins+' of '+v.of,plus(v.mean)+' pp',plus(v.min)+' to '+plus(v.max)+' pp'])
    return tab(['Comparison','Training sets won','Mean difference','Range'],rows)
     +note('Every rule set was trained again on '+r.runs+' independent training cohorts and scored on one common held-out set. The ordering holds; the size of the gap does not. Feedback beats the clock on every training set, but reading biomarkers rather than the meter loses on three of sixteen.')
     +tab(['Strategy','Shared budget','Its own budget'],Object.keys(b.sharedCap).map(n=>[title5(n),p5(b.sharedCap[n]),p5(b.ownCap[n])]))
     +note('The published ranking rests on one shared work budget. Demand across the held-out organisms averages '+f(b.demand.mean)+' units against a cap of 7.252, and '
      +Math.round(100*b.demand.shareAboveSharedCap)+'% of them want more than the cap allows, so the budget is the binding constraint. Give each organism its own budget, scaled to keep the same mean, and the meter falls behind the clock: '
      +p5(b.ownCap.meter)+' against '+p5(b.ownCap.clock)+'. Much of the meter\u2019s advantage is spending other organisms\u2019 unused allowance, not better timing.')
     +tab(['Horizon','Best strategy','Its score','Meter','Clock'],Object.entries(b.horizons).map(([t,v])=>{
      const best=Object.keys(v).sort((x,y)=>v[y]-v[x])[0]
      return [t+' units',title5(best),p5(v[best]),p5(v.meter),p5(v.clock)]}))
     +note('The winner also depends on how long the run lasts. Over 12 units the mitochondrial plan wins, over 24 the meter, over 48 the clock. The published benchmark reports 24 only.')
   })()))+
      card('Paired results by exposure',tab(['Cohort',label,title5(s.compare5),'Difference','95% interval','Wins','Ties'],all.map(g=>{let q=g.contrasts[key];return [g.name,p5(g.rows[k].auc_pct),p5(g.rows[s.compare5].auc_pct),plus(q[0]),ci5(q),q[3],g.n-q[3]-q[4]]})))
 }
 function replay5(){
  const id=200000+1000*s.case5+s.person5,p=C5.subject(id,s.case5,s.person5%4),e=C5.episode(p,id*10+s.rep5)
  const opts={...C5.defaults,noise:s.noise5,missing:s.loss5,delay:s.delay5,cadence:s.gap5,panels:s.panel5,overhead:[0,.005,.025][s.fees5],switchCost:[0,.01,.05][s.fees5],meter:s.policy5!=='adaptive'}
  const rules=A5.rules[s.policy5],a=C5.simulate(e,rules,opts,true),b=C5.simulate(e,A5.rules.clock,{switchCost:opts.switchCost},true),r=C5.simulate(e,A5.rules.none,{},true),z=C5.simulate(e,A5.rules.static,{},true)
  const pts=[a,b,z,r],tags=[title5(s.policy5),'Time only','Fixed','Untreated'],score=pts.map(x=>C5.scores(x,r))
  const marks=[e.start,e.start+2,e.repeat,e.repeat+2]
  record={id,e,rules,opts,pts,tags,score}
  return bar(choosePlan5()+condition5()+select('person5','Individual',choices(Array.from({length:96},(_,i)=>i),i=>'Subject '+(i+1)))+select('rep5','Exposure repeat',['First','Second']))+
   bar(select('panel5','Available sensors',[[7,'All three'],[1,'Carbonyl'],[2,'DNA'],[4,'Protein'],[0,'None']])+select('noise5','Noise scale',choices([0,.5,1,2,3]))+interval5()+loss5()+select('fees5','Fees',['None','Small','Large']))+
   stats(stat('Cumulative ↓',p5(score[0][0]),'Against untreated')+stat('Final ↓',p5(score[0][1]),'Against untreated')+stat('Switches',a.switches,'Work + fees '+f(a.work+a.spent))+stat('Pulse onsets',e.start+' / '+e.repeat,'Subject '+id))+
   deck(card('Damage through time',plot(pts.map((q,i)=>[tags[i],point(q.path)]),{markers:marks,unit:'Time → unweighted damage'}))+
    card('Work through time',plot(pts.map((q,i)=>[tags[i],q.states.map((x,j)=>[j,x[15]])]),{markers:marks,unit:'Time → paid network work'})))+
   card('What the controller could see',tab(['Time','Last carbonyl','Last DNA','Last protein','Decision rule','Reading','Allocation'],rules.map((q,j)=>[4*j,...a.Z[j].slice(0,3).map(v=>f(v)),q.left?C5.features[q.j]+' ≤ '+f(q.cut):'Scheduled',q.left?f(a.Z[j][q.j]):'—',C5.label(a.orders[j])]))+
    note('Rules test latest or peak measurements delivered on time. The meter reads paid network work and fees already incurred. Hidden capacities and pulse timing are unavailable to the controller.'))+
   deck(card('Hidden rates · analyst only',tab(['Parameter','Value'],['mito','ph','salvage','capture','release','finish','gain','tau'].map(k=>[k,f(p[k])])))+
    card('Paired controls',tab(['Policy','Cumulative ↓','Final ↓','Exhausted'],pts.map((q,j)=>[tags[j],p5(score[j][0]),p5(score[j][1]),f(q.empty)]))))
 }

 let pcache5={}
 function population5(){
  let control=bar(choosePlan5()+condition5()+select('family5','Multiplier distribution',C5.families)+select('size5','Organisms',choices([12,32,64]))+select('threshold5','Impairment level',choices([4,6,8,10,12,14]))+select('start5','Seed',choices([700000,710000,720000])))
  if(s.family5===4)control+=bar('<label>Empirical multipliers · 0.35 to 1.8<input id="custom5" type="text" maxlength="120"></label>'+btn('set5','Use distribution'))
  const args=[s.policy5,s.case5,s.family5,C5.custom(s.points5),s.size5,s.threshold5,{},s.start5],key=JSON.stringify(args)
  if(pcache5.key!==key)pcache5={key,v:PP.generate(A5.rules,...args)}
  let z=record=pcache5.v,y=z.out[s.policy5],S=y.series,end=S[24],surv=y.returns.filter(v=>v!=null)
  const pair=(q,h)=>q.filter(row=>row[h]!=null).map(row=>[row.t,row[h]])
  const line=h=>Object.entries(z.out).map(([k,v])=>[title5(k),pair(v.series,h)])
  return control+stats(stat('Area reduction',p5(y.mean),s.size5+' subjects × 2 episodes')+stat('Never crossed',fivePct(end.survival),'Threshold ≥ '+s.threshold5)+stat('Persistent',fivePct(y.persistent),'Final four samples')+stat('Return time',f(PP.quant(surv,.5)),'Among '+surv.length+' observed returns'))+
   note('New synthetic draws with correlated rates and two stress histories each. Both episodes remain paired across controls. Impairment means a sampled threshold crossing. It has no mortality interpretation.')+
   deck(card('Distribution through time',plot([['Mean','mean'],['10th percentile','lo'],['90th percentile','hi'],['Still below','selected']].map(([n,k])=>[n,pair(S,k)]),{unit:'Time → damage sum'}))+
    card('First passage · fraction still below',plot(line('survival'),{hi:1,unit:'Time → fraction'})))+
   deck(card('Conditional crossing hazard',plot(line('hazard'),{unit:'Events / at risk per step'})+note('Each curve ends when no one remains at risk.'))+
    card('Recovery after the repeat',plot(Object.entries(z.out).map(([k,v])=>[title5(k),Array.from({length:Math.max(1,24-Math.ceil(Math.max(...z.params.map(p=>p.group===3?21:15))))+1},(_,t)=>[t,v.returns.filter(x=>x!=null&&x<=t).length/v.returns.length])]),{unit:'Time since repeat ended → returned fraction'})+note('The plot uses a common follow-up window. Later non-returns remain censored.')))+
   card('Within-person change and selection',tab(['Time','Mean','SD','At risk','New crossings','Still below · mean','Within Δ','Selection Δ'],S.filter(v=>v.t%4===0).map(r=>[r.t,f(r.mean),f(r.sd),r.risk,r.events,f(r.selected),f(r.within),f(r.selection)]))+note('Within change plus selection equals the mean among remaining subjects minus the original population mean. At time 24, SD across subject averages is '+f(y.between)+' and pooled within-subject SD is '+f(y.within)+'. The between-subject SD includes residual noise from only two repeats.'))
 }
 function filters5(){
  const z=record=S5.demo({seed:s.seed5,nonlinear:s.nonlin5,sd:s.sd5,gap:s.gap5,missing:s.loss5,irregular:s.irreg5,delay:s.delay5,batch:s.batch5,confound:s.confound5,sensor:s.sensor5})
  const run=z.estimates[s.method5],tr=point(z.rows.map(q=>q.x)),visits=z.rows.reduce((t,q)=>t+(q.t+s.delay5<=24?q.y.filter(x=>x!==null).length:0),0)
  const sensors=['Linear','Saturating','Both']
  const data=[0,1].map(j=>['Sensor '+(j+1),z.rows.filter(q=>q.y[j]!=null&&q.t+s.delay5<=24).map(q=>[q.t,q.y[j]])]).filter(a=>a[1].length)
  return bar(select('method5','Estimator',S5.methods)+select('nonlin5','Dynamics',['Linear','Nonlinear'])+select('sensor5','Readout',sensors)+select('sd5','Sensor SD',choices([.05,.10,.18,.35]))+select('seed5','Seed',choices([817,818,819,820])))+
   bar(interval5()+loss5()+select('irreg5','Visit pattern',['Regular','Irregular'])+select('batch5','Batch shift',choices([0,.15,.3]))+select('confound5','Hidden oscillation',choices([0,.1,.25])))+
   stats(stat('Online RMSE',f(run.rmse),run.name)+stat('Forecast RMSE',f(run.forecast),'Before next report')+stat('Band coverage',fivePct(run.coverage),'Approximate 95% band')+stat('Delivered readings',visits,'Through time 24'))+
   note('Scalar reserve benchmark with known truth. The policy experiment uses the 15-state model and separate sensor histories. Delayed estimates use only readings delivered by that time.')+
   deck(card('Hidden reserve reconstruction',plot([['True',tr],...['m','lo','hi'].map((k,i)=>[['Estimate','Lower','Upper'][i],point(run.series.map(q=>q[k]))])],{unit:'Time → latent state'}))+
    card('Reported biomarkers',data.length?plot(data,{unit:'Collection time → observed signal'}):note('No samples arrived. State estimates follow the prior dynamics.')))+
   card('Five filters · identical data',tab(['Filter','Estimate RMSE','Forecast RMSE','Coverage','Minimum ESS'],z.estimates.map(a=>[a.name,f(a.rmse),f(a.forecast),fivePct(a.coverage),f(a.ess)]))+note('ESS measures particle weight concentration before resampling. All filters ignore the optional batch shift and confounder. Switch to linear dynamics to compare against the exact Gaussian recursion.'))
 }
 function design5(){
  const z=D5.design({stress:s.demand5,panel:s.marker5,begin:s.begin5,gap:s.freq5,span:s.span5,budget:s.amount5,criterion:s.goal5,twins:s.hyp5,noise:s.err5})
  const fit=D5.fit(z),v=z.info,g=D5.grid,summary=z.minimal,desc=m=>D5.names[m.j]+' at '+m.t
  record={design:z,fit}
  const choices=bar(select('demand5','Perturbation',D5.pulses)+select('marker5','Allowed sensors',[[-1,'Any'],...D5.names.map((n,i)=>[i,n])])+select('goal5','Rank by',D5.criteria)+select('amount5','Credit limit',[[1,'1'],[2,'2'],[4,'4'],[8,'8'],[12,'12']])+select('hyp5','Hidden difference',['Mito only','BER only','Opposing reserves']))
  const more=bar(select('begin5','First time',[[0,'0'],[1,'1'],[3,'3'],[5,'5'],[10,'10']])+select('freq5','Sample spacing',[[1,'1'],[2,'2'],[4,'4']])+select('span5','Observe for',[[0,'One time'],[6,'6'],[12,'12'],[24,'Until 24']])+select('err5','Noise scale',[[.5,'0.5×'],[1,'1×'],[2,'2×'],[4,'4×']]))
  const marginal=(k)=>['Mito','BER'].map((n,j)=>[n,fit.marg[j][k].map((y,i)=>[g[i],y])])
  const outcome=z.a.burden>z.b.burden?1:2
  return choices+more+stats(stat('Fisher rank',v.rank+' / 2','Data only')+stat('Expected gain',f(v.scores[0]),'Nats · local Gaussian')+stat('Parameter correlation',f(v.corr),'Local posterior')+stat('Credits used',s.amount5-z.left,'Of '+s.amount5))+
   note('Select time 0 and a single sample to test identifiability at baseline. The model then has identical initial states for every candidate. Extending the observation window reveals parameter-dependent responses.')+
   card('Which twin has greater cumulative damage?',note('Both start with identical biomarkers. The hidden rates differ. Choose a twin, then inspect the smallest discriminating panel under your cost limit.')+
    bar(select('answer5','Your prediction',['Choose a twin','Twin A','Twin B']))+
    (s.answer5?note((outcome===s.answer5?'Correct. ':'The other twin has more damage. ')+'Total areas are '+f(z.a.burden)+' for A and '+f(z.b.burden)+' for B. Hidden (mito, BER) values are '+D5.pairs[s.hyp5].map(q=>'('+q.join(', ')+')').join(' and ')+'.'):'')+
    note(summary?'Fewest readings for 95% expected classification under two equal-prior hypotheses · '+summary.set.map(desc).join(', ')+'.':'No affordable set reaches 95% expected classification.'))+
   deck(card('Ranked measurement sequence',z.steps.length?tab(['Choice','Cost','Gain / credit','Rank'],z.steps.map(q=>[desc(q),q.cost,f(q.gain),q.after.rank])):note('No affordable informative reading.'))+
    card('Parameter recovery',tab(['Parameter','True','Grid fit','Posterior mean','95% interval'],fit.marg.map((r,i)=>[['Mito','BER'][i],fit.truth[i],v.rank<2?'Ambiguous':f(i?fit.best.v:fit.best.u),f(r.mu),f(r.lo)+' – '+f(r.hi)]))+note('Gaussian prior centered at (0.60, 0.72) with SD 0.20. Grid bounds are 0.30 to 1.10. A narrow prior or grid can conceal a weak measurement.')))+
   deck(card('Posterior mass by rate',plot(marginal('p'),{unit:'Rate → grid probability'}))+card('Profile likelihood',plot(marginal('profile'),{unit:'Rate → increase in χ²'})))+
   card('Sensitivity and observed data',tab(['Measurement','∂ / ∂ mito','∂ / ∂ BER','Noise SD','Observed'],fit.observations.map(q=>[desc(q),...q.sens.map(x=>f(x)),f(q.sd),f(q.y)]))+note('Fisher matrix '+v.F.map(r=>'['+r.map(x=>f(x,2)).join(', ')+']').join(' ')+'. Design scores use local derivatives. The nonlinear fit evaluates 289 parameter pairs. The 95% classification calculation assumes the two specified hypotheses and independent Gaussian errors.'))
 }

