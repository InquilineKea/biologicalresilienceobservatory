// Inserted into AnalysisUI by build.py, sharing its accessible tables and SVG plots.
 const M=Maintenance,P4=Protocol,I=interventionAtlas
 const intPages={budget:'Maintenance budget',allocate:'Custom allocation',release:'Withdrawal & rechallenge',pair:'Interaction lab',bridge:'Schrödinger bridge'}
 const imetrics=M.metrics.concat('Final composite')
 const brief=['NAD⁺','NADPH','Mito','OGG1','BER','GLO1','GLO2','GR','GPx','PARP1']
 const pct4=v=>v==null?'—':plus(v)+'%'
 const nickname=w=>brief.map((n,i)=>w[i]?n+' '+Math.round(100*w[i]/w.reduce((a,b)=>a+b))+'%':'').filter(Boolean).join(' · ')
 const default4={regime:0,objective:0,r4:.6,invest:.3,price:1,billing:0,allow:1,stress:0,channel1:2,channel2:6,share:.75,act:18,dose:.3,schedule:0,on4:1,decay4:0,span:7,noise4:0,uncert:0,ia:18,ib:20,ic:16,scale:'add',out4:0,lag:4,sys4:'well',start:.75,goal:.25,width4:.08,T4:80,actuator:.25,at4:.5}
 Object.assign(s,default4)
 const details4={
 budget:'Four equal units divide 0.30 of reference capacity across ten channels. All three reserves start at 60% of their reference rates. The total-work experiment caps realized work at the untreated integral. The investment-only experiment lets increased capacity fund extra work. The three rate limits cap each instant separately. Composite means the arithmetic mean of percentage reductions in integrated DNA burden, carbonyls, oxidants and protein damage. Final uses the same formula at t = 24.',
 allocate:'Each share buys that fraction of the investment divided by the channel price. Relative price applies to all three resource channels. Budget is additive in reference capacity units. The cumulative ceiling is recomputed from each untreated run. Paced spending limits the current rate to remaining work divided by remaining time.',
 release:'The first pulse runs from 3 to 5 and the repeat from 10 to 12. Default withdrawal is at 8. Function is represented by lower unweighted damage. Recovery is the first half-step from 12 within 110% of the pre-repeat burden. Escape is a sampled burden above 12 after t = 10. Command cost integrates dose and effort integrates dose squared. Parameter uncertainty varies potency with a seeded clipped normal multiplier.',
 pair:'A, B and C last four units from t = 2. Delay shifts only the later intervention. Every interaction uses its timing-matched singles. Additive residual is AB − A − B + 0. Product residual is AB − A×B/0, where 0 denotes the untreated value. Log residual is log(AB×0/(A×B)). Binary ANOVA assumes independent fair on/off switches. An order difference includes timing relative to the insults. For smooth autonomous short flows its leading term is h²(DB·A − DA·B).',
 bridge:'Two normalized Gaussian profiles on the Dynamics scalar chain specify endpoints. Iterative proportional fitting gives the minimum relative entropy path law. A bounded actuator can shift self-loop mass toward the left. Each row is projected by least squares. The mean comparison uses the constant minimum squared input for a scalar integrator translated into a left-step bias. Recurrence is first entry at x ≥ 0.70 in 100 uncontrolled steps among paths below that threshold at release.'
 }
 function budget4(){
  let z=I.panels[s.regime],j=s.objective+1,sorted=z.rows.slice().sort((a,b)=>b[j]-a[j])
  const groups=['Shared resources','Single enzyme','Enzyme mix','Mixed strategy','Equal thirds']
  const cat=([w])=>w.reduce((a,b)=>a+b)<2?4:w.slice(3).every(x=>!x)?0:w.slice(0,3).every(x=>!x)?Math.max(...w)===4?1:2:3
  const best=groups.map((_,i)=>sorted.find(q=>cat(q)===i)),win=sorted[0]
  const row=(q,name)=>[name,nickname(q[0]),pct4(q[j]),pct4(q[1]),pct4(q[6]),f(q[7]),f(q[8])]
  const head=['Class','Allocation','Selected ↓','Cumulative ↓','Final ↓','Work','Depleted at']
  const label=s.regime===0?'Total work capped at '+f(z.work):'Untreated work '+f(z.work)
  const solo=sorted.filter(q=>Math.max(...q[0])===4)
  const safe=sorted.filter(q=>q.slice(2,6).every(v=>v>=0)&&q.slice(13,17).every((v,i)=>v<=I.refEnd[s.regime][i]))
  const trace=(j)=>[0,4,5].map((k,i)=>[['Untreated','Mito 75% · GLO2 25%','BER 25% · GLO1 25% · GLO2 50%'][i],I.trace[k].map(a=>[a[0],a[j]])])
  record={...z,refEnd:I.refEnd[s.regime],paths:I.trace,columns:['weights',...imetrics,'work','depletion','four AUCs','four final values'],noise:I.noise,curve:I.curve,tight:I.tight}
  return bar(select('regime','Budget rule',I.groups)+select('objective','Rank by reduction in',imetrics))+
   stats(stat('Highest reduction',pct4(win[j]),nickname(win[0]))+stat('Best single enzyme',pct4(best[1][j]),nickname(best[1][0]))+stat('Best shared − best single',plus(best[0][j]-best[1][j])+' pp',label))+
   note('Combined damage · 60% reserves · 0.30 investment · 715 four-unit allocations plus equal thirds. Positive values mean less burden than untreated. <a href="#interventions/allocate">Try your own allocation →</a>')+
   card('Where the budget went',tab(head,best.map((q,i)=>row(q,groups[i])))+note('Mito raises the energy ceiling. GR is glutathione reductase. BER means downstream completion. A dash in the last column means the run never exhausted a cumulative allowance.'))+
   deck(card('One target at a time',solo.map(q=>`<div class="ibars"><span>${M.names[q[0].indexOf(4)]}</span><div><i style="width:${Math.abs(q[j])/Math.max(1e-9,...solo.map(a=>Math.abs(a[j])))*100}%;background:var(--${q[j]<0?'b':'a'})"></i></div><b>${pct4(q[j])}</b></div>`).join(''))+
   card('All four integrated burdens',tab(['Allocation','DNA','Carbonyls','Oxidants','Protein'],best.map(q=>[nickname(q[0]),...q.slice(2,6).map(pct4)]))+note('Untreated integrals in column order are '+z.ref.map(x=>f(x,2)).join(', ')+'. Small final carbonyl values can amplify relative changes.')))+
   card('Which plans avoid a tradeoff?',note(safe.length+' of '+z.rows.length+' allocations keep every burden at or below untreated levels, both over the run and at the end. Ranked by '+imetrics[s.objective].toLowerCase()+'.')+tab(head,safe.slice(0,4).map(q=>row(q,groups[cat(q)]))))+
   deck(card('Work spent · fixed total',plot(trace(1),{unit:'Time → cumulative work',markers:[5,12,14.2]}))+card('Protein damage · fixed total',plot(trace(5),{unit:'Time → damage',markers:[5,12,14.2]})))+
   note('These reference paths use the 7.252 work cap. The first two markers show the end of each pulse. The third marks exhaustion of the 75/25 plan. The three-enzyme plan avoided all eight deteriorations on '+I.safety[4]+' of 32 fresh noisy runs.')+
   card('How much work can the system spend?',note('Reference sweeps below always use the cumulative composite under the total-work rule. Each allowance has a matched untreated comparator.')+
   deck(card('Allowance as % of untreated work',plot([['Mito',1],['Equal thirds',2],['GLO1',3],['Mito 75% · GLO2 25%',5]].map(([n,i])=>[n,I.tight.map(r=>[r[0],r[i]])]),{unit:'Reduction (%)'}))+
   card('Mitochondrial share with GLO2',plot([['Fixed total work',I.curve]],{unit:'Mito share (%) → reduction (%)'})+note('The 75/25 mix beat mitochondrial supply alone on '+I.noise[0][4]+' of 32 paired noisy runs. Equal thirds beat GLO1 on '+I.noise[2][4]+' of 32.'))))+
   card('Top ten allocations',tab(head,sorted.slice(0,10).map(q=>row(q,groups[cat(q)]))))
 }
 let liveCache4={}
 function allocate4(){
  const opts={r:s.r4,budget:s.invest,price:s.price,carbon:s.stress===1?0:2,dna:s.stress===2?0:1.1,paced:s.billing===2,cost:s.billing===3?.1:1}
  const w=M.single(s.channel1).map((v,i)=>v*s.share+M.single(s.channel2)[i]*(1-s.share))
  const plans=[w,M.split,[0,0,0,0,1,1,2,0,0,0],...M.names.map((_,j)=>M.single(j))]
  let k=JSON.stringify([opts,plans,s.billing,s.allow])
  if(liveCache4.k!==k)liveCache4={k,v:s.billing===1?M.panel(opts,plans):Ledger.panel(opts,plans,s.allow)}
  let z=record=liveCache4.v,j=s.objective,list=z.rows.map(q=>({...q,y:q.s.concat(25*M.indices.reduce((a,i)=>a+1-q.a.end[i]/z.ref.end[i],0))}))
  let sorted=list.slice().sort((a,b)=>b.y[j]-a.y[j])
  return bar(select('billing','Work rule',['Cumulative cap','Investment only','Paced cumulative cap','Cumulative · cost × 0.1'])+(s.billing===1?'':select('allow','Work allowance',choices([.5,.55,.6,.7,.75,.8,.81,.82,.85,.9,.95,1],percent)))+select('stress','Pulse inputs',['Both','DNA only','Carbonyl only'])+select('r4','Capacity retained',choices(R.levels,percent))+select('invest','Investment',choices([.05,.1,.2,.3,.4]))+select('price','Resource price',choices([1,1.5,2,3,4,5,6,8,12,16,32],x=>x+'×'))) +
   bar(select('channel1','Target A',M.names)+select('channel2','Target B',M.names)+select('share','A share',choices(Array.from({length:21},(_,i)=>i/20),percent))+select('objective','Rank by',imetrics))+
   stats(stat('Custom reduction',pct4(list[0].y[j]),nickname(w))+stat('Best displayed',pct4(sorted[0].y[j]),nickname(sorted[0].w))+stat('Work used',f(list[0].a.energy),z.allowance?'Limit '+f(z.allowance):'Untreated '+f(z.ref.energy)))+
   card('Matched live runs',tab(['Plan','Selected ↓','Cumulative ↓','Final ↓','Work','Depleted at','DNA area','Carbonyl area','Oxidant area','Protein area'],sorted.map(q=>[q===list[0]?'Custom':q===list[1]?'Equal thirds':nickname(q.w),pct4(q.y[j]),pct4(q.y[0]),pct4(q.y[5]),f(q.a.energy),f(q.a.empty),...q.a.burden.map(x=>f(x,2))]))+
   note('Work allowance is a fraction of untreated work. The three-enzyme reference uses 25% BER, 25% GLO1 and 50% GLO2. Every run retains the oxidant pulse. Capacity can exceed reference. Both investment and work are synthetic units. Paced spending spreads available work over remaining time.'))+
   card('Resource price sensitivity · reference case only',plot([['Mito',3],['Equal thirds',11],['GLO1',6],['GLO1 + GLO2',12]].map(([n,i])=>[n,I.prices.map(r=>[r[0],r[i]])]),{unit:'Relative price → composite reduction (%)'})+note('Fixed investment only · 60% retained · both insults · equal-price enzymes.'))
 }

 const acts=P4.catalog.map(x=>x[0])
 const dose4=()=>select('dose','Strength',choices([.1,.2,.3,.4,.5,.6]))
 function release4(){
  const z=record=P4.trial(s.act,{sigma:s.noise4,uncertainty:s.uncert,sensor:s.noise4/2,r:s.r4},{mode:s.schedule,dose:s.dose,on:s.on4,width:s.span,decay:s.decay4})
  const j=z.ids.indexOf(s.act),a=z.a,b=z.b[j],d=z.deltas[j],end=s.schedule===1?24:s.on4+s.span
  const lines=(key,name)=>[a,b].map((o,i)=>[(i?'Selected':'Untreated')+' · '+name,o.rows.map(r=>[r.t,r[key]])])
  const timing={markers:[3,5,end,10,12],unit:'Time → burden'}
  return bar(select('act','Additional intervention',acts)+select('schedule','Schedule',P4.modes)+dose4()+select('r4','Retained',choices(R.levels,percent)))+
    bar(select('on4','Start',choices([0,1,2,3]))+select('span','Duration',choices([1,2,4,5,7]))+select('decay4','Decay rate',choices([0,.05,.2,.5]))+select('noise4','Input noise σ',choices([0,.15,.3,.45]))+select('uncert','Potency SD',choices([0,.1,.15,.3])))+
    stats(stat('Observed benefit at 5',plus(d.observed),'Reported damage saved')+stat('True benefit at 5',plus(d.acute),'Underlying damage saved')+stat('Area saved from 10',plus(d.persistent),end===24?'Still active':'Withdrawal at '+end)+stat('Control effort',f(b.metrics[4]),'Dose integral '+f(b.cost)))+
    note(P4.catalog[s.act][1]+'. All arms use the selected schedule. The first pulse starts at 3 and repeats at 10. '+(end===24?'Sustained treatment stays on through the repeat.':'The comparison below uses a common untreated path.'))+
    deck(card('What the observer sees',plot(lines('observed','reported'),timing))+card('Underlying state',plot(lines('y','latent'),timing)))+
    card('Rechallenge outcomes',tab(['Mechanism','Observed ↓ at 5','True ↓ at 5','True ↓ at 10','Reserve Δ at 10','Area saved','Saved after 10','Rebound¹','Return time²','Escape','Effort'],[ ['Untreated','—','—','—','—','—','—','—',a.recovery==null?'Censored':f(a.recovery),a.escape,'0'],...z.deltas.map((v,i)=>[acts[z.ids[i]],...[v.observed,v.acute,v.baseline,v.reserve,v.saved,v.persistent].map(plus),end===8?f(v.rebound):'—',z.b[i].recovery==null?'Censored':f(z.b[i].recovery),z.b[i].escape,f(v.energy)])])+note('¹ Maximum excess burden from withdrawal at 8 in the standard window. ² Time after pulse end at 12 to reach 110% of the pre-repeat level. Missing returns are censored at 24. Escape means burden exceeded 12 at a half-step from time 10.'))+
    card('How often did burden exceed 12?',tab(['Reference cohort','Untreated',...[0,1,2,3,4,18].map(i=>acts[i])],[['Escapes in 48 runs',...I.escape.map(x=>x+' / 48')]])+note('Fixed benchmark with 60% reserves, onset 1, withdrawal 8, strength 0.30, input noise 0.30 and potency SD 0.15. Live controls above change the single paired example.'))
 }
 let pairCache={}
 function pair4(){
  const ids=[s.ia,s.ib,s.ic],sig=JSON.stringify([ids,s.dose,s.r4])
  if(pairCache.sig!==sig)pairCache={sig,z:P4.interactions(ids,{sigma:0,r:s.r4,dt:.05},s.dose)}
  let z=record=pairCache.z,i=s.out4,a=z.anova[i],v=q=>q[s.scale][i]
  const max=Math.max(1e-12,...z.grid.flat().map(x=>Math.abs(v(x)??0))),sel=z.delays[s.lag],top=z.grid[4][4]
  const surface=(map,color)=>tab(['B \\ A',...z.doses.map(x=>f(x))],z.grid.map((r,k)=>[f(z.doses[k]),...r.map(q=>{
   const n=map(q)
   return n==null?'—':`<span class="itile" style="background:color-mix(in srgb,var(--${n>=0?'b':'a'}) ${color?Math.abs(n)/max*53:0}%,transparent)">${f(n)}</span>`
  })]))
  return bar(ids.map((v,j)=>select(['ia','ib','ic'][j],'ABC'[j],acts)).join('')+dose4())+
   bar(select('out4','Outcome',P4.outcomes)+select('scale','Interaction scale',[['add','Additive'],['mult','Product residual'],['log','Log ratio']])+select('lag','Start delay',choices(z.delays.map(q=>q.l)))+select('r4','Retained',choices(R.levels,percent)))+
   stats(stat('Additive',f(top.add[i]),'Maximum doses')+stat('Product residual',f(top.mult[i]),'Maximum doses')+stat('Log interaction',f(top.log[i]),'Maximum doses')+stat('A then B − B then A',plus(sel.ab.metrics[i]-sel.ba.metrics[i]),'Start delay '+s.lag))+
   note('A and B start at 2 for four units on the dose grid. C enters the factorial below. Repeating a target stacks the two commands. A dash indicates an undefined ratio.')+
   deck(card('Interaction by dose',surface(v,true)+note('Teal indicates negative and amber positive residuals. Strength increases rightward for A and downward for B.'))+card('Raw outcome by dose',surface(q=>q.metrics[i],false)))+
   deck(card('Change the start order',plot([['A → B','ab'],['B → A','ba']].map(([n,k])=>[n,z.delays.map(q=>[q.l,q[k].metrics[i]])]),{zero:false,cursor:s.lag,unit:'Delay → outcome'})+note('At delay 4 the windows just touch. Longer delays introduce a gap. Timing relative to the injury pulses can also change the result.'))+
   card('Final state difference',tab(['State','A → B − B → A'],sel.dx.map((v,j)=>[N.names[j]&&j<15?N.names[j]:'Cell proxy',plus(v)]).sort((a,b)=>Math.abs(Number(b[1]))-Math.abs(Number(a[1]))).slice(0,7))+note('For smooth autonomous flows of short duration h, the leading order difference is h²(DB·A − DA·B). See Methods.')))+
   deck(card('Walsh coefficients & functional ANOVA',tab(['Mask','Outcome','Coefficient','Variance share'],['∅','A','B','AB','C','AC','BC','ABC'].map((n,j)=>[n,f(a.v[j]),f(a.coefficients[j]),f(a.components[j])]))+note('Three-way additive contrast '+plus(a.triple)+'.'))+
   card('Attribution',tab(['Channel','Shapley','Sobol first','Sobol total'],a.effects.map((e,j)=>['ABC'[j]+' · '+acts[ids[j]],plus(e.shapley),f(e.first),f(e.total)]))+note('Simultaneous binary doses with independent fair switches. Shapley values sum to the change from none to all three. Variance shares use squared nonconstant Walsh coefficients.')))
 }
 let bcache={}
 function bridge4(){
  const settings={model:s.sys4,start:s.start,goal:s.goal,width:s.width4,T:s.T4,bound:s.actuator},sig=JSON.stringify(settings)
  if(bcache.sig!==sig)bcache={sig,z:Bridge.make(settings)}
  const z=record=bcache.z,S=z.scenarios,[nat,b,r]=S,t=Math.round(s.at4*z.T),m=Math.min(t,z.T-1)
  const profile=p=>z.x.map((x,i)=>[x,p[i]])
  const hist=o=>point(o.series.map(p=>p.slice(14).reduce((a,b)=>a+b)))
  const line=z.paths.map((p,i)=>['Path '+(i+1),point(p)])
  return bar(select('sys4','Dynamics',[['well','Double well'],['ou','Single well'],['flat','Flat']])+select('start','Impaired center',choices([.65,.75,.85]))+select('goal','Target center',choices([.15,.25,.35]))+select('width4','Width',choices([.05,.08,.12,.16]))+select('T4','Horizon',choices([25,50,80,150]))+select('actuator','Max shift',choices([0,.1,.25,.5,1],percent))+select('at4','View at',choices([0,.1,.25,.5,.75,.9,1],percent)))+
   stats(stat('Bridge path KL',f(b.kl),'Nats · '+z.iter+' scaling iterations')+stat('Endpoint TV',f(b.tv),'Total variation distance')+stat('Actuator TV',f(r.tv),'Projected transition rule')+stat('Recurrence',f(100*b.returnRisk,4)+'%','In 100 steps after release'))+
   note('Independent scalar benchmark · 21 states · step '+f(z.dt,5)+'. Move the distribution toward lower impairment, then release control. The base dynamics resume at step '+z.T+'.')+
   deck(card('Probability mass at step '+t,plot([['Natural',profile(nat.series[t])],['Bridge',profile(b.series[t])],['Actuator',profile(r.series[t])],['Target',profile(z.b)]],{unit:'Impairment x → mass'}))+
   card('Impaired fraction through release',plot(S.slice(0,3).map(o=>[o.name,hist(o)]),{markers:[z.T],unit:'Step → mass at x ≥ 0.70'})))+
   deck(card('Sampled bridge paths',plot(line,{hi:1,cursor:t,unit:'Step → impairment x'}))+
   card('Current from step '+m+' to '+(m+1),plot([nat,b,r].map(o=>[o.name,o.currents[m].map((v,i)=>[z.x[i]+.025,v])]),{unit:'Edge midpoint → net rightward mass'})))+
   card('Can an available intervention reproduce the bridge?',tab(['Policy','Path KL','TV at T','Row error','Impaired at T','100 steps later','First entry after T'],S.map(o=>[o.name,f(o.kl),f(o.tv),f(o.residual),...[o.atT,o.after,o.returnRisk].map(v=>f(v*100,4)+'%')]))+
    note('Row error averages transition TV against the bridge under each policy. The bounded channel moves a fraction of self-loop mass left. A nonzero projection residual rules out exact row matching with this channel. Other policies might still attain the endpoint.')+
    note('The mean integrator uses squared effort '+f(z.meanCost,6)+'. Its translated control can miss the target distribution. Direct reset bypasses the chain. Recurrence counts first entry among paths starting below 0.70 at release.'))
 }

