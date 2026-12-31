// Paired challenge and nutrient histories. The map recomputes in a local worker.
const RestrictionUI=(()=>{
 const R=Restriction,E=R.effect,main=$('cr'),colors={adapted:'a',acute:'b',fed:'d',blocked:'c',memory:'text'}
 const labels={...R.labels,acute:'New to shortage',adapted:'Preconditioned',memory:'Matched start'}
 const axes={4:'Excess damage',2:'Total damage',3:'Unchallenged damage',6:'Induced defense',5:'Nutrient signal',1:'Nutrient supply',7:'Free GSH',8:'NADPH',9:'NAD⁺',13:'Oxidants',14:'Carbonyls',15:'DNA burden',16:'Protein damage',10:'Growth work',11:'Repair work'}
 const mapLabels={pulsePeak:'Pulse resistance',auc:'Excess area saved',total:'Total area saved',peak:'Maximum excess saved'}
 const scenarios=[['Moderate restriction',{}],['Deep shortage',{cut:.5}],['Refeeding',{during:0}],['Combined damage',{stress:3}],['No sensing',{sensing:false}],['Mild dose first',{hormesis:.1,cut:0,leadTime:0,gap:1,load:.75}]]
 const vars={cut:['Supply reduction',0,.9,.025,percent1],leadTime:['Conditioning time',0,12,.5],gap:['Gap at full supply',0,4,.5],load:['Pulse strength',0,2,.05],reserve:['Shared reserves',.4,1.2,.05,percent1],response:['Defense efficacy',0,2,.1,percent1],trade:['Growth suppression',0,1,.1,percent1],tau:['Induction time scale',1,10,.5],hormesis:['Damage-driven induction',0,4,.05],hormesisHalf:['Damage sensed at half',.05,4,.05]}
 const names=['adapted','acute','fed','memory','blocked'],on=new Set(names.slice(0,3))
 let tol=null,tc=new Map(),tw,td,tk=''
 let o={...R.defaults},sample,axis=4,mark=2,by='acute',measure='total',worker,delay,frame,mapKey='',cells=null,cache=new Map(),preset=0
 function percent1(v){return +(100*v).toFixed(1)+'%'}
 const signed=v=>v==null?'—':Math.abs(v)<.05?'0.0%':(v>0?'+':'')+fmt(v,1)+'%'
 const accent=v=>v==null||Math.abs(v)<.05?'dim':v>0?'a':'b'
 const choose=(key,items,value)=>Object.entries(items).map(([k,v])=>opt(k,v,value)).join('')
 const field=(key)=>{
  const [name,lo,hi,step,pretty]=vars[key]
  return `<label class="slider" for="cr-${key}"><span class="row"><span>${name}</span><output>${pretty?pretty(o[key]):+o[key].toFixed(3)}</output></span><input type="range" id="cr-${key}" data-cr="${key}" aria-label="${name}" value="${o[key]}" min="${lo}" max="${hi}" step="${step}"></label>`
 }
 function methods(){
  show('Calorie restriction · assumptions',`<p>This synthetic protocol models less available energy with other nutrients held adequate. The supply fraction is a dimensionless input. It has no mapping to a human diet.</p>
  <h3>What changes?</h3><p>Restriction lowers the energy ceiling and substrate available for NADPH renewal. A fast AMPK-like signal reduces growth work. Building a slower defense program costs work, and that program decays after refeeding. It changes antioxidant, glutathione, NADPH, NAD⁺ and repair capacities. Pulse inputs are identical in every arm. The response can help or hurt.</p>
  <h3>What counts as resistance?</h3><p>Each challenged trajectory has a control with identical nutrient history and no pulse. Excess damage is the difference in the summed oxidants, carbonyls, DNA burden and protein damage. Compare the peak excess during time 0–2. A positive gain means less excess damage. Area integrates positive excess through time 14. Total area also counts pre-existing burden from time 0 onward.</p>
  <h3>Matched start</h3><p>At time 0 the model assigns the preconditioned cell all 15 molecular states of the previously fed cell, retaining its nutrient signal and defense. This artificial reset isolates the effect of those two variables. Growth and work ledgers record actual history.</p>
  <h3>What is known?</h3><p><a href="https://pubmed.ncbi.nlm.nih.gov/23912304/" target="_blank" rel="noreferrer">Cultured fibroblasts exposed to serum</a> and <a href="https://pubmed.ncbi.nlm.nih.gov/19878145/" target="_blank" rel="noreferrer">mouse injury experiments</a> motivate this question. <a href="https://pubmed.ncbi.nlm.nih.gov/22660331/" target="_blank" rel="noreferrer">AMPK-dependent redox regulation</a> has been studied in tumor cells. All response coefficients here are hypotheses. See RESTRICTION.md for equations, tests and limitations.</p>`)
 }
 function layout(){
  main.innerHTML=`<section class="intro"><div><div class="kicker">Stress resistance <i></i> Synthetic cell model</div>
  <h1>Calorie restriction</h1><p>Does prior restriction help a cell withstand the same challenge on less fuel?</p></div>
  <div class="tools"><button id="crAge">Age &amp; data</button><button id="crInfo">${icon('info',16)} How it works</button><button id="crReset">${icon('reset',16)} Reset</button></div></section>
  <div class="crpresets">${scenarios.map(([title],i)=>`<button data-case="${i}" aria-pressed="${i===preset}">${title}</button>`).join('')}</div>
  <div class="crgrid"><aside class="crbox crinputs">
  <h2>${icon('tune')} Nutrient history</h2>
  ${field('cut')+field('leadTime')}
  <label>Supply from pulse onward<select id="crDuring">${choose('during',{follow:'Keep restriction',0:'100% · restore supply','0.2':'80% available','0.4':'60% available','0.6':'40% available','0.8':'20% available'},o.during??'follow')}</select></label>
  ${field('gap')}
  <h2>${icon('pulse')} Matched challenge</h2>
  <label>Damage source<select id="crStress">${choose('stress',R.names,o.stress)}</select></label>
  ${field('load')}
  <label class="crcheck"><input type="checkbox" id="crSensor" ${o.sensing?'checked':''}> Nutrient sensing</label>
  <details id="crAdvanced"><summary>Mechanism settings</summary>${['reserve','response','trade','tau'].map(field).join('')}
  <p>Shared reserves scale mitochondrial capacity, NADPH renewal and NAD⁺ salvage together. Defense efficacy changes the benefit of induction while its cost remains.</p>
  ${['hormesis','hormesisHalf'].map(field).join('')}
  <p>Damage-driven induction lets the cell's own damage load switch on the same defense program the nutrient signal switches on. At zero, the setting this repository publishes every number with, a mild stress before a bigger one never protects. Above zero it can, and the defense still costs the work it costs. The five mouse restriction doses fit best near 0.10, but zero stays inside their interval, so treat any positive value as an exploration rather than a measurement.</p></details>
  </aside>
  <div class="crlead">
  <div id="crSummary" class="crbox" aria-live="polite"></div>
  <section class="crbox crchart"><div class="row"><h2 id="crChartTitle">Response to stress</h2>
  <select id="crAxis" aria-label="Plotted variable">${choose('axis',axes,axis)}</select></div>
  <div id="crLegend" class="crlegend"></div>
  <div id="crPlot"></div><div class="crcursor"><input type="range" id="crMark" aria-label="Inspect time" min="-16" max="14" step=".1" value="${mark}"><output id="crAt"></output></div>
  <div id="crRead"></div>
  <p id="crExplain"></p></section>
  </div></div>
  <section class="crbox crwide"><h2>How strong a pulse can the cell tolerate?</h2><div id="crTolerance" aria-live="polite"></div></section>
  <section class="crbox crwide"><div class="row"><h2>Where does the effect reverse?</h2>
  <div class="tools"><select id="crMetric" aria-label="Sweep metric">${choose('metric',mapLabels,measure)}</select><select id="crRef" aria-label="Sweep comparison">${choose('ref',{acute:'vs sudden change',fed:'vs full supply'},by)}</select></div></div>
  <p id="crCaption"></p><div id="crBoundary"></div><div id="crMap" aria-live="polite"></div>
  <div class="crscale"><span>← Less damage</span><i></i><span>More damage →</span><span>Choose a cell to replay it</span></div></section>
  <section class="crbox crwide"><div class="row"><h2>Separate resistance from recovery</h2><button id="crCsv">${icon('download',16)} Trajectories CSV</button></div><div id="crDetails"></div></section>
  <section class="crbox crwide"><h2>What did defense cost?</h2><div id="crCost"></div></section>
  <div class="crfoot">Dimensionless model · t = −16 to 14 · uncalibrated hypotheses · supply fractions are simulation settings. <a href="#cohorts/trial">Compare adaptive maintenance policies →</a></div>`
  $('crAge').onclick=()=>location.hash='restriction'
  $('crInfo').onclick=methods;$('crReset').onclick=()=>use(0)
  main.querySelectorAll('[data-case]').forEach(el=>el.onclick=()=>use(+el.dataset.case))
  main.querySelectorAll('[data-cr]').forEach(el=>{
   fill(el)
   el.oninput=()=>{
    let k=el.dataset.cr,v=+el.value,pretty=vars[k][4];o[k]=v;fill(el)
    el.previousElementSibling.querySelector('output').textContent=pretty?pretty(v):v
    change()
   }
  })
  $('crDuring').onchange=e=>{o.during=e.target.value==='follow'?null:+e.target.value;change()}
  $('crStress').onchange=e=>{o.stress=+e.target.value;change()}
  $('crSensor').onchange=e=>{o.sensing=e.target.checked;change()}
  $('crAxis').onchange=e=>{axis=+e.target.value;chart()}
  $('crMark').oninput=e=>{mark=+e.target.value;cursor()}
  $('crMetric').onchange=e=>{measure=e.target.value;drawMap()}
  $('crRef').onchange=e=>{by=e.target.value;drawMap()}
  $('crCsv').onclick=exportCSV
  refresh()
 }
 function use(i){
  preset=i;o={...R.defaults,...scenarios[i][1]};axis=4;mark=2;by='acute';measure='total'
  on.clear();names.slice(0,3).forEach(k=>on.add(k));layout()
 }
 function change(){
  preset=-1
  main.querySelectorAll('[data-case]').forEach(el=>el.setAttribute('aria-pressed','false'))
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(refresh)
 }
 function refresh(){
  cancelAnimationFrame(frame)
  sample=R.compare(o)
  const {adapted:d,acute:a,fed:f,memory:m}=sample.runs
  const shortage=o.during??o.cut,gain=E(d.pulsePeak,a.pulsePeak),area=E(d.auc,a.auc),raw=E(d.total,a.total)
  const stat=(title,val,subtitle)=>`<div><span>${title}</span><strong style="color:var(--${accent(val)})">${signed(val)}</strong><small>${subtitle}</small></div>`
  const ref=shortage===0?'Full supply':'Sudden shortage'
  labels.acute=shortage===0?'No conditioning':'Sudden shortage'
  $('crSummary').innerHTML=`<div class="crmatch"><b>${percent1(1-shortage)} supply</b> for both cells from t = 0 <span>·</span> Matched pulse <b>${fmt(d.dose,3)} units</b></div>
   <div class="crstats">${stat('Pulse resistance',gain,'vs '+ref.toLowerCase())}${stat('Pulse resistance',E(d.pulsePeak,f.pulsePeak),'vs full supply') }${stat('Excess area saved',area,'vs '+ref.toLowerCase())}${stat('Total area saved',raw,'vs '+ref.toLowerCase())}</div>
   <div class="crnote" data-warn="${raw<0||gain<0}">${gain==null?'With no stress pulse there is no relative resistance to estimate.':gain>0&&raw<0?'A smaller pulse response hides greater total damage. Check the starting burden.':Math.abs(gain)<.05?'Little difference during the pulse. Compare the unchallenged baselines and recovery.':`Preconditioning produced <b>${fmt(Math.abs(gain),1)}% ${gain>0?'less':'more'} peak excess damage</b> during the pulse. With all 15 starting states matched, the gain was ${signed(E(m.pulsePeak,a.pulsePeak))}.`}</div>`
  chart();detail();planMap();planTolerance()
 }
 function cursor(){
  const idx=Math.round((mark+16)*10),x=52+692*idx/300
  $('crLine').setAttribute('x1',x);$('crLine').setAttribute('x2',x)
  $('crAt').textContent='t = '+fmt(mark,1);fill($('crMark'))
  $('crRead').innerHTML=names.filter(k=>on.has(k)).map(k=>{
   const y=sample.runs[k].rows[idx][axis]
   return `<span style="color:var(--${colors[k]})">${labels[k]} <b>${fmt(y,3)}</b></span>`
  }).join('')
 }
 function chart(){
  const shown=names.filter(k=>on.has(k))
  $('crLegend').innerHTML=names.map(k=>`<label style="--key:var(--${colors[k]})"><input type="checkbox" value="${k}" ${on.has(k)?'checked':''} ${on.size===1&&on.has(k)?'disabled':''}>${labels[k]}</label>`).join('')
  $('crLegend').querySelectorAll('input').forEach(el=>el.onchange=()=>{el.checked?on.add(el.value):on.delete(el.value);chart()})
  const runs=sample.runs,ys=shown.flatMap(k=>runs[k].rows.map(r=>r[axis]))
  const top=Math.max(...ys,1e-4)*1.06,low=Math.min(0,...ys),bottom=low>-.002*top?0:low
  const X=t=>52+692*(t+16)/30,Y=y=>34+210*(top-y)/(top-bottom)
  const txt=(x,y,v,anchor='middle',color='dim')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="var(--${color})">${v}</text>`
  const area=(a,b,key)=>`<rect x="${X(a)}" y="28" width="${X(b)-X(a)}" height="216" fill="var(--${key})" opacity=".075"/>`
  const start=-o.leadTime-o.gap
  let parts=area(start,-o.gap,'a')+area(0,2,'b')+txt(X(1),18,'Pulse','middle','b')+txt(X(8.5),18,'Follow-up')
  if(o.leadTime>=4)parts+=txt(X(start+o.leadTime/2),18,'Conditioning','middle','a')
  for(let j=0;j<=4;j++){
   let a=bottom+(top-bottom)*j/4
   parts+=`<path d="M52 ${Y(a)}H744" stroke="var(--grid)"/>`+txt(44,Y(a)+4,Math.abs(a)<1e-9?'0':Math.abs(a)<.01?a.toExponential(0):Number(a.toPrecision(3)),'end')
  }
  for(let t of [-16,-12,-8,-4,0,2,6,10,14])parts+=txt(X(t),264,t)
  for(let t of [0,2])parts+=`<path d="M${X(t)} 28V244" stroke="var(--b)" stroke-dasharray="3 4" opacity=".55"/>`
  for(let k of shown.slice().reverse()){
   const path=runs[k].rows.map(r=>X(r[0]).toFixed(2)+','+Y(r[axis]).toFixed(2)).join(' ')
   parts+=`<polyline points="${path}" stroke="var(--${colors[k]})" stroke-width="${k==='adapted'?3:2.2}" stroke-dasharray="${k==='fed'?'6 4':k==='memory'?'2 3':'none'}" fill="none" stroke-linejoin="round"/>`
  }
  const strip=axis===6?1:6,scale=v=>334-38*v
  parts+=txt(52,287,strip===6?'Induced defense · 0 to 1':'Supply · 0 to 1','start')+txt(744,287,'Same time axis','end')
  parts+=`<path d="M52 334H744" stroke="var(--grid)"/><path d="M${X(0)} 281V334" stroke="var(--b)" stroke-dasharray="3 4"/>`
  for(let k of shown.slice().reverse()){
   const dots=runs[k].rows.map((r,i,list)=>{
    const x=X(r[0]).toFixed(2),v=scale(r[strip]).toFixed(2)
    return (strip===1&&i&&list[i-1][strip]!==r[strip]?x+','+scale(list[i-1][strip]).toFixed(2)+' ':'')+x+','+v
   }).join(' ')
   parts+=`<polyline points="${dots}" stroke="var(--${colors[k]})" stroke-width="${k==='adapted'?2.7:2}" stroke-dasharray="${k==='fed'?'6 4':k==='memory'?'2 3':'none'}" fill="none"/>`
  }
  $('crPlot').innerHTML=`<svg viewBox="0 0 760 345" role="img" aria-label="${axes[axis]} through time, with ${axes[strip]} below. Pulse at zero to two.">${parts}<line id="crLine" y1="28" y2="334" stroke="var(--text)" opacity=".55"/></svg>`
  $('crPlot').onclick=e=>{
   const b=$('crPlot').querySelector('svg').getBoundingClientRect()
   mark=Math.max(-16,Math.min(14,Math.round(((e.clientX-b.left)/b.width*760-52)/692*300-160)/10))
   $('crMark').value=mark;cursor()
  }
  $('crExplain').textContent=axis===4?'Excess damage subtracts each cell’s own unchallenged path. Pulse resistance compares peak excess over t = 0–2. Positive percentages mean less damage.':axis===6?'A delayed defense program builds at an energy cost and fades after refeeding.':axis===2?'Total damage adds oxidants, carbonyls, DNA burden and damaged protein. It includes damage already present at the challenge.':'Select a point to inspect all visible trajectories at the same time. All quantities use model units.'
  cursor()
 }
 function detail(){
  const r=sample.runs
  $('crDetails').innerHTML=`<div class="crscroll"><table><thead><tr><th>History</th><th>Pulse input</th><th>Initial damage</th><th>Defense at 0</th><th>Pulse peak¹</th><th>Excess area</th><th>Total area</th><th>90% return²</th></tr></thead><tbody>${names.map(k=>{
   let v=r[k]
   return `<tr><td style="color:var(--${colors[k]})">${labels[k]}</td>${[v.dose,v.baseline,v.defense,v.pulsePeak,v.auc,v.total].map(a=>'<td>'+fmt(a,3)+'</td>').join('')}<td>${v.recovery==null?(o.load?'Beyond window':'—'):fmt(v.recovery)}</td></tr>`
  }).join('')}</tbody></table></div>
   <p>¹ Maximum extra damage during the two-unit pulse. ² Time from pulse end until excess stays below 10% of its full-window peak through t = 14.</p>
   <p><b>Matched start</b> gives the preconditioned cell all 15 molecular states of the previously fed cell at t = 0. Only its nutrient signal and defense persist alongside the work counters. <b>Sensing off</b> repeats the restriction history without the nutrient response.</p>`
  const d=r.adapted,a=r.acute
  $('crCost').innerHTML=`<div class="crworkkey">${['Growth','Induction','Maintenance','Unused'].map((k,i)=>`<span style="color:var(--${['d','c','a','dim'][i]})">● ${k}</span>`).join('')}</div>`+
   ['fed','acute','adapted','blocked'].map(k=>{
    const v=r[k],vals=[v.growth,v.build,v.work,Math.max(0,v.supply-v.work-v.growth-v.build)]
    return `<div class="crwork"><span>${labels[k]}</span><div>${vals.map((x,i)=>`<i style="width:${100*x/Math.max(...names.map(q=>r[q].supply))}%;background:var(--${['d','c','a','edge'][i]})"></i>`).join('')}</div><small>${fmt(v.supply)} units</small></div>`
   }).join('')+`<p>Before the pulse, the preconditioned cell spent <b>${fmt(d.preGrowth)}</b> units on growth versus <b>${fmt(a.preGrowth)}</b> in the previously fed cell. It spent <b>${fmt(d.preBuild)}</b> on building defenses. Bars show available work for the entire run. Supply also depends on mitochondrial damage and NAD⁺.</p>`
 }
 function stopTolerance(){clearTimeout(td);if(tw)tw.terminate();tw=null}
 function planTolerance(){
  const key=JSON.stringify({...o,load:0})
  if(key===tk&&tw){$('crTolerance').textContent='Estimating threshold…';return}
  stopTolerance();tk=key;tol=tc.get(key)||null
  function done(value){
   if(tk!==key)return
   stopTolerance();tol=value
   if(tc.size>=20)tc.delete(tc.keys().next().value)
   tc.set(key,value)
   const r=value.results,a=r.acute.level,d=r.adapted.level
   const gain=a==null||d==null?null:100*(d/a-1)
   $('crTolerance').innerHTML=`<div class="crtol"><div>${['adapted','acute','fed','blocked'].map(k=>{
    let v=r[k].level
    return `<div class="crwork"><span>${labels[k]}</span><div><i style="width:${50*(v??2)}%;background:var(--${colors[k]})"></i></div><small>${v==null?'No crossing':fmt(v,3)}</small></div>`
   }).join('')}</div><div><strong style="color:var(--${accent(gain)})">${signed(gain)}</strong><span>pulse strength vs ${labels.acute.toLowerCase()}</span></div></div>
   <p>Each bar shows the first estimated pulse strength where peak excess reaches 1.0 model unit during the pulse. Higher means a larger challenge is needed. The scan varies strength from 0 to 2 independently of the selected pulse. This threshold is illustrative.</p>`
  }
  if(tol){done(tol);return}
  $('crTolerance').textContent='Estimating threshold…'
  td=setTimeout(()=>{
   const fallback=()=>{stopTolerance();try{done(R.tolerance(o))}catch(e){$('crTolerance').textContent=e.message}}
   try{
    const url=URL.createObjectURL(new Blob([$('netcore').textContent,'\n',$('crcore').textContent,'\nself.onmessage=e=>postMessage(Restriction.tolerance(e.data))'],{type:'text/javascript'}))
    tw=new Worker(url);URL.revokeObjectURL(url)
    tw.onmessage=e=>done(e.data);tw.onerror=fallback;tw.postMessage(o)
   }catch(e){fallback()}
  },120)
 }
 function stopMap(){clearTimeout(delay);if(worker)worker.terminate();worker=null}
 function planMap(){
  const key=JSON.stringify({...o,cut:0,leadTime:0})
  if(mapKey===key&&(cells||worker)){drawMap();if(!cells)$('crMap').textContent='Computing 119 matched comparisons…';return}
  mapKey=key;stopMap();cells=cache.get(key)||null
  drawMap()
  if(cells)return
  $('crMap').textContent='Computing 119 matched comparisons…'
  delay=setTimeout(()=>{
   const done=data=>{
    if(mapKey!==key)return
    cells=data;if(cache.size>=12)cache.delete(cache.keys().next().value)
    cache.set(key,data);stopMap();drawMap()
   }
   function fallback(){
    stopMap()
    try{done(R.map(o))}catch(e){$('crMap').textContent='Sweep unavailable. '+e.message}
   }
   try{
    const src=[$('netcore').textContent,'\n',$('crcore').textContent,'\nself.onmessage=e=>postMessage(Restriction.map(e.data))']
    const url=URL.createObjectURL(new Blob(src,{type:'text/javascript'}))
    worker=new Worker(url);URL.revokeObjectURL(url)
    worker.onmessage=e=>done(e.data);worker.onerror=fallback;worker.postMessage(o)
   }catch(e){fallback()}
  },130)
 }
 function drawMap(){
  $('crCaption').textContent='Columns vary supply reduction before the pulse. Rows vary conditioning time. '+(o.during==null?'The shortage continues through the pulse.':'Pulse and follow-up use '+percent1(1-o.during)+' supply.')+' Values are percentage reductions in '+({pulsePeak:'peak excess during the pulse',peak:'peak excess through t = 14',auc:'positive excess area',total:'total damage area'}[measure])+' relative to '+(by==='fed'?'full supply.':'the same pulse supply without prior conditioning.')
  if(!cells){$('crBoundary').textContent='';return}
  const focus=R.durations.slice().sort((a,b)=>Math.abs(a-o.leadTime)-Math.abs(b-o.leadTime))[0]
  const line=cells.filter(c=>c.leadTime===focus),brackets=[]
  for(let j=1;j<line.length;j++){
   const a=line[j-1],b=line[j]
   if(a[by][measure]*b[by][measure]<0)brackets.push(percent1(a.cut)+'–'+percent1(b.cut))
  }
  $('crBoundary').textContent='At '+focus+' conditioning units, '+(brackets.length?'the sign changes between sampled reductions of '+brackets.join(' and ')+'.':'no neighboring samples have opposite signs.')
  const print=v=>v==null?'—':Math.abs(v)<.05?'0':(v>0?'+':'−')+(Math.abs(v)<10?Math.abs(v).toFixed(1):Math.abs(v).toFixed(0))
  let html='<div class="crmatrix"><span>Time</span>'+R.cuts.map(c=>'<span>'+percent1(c)+'</span>').join('')
  for(let t of R.durations.slice().reverse()){
   html+='<span>'+t+'</span>'
   for(let c of R.cuts){
    let gain=cells.find(v=>v.cut===c&&v.leadTime===t)[by][measure],color=accent(gain),weight=3+39*Math.min(1,Math.abs(gain||0)/40)**.7
    let hint=percent1(c)+' reduction, '+t+' time units, '+signed(gain)
    html+=`<button type="button" title="${hint}" aria-label="${hint}" aria-pressed="${Math.abs(o.cut-c)<1e-8&&t===o.leadTime}" data-dose="${c}" data-duration="${t}" style="--tint:var(--${color});--strength:${weight}%">${print(gain)}</button>`
   }
  }
  $('crMap').innerHTML=html+'</div>'
  $('crMap').querySelectorAll('button').forEach(el=>el.onclick=()=>{
   o.cut=+el.dataset.dose;o.leadTime=+el.dataset.duration;preset=-1
   layout();window.scrollTo(0,0)
  })
 }
 function exportCSV(){
  if(!sample)return
  const text=['arm,'+R.fields.join(',')]
  for(let k of R.arms)sample.runs[k].rows.forEach(row=>text.push([k,...row].join(',')))
  download('restriction-trajectories.csv',text.join('\n'),'text/csv')
 }
 function exportView(){
  refresh()
  const text=JSON.stringify({version:'6.0.0',model:'synthetic nutrient conditioning',...sample,tolerance:tol,sweep:cells,sweepState:cells?'ready':'pending',metric:measure,reference:by})
  show('Export calorie restriction',`<p>Five challenged histories and their unchallenged controls. All units are synthetic. ${cells?'The 119-cell sweep is included.':'The sweep is computing. Reopen to include it.'} ${tol?'Pulse thresholds included.':'Thresholds pending. Reopen to include them.'}</p><div class="tools"><button id="crJSON">Download JSON</button><button id="crTraces">Trajectories CSV</button><button id="crSweep" ${cells?'':'disabled'}>Sweep CSV</button></div><textarea id="crData" aria-label="Restriction record" readonly></textarea>`)
  $('crData').value=text;$('crJSON').onclick=()=>download('restriction.json',text);$('crTraces').onclick=exportCSV
  $('crSweep').onclick=()=>{
   let lines=['cut,leadTime,reference,pulsePeak_pct,peak_pct,auc_pct,total_pct']
   for(let v of cells)for(let b of ['fed','acute'])lines.push([v.cut,v.leadTime,b,...['pulsePeak','peak','auc','total'].map(k=>v[b][k])].join(','))
   download('restriction-sweep.csv',lines.join('\n'),'text/csv')
  }
 }
 function leave(){cancelAnimationFrame(frame);stopMap();stopTolerance()}
 function open(){layout();window.scrollTo(0,0)}
 return {open,leave,methods,exportView}
})()
