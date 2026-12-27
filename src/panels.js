function show(title,html){
 stop();$('modalTitle').textContent=title;$('paper').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
 $('modal').scrollTop=0
}
$('close').onclick=()=>$('modal').close()
$('modal').onclick=e=>{if(e.target===$('modal')&&e.clientX<$('modal').getBoundingClientRect().left)$('modal').close()}
$('lab').onclick=()=>{$('scene').classList.remove('large');window.scrollTo(0,0)}
function field(id,title,x,min,max,step='any'){
 return `<label>${title}<input type="number" required min="${min}" max="${max}" step="${step}" value="${x}" id="${id}"></label>`
}
function form(title,html,change){
 show(title,'<form id="modify">'+html+'<p class="error" id="problem" role="alert"></p><button class="primary">Update experiment</button></form>')
 $('modify').onsubmit=e=>{
  e.preventDefault()
  try{
   let draft=structuredClone(C);change(draft);validate(draft)
   let priorTime=index*C.dt;C=draft;index=Math.min(Math.round(priorTime/C.dt),Math.round(C.T/C.dt));$('modal').close();controls();dirty=true;simulate()
  }catch(err){$('problem').textContent=err.message}
 }
}
function parameters(){
 let m=C.model,keys=Object.keys(C.groups[0])
 form('Organism parameters',`<p>Each column is independent. Use equal values to isolate one mechanism. All values are dimensionless.</p>
 ${m==='damage'?'<p>Set a timescale ε to zero to freeze its state and remove that mode from the Jacobian. Correlation 0 gives independent channels. At 1 all channels share the same innovation.</p>':''}
 <table><thead><tr><th>Parameter</th>${rows((p,j)=>`<th>${tag(j)}</th>`)}</tr></thead><tbody>
 ${keys.map(k=>`<tr><td>${labels[k]}</td>${rows((p,j)=>`<td>${field(k+j,'',p[k],...bounds(k,m),k==='n'?1:'any')}</td>`)}</tr>`).join('')}</tbody></table>`,d=>d.groups.forEach((p,j)=>keys.forEach(k=>p[k]=+$(k+j).value)))
 for(let k of keys)C.groups.forEach((_,j)=>$(k+j).setAttribute('aria-label',labels[k]+' '+ids[j]))
}
function protocol(){
 let list=structuredClone(C.events)
 const fields={start:['Onset',0,100,.1],amp:['Amplitude',.001,5],width:['Duration',.1,100,.1],count:['Pulses',1,25,1],gap:['Spacing',.1,100,.1]}
 function read(){return list.map((_,i)=>Object.fromEntries(Object.keys(fields).map(k=>[k,+$(k+i).value])))}
 function repaint(){
  $('trains').innerHTML=list.map((e,i)=>`<div class="item"><div class="row"><b>Train ${i+1}</b>${list.length>1?`<button type="button" class="link" id="omit${i}">Remove train</button>`:''}</div><div class="fields">
  ${Object.entries(fields).map(([k,[name,...limits]])=>field(k+i,name,e[k],...limits)).join('')}</div></div>`).join('')
  list.forEach((e,i)=>{if($('omit'+i))$('omit'+i).onclick=()=>{list=read().filter((v,j)=>j!==i);repaint()}})
  $('add').disabled=list.length>=8
 }
 form('Stress protocol',`<p>Rectangular pulses are added to the drift. The fold receives a negative input and the linear pair receives stress through its driver. Spacing is onset to onset. Overlaps add.</p>
 ${field('horizon','End time T',C.T,5,100,1)}<div id="trains"></div><button type="button" id="add">+ Add pulse train</button>`,d=>{d.events=read();d.T=+$('horizon').value})
 repaint();$('add').onclick=()=>{list=read();let e=list.at(-1);list.push({...e,start:Math.min(+$('horizon').value-e.width,e.start+e.count*e.gap),count:1});repaint()}
}
function settings(){
 form('Numerical settings',`<div class="fields"><label>Drift and diffusion<select id="solver">${opt('rk','RK4 + Itô increment',C.method)}${opt('em','Euler–Maruyama',C.method)}</select></label>
 <label>Timestep<select id="dt">${[.05,.025,.0125,.00625].map(v=>opt(v,v,C.dt)).join('')}</select></label>${field('endT','Horizon T',C.T,5,100,1)}</div>
 <div class="fields">${field('tol','Absolute tolerance',C.tol,.001,1)}${field('hold','Sustained time',C.hold,.1,5,.1)}${field('measure','Measurement noise',C.measure,0,2)}</div>
 <p>Process noise is set per organism in All parameters. Measurement noise changes only the noisy observation chart. A finer timestep generates a new Brownian realization. Use the deterministic comparison in Full analysis to check drift convergence.</p>`,
 d=>{d.method=$('solver').value;d.T=+$('endT').value;for(let k of ['dt','tol','hold','measure'])d[k]=+$(k).value})
}
$('settings').onclick=settings
function guideList(){
 show('Guided experiments','<p>Make a prediction before loading a matched run. Select View full analysis to compare it against the results. Changing experiments replaces the current settings.</p>'+guides.map((g,i)=>`<div class="item row"><div><b>${String(i+1).padStart(2,'0')}　${g.title}</b><p>${g.question}</p><small>${models[g.make().model].name}</small></div><button id="open${i}">Load ${icon('arrow',15)}</button></div>`).join(''))
 guides.forEach((g,i)=>$('open'+i).onclick=()=>loadGuide(i))
}
$('guides').onclick=guideList
const complex=([a,b])=>fmt(a,5)+(b?' '+(b>0?'+':'−')+' '+fmt(Math.abs(b),5)+'i':'')
function operatorText(){
 let m=C.model,live=liveData(),t=index*C.dt
 return `<p>Unforced drift at t = ${fmt(t)}. λ is local to the current state. A positive real part away from equilibrium does not establish a tipping point. Frozen variables are excluded.</p>`+rows((p,j)=>{
  let data=live[j]
  if(!data)return '<p>No active trajectory for '+ids[j]+'.</p>'
  let text=''
  if(m==='ou')text=`τ = ${fmt(1/p.k)} · ρ(1) = ${fmt(Math.exp(-p.k),4)} · stationary variance = ${p.rise||p.drift?'unavailable under drift':fmt(p.sigma**2/(2*p.k),4)} (unforced)`
  if(m==='cubic')text=`Stable states 0 and 1 · unstable threshold ${p.theta}<br>Barrier from 0 = ${fmt(potential(m,p,p.theta,t),5)} · local rate at 0 = ${fmt(p.k*p.theta)}`
  if(m==='fold'){let u=p.mu-p.ramp*t;text=u>0?`Frozen equilibria ±${fmt(Math.sqrt(u),4)} · local τ at positive root = ${fmt(.5/Math.sqrt(u))}`:'No hyperbolic attracting root'}
  if(m==='damage'){
   let [x,d,r,a,e]=current(j),cap=p.vr*Math.exp(-p.loss*t)*r*e
   text=`Unscaled production without stress ${fmt(p.p0+p.px*x,4)} · clearance ${fmt(cap*d/(p.Kd+d),4)} · capacity ${fmt(cap,4)}`
  }
  if(m==='shear'){
   let v=amplification(p,C.T),{Wc,Wo}=gramian(p,C.T)
   text=`Peak singular gain ${fmt(v.peak,4)} at ${fmt(v.time)} over 1,001 grid points. Input to driver, observation of response. Finite-horizon symmetric Gramians [11, 12, 22] from 800 midpoint steps.<br>Wc = ${Wc.map(x=>fmt(x,4)).join(', ')}<br>Wo = ${Wo.map(x=>fmt(x,4)).join(', ')}`
  }
  return `<h3>${tag(j)}</h3><p>${text}</p><p>λ = ${data.l?data.l.map(complex).join(' , '):'unresolved roots'}${data.tau!==null?' · equilibrium τ = '+fmt(data.tau):''}</p><details><summary>Jacobian matrix</summary><small>${active(m,p).map(k=>models[m].vars[k]).join(' · ')}</small><pre>${data.J.map(row=>row.map(x=>fmt(x,5).padStart(10)).join(' ')).join('\n')}</pre></details>`
 })
}
function operators(){if(timer)simulate();show('Jacobian & operators',operatorText())}
$('operator').onclick=operators
function analysis(){
 if(timer)simulate()
 let g=guides[guideIndex],m=C.model,s=summary
 let result=table('Representative pair',Object.entries({peak:'Peak |Δx|',tp:'Time to peak',t50:'50% return',t90:'90% return',t95:'95% return',area:'Integrated |Δx|',residual:'Final |Δx|'}).map(([k,label])=>[label,(_,j)=>scores[j].failed?'failed':scores[j][k]===null?'NR':fmt(scores[j][k],3)]))
 let stats=!s?'<p>Ensemble is pending. Reopen this panel when the worker finishes.</p>':table('Ensemble',[
 ['Returns / eligible',(_,j)=>s[j].ok+' / '+s[j].eligible],['Probability',(_,j)=>s[j].ci?percent(s[j].ci[0]):'—'],
 ['Wilson 95% CI',(_,j)=>s[j].ci?s[j].ci.slice(1).map(v=>fmt(v,3)).join('–'):'—'],
 ['Solver failures',(_,j)=>s[j].fail],
 ...(['fold','cubic'].includes(m)?[[m==='fold'?'Pair exits':'Threshold hits',(_,j)=>s[j].exit]]:[]),
 ['Reached 90%',(_,j)=>s[j].times.length]
 ])
 show('Full analysis',`${g?`<h3>${g.title}${dirty?' · edited':''}</h3><p>${g.expect} ${g.limit}</p>`:''}
 ${result}
 <p>Δx compares the first coordinate with its own unforced control under identical noise. Peak latency starts at first onset. Return times start at the last pulse end and require ${C.hold} continuous time units on the grid after both the peak and pulse. NR means no qualifying observation, including zero response. Incomplete trajectories contribute partial areas only.</p>
 ${stats}
 <p>Return requires |Δx| ≤ ${C.tol} throughout the final ${C.hold} units after stress. A short horizon can leave no eligible pairs. Failures are excluded. Fold pairs stop when either x reaches −2 and count as nonreturns. Cubic hits count any challenged crossing of θ. The bands are pointwise 5th to 95th percentiles among active valid paths.</p>
 <p>Intervals quantify simulation sampling only. A deterministic pair repeated with zero noise provides no independent evidence about biology. Groups share innovations, so marginal intervals do not test differences.</p>
 <h3>Deterministic refinement</h3>
 ${table('Drift only',[['Max |xₕ − xₕ⁄₂|',(p)=>{let x=refinement(C,p);return x===null?'stopped':x.toExponential(2)}]])}
 <p>Largest difference on the coarse time grid with process noise off. Check the result again at a smaller step. This does not bound stochastic error.</p><h3>Operator diagnostics</h3>${operatorText()}`)
}
$('metrics').onclick=$('analysis').onclick=analysis
$('about').onclick=()=>show('Reading the landscape',`<p>${view==='phase'?'The two axes are a projection of the sampled path. The drift coordinate, when selected, is the first component of unforced deterministic dynamics. Faint curves show the rest of the run.':C.model==='damage'?'Height and color encode log(1 + (ẋ / 0.1)²) for the unforced fast equation. The scale endpoints give |ẋ| before transformation. Drag to change the viewing angle. The slice uses A’s parameters, damage and adaptation at the cursor. Both projected trails are mapped onto this same moving slice. A trough marks small instantaneous drift, which can include unstable points. This is not a potential or an estimated probability.':'Each curve integrates minus the instantaneous unforced drift. Colored dots mark stable roots, violet marks unstable roots. The lettered markers track actual states. The fold potential is unbounded toward negative x. Identical curves can coincide.'}</p><p>Scrub the lower plot to inspect a time. Apply stress replays the seeded run from baseline. The full-run statistics stay fixed during playback.</p>`)

