// Experimental data and counterfactual reserve sweeps deliberately use separate plots.
const AgeUI=(()=>{
 const X=CRStudy,H=CRHormesis,A=CRReserve,f=X.fit,m=f.mouse,main=$('cr')
 const metrics={total:'Total burden · 14 units',peak:'Peak excess · pulse',excess:'Excess area · 14 units',auc3:'Daily area · 3 units',at2:'Burden at 2 units'}
 const presets={oldFit:'Older reserves + weaker response',oldLowFit:'Also reduce NADPH',old:'Older reserves alone',oldLow:'Older reserves + low NADPH',adultFit:'Intermediate + fitted response',adult:'Intermediate reserves',young:'Young reference',gainOnly:'Weaker response alone',nad:'Lower NAD⁺ alone',ph:'Lower NADPH alone',mito:'Lower mitochondrial work',mitoPerGram:'Mitochondria counted per gram of tissue',oldPerGram:'Older reserves, mitochondria per gram',oldPerGramFit:'Older reserves per gram + weaker response',triple:'All three at 70%',salvage:'Lower NAD⁺ salvage alone',renewal:'Lower NADPH renewal alone'}
 const sliders={nad:'NAD⁺ pool ceiling',ph:'NADPH pool ceiling',mito:'Mitochondrial work',gain:'Induced defense gain',salvage:'NAD⁺ salvage rate',renewal:'NADPH renewal rate'}
 const pct=x=>Number((100*x).toFixed(1))+'%',one=z=>Number(z).toFixed(1),change=z=>Math.abs(z)<.05?'No change':one(Math.abs(z))+'% '+(z>0?'lower':'higher')
 const heading=(type,title)=>`<h2>${icon(type)} ${title}</h2>`
 const lim=mode=>{const c=CRRepair.curves[mode+'-young-sustained-0'];return c?one(100*c[0])+'%':'not computed'}
 const names=(d,current)=>Object.entries(d).map(([k,v])=>`<option value="${k}" ${k==current?'selected':''}>${v}</option>`).join('')
 const src=(url,t)=>`<a href="${url}" target="_blank" rel="noreferrer">${t} ↗</a>`
 const format=(k,v)=>k==='gain'?v.toFixed(2)+'×':pct(v)
 const colors=['a','c','b'],key=k=>`<i style="background:var(--${k})"></i>`
 let link,chosen,params,post,stress,metric,mark,worker,timer,curves,ticket=0
 function reset(){link='nuclear';chosen='oldFit';params={...X.cases[chosen]};post='sustained';stress=0;metric='total';mark=14}
 reset()
 function slider(k){
  const val=params[k]
  return `<label class="slider" for="a-${k}"><span class="row"><span>${sliders[k]}</span><output>${format(k,val)}</output></span><input id="a-${k}" type="range" min="${k==='gain'?0:.4}" max="${k==='gain'?4:1}" step=".001" value="${val}" data-age="${k}"></label>`
 }
 function open(){
  leave()
  main.innerHTML=`<div class="age"><section class="intro"><div><div class="kicker">Calorie restriction <i></i> Rodent data &amp; model</div><h1>How does the protective window change with age?</h1>
  <p>A simulated kidney cell is put under the same stress twice, once fed normally and once on less energy. Below some level of restriction the restricted cell takes less damage. Above it, more. That crossing point is the protective window, and this page asks how far it moves when the cell has less to spend. The model is fitted to mouse and rat kidney injury data. It says nothing about people, other organs or lifespan.</p></div>
  <div class="tools"><button id="aHistory">Time courses ${icon('arrow',15)}</button><button id="aInfo">${icon('info',15)} Methods</button></div></section>
  <div class="aglayout"><aside class="crbox crinputs">
  <div class="row">${heading('tune','Reserve profile')}<button class="bare" id="aReset">${icon('reset',15)} Reset</button></div>
  <label>Model scenario<select id="aChoose">${names(presets,chosen)}<option value="custom" disabled ${!chosen?'selected':''}>Custom</option></select></label>
  ${['nad','ph','mito','gain'].map(slider).join('')}
  <details><summary>Renewal rates</summary>${['salvage','renewal'].map(slider).join('')}<p>Pool size and renewal rate can change independently.</p></details>
  <label>DNA repair model<select id="aLink">${names({nuclear:'Nuclear BER assay',mitochondrial:'Mitochondrial BER assay',original:'Kidney injury fit alone',none:'No repair change'},link)}</select></label>
  <label>After the challenge begins<select id="aPost">${names({sustained:'Maintain restriction',refeed:'Restore full supply'},post)}</select></label>
  <label>Stress source<select id="aStress">${names(Restriction.names,stress)}</select></label>
  <p class="agcall">The animal studies tested restriction before kidney injury. Every window here is a model projection.</p>
  </aside>
  <div class="agbody">
  <section class="crbox agchart">
   <div class="row">${heading('chart','Projected protection')}<select id="aMetric" aria-label="Projection outcome">${names(metrics,metric)}</select></div>
   <div class="aglead">${key('a')} Young reference ${key('c')} Older reserves only ${key('b')} <span id="aLabel">Your profile</span></div>
   <div id="aPlot" aria-live="polite"></div>
   <label for="aCut" class="slider"><span class="row">Supply reduction to inspect <output id="aVal">${pct(mark/40)}</output></span><input type="range" id="aCut" min="0" max="28" step="1" value="${mark}"></label>
   <div id="aNumbers" class="agnumbers"></div>
   <div id="aRepair" class="agrepair"></div>
   <div id="aNote"  class="agfine"></div>
  </section></div></div>
  <section class="crbox agassay">
   ${heading('layers','Does restriction increase DNA repair?')}
   <p>${src(CRRepair.source.article,'Stuart et al. (2004)')} measured uracil-initiated base excision repair (BER) synthesis in mouse kidney extracts after long-term 40% restriction. Relative to controls, <b>nuclear repair rose about 42%</b> and <b>mitochondrial repair fell about 30%</b>. Liver nuclear repair rose about 26%, without statistical significance.</p>
   <p>Use <b>DNA repair model</b> to apply either kidney measurement to the same downstream repair step. Each matches one long-term observation. Seven-unit curves are projections. The model has one DNA compartment and cannot predict the two compartments simultaneously.</p>
   <p><b>The repair link is not what sets the window.</b> For the young reference under sustained oxidant stress the limit is ${lim('original')} with the kidney injury fit, ${lim('nuclear')} with the nuclear assay, ${lim('none')} with no repair change at all and ${lim('mitochondrial')} with the mitochondrial assay. Every repair assumption on offer, including removing the link, moves the limit by about six points. Moving the energy supply and network constants inside what the data allow moves it by more than twenty. Energy supply is doing the work.</p>
  </section>
  <section class="agevidence crbox" id="aEvidence">
    <div class="row">${heading('flask','How well did the original kidney injury fit transfer?')}<button id="aExport">${icon('download',15)} Export data</button></div>
    <div class="agcompare"><div><h3>Mouse dose response <span>Fit</span></h3>
    <p>One week of restriction, then refeeding. Lower serum urea area indicates less kidney injury.</p>
    <div id="aMouse"></div>
    <div class="aglead">${key('text')} Observed ± SEM ${key('a')} Fitted ${key('dim')} Original</div>
    <p>RMSE fell from <b>${one(m.rmsePP.original)}</b> to <b>${one(m.rmsePP.pred)}</b> percentage points. Leaving out one restriction level at a time gave <b>${one(m.rmsePP.loo)}</b> points. The largest error on an omitted dose occurred at 50%.</p>
    ${src(X.data.mouse.article,'Robertson et al. (2015)')} · ${src(X.data.mouse.figure,'Figure 1F')}
    </div><div><h3>Rat kidney injury <span>Age fit &amp; check</span></h3><p>Reduction in blood urea nitrogen 48 hours after injury at 35% restriction. Higher values indicate greater protection.</p>
    <div id="aRats"></div>
    <div class="aglead">${key('text')} Observed ${key('c')} Reserves only ${key('b')} With age fit</div>
    <p>The old group in 2020 showed an estimated <b>${one(100*(1-X.transfer[7].measured))}%</b> reduction. The authors found no significant protection. Old rats had twice the conditioning duration of young rats in that study.</p>
    ${src(X.data.rat18.article,'Andrianova et al. (2018)')} · ${src(X.data.rat20.article,'2020 follow-up')}</div></div>
    <details><summary>Inspect measurements, assumptions and the disputed 2018 labels</summary><div id="aRecords"></div></details>
  </section>
  <section class="crbox aghorm">
   <div class="row">${heading('pulse','Does a mild dose first protect?')}<select id="aHormSet" aria-label="Damage-driven induction setting">${H.restriction.map((r,i)=>`<option value="${i}">${r.hormesis?`Induction ${r.hormesis.toFixed(2)}, sensed at half ${r.hormesisHalf}`:'Off · as published'}</option>`).join('')}</select></div>
   <div id="aHorm"></div>
  </section>
  <section class="crbox agcube">
   <div class="row">${heading('matrix','How the three reserves interact')}<select id="aCubeMode" aria-label="Grid stress"><option value="0">Oxidants</option><option value="3">Combined</option></select></div>
   <p>Each square gives the estimated upper limit of protection for total burden during continued restriction. These panels use the kidney injury fit alone and hold defense gain at ${m.gain.toFixed(2)}×. Select a square to inspect the curve.</p>
   <div id="aCube"></div><div class="agfine">NADPH pool increases across each row. NAD⁺ pool decreases down each column. Grid interpolation at 2.5-point spacing can miss narrow intervals. A dash means no benefit detected.</div>
  </section>
  <div class="agfine">Seven model units before the pulse · projections use an equal-weight damage score · no human dietary conversion. ${src('https://github.com/InquilineKea/biologicalresilienceobservatory/blob/main/CALIBRATION.md','Read the full analysis')}</div></div>`
  $('aChoose').onchange=e=>{chosen=e.target.value;params={...X.cases[chosen]};sync();update()}
  $('aHistory').onclick=()=>location.hash='restriction/history'
  $('aInfo').onclick=methods;$('aExport').onclick=exportView
  $('aReset').onclick=()=>{reset();open()}
  $('aLink').onchange=e=>{link=e.target.value;update()}
  $('aPost').onchange=e=>{post=e.target.value;update()}
  $('aStress').onchange=e=>{stress=+e.target.value;update()}
  $('aMetric').onchange=e=>{metric=e.target.value;draw()}
  $('aCut').oninput=e=>{mark=+e.target.value;draw()}
  main.querySelectorAll('[data-age]').forEach(el=>el.oninput=()=>{
   const k=el.dataset.age;params[k]=+el.value;chosen=null;sync();update()
  })
  $('aCubeMode').onchange=cube
  $('aHormSet').onchange=hormesis
  evidence();hormesis();cube();sync();update();window.scrollTo(0,0)
 }
 function sync(){
  $('aChoose').value=chosen||'custom'
  main.querySelectorAll('[data-age]').forEach(el=>{
   const k=el.dataset.age;el.value=params[k];fill(el);el.previousElementSibling.querySelector('output').textContent=format(k,params[k])
  })
  $('aLink').value=link;$('aStress').value=String(stress);$('aPost').value=post;$('aMetric').value=metric
 }
 function ready(name){
  const k=link+'-'+name+'-'+post+'-'+stress,rec=CRRepair.curves[k]
  if(!rec)return null
  return {points:rec[1].map((r,i)=>Object.fromEntries([['cut',i/40],['capacity',r[5]],['completed',r[6]],...A.metrics.map((t,j)=>[t,r[j]])])),roots:[[0,rec[0]]]}
 }
 function leave(){ticket++;clearTimeout(timer);if(worker)worker.terminate();worker=null}
 function update(){
  leave();const seq=ticket
  $('aLabel').textContent=chosen?presets[chosen]:'Custom profile'
  const finish=custom=>{if(seq!==ticket)return;curves=[ready('young'),ready('old'),custom];draw()}
  if(chosen&&ready(chosen)){finish(ready(chosen));return}
  curves=null;$('aPlot').style.opacity='.5';$('aNumbers').textContent='Computing the matched controls…';$('aNote').textContent=''
  $('aRepair').textContent=''
  const o={...params,post,stress,berLog:CRRepair.links[link].b,trackBER:true}
  timer=setTimeout(()=>{
   const fallback=()=>{if(seq===ticket)finish(A.live(o))}
   try{
    const url=URL.createObjectURL(new Blob([$('netcore').textContent,'\n',$('crcore').textContent,'\nself.onmessage=e=>postMessage(CRReserve.live(e.data))'],{type:'text/javascript'}))
    worker=new Worker(url);URL.revokeObjectURL(url)
    worker.onmessage=e=>{if(seq===ticket){worker.terminate();worker=null;finish(e.data)}}
    worker.onerror=e=>{e.preventDefault();fallback()};worker.postMessage(o)
   }catch(e){fallback()}
  },120)
 }
 const line=(x,y,u,v,c='line',d='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="var(--${c})" ${d}/>`
 const txt=(x,y,t,a='middle',c='dim',z=13,extra='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="var(--${c})" text-anchor="${a}" ${extra}>${t}</text>`
 const dot=(x,y,c,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="var(--${c})" stroke="var(--panel)" stroke-width="1.4"/>`
 const curve=(arr,c,w=3,attr='')=>`<polyline fill="none" stroke="var(--${c})" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}" points="${arr.map(v=>v.join(',')).join(' ')}" ${attr}/>`
 const svg=(w,h,title,s)=>`<svg width="100%" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}"><title>${title}</title>${s}</svg>`
 function draw(){
  fill($('aCut'));$('aVal').textContent=pct(mark/40)
  if(!curves)return
  const ww=820,hh=284,x=v=>61+v*1040,y=v=>129-1.10*v
  const spans=curves.map(c=>metric==='total'?c.roots:A.windows(c.points,metric))
  let g=`<defs><clipPath id="agMask"><rect x="60" y="14" width="730" height="226"/></clipPath></defs><rect x="61" y="19" width="728" height="110" fill="var(--a)" opacity=".035"/>`
  for(let v of [-100,-50,0,50,100])g+=line(61,y(v),789,y(v),v?'grid':'dim')+txt(52,y(v)+4,(v>0?'+':v<0?'\u2212':'')+Math.abs(v)+'%','end',v>0?'a':v<0?'b':'dim',v?14:13)
  for(let j=0;j<=7;j++)g+=txt(x(j/10),259,(j*10)+'%')
  g+=txt(425,280,'Modeled supply reduction')+line(x(mark/40),18,x(mark/40),239,'dim','stroke-dasharray="4 5"')
  for(const [j,c] of curves.entries()){
   const dots=c.points.map(p=>[p.cut,p[metric]])
   if(metric==='total')for(const pair of spans[j])for(const t of pair)if(t&&t<.7)dots.push([t,0])
   dots.sort((u,v)=>u[0]-v[0])
   g+=curve(dots.map(p=>[x(p[0]),y(p[1])]),colors[j],j===2?3.5:2.7,`clip-path="url(#agMask)" ${j===1?'stroke-dasharray="6 5"':''}`)
   const v=c.points[mark][metric]
   g+=dot(x(mark/40),y(Math.max(-100,v)),colors[j],5)
  }
  const plot=$('aPlot')
  plot.style.opacity=1
  plot.innerHTML=svg(ww,hh,'Percent reduction relative to the same reserve profile at full supply',g)
  plot.onclick=e=>{
   const r=plot.querySelector('svg').getBoundingClientRect()
   const scale=Math.min(r.width/ww,r.height/hh)
   mark=Math.min(28,Math.max(0,Math.round(((e.clientX-r.left-(r.width-ww*scale)/2)/scale-61)/26)))
   $('aCut').value=mark;draw()
  }
  const interval=s=>s.length?s.map(([l,r])=>(l>0?pct(l)+'–':'')+(r==null?'≥70%':pct(r))).join(', '):'None'
  const at=['Young','Reserves only','Your profile']
  $('aNumbers').innerHTML=curves.map((c,j)=>`<div><small>${at[j]} · window limit</small><strong style="color:var(--${colors[j]})">${interval(spans[j])}</strong><span>${change(c.points[mark][metric])} at ${pct(mark/40)}</span></div>`).join('')
  let band=''
  if(metric==='total'&&post==='sustained'&&stress===0){
   const slot={young:'young',old:'old',oldFit:'weak'}[chosen]
   const R=X.robustness&&X.robustness.modes.crnet
   if(slot&&R){
    const b=R.limits[slot]
    band=` <b>How firm is this?</b> Refitting with every unmeasured constant moved by 25% gives limits from <b>${one(b[0])}% to ${one(b[2])}%</b> for this profile, across the ${R.fitsData} of ${R.drawn} draws that still fit the rodent data. The gain interval alone, shown in earlier versions, was far narrower.`
   }else if(R){
    band=` Limits for a custom profile carry the same uncertainty as the named ones: refitting with the unmeasured constants moved by 25% spans tens of points, not the width of the gain interval.`
   }
  }
  const v=curves[2].points[mark],full=curves[2].points[0]
  $('aRepair').innerHTML=`<b>DNA repair at ${pct(mark/40)} reduction</b><span>Capacity at pulse onset <b>${v.capacity.toFixed(3)}×</b></span><span>Completed repair over 14 units <b>${full.completed>1e-10?(v.completed/full.completed).toFixed(3)+'×':'No control flux'}</b></span><small>Relative to your full-supply control. ${v.completed===0?'No repair was completed in this interval.':''} Completion depends on lesion load and available work. A lower count can also mean fewer lesions needed repair.</small>`
  $('aNote').innerHTML=`A <b style="color:var(--a)">+</b> value means less damage than the same profile at full supply; a <b style="color:var(--b)">\u2212</b> value means more. The chart clips losses beyond 100%. ${metric==='total'?'Sign changes are refined by bisection.':'Limits use linear interpolation on a 2.5-point grid.'}${band}`
 }
 function evidence(){
  let s='',x=j=>52+j*87,y=v=>196-1.45*(v-20)
  const measured=[1,...m.observed]
  for(let i=20;i<=120;i+=20)s+=txt(42,y(i)+4,i+'%','end')+line(52,y(i),487,y(i))
  for(let j=0;j<6;j++)s+=txt(x(j),216,10*j+'%')
  s+=txt(270,236,'Restriction before injury')+txt(52,20,'Serum urea area vs control','start')
  for(const [z,c] of [[m.original,'dim'],[m.pred,'a']])s+=curve([1,...z].map((v,j)=>[x(j),y(100*v)]),c,c==='a'?3:2,c==='a'?'':'stroke-dasharray="5 5"')
  measured.forEach((v,j)=>{
   const a=y(100*(v+m.sem[j])),b=y(100*(v-m.sem[j])),u=x(j)
   s+=line(u,a,u,b,'text')+line(u-5,a,u+5,a,'text')+line(u-5,b,u+5,b,'text')+dot(u,y(100*v),'text')
  })
  $('aMouse').innerHTML=svg(508,244,'Serum urea area in mice. Points show digitized means with one SEM.',s)
  s='';const xt=v=>134+v*5.7
  for(let j=0;j<=60;j+=20)s+=txt(xt(j),21,j+'%')+line(xt(j),32,xt(j),226)
  ;['Adult · 2018','Old · 2018','Young · 2020','Old · 2020'].forEach((label,j)=>{
   const t=X.transfer[j+4],v=54+j*48
   s+=txt(118,v,label,'end','text')+txt(118,v+15,j<2?'age fit':'held out','end','dim',12)
   for(const [idx,k] of ['measured','shared','age'].entries()){
    const val=100*(1-t[k]),col=['text','c','b'][idx],b=v+11*(idx-1)
    s+=line(134,b,xt(val),b,col,'stroke-width="6" stroke-linecap="round"')+txt(xt(val)+9,b+4,one(val),'start',col,11)
   }
  })
  $('aRats').innerHTML=svg(508,244,'Rat study comparisons, lower blood urea nitrogen after restriction, percent.',s)
  const resolved=X.transfer[1],missPP=100*((1-resolved.measured)-(1-resolved.age))
  $('aRecords').innerHTML=`<p>The 2018 Results assign 33.6 mM to 25% and 18.6 mM to 35% in young rats, and Figure 1A reverses those labels. The paper settles it: only 35% was tested in adult and old rats, because that dose worked better in young ones. The text reading is now scored as a held-out check and the figure reading stays on record. Neither enters the fit.</p>
  <p>On that restored 35% point the young rats lost <b>${one(100*(1-resolved.measured))}%</b> of their injury while the model predicts <b>${one(100*(1-resolved.age))}%</b>, so it <b>undershoots by ${one(Math.abs(missPP))} points</b>, outside the reported interval. Leaving the point out made the fit look better than it is. Figure 1C and the text also differ on the old control SEM; the fit uses the text and reports a sensitivity check.</p>
  <div class="agscroll"><table><thead><tr><th>Study</th><th>Age, months</th><th>Weeks</th><th>Cut</th><th>Control, mM</th><th>Restricted, mM</th><th>Role</th></tr></thead><tbody>${X.data.rats.slice(1).map(r=>`<tr><td>20${r[0].slice(3)} · ${r[10]}</td><td>${r[2]}</td><td>${r[3]/7}</td><td>${pct(r[4])}</td><td>${r[5]} ± ${r[6]}</td><td>${r[7]} ± ${r[8]}</td><td>${r[9]}</td></tr>`).join('')}</tbody></table></div>
  <p>The mouse fit uses relative serum urea area and the age fit uses relative rat BUN at 48 hours. The simulator approximates both using relative damage. It does not simulate kidney clearance. Older pool and work settings draw on ${src(X.data.resources.nad.article,'mouse kidney NAD⁺')} and ${src(X.data.resources.mito.article,'rat mitochondrial respiration')}. The separate 70% NADPH scenario is hypothetical.</p>`
 }
 function hormesis(){
  const i=+$('aHormSet').value,r=H.restriction[i],on=r.hormesis>0
  const set=on?H.on.find(g=>g.hormesis===r.hormesis&&g.hormesisHalf===r.hormesisHalf)||H.on[0]:H.off
  const f=H.fit[String(r.hormesisHalf)]||H.fit['0.6']
  const off=H.restriction[0]
  const fitted=H.restriction.find(x=>x.hormesis===f.best.hormesis&&x.hormesisHalf===(on?r.hormesisHalf:.6))||H.restriction[1]
  const cell=v=>`<td class="${v>.05?'a':v<-.05?'b':'dim'}">${v>0?'+':''}${fmt(v,1)}%</td>`
  const table=`<div class="agscroll"><table><thead><tr><th>Pre-dose, then the full challenge</th>${set.pres.map(v=>`<th>${pct(v)}</th>`).join('')}</tr></thead><tbody>${
   set.rows.map(row=>`<tr><th>${row.label}, gap ${row.gap}</th>${row.values.map(cell).join('')}</tr>`).join('')}</tbody></table></div>`
  $('aHorm').innerHTML=`<p>Each number is the damage saved after the full challenge, against the same cell given no pre-dose. The pre-dose is never discounted from the challenge, and building the defense still costs the work it costs, so protection has to beat its own price to appear at all.</p>
  ${table}
  <p>${on?`At this setting a mild dose can protect, by up to <b>${fmt(set.best,1)}%</b>, and only when the gap gives the program time to build. Too soon and the two doses simply add up.`
   :`With the mechanism off, the setting every published number here uses, no pre-dose at any gap ever lowered the damage that followed. The best case anywhere in the grid was <b>${fmt(H.off.bestSavedPct,3)}%</b>, which is no case at all.`}</p>
  <p>The five mouse restriction doses prefer a small positive gain: the fitted value is <b>${f.best.hormesis.toFixed(2)}</b> and leaving one dose out drops the prediction error from <b>${fmt(f.heldOutZero,1)}</b> to <b>${fmt(f.heldOutBest,1)} points</b>. A gain of zero is still inside the 95% interval, which runs from ${f.support[0].toFixed(2)} to ${f.support[1].toFixed(2)}, so the data permit this mechanism rather than demanding it.</p>
  <p>Switched on at the fitted gain, the three window limits move from ${one(off.limits.young)}% · ${one(off.limits.old)}% · ${one(off.limits.weak)}% to <b>${one(fitted.limits.young)}% · ${one(fitted.limits.old)}% · ${one(fitted.limits.weak)}%</b>, about two points, and the older animal's benefit at 35% falls from ${one(off.at35.old)}% to <b>${one(fitted.at35.old)}%</b>. That is a prediction worth testing: if damage already drives the defense, an old animal has little left for restriction to switch on.</p>
  <div class="agfine">Half-saturation of the damage sensor is assumed, not measured; 0.3, 0.6 and 1.2 fit about equally well. No preconditioning dose series was fitted, so the grid above is the model's own behaviour, not a match to an experiment.</div>`
 }
 function cube(){
  const mode=+$('aCubeMode').value,values=[.55,.7,.85,1]
  $('aCube').innerHTML=values.map(t=>{
   let out=`<div><b>${pct(t)} mitochondrial work</b><div class="agmatrix"><span>NAD⁺</span>${values.map(k=>`<span>${pct(k)}</span>`).join('')}`
   for(const n of [...values].reverse()){
    out+=`<span>${pct(n)}</span>`
    for(const p of values){
     const v=X.cube[[mode,n,p,t].join('-')],end=v.length?v.at(-1)[1]??.7:0
     const title=`NAD⁺ ${pct(n)}, NADPH ${pct(p)}, mitochondrial work ${pct(t)}. ${end?'Window to '+pct(end):'No window'}`
     out+=`<button title="${title}" aria-label="${title}" data-profiles="${[n,p,t].join(',')}" style="--cover:${Math.min(82,end*130)}%">${end?Math.round(100*end)+'%':'–'}</button>`
    }
   }
   return out+'</div></div>'
  }).join('')
  $('aCube').querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
   const [nad,ph,mito]=btn.dataset.profiles.split(',').map(Number)
   chosen=null;link='original';params={...X.cases.young,nad,ph,mito};stress=mode;post='sustained';metric='total'
   sync();update();window.scrollTo(0,0)
  })
 }
 function methods(){
  show('Calibrating the response',`<h3>What was fitted?</h3><p>We estimated one defense gain (${m.gain}×) from five mouse diet groups sharing one control. We then estimated an older response gain (${f.age.gain}×) from two rat groups using relative blood urea nitrogen. The adult gain is the geometric midpoint. This additional weakening can absorb differences in species, challenge, time or measurement.</p>
  <h3>How is DNA repair calibrated?</h3><p>Each assay sets a separate log-linear link from induced defense to BER capacity. The reference response at long-term 40% restriction is set to 1.42× or 0.70×. All other gains are held fixed. The link can be removed with Kidney injury fit alone. Neither assay measures OGG1 or PARP1 induction directly.</p><h3>What is projected?</h3><p>We use seven conditioning units before identical stress. Full feeding or continued restriction starts with the pulse. Percent saved is 100 × (1 − restricted / full) using the same reserves in both arms. The window ends when the selected measure stops improving. The aggregate burden includes oxidants, carbonyls, DNA lesions, repair intermediates and damaged protein.</p><p>Older reserves use a 70% NAD⁺ pool ceiling and 87.2% mitochondrial work. NADPH and renewal rates stay at 100% until you change them. Blood urea does not identify any of those mechanisms. The reserve profiles combine separate studies. No human diet or individual age can be inferred.</p><p>${src('https://github.com/InquilineKea/biologicalresilienceobservatory/blob/main/CALIBRATION.md','Protocol and validation')}</p>`)
 }
 function exportView(){
  const current=curves
  show('Export age and reserve data',`<p>The full record includes study inputs, both fits, uncertainty summaries and all reference curves. ${current?'The CSV includes all three profiles in the current view.':'Wait for the custom curve to finish before exporting it.'}</p><div class="tools"><button id="aJSON">Study JSON</button><button id="aCSV" ${current?'':'disabled'}>Visible sweep CSV</button></div>`)
  $('aJSON').onclick=()=>download('reserve-study.json',JSON.stringify({version:'7.0.0',study:X,repair:CRRepair,view:{link,params,post,stress,metric,mark,curves:current}}))
  $('aCSV').onclick=()=>{
   const rows=[['profile','repair','post','source','nad','ph','mito','salvage','renewal','gain','cut',...A.metrics.map(k=>k+'_pct_saved'),'capacity_fold','completed_units'].join(',')]
   current.forEach((c,i)=>{const p=[X.cases.young,X.cases.old,params][i];for(const r of c.points)rows.push([['young','older-reserves','selected'][i],link,post,stress,p.nad,p.ph,p.mito,p.salvage,p.renewal,p.gain,r.cut,...A.metrics.map(k=>r[k]),r.capacity,r.completed].join(','))})
   download('reserve-curves.csv',rows.join('\n'),'text/csv')
  }
 }
 return {open,leave,methods,exportView}
})()
