const AnalysisUI=(()=>{
 const D=Dynamics,R=Reserves,W=Warnings,N=BioNet,main=$('dyn')
 const pages={decline:'Reserve decline',boundaries:'Reserve boundaries',combined:'Combined damage',control:'Local control',transition:'Transition paths',warning:'Early warnings'}
 const state={retain:.6,j:3,r:.6,line:3,metric:28,carbon:2,dna:1.1,time:5,control:0,driver:2,sensor:6,horizon:2,system:'network',shear:5,
   left:'well',right:'ou',D:.012,a:.25,b:.75,x:.5,steps:100,mode:0,method:1,sample:0,seed:7381}
 const s=state,tints=['a','b','d','c'],f=(n,p=3)=>n==null?'—':Math.abs(n)>=1e5||n!==0&&Math.abs(n)<10**-p?n.toExponential(2):fmt(n,p)
 const plus=n=>(n>0?'+':'')+f(n)
 const card=(title,body,cls='')=>`<section class="acard ${cls}"><h2>${title}</h2>${body}</section>`
 const tab=(head,rows)=>'<div class="awrap"><table><thead><tr>'+head.map(a=>'<th>'+a+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 const select=(k,label,options)=>`<label>${label}<select data-var="${k}">${options.map((v,i)=>Array.isArray(v)?opt(v[0],v[1],s[k]):opt(i,v,s[k])).join('')}</select></label>`
 const choices=(v,fun=x=>x)=>v.map(x=>[x,fun(x)])
 const chooseReserve=()=>select('j','Declining capacity',R.labels)+select('r','Capacity retained',choices(R.levels,percent))
 const ctrl=()=>select('control','Mechanism',['Standard budget','Work cost × 0.1','No direct signal'])
 const bar=body=>`<div class="abar">${body}</div>`
 const deck=body=>`<div class="adeck">${body}</div>`
 const note=t=>`<p class="anote">${t}</p>`
 const stat=(label,val,sub)=>`<div><small>${label}</small><strong>${val}</strong><small>${sub}</small></div>`
 const stats=items=>`<section class="astats">${items}</section>`
 const btn=(id,title)=>`<button id="${id}">${title}</button>`
 const point=(ys,step=1)=>ys.map((y,i)=>[i*step,y])
 function plot(lines,{cursor=null,markers=[],lo=null,hi=null,zero=true,unit='',height=205}={}){
  const flat=lines.flatMap(a=>a[1]),values=flat.map(a=>a[1]),xmin=Math.min(...flat.map(a=>a[0])),xmax=Math.max(...flat.map(a=>a[0]))
  let ymin=lo??Math.min(...values,zero?0:Infinity),ymax=hi??Math.max(...values,zero?0:-Infinity)
  if(ymin===ymax)ymax=ymin+1
  const X=t=>58+486*(t-xmin)/(xmax-xmin||1),Y=v=>10+(height-10)*(ymax-v)/(ymax-ymin)
  const label=(x,y,v,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" fill="var(--dim)" font-size="12">${v}</text>`
  let g=''
  for(let i=0;i<=4;i++){
   let v=ymin+(ymax-ymin)*i/4,t=xmin+(xmax-xmin)*i/4
   g+=`<path d="M58 ${Y(v)}H544" stroke="var(--grid)"/>`+label(51,Y(v)+4,Number(v.toPrecision(3)),'end')+label(X(t),height+19,Number(t.toPrecision(3)))
  }
  if(ymin<0&&ymax>0)g+=`<path d="M58 ${Y(0)}H544" stroke="var(--dim)" stroke-dasharray="4 3"/>`
  for(let t of markers)g+=`<path d="M${X(t)} 10V${height}" stroke="var(--dim)" stroke-dasharray="4 4"/>`
  if(cursor!=null)g+=`<path d="M${X(cursor)} 10V${height}" stroke="var(--text)" opacity=".7"/>`
  lines.forEach(([name,pts],i)=>{
   const col='var(--'+tints[i]+')'
   g+=`<polyline fill="none" points="${pts.map(([x,y])=>X(x).toFixed(2)+','+Y(y).toFixed(2)).join(' ')}" stroke="${col}" stroke-width="2.45" stroke-linejoin="round" ${i===1?'stroke-dasharray="6 3"':''}/>`
   for(const [x,y] of pts)if(pts.length<=21||cursor!=null&&Math.abs(cursor-x)<1e-8)
    g+=`<circle cx="${X(x)}" cy="${Y(y)}" r="3.2" fill="${col}"><title>${name} · ${f(x)} → ${f(y,4)}</title></circle>`
  })
  return `<svg class="aplot" viewBox="0 0 566 ${height+30}" role="img" aria-label="${lines.map(a=>a[0]).join(' versus ')}">${g}</svg><div class="akey">${lines.map(([a],i)=>`<span style="color:var(--${tints[i]})">● ${a}</span>`).join('')}<small>${unit}</small></div>`
 }
 const lookup=(j,r)=>reserveAtlas.find(q=>q.r===r&&(r===1||q.j===j))
 const midpoint=q=>(q.lo+q.hi)/2
 const signText=g=>g.roots.length?g.roots.map(q=>f(midpoint(q))).join(' / '):g.points.some(p=>p[1]<-1e-9)?'All −':'All +'
 const detailed=g=>[...g.points,...g.roots.flatMap(q=>[[q.lo,q.a],[q.hi,q.b]])].sort((a,b)=>a[0]-b[0])
 const rootLabel=g=>g.roots.length?g.roots.map(q=>f(q.lo,4)+' – '+f(q.hi,4)+(q.widened?' (widened)':'')).join(', '):'No sampled sign change'
 const use=(j,r)=>R.setting(j,r)
 let key,record,warning,live,signature
 function bounds(){
  let a=lookup(s.j,1),b=lookup(s.j,s.r),line=R.lines[s.line],m=a.scans[s.line],n=b.scans[s.line]
  record={line,baseline:a.scans,selected:b.scans}
  return bar(chooseReserve()+select('line','Boundary',R.lines.map(l=>l[0])))+
   stats(stat('Full capacity',signText(m),line[1]) + stat(percent(s.r)+' retained',signText(n),rootLabel(n))+
    stat('Integrated outcome',line[2],s.line<2?'Departure from additivity':'Difference between mechanisms'))+
   deck(card('Sign of the response',plot([['100%',detailed(m)],[percent(s.r)+' retained',detailed(n)]],{markers:n.roots.map(midpoint),unit:line[1]})+
    note(line[3]+'. Vertical lines mark refined crossings. A dashed horizontal line marks zero.')+
    note(s.line<2?'Each curve subtracts both single changes and restores the reference. The reference is zero for both inputs except GSH inventory, which starts at 0.2.':'Negative values mean lower burden with '+(s.line===2?'a shared inventory.':'the additional OGG1 signal.')))+
   card('Crossings by remaining capacity',tab(['Decline',...R.levels.map(percent)],R.labels.map((label,j)=>[label,...R.levels.map(r=>`<button class="apick ${j===s.j&&r===s.r?'on':''}" data-level="${j},${r}">${signText(lookup(j,r).scans[s.line])}</button>`)]))+
    note('Select a cell to compare the curve with baseline. All + or all − indicates one sign across the sampled nonzero responses. Crossings between samples can be missed.')+
    note('Each setting scales a replenishment rate or energy ceiling. Initial pool sizes remain fixed.')))+
    card('Five slices through the network',tab(['Select a slice','Swept parameter','100%',percent(s.r)+' retained','Selected bracket'],R.lines.map(([title,x],i)=>[`<button class="link" data-slice="${i}">${title}</button>`,x,signText(a.scans[i]),signText(b.scans[i]),rootLabel(b.scans[i])]))+
    note('Each row has its own fixed inputs and endpoint. The two signaling slices differ only in carbonyl input. The embedded atlas holds the archived RK4 sweeps.'))
 }
 function paths(){
  let code=JSON.stringify([s.j,s.r,s.carbon,s.dna,s.control])
  if(code!==signature){
   live=[1,s.r].map(r=>R.joint(use(s.j,r),s.carbon,s.dna,c=>{
    if(s.control===1)c.cost=.1
    if(s.control===2)c.edges.direct=0
    return {c,...N.simulate(c)}
   }))
   signature=code
  }
  return live
 }
 const entries=['Neither','Carbonyl only','DNA only','Both']
 const names=['Full','Selected']
 const stress=()=>select('carbon','Carbonyl pulse',choices([0,.5,1,1.5,2,2.5,3]))+select('dna','DNA pulse',choices([0,.4,.8,1.1,1.2,1.6,2,2.4]))
 function combo(){
  const pair=paths(),k=s.metric,t=Math.round(s.time/.025),g=lookup(s.j,s.r).grid
  const result=pair.map(ps=>({auc:ps.map(p=>p.auc[k]),delta:R.effect(ps,p=>p.auc[k]),now:ps.map(p=>p.frames[t].values[k])}))
  const [a,b]=result
  record={result,groups:pair.map(ps=>ps.map(p=>({configuration:p.c,auc:p.auc,series:p.frames.map(y=>y.values[k])}))),outcome:N.names[k]}
  const cells=g.map(v=>v[k]),scale=Math.max(1e-10,...cells.map(Math.abs))
  let map=''
  for(let j=6;j>=0;j--){
   map+='<small>'+fmt(.4*j,1)+'</small>'
   for(let i=0;i<=6;i++){
    let v=cells[7*i+j],weight=Math.sqrt(Math.abs(v)/scale)*80
    map+=`<button data-joint="${i},${j}" title="Carbonyl ${i/2} · DNA ${fmt(.4*j,1)}" class="${s.carbon===i/2&&Math.abs(s.dna-.4*j)<1e-6?'on':''}" style="background:color-mix(in srgb,var(--${v<0?'b':'a'}) ${weight}%,var(--soft));color:var(--${weight>51?'bg':'text'})">${fmt(Math.abs(v)<.005?0:v,2)}</button>`
   }
  }
  const series=(p,k)=>p.frames.map((r,i)=>[i*.025,r.values[k]])
  return bar(chooseReserve()+stress()+ctrl()+select('metric','Outcome',N.names))+
   stats(stat('Both · full capacity',f(a.auc[3]),'Interaction '+plus(a.delta))+stat('Both · selected capacity',f(b.auc[3]),'Interaction '+plus(b.delta))+stat('Additive prediction',f(b.auc[1]+b.auc[2]-b.auc[0]),'Selected · integral over 24'))+
   note('Reference experiment · carbonyl 2 and DNA 1.1. When all three capacities decline together, the oxidant interaction reverses near 87.9% retained and the DNA burden interaction near 78.6%. The chart below uses your current settings.')+
   deck(card(N.names[k]+' over time',plot(entries.map((l,i)=>[l,series(pair[1][i],k)]),{cursor:s.time,markers:[3,5,10,12],unit:'Time'})+
    note('Selected capacity. All four cases receive the same oxidant pulse of 0.55. The two additional pulses start together at t = 3 and 10.'))+
   card('Which burdens add up?',tab(['Exposure','Full ∫','Selected ∫','Selected now'],[...entries.map((l,i)=>[l,f(a.auc[i]),f(b.auc[i]),f(b.now[i])]),['Interaction',plus(a.delta),plus(b.delta),plus(R.effect(b.now,x=>x))]])+
   note('Interaction = both − carbonyl only − DNA only + neither. A negative value can coexist with a high total burden. Compare both columns before interpreting the sign.')+
   btn('atolocal','Inspect local dynamics →')))+
   deck(card('Interaction over time',plot(pair.map((ps,j)=>[names[j],ps[0].frames.map((_,i)=>[i*.025,R.effect(ps,p=>p.frames[i].values[k])])]),{cursor:s.time,unit:'Time'})+
    note('Both panels follow the same cursor. Switch work cost or the direct signal above to test how the interaction changes.'))+
   card('Dose map · standard mechanism',`<small>↑ DNA pulse · ${N.names[k]} integral interaction</small><div class="amap">${map}<span></span>${Array.from({length:7},(_,i)=>'<small>'+i/2+'</small>').join('')}</div><small>Carbonyl pulse →</small>`+
    note('Select a cell to load its four exposures with standard cost and direct signaling. The default DNA input of 1.1 falls between rows.')))
 }

 function matrix(A,labels){
  const max=Math.max(1e-12,...A.flat().map(Math.abs))
  return `<div class="amatrix" style="--an:${A.length}">${A.map((r,i)=>r.map((v,j)=>`<span title="${labels[i]} × ${labels[j]} · ${f(v,6)}" style="background:color-mix(in srgb,var(--${v<0?'b':'a'}) ${Math.pow(Math.abs(v)/max,.25)*100}%,var(--soft))"></span>`).join('')).join('')}</div>`
 }
 function control(){
  const net=s.system==='network',labels=net?N.names.slice(0,15):['Response','Driver']
  const pair=net?paths().map(ps=>D.local(ps[3].c,ps[3].frames[Math.round(s.time/.025)],s.driver,s.sensor,s.horizon)):
    [0,s.shear].map(b=>D.linear([[-1,b],[0,-1]],1,0,s.horizon))
  const keys=net?['Full',percent(s.r)+' retained']:['Zero shear','Shear '+s.shear],sel=pair[1],title=net?'Both pulses · frozen at t = '+fmt(s.time):'Both eigenvalues stay at −1'
  const series=i=>plot(pair.map((p,j)=>[keys[j],p.series.map(row=>[row[0],row[i]])]),{unit:'Elapsed time'})
  const metrics=[['Peak gain',p=>f(p.peak)],['Peak time',p=>f(p.at)],['Numerical abscissa',p=>f(p.abscissa)],['Non-normality ‖JJᵀ − JᵀJ‖F',p=>f(p.nonnormal)],['Reachable rank',p=>p.rc],['Observable rank',p=>p.ro],['Unit output energy',p=>p.outputEnergy==null?'Unresolved':f(p.outputEnergy)],['Unit state energy',p=>p.energy==null?'Outside rank':f(p.energy)]]
  if(net)metrics.push(['Spare capacity',p=>f(p.slack)],['One-sided columns',p=>p.oneSided])
  record={pair,labels,keys,title}
  return bar(select('system','System',[['network','Combined damage'],['shear','Linear shear']])+select('horizon','Horizon',choices([.5,1,2,4,8]))+
    (net?chooseReserve()+select('driver','Input',labels)+select('sensor','Observed target',labels):select('shear','Shear',choices([0,1,2,3,5,8,12]))))+
   (net?bar(stress()+ctrl()+btn('atocombo','← Combined damage')):'')+
   deck(card('Transient gain',series(1)+note(title+'. Largest singular value of the local propagator, sampled at 49 times. A peak at the right edge may grow over a longer horizon.'))+
    card('Input → observed target',series(2)+note((net?labels[s.driver]+' → '+labels[s.sensor]:'Driver → response')+'. Response after a unit initial perturbation. Gramian energies use continuous forcing.')))+
   deck(card('Control and sensing',tab(['Diagnostic',...keys],metrics.map(([l,g])=>[l,...pair.map(g)]))+note('A unit output target allows other coordinates to move. A unit state target holds them at zero. Rank uses a relative eigenvalue floor of 10⁻⁹.'))+
   card('Selected Gramians',`<div class="amatpair"><div>Controllability${matrix(sel.Wc,labels)}</div><div>Observability${matrix(sel.Wo,labels)}</div></div>`+note('Row and column order follows the table below. Hover for entries. Each matrix uses its own fourth-root scale. Teal is positive and orange is negative.')+
   note('The local Jacobian holds forcing and coefficients fixed. Resource policy switches can make the derivative ambiguous. Gain also depends on coordinate units.')))+
   card('Selected peak perturbation and response',tab(['Coordinate','Initial direction','At gain peak','Wc diagonal','Wo diagonal'],labels.map((name,i)=>[name,f(sel.direction[i]),f(sel.response[i]),f(sel.Wc[i][i]),f(sel.Wo[i][i])]))+note('The direction maximizes total Euclidean gain. Its sign is arbitrary. The Gramian diagonals quantify impulse energy into a coordinate and sensor energy from a coordinate.'))
 }
 const models1=[['well','Double well'],['ou','Linear restoring'],['flat','Brownian']]
 let chains,chainKey
 function transition(){
  let tag=[s.left,s.right,s.D,s.a,s.b].join()
  if(chainKey!==tag){chains=[s.left,s.right].map(m=>D.chain(m,s.D,s.a,s.b));chainKey=tag}
  const labels=chains.map((c,i)=>'AB'[i]+' · '+models1.find(a=>a[0]===c.model)[1]),idx=Math.round(s.x*40)
  const pred=chains.map(c=>D.forecast(c,idx,s.steps))
  const graph=(fn,opts={})=>plot(chains.map((r,j)=>[labels[j],point(fn(r,j),.025)]),{cursor:s.x,markers:[s.a,s.b],unit:'State x',...opts})
  const rows=[['P(upper before lower)',r=>f(r.q[idx])],['P(lower before upper)',r=>f(1-r.q[idx])],['Mean time to upper',r=>f(r.mfpt[idx])],['Action from x = 0.25',r=>f(r.action[idx],5)],['Step duration',r=>f(r.dt,5)],['Koopman eigenvalue',r=>f(r.modes[s.mode].lambda,6)],['Mode decay time',r=>f(r.modes[s.mode].tau)],['Mode residual',r=>f(r.modes[s.mode].residual)],['Max equation residual',r=>f(Math.max(...Object.values(r.residual)))]]
  record={chains,pred,labels}
  return bar(select('left','System A',models1)+select('right','System B',models1)+select('D','Diffusivity',choices([.008,.012,.02,.04]))+select('a','Lower target ≤',choices([.1,.2,.25,.3,.4]))+select('b','Upper target ≥',choices([.6,.7,.75,.8,.9]))+select('mode','Nonconstant mode',['First','Second','Third'])+select('steps','Forecast steps',choices([1,25,100,300,800])))+
    note('Reflected scalar benchmarks on [0, 1]. The cursor sets the starting state for both systems. These transition probabilities describe the benchmark chains only.')+
    deck(card('Upper-first committor',graph(c=>c.q,{lo:0,hi:1})+note('Probability of reaching the upper target before the lower. Dashed vertical lines delimit the two targets.'))+
    card('Mean first-passage time',graph(c=>c.mfpt)+note('Time to the upper target, with reflection at zero. Visits to the lower region are allowed.')))+
    deck(card('Koopman eigenfunction',graph(c=>c.modes[s.mode].phi)+note('Right eigenfunctions of P act on observables. Normalization uses the stationary weights.'))+
    card('Forward transfer',graph((c,j)=>pred[j].p)+note('Mass after '+s.steps+' steps of Pᵀ. Elapsed times are '+chains.map(c=>f(c.dt*s.steps)).join(' and ')+'.')))+
    deck(chains.map((c,j)=>card(labels[j]+' · potential and action',plot([['V / D',point(c.V.map(x=>x/c.D),.025)],['Action / D',point(c.action.map(x=>x/c.D),.025)],['−log density + constant',point(c.neglog,.025)]],{cursor:s.x,unit:'x'})+
     note('Action accumulates uphill increments from x = 0.25. V/D and shifted negative log density coincide for this reversible discretization.'))).join(''))+
    deck(card('First-passage survival',plot(pred.map((p,j)=>[labels[j],point(p.survival)]),{lo:0,hi:1,unit:'Markov steps'})+
      note('Remaining mass after killing paths at the upper target. Each system uses its own stable time step.'))+
     card('State x = '+fmt(s.x,3),tab(['Diagnostic','A','B'],rows.map(([l,g])=>[l,...chains.map(g)]))))
 }
 function early(){
  if(!warning||warning.seed!==s.seed){warning=W.benchmark(s.seed);s.sample=warning.example}
  const r=warning.report[s.method],test=warning.groups[1],sample=test[s.sample]||test[warning.example]
  const fresh=r.firstOnset,positives=r.tp+r.fn
  const roc=r.curve,cal=r.scores.filter(q=>q.m).map(q=>[q.p,q.actual])
  const pairs=q=>q==null?'—':percent(q)
  const ci=(p,n)=>{const z=1.96,d=1+z*z/n,m=(p+z*z/(2*n))/d,e=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return percent(m-e)+' – '+percent(m+e)}
  record={report:warning.report,methods:W.methods,sample}
  return bar(select('method','Warning score',W.methods)+select('seed','Benchmark seed',choices([7381,8872,12429]))+select('sample','Held-out path',test.map((v,i)=>W.families[v.group]+' · '+(i%48+1))))+
   stats(stat('ROC area, every path',f(r.auc),'Average precision '+f(r.ap))+stat('ROC area, first onsets only',fresh?f(fresh.auc):'—',fresh?fresh.positives+' events on '+(fresh.positives+fresh.negatives)+' paths':'Not available')+stat('Recall',percent(r.recall),'95% Wilson '+ci(r.recall,positives))+stat('Mean lead time',f(r.lead),'True positives only'))+
   note('384 training and 384 held-out paths. The threshold is the training 80th percentile. A positive event requires three consecutive latent samples above 0.7 in the future window. † uses latent dynamics.')+
   note('<b>Most of these events are not onsets.</b> '+r.continuations+' of the '+positives+' positive paths were already above 0.7 before the forecast, so predicting them is partly a matter of noticing that the path is already impaired. The second figure above restricts the score to paths that had not yet crossed. Every method falls, and the plain <b>recent high-state fraction</b> baseline falls furthest, from 0.739 to 0.522: that is the sense in which the other indicators carry real early signal.')+
   deck(card('Held-out signal',plot([['Observed',point(sample.obs)],['Latent',point(sample.states)]],{markers:[127],unit:'Sample'})+note('Forecast at sample 127. '+(sample.hit<0?'No future event.':'Event begins at sample '+sample.hit+'.')+' '+(sample.history[4][s.method]>=r.cut?'Alarm.':'No alarm.')))+
   card('Rolling score',plot([['64-sample window',sample.history.map((v,i)=>[63+16*i,v[s.method]])],['Training cutoff',[[63,r.cut],[127,r.cut]]]],{unit:'Window end'})+note('Five windows end before the forecast interval. Only the final score is used to classify a path.')))+
   deck(card('ROC curve',plot([['True positive rate',roc.map(a=>a.slice(0,2))],['Chance',[[0,0],[1,1]]]],{lo:0,hi:1,unit:'False positive rate'}))+
    card('Precision–recall',plot([['Precision',roc.map(a=>a.slice(1))],['Prevalence',[[0,(r.tp+r.fn)/test.length],[1,(r.tp+r.fn)/test.length]]]],{lo:0,hi:1,unit:'Recall'})))+
   deck(card('Calibration',plot([['Observed rate',cal],['Ideal',[[0,0],[1,1]]]],{lo:0,hi:1,unit:'Predicted frequency'})+note('Smoothed training frequencies in score quintiles. Held-out Brier score '+f(r.brier)+'. Ties can leave bins empty.'))+
   card('Performance by disturbance',tab(['Family','Events / 48','TP','FP','Missed'],r.byGroup.map(([k,n,tp,fp],i)=>[W.families[i],k,tp,fp,k-tp]))))+
   card('Compare warning methods',tab(['Score','ROC area','First onsets only','Precision','Recall','FPR','FNR','Mean lead','Brier'],warning.report.map((a,i)=>[`<button class="link" data-method="${i}">${W.methods[i]}</button>`,f(a.auc),a.firstOnset?f(a.firstOnset.auc):'—',pairs(a.precision),pairs(a.recall),pairs(a.fpr),pairs(1-a.recall),f(a.lead),f(a.brier)]))+note('Higher scores trigger alarms. A predictive score may respond to sensor noise, forcing or prior impairment. The last row is a deliberately naive baseline: how much of the recent window sat above 0.7. It beats most of the indicators overall and has the best Brier score, and it collapses on first onsets. This benchmark does not diagnose a bifurcation.'))
 }
 function decline(){
  record=declineData
  return declineView(s,declineData,{note,tab,card,deck,plot,stat,stats,plus,f,midpoint})
 }
 /*INTERVENTIONS*/
 /*COHORTS*/
 const renderers={trial:trial5,replay:replay5,population:population5,filters:filters5,design:design5,budget:budget4,allocate:allocate4,release:release4,pair:pair4,bridge:bridge4,decline,boundaries:bounds,combined:combo,control,transition,warning:early}
 const explanations={...info5,...details4,
  decline:'Both experiments vary all three capacities between 40% and 100%. Move the slider to select an actual sampled capacity. The upper row compares direct signaling at PARP1 0.2. The lower row tests a four-corner interaction at PARP1 1.5. These curves use independent, fixed-capacity runs. Time does not evolve along this axis.',
  boundaries:'With the other settings fixed, scan 0 to 3 by 0.25 and subdivide the first interval into eight parts. Bisect opposite signs eight times. Display bracket midpoints. NADPH changes regeneration and mitochondrial reserve scales the energy ceiling. A crossing is conditional on the chosen outcome and baseline.',
  combined:'All four runs share the DNA preset, OGG1 1, PARP1 1.5 and oxidant input 0.55. Pulse width 2, starts 3 and 10. Full and selected capacities differ only in the indicated resources. The dose map always uses standard cost and the direct signal.',
  control:'Local linear system ż = Jz + Bu, y = Cz. Wc and Wo integrate the outer products of exp(Jt)B and C exp(Jt), respectively. The target starts from zero. A single additive input acts on the selected coordinate. Gramians use Simpson quadrature. Gain is a property of the frozen system. Rank and cost are numerical and sensitive to conditioning.',
  transition:'The generator approximates drift −V′ with diffusivity D using reversible nearest-neighbor rates and reflecting endpoints. A lazy step P = I + Δt L advances observables. Its transpose moves probability mass. A committor solves Lq = 0 between absorbing sets. Mean time solves Lm = −1 below the upper set. Action uses the sum of uphill increments of V in one dimension. No full-network stochastic potential is assumed.',
  warning:'Each held-out path is evaluated once. The history ends at sample 127 and the future is 128 through 191. The training set uses independent seeds and 90% of the changing parameter amplitudes. ROC and PR curves vary the threshold. The operating point comes only from training. Wilson intervals are conditional on this synthetic sample.'
 }
 function methods(){if(Object.hasOwn(pages5,key)){show('Cohorts · '+pages5[key],'<p>'+info5[key]+'</p><p>All parameters and observations are synthetic. See COHORT_METHODS.md in the release for assumptions, controls and diagnostics.</p>');return}if(Object.hasOwn(intPages,key)){show('Interventions · '+intPages[key],'<p>'+details4[key]+'</p><p>All units and priors are synthetic. See INTERVENTIONS.md and CONTROL_METHODS.md in the release.</p>');return}show('Dynamics · '+pages[key],'<p>'+explanations[key]+'</p><h3>Scope</h3><p>Dimensionless synthetic models. Reserve settings change rates between runs and leave initial stocks fixed. The scalar transition and warning benchmarks have separate equations. See DYNAMICS.md with the release for full definitions and validation.</p>')}
 function exportView(){
  const text=JSON.stringify({version:Object.hasOwn(pages5,key)?'5.0.0':Object.hasOwn(intPages,key)?'4.0.0':'3.0.0',page:key,settings:s,assumptions:explanations[key],result:record})
  show(Object.hasOwn(pages5,key)?'Export cohort results':Object.hasOwn(intPages,key)?'Export interventions':'Export dynamics','<p>Snapshot with current settings, plotted quantities and numerical results.</p><textarea id="dynjson" aria-label="Analysis record"></textarea><div class="tools">'+btn('dsave','Download JSON')+btn('dcopy','Select text')+'</div>')
  $('dynjson').value=text;$('dcopy').onclick=()=>$('dynjson').select()
  $('dsave').onclick=()=>download((Object.hasOwn(pages5,key)?'cohorts-':Object.hasOwn(intPages,key)?'interventions-':'dynamics-')+key+'.json',text)
 }
 function body(){
  try{$('ares').innerHTML=renderers[key]()}catch(e){$('ares').textContent=e.message;record=null;return}
  main.querySelectorAll('[data-var]').forEach(el=>el.onchange=()=>{
   const k=el.dataset.var;s[k]=typeof s[k]==='number'?+el.value:el.value
   draw()
  })
  main.querySelectorAll('[data-level]').forEach(el=>el.onclick=()=>{[s.j,s.r]=el.dataset.level.split(',').map(Number);draw()})
  main.querySelectorAll('[data-slice]').forEach(el=>el.onclick=()=>{s.line=+el.dataset.slice;draw();window.scrollTo(0,0)})
  main.querySelectorAll('[data-method]').forEach(el=>el.onclick=()=>{s.method=+el.dataset.method;draw();window.scrollTo(0,0)})
  main.querySelectorAll('[data-joint]').forEach(el=>el.onclick=()=>{
   const [i,j]=el.dataset.joint.split(',').map(Number)
   s.control=0;s.carbon=i/2;s.dna=j*4/10;draw();window.scrollTo(0,0)
  })
  if($('custom5')){ $('custom5').value=s.points5;$('set5').onclick=()=>{try{s.points5=C5.custom($('custom5').value).join(', ');draw()}catch(e){$('custom5').setCustomValidity(e.message);$('custom5').reportValidity()}};$('custom5').oninput=()=>$('custom5').setCustomValidity('') }
  if($('atolocal'))$('atolocal').onclick=()=>{s.system='network';location.hash='dynamics/control'}
  if($('atocombo'))$('atocombo').onclick=()=>location.hash='dynamics/combined'
 }
 function draw(){
  let range=key==='decline'?'retain':key==='transition'?'x':(key==='control'&&s.system==='network'||key==='combined')?'time':null
  $('arange').innerHTML=range?slider('acursor',range==='retain'?'Fraction retained':range==='x'?'Starting state x':'Synchronized time',s[range],range==='retain'?.4:0,range==='time'?24:1,range==='retain'?.05:.025):''
  if(range){
   const el=$('acursor')
   fill(el)
   el.oninput=()=>{s[range]=+el.value;fill(el);el.previousElementSibling.querySelector('output').textContent=fmt(s[range],3);body()}
  }
  body()
 }
 function open(route){
  const id=route.split('/')[1]
  const pop=route.startsWith('#cohorts'),iv=route.startsWith('#interventions'),tabs=pop?pages5:iv?intPages:pages
  key=Object.hasOwn(tabs,id)?id:pop?'trial':iv?'budget':'boundaries'
  main.innerHTML=`<section class="intro"><div><div class="kicker">${pop?'Cohorts':iv?'Interventions':'Dynamics'} <i></i> Synthetic models</div><h1>${tabs[key]}</h1></div><div class="tools">${btn('adef','How to read this')}${btn('aexport','Export view')}</div></section><div class="atabs">${Object.entries(tabs).map(([k,v])=>`<a class="${key===k?'on':''}" href="#${pop?'cohorts':iv?'interventions':'dynamics'}/${k}">${v}</a>`).join('')}</div><div id="arange"></div><div id="ares"></div>`
  $('adef').onclick=methods;$('aexport').onclick=exportView
  draw();window.scrollTo(0,0)
 }
 $('popnav').onclick=()=>location.hash='cohorts/trial'
 $('intnav').onclick=()=>location.hash='interventions/budget'
 $('dynnav').onclick=()=>location.hash='dynamics/decline'
 return {open,methods,exportView}
})()