let tests=[],metric='area',reveal=false
function paradox(){
 const hidden=['Reference','Slow recovery','Low reserve','Small basin & strong coupling']
 let curves=tests.map(i=>organisms.map(o=>challenge(o,probes[i])))
 show('The resilience paradox',`<p>Four organisms start at x = y = 0. You have three probes. Predict which organism will be most vulnerable, then choose a disturbance. Each probe starts from the same baseline.</p>
 <div class="row"><b>${3-tests.length} probes left</b><select id="outcome" aria-label="Outcome">${opt('area','Integrated dysfunction',metric)}${opt('peak','Peak dysfunction',metric)}${opt('x','Final dysfunction',metric)}</select></div>
 <div class="tools" style="margin:16px 0">${probes.map(([s],i)=>`<button id="test${i}" ${tests.includes(i)||tests.length>=3?'disabled':''}>${s}</button>`).join('')}</div>
 ${tests.map((q,k)=>{
  let a=curves[k],v=a.map(o=>o[metric]),mx=Math.max(...v),ys=Math.max(...a.flatMap(o=>o.track))
  return `<h3>${probes[q][0]}</h3><svg viewBox="0 0 560 120" width="100%" role="img" aria-label="Four dysfunction paths from 0 to 24"><path d="M30 6v96h520" stroke="${css('edge')}" fill="none"/>
  <text x="0" y="13" fill="${css('dim')}" font-size="10">${fmt(ys)}</text><text x="28" y="116" fill="${css('dim')}" font-size="11">0</text><text x="513" y="116" fill="${css('dim')}" font-size="11">t = 24</text>
  ${a.map((o,j)=>`<polyline points="${o.track.map((x,i)=>[30+520*i/240,102-95*x/ys].join(',')).join(' ')}" fill="none" stroke="${color(j)}" stroke-width="2" stroke-dasharray="${['none','6 3','2 2','8 2 2 2'][j]}"/>`).join('')}</svg>
  <div class="row">${v.map((x,j)=>`<span style="color:${color(j)}">${ids[j]}　${fmt(x,3)}${x===mx?' ↑':''}</span>`).join('')}</div><p class="note">↑ Largest selected outcome · pulse ${probes[q][1]} × ${probes[q][2]} · count ${probes[q][3]} · depletion ${probes[q][5]}</p>`
 }).join('')}
 <div class="tools"><button id="reveal" class="primary">${reveal?'Hide':'Reveal'} mechanisms</button><button id="restart">New budget</button>${tests.length?'<button id="record">Export probes</button>':''}</div>
 ${reveal?`<table><tr><th>Organism</th><th>k</th><th>R</th><th>θ</th><th>b</th></tr>${organisms.map((o,j)=>`<tr><td>${dot(j)}${ids[j]} · ${hidden[j]}</td>${o.map(v=>'<td>'+v+'</td>').join('')}</tr>`).join('')}</table>
 <p>Illustrative deterministic model. Each driver y feeds dysfunction x. Repair capacity saturates above r = 0.2. Low reserve weakens local damping and adds positive feedback. A smaller threshold and stronger coupling can make a single pulse more disruptive. Compare the ordering across environments and criteria.</p>
 <pre>m = min(1, r / 0.2)
ẋ = −kmx(θ−x)(1−x)/θ + s + by + 0.36x(1−x)(1−m)
ẏ = −1.6y + 0.7s
ṙ = 0.045(R−r) − (0.3s + cost + 0.055x)r/(0.04+r)</pre>
 <p>RK4, Δt = 0.01, T = 24. The shortage draws reserve throughout the simulation. Stress starts at 2. Train spacing is 2. Basin labels refer to the unforced x equation at full capacity and y = 0.</p>`:''}`)
 probes.forEach((_,i)=>$('test'+i).onclick=()=>{tests.push(i);paradox()})
 $('outcome').onchange=e=>{metric=e.target.value;paradox()}
 $('reveal').onclick=()=>{reveal=!reveal;paradox()}
 $('restart').onclick=()=>{tests=[];reveal=false;paradox()}
 if(tests.length)$('record').onclick=()=>download('probes.json',JSON.stringify({version,model:'paradox',method:'RK4',dt:.01,T:24,seed:null,metric,organisms,probes:tests.map(i=>probes[i]),curves,source:'synthetic'},null,2))
}
$('paradox').onclick=paradox
const references=[
 ['Pyrkov et al.','2021','Longitudinal analysis of blood markers reveals progressive loss of resilience and predicts human lifespan limit','https://pubmed.ncbi.nlm.nih.gov/34035236/','Motivates comparing temporal correlations with variance. The simulator makes no lifespan extrapolation.'],
 ['Scheffer et al.','2009','Early-warning signals for critical transitions','https://www.nature.com/articles/nature08227','The fold demonstrates a local slowing mechanism. Warning signs depend on the underlying dynamics.'],
 ['Boettiger & Hastings','2012','Early warning signals and the prosecutor’s fallacy','https://pmc.ncbi.nlm.nih.gov/articles/PMC3497104/','Retrospective selection can bias warning signals. Here the ensemble includes noncrossing paths.'],
 ['Thomas B. L. Kirkwood','1977','Evolution of ageing','https://www.nature.com/articles/270301a0','An evolutionary motivation for studying maintenance costs. The reserve equations are independent illustrations.']
]
const damageMath=`H(z,K,n) = zⁿ / (Kⁿ + zⁿ)
ẋ = −(kₓ + βₐa + βᵣr)x + αdd + αₛs + γₓH(x,Kₓ,n)
ḋ = εd [p₀ + pₓx + pₛs − vᵣ exp(−loss t) r e d/(Kd+d)]
ṙ = εr [ρr e(1−r) − cr r H(d,Kr,2) − δr r]
ȧ = εa [ρa H(x,Ka,2)(1−a) − δa a]
ė = εe [pₑ(1−e) − cₓex − ca ea − cd er H(d,Kd,1)]`
const equation=()=>C.model==='damage'?damageMath:models[C.model].equation
$('methods').onclick=()=>{
 show('Methods & evidence',`<p>All simulations use dimensionless time and synthetic inputs. Analytical benchmarks have known mathematical properties. Illustrative models demonstrate possible mechanisms. No model here is reproduced from a publication or fitted to human observations.</p>
 <h3>${models[C.model].name}</h3><pre>${equation()}</pre>
 <p>Stress s is a sum of rectangular pulses. The observable is the first coordinate plus independent Gaussian measurement error. The same draws are shared between organisms. Select Noisy observation to see this channel. Metrics use the latent coordinate.</p>
 <details><summary>Noise, domains and numerical methods</summary><p>Fixed-step Itô integration uses either Euler–Maruyama or RK4 drift plus left-end diffusion. Innovations are seeded Gaussian draws. Damage-model noise scales are σ times [x, 0.22d, 0.3r(1−r), 0.3a(1−a), 0.3e(1−e)]. Standardized increments have common off-diagonal correlation ρ. Frozen channels have zero noise. Other models use additive noise with independent coordinates. α controls growth when available.</p>
 <p>Negative damage or dysfunction in the repair model, fractions outside [0,1], nonfinite states or magnitude above 100,000 stop the pair. Fold paths stop at −2. Interrupted paths cannot be interpreted as completed recoveries. A numerical failure may require a smaller timestep.</p></details>
 <details><summary>What the measurements mean</summary><p>Every trajectory is matched to an unforced path with the same initial state, parameters and random innovations. Relative recovery and absolute end-window return ask different questions. In additive linear models the paired noise cancels from Δx. In that case stochastic spread of x need not imply stochastic spread of Δx. Select View full analysis for thresholds, censoring and numerical checks.</p></details>
 <h3>Research library</h3><p>Context only. These sources do not calibrate the simulator or endorse its assumptions.</p><input id="search" type="search" aria-label="Search references" placeholder="Search by author, title or idea"><div id="refs"></div>`)
 $('search').oninput=()=>{$('refs').innerHTML=references.filter(r=>r.join(' ').toLowerCase().includes($('search').value.toLowerCase())).map(([a,y,t,u,s])=>`<div class="item"><b>${a} · ${y}</b><br><a target="_blank" rel="noreferrer" href="${u}">${t}</a><p>${s}</p></div>`).join('')||'<p>No matching references.</p>'}
 $('search').oninput()
}
function download(name,body,mime='application/json'){
 let a=document.createElement('a'),url=URL.createObjectURL(body instanceof Blob?body:new Blob([body],{type:mime}))
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
let imported
function payload(){
 validate(C)
 return {configuration:C,modelVersion:version,cursor:index,assumptions:'Dimensionless synthetic model. Itô noise, shared innovations, empirical central 90% bands, marginal Wilson intervals.',validation:'Benchmark checks only. No empirical calibration.',equation:equation(),metrics:scores,diagnostics:liveData(),ensemble:summary}
}
function restore(raw){
 try{
  const obj=JSON.parse(raw),c=validate(obj.configuration||obj)
  // Allow only supported numeric protocol fields and configuration keys.
  imported=Object.fromEntries(Object.keys(config()).map(k=>[k,c[k]]))
  imported.events=c.events.map(({start,width,amp,count,gap})=>({start,width,amp,count,gap}))
  C=structuredClone(imported);guideIndex=-1;$('modal').close();setup()
  if(Number.isInteger(obj.cursor)){index=clip(obj.cursor,0,+$('scrub').max);render()}
 }catch(err){alert('Experiment could not be loaded. '+err.message)}
}
function exportsPanel(){
 if(timer)simulate()
 try{validate(C)}catch(err){alert(err.message);return}
 show('Save & export',`<p>The JSON file includes settings, seed, pulse schedule, representative metrics, operator matrices and available ensemble summaries. Import reruns the model locally. No data leaves this browser.</p>
 <div class="tools"><button class="primary" id="json">Export JSON</button><button id="import">Import JSON</button><button id="local">Save locally</button><button id="recall">Open local save</button></div>
 <p id="saved" role="status"></p><details id="jsonview"><summary>View or paste experiment JSON</summary><p>Select the text to copy this record. To restore a different experiment, paste its JSON here, then load it.</p><textarea id="rawjson" aria-label="Experiment JSON" spellcheck="false"></textarea><div class="tools"><button id="selectjson">Select all</button><button id="pastejson">Load JSON text</button></div></details><h3>Current simulation</h3><div class="tools"><button id="csv">Time series CSV</button><button id="png">Plots PNG</button><button id="md">Research report</button></div>
 <h3>Reproducibility record</h3><p>v${version} · seed ${C.seed} · ${C.N} matched pairs per group · Δt ${C.dt} · T ${C.T} · ${summary?'ensemble complete':'ensemble pending at panel opening'}</p><p>Local save uses one browser storage slot. Saving replaces the previous local copy. Use JSON for a portable record.</p>`)
 $('jsonview').ontoggle=()=>{if($('jsonview')?.open)$('rawjson').value=JSON.stringify(payload(),null,2)}
 $('selectjson').onclick=()=>$('rawjson').select()
 $('pastejson').onclick=()=>restore($('rawjson').value)
 $('json').onclick=()=>download('resilience-'+C.seed+'.json',JSON.stringify(payload(),null,2))
 $('import').onclick=()=>$('load').click()
 $('local').onclick=()=>{try{localStorage.setItem('observatory1',JSON.stringify(payload()));$('saved').textContent='Saved in this browser.'}catch{$('saved').textContent='Storage unavailable. Use Export JSON.'}}
 $('recall').onclick=()=>{try{let s=localStorage.getItem('observatory1');if(s)restore(s);else $('saved').textContent='No local save found.'}catch{$('saved').textContent='Storage unavailable. Use Import JSON.'}}
 $('csv').onclick=()=>{
  let vars=models[C.model].vars
  let data=[['group','time',...vars,...vars.map(s=>'control_'+s),'observation','stress','seed','version','dt','method','model','configuration','status'].join(',')]
  let sched=schedule(C)
  runs.forEach((r,j)=>r.X.forEach((x,i)=>data.push([ids[j],i*C.dt,...x,...r.Y[i],r.obs[i],sched[i]||0,C.seed,version,C.dt,C.method,C.model,i===0?'"'+JSON.stringify(C).replaceAll('"','""')+'"':'',r.failed||(!scores[j].full?'stopped':'complete')].join(','))))
  download('trajectories.csv',data.join('\n'),'text/csv')
 }
 $('png').onclick=()=>{
  let a=$('land'),b=$('trace'),el=document.createElement('canvas')
  el.width=Math.max(a.width,b.width)+80;el.height=a.height+b.height+225
  let g=el.getContext('2d');g.fillStyle=css('panel');g.fillRect(0,0,el.width,el.height)
  word(g,models[C.model].name+' · t = '+fmt(index*C.dt),40,34,css('text'),'left',24,600)
  word(g,$('def').textContent,40,71,css('dim'),'left',20)
  g.drawImage(a,40,88);word(g,$('variable').selectedOptions[0].text+' vs time',40,119+a.height,css('text'),'left',22)
  g.drawImage(b,40,140+a.height)
  C.groups.forEach((p,j)=>word(g,'● '+ids[j],40+j*70,el.height-52,color(j),'left',21))
  word(g,'Synthetic · v'+version+' · seed '+C.seed+' · Δt '+C.dt+' · N '+C.N,40,el.height-20,css('dim'),'left',18)
  el.toBlob(b=>download('observatory.png',b))
 }
 $('md').onclick=()=>download('report.md',`# Resilience Observatory · ${models[C.model].name}

Illustrative simulation in dimensionless time. No empirical calibration.

${rows((p,j)=>`- ${ids[j]} has peak deviation ${fmt(scores[j].peak,4)}, 90% return ${scores[j].t90===null?'unobserved':fmt(scores[j].t90,4)} and ${summary?summary[j].ok+'/'+summary[j].eligible:'pending'} sustained final returns. Solver status is ${scores[j].failed|| (scores[j].full?'complete':'stopped')}.
`)}
Final return requires absolute deviation at most ${C.tol} for the last ${C.hold} time units. The matched control shares noise. Confidence intervals reflect Monte Carlo sampling only.

## Dynamics

${equation()}

## Reproduction record

    ${JSON.stringify(payload())}
`,'text/markdown')
}
$('load').onchange=async e=>{let file=e.target.files[0];e.target.value='';if(file&&file.size<3000000)restore(await file.text());else alert('Use an experiment under 3 MB.')}
$('save').onclick=$('export').onclick=exportsPanel
loadGuide(0)
