const $=id=>document.getElementById(id)
const symbols={
 tune:'M3 6h4m4 0h10M3 18h10m4 0h4M7 4h4v4H7zM13 16h4v4h-4zM3 12h9m4 0h5M12 10h4v4h-4z',
 pulse:'M2 12h4l3-9 5 18 3-9h5',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 chart:'M3 3v18h18M6 16l4-8 4 5 6-9',
 recover:'M4 10a8 8 0 1 1 0 5M4 5v5h5M12 7v5l3 2',
 matrix:'M7 3H3v18h4M17 3h4v18h-4M8 9h1m6 0h1M8 15h1m6 0h1',
 sun:'M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',back:'M5 5v14M19 5 8 12l11 7z',
 play:'M6 4l13 8-13 8z',stop:'M6 5h3v14H6zM15 5h3v14h-3z',
 reset:'M4 11a8 8 0 1 1 2 7M4 4v7h7',more:'M6 18 18 6M8 6h10v10',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.5',
 close:'M5 5l14 14M5 19 19 5',bolt:'M14 2 4 14h7l-1 8 10-13h-7z',
 flask:'M8 3h8M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8',arrow:'M5 12h14m-6-6 6 6-6 6'}
const icon=(s,w=18)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="${['play','stop'].includes(s)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${symbols[s]}"/></svg>`
$('logo').innerHTML=Array.from({length:7},(_,i)=>`<ellipse cx="21" cy="21" rx="18" ry="8.5" fill="none" stroke="currentColor" stroke-width="1.15" transform="rotate(${i*16-50} 21 21)"/>`).join('')+'<circle cx="21" cy="21" r="2" fill="currentColor"/>'
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon,19)))
for(let [id,key] of Object.entries({theme:'sun',export:'download',reset:'reset',apply:'play',rewind:'back',play:'play',expand:'expand',metrics:'more',operator:'more',close:'close',about:'info',analysis:'chart',settings:'tune',save:'download'}))$(id).insertAdjacentHTML('afterbegin',icon(key,id==='about'?14:17))
let frame,C,guideIndex=0,index=0,runs=[],scores=[],summary,view='surface',playing=false,worker,timer,last,carry=0,dirty=false
const fmt=(x,n=2)=>x==null||!Number.isFinite(x)?'—':x.toFixed(n).replace(/^-/,'−')
const percent=x=>Math.round(x*100)+'%'
const dot=j=>`<i class="dot" style="color:${color(j)}"></i>`
const tag=j=>`<span style="color:${color(j)}">Organism ${ids[j]}</span>`
const opt=(v,s,v0)=>`<option value="${v}" ${v==v0?'selected':''}>${s}</option>`
const rows=(fn)=>C.groups.map(fn).join('')
function table(head,data){
 return `<table><thead><tr><th>${head}</th>${rows((p,j)=>`<th style="color:${color(j)}">${dot(j)}${ids[j]}</th>`)}</tr></thead><tbody>`+data.map(([name,f])=>`<tr><td>${name}</td>${rows((p,j)=>`<td>${f(p,j)}</td>`)}</tr>`).join('')+'</tbody></table>'
}
const current=j=>runs[j].X[Math.min(index,runs[j].X.length-1)]
const slider=(id,label,value,min,max,step,j)=>`<label class="slider" style="--color:${j!=null?color(j):'var(--accent)'}"><span class="row"><span>${label}</span><output>${fmt(value)}</output></span><input aria-label="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" id="${id}"></label>`
function fill(el){el.style.setProperty('--pct',percent((el.value-el.min)/(el.max-el.min)))}
function bindSlider(id,change){
 let el=$(id);fill(el)
 el.oninput=()=>{fill(el);el.previousElementSibling.querySelector('output').textContent=fmt(+el.value);change(+el.value);modified()}
}
function controls(){
 const m=C.model,M=models[m],key=M.main[0],e=C.events[0]
 let [lo,hi]=bounds(key,m),s=m==='damage',v=C.groups[0].sigma
 $('inputs').innerHTML=`<label>Biological model<select id="model">${Object.entries(models).map(([id,v])=>opt(id,v.name,m)).join('')}</select></label>
 <div class="division"><h3>${s?'Initial repair reserve':labels[key]}</h3>
 ${rows((p,j)=>slider('organism'+ids[j],dot(j)+'Organism '+ids[j],p[key],lo,hi,key==='mu'?.001:.01,j))}
 <button class="wide" id="params">${icon('tune',15)} All parameters</button></div>
 <div class="division"><div class="row"><h3>${icon('bolt',16)} Stress protocol</h3><button class="link" id="edit">Edit ${icon('more',14)}</button></div>
 ${slider('amplitude','Amplitude',e.amp,.001,Math.max(2,e.amp),.001)}
 ${slider('duration','Duration',e.width,.1,Math.max(e.width,Math.min(5,Math.round((C.T-e.start-e.gap*(e.count-1))*10)/10)),.1)}
 <div class="row" id="train"><label>Onset<input type="number" min="0" step=".1" value="${e.start}" id="onset"></label><label>Pulses<input type="number" min="1" max="25" value="${e.count}" id="count"></label></div>
 <div class="note" style="margin-top:8px">${C.events.length>1?'Editing first of '+C.events.length+' trains':e.count>1?'Onset spacing '+e.gap+' units':'Same input for all organisms'}</div></div>
 <div class="division"><div class="row"><h3>Simulation</h3><button id="numeric" class="link">Edit ${icon('more',14)}</button></div>
 <div class="row" style="margin-top:12px"><label>Paths per group<select id="paths">${[16,32,64,128,256,512].map(n=>opt(n,n,C.N)).join('')}</select></label><label style="width:42%">Seed<input type="number" id="seed" min="0" value="${C.seed}"></label></div></div>`
 $('model').onchange=ev=>loadGuide(({damage:0,ou:1,cubic:3,fold:2,shear:4})[ev.target.value])
 C.groups.forEach((p,j)=>bindSlider('organism'+ids[j],x=>p[key]=x))
 bindSlider('amplitude',x=>e.amp=x);bindSlider('duration',x=>e.width=x)
 for(let [id,obj,k] of [['onset',e,'start'],['count',e,'count'],['seed',C,'seed'],['paths',C,'N']])$(id).onchange=()=>{
  let old=obj[k];obj[k]=$(id).value===''?NaN:+$(id).value
  try{validate(C);modified();controls()}catch(err){obj[k]=old;$(id).value=old;alert(err.message)}
 }
 $('params').onclick=parameters;$('edit').onclick=protocol;$('numeric').onclick=settings
}
function modified(){
 dirty=true;stop();clearTimeout(timer);worker?.terminate();worker=null;summary=null
 try{validate(C)}catch(err){$('warning').hidden=false;$('warning').textContent=err.message+' Plots show the last valid run.';return}
 timer=setTimeout(simulate,85)
}
function setup(){
 stop();clearTimeout(timer);dirty=false
 let g=guides[guideIndex],m=C.model,M=models[m]
 $('title').textContent=g?.title||M.name
 $('category').textContent=g?'Experiment '+String(guideIndex+1).padStart(2,'0'):'Imported experiment'
 $('kind').textContent=(m==='damage'?'Illustrative':'Analytical benchmark')+' · synthetic'
 $('question').textContent=g?.question||'Compare matched perturbations against unforced trajectories.'
 $('variable').innerHTML=M.vars.map((s,i)=>opt(i,s,0)).join('')+opt('diff','Matched deviation')+opt('ref','Unforced control')+opt('sensor','Noisy observation')
 $('dim').innerHTML=M.vars.map((s,i)=>i?opt(i,'vs '+s,m==='damage'?2:1):'').join('')+opt('drift','vs drift')
 view=m==='shear'?'phase':'surface';$('surface').disabled=m==='shear'
 $('surface').textContent=m==='damage'?'Landscape':'Potential'
 controls()
 index=Math.round(Math.min(C.T,C.events[0].start+C.events[0].width+2)/C.dt)
 simulate()
}
function loadGuide(i){guideIndex=i;C=guides[i].make();$('modal').close();setup()}
function simulate(){
 validate(C)
 clearTimeout(timer);timer=0;worker?.terminate();summary=null
 runs=C.groups.map(p=>path(C,p,C.seed));scores=runs.map(r=>metrics(C,r))
 let warnings=runs.map((r,j)=>r.failed?ids[j]+' · '+r.failed:r.X.length<=C.T/C.dt?ids[j]+' · fold pair stopped at t = '+fmt((r.X.length-1)*C.dt):'').filter(Boolean)
 if(dirty){
  $('category').textContent='Custom comparison'
  $('title').textContent=models[C.model].name
  $('question').textContent='Compare edited parameters under the same pulse schedule and random innovations.'
 }
 $('warning').hidden=!warnings.length;$('warning').textContent=warnings.join(' · ')
 $('scrub').max=Math.round(C.T/C.dt)
 $('legend').innerHTML=rows((p,j)=>`<span>${dot(j)}Organism ${ids[j]}</span>`)
 $('chartkey').innerHTML='<span><i class="swatch" style="background:var(--c);opacity:.55"></i>Stress pulse</span>'+rows((p,j)=>`<span><i class="line ${j===1?'dashed':''}" style="color:${color(j)}"></i>${ids[j]}</span>`)+'<span id="bandkey"></span>'
 setView(view);renderScores();render()
 const start=performance.now(),status=msg=>$('status').textContent=`${C.method==='rk'?'RK4 + Itô noise':'Euler–Maruyama'}   ·   Δt ${C.dt}   ·   ${C.groups.length*C.N} paired paths   ·   ${msg}`
 status('Computing…');$('cancel').hidden=false
 let url=URL.createObjectURL(new Blob([$('core').textContent,'\nonmessage=e=>postMessage({out:ensemble(e.data,p=>postMessage({p}))})'],{type:'text/javascript'}))
 let own=worker=new Worker(url);URL.revokeObjectURL(url)
 own.onmessage=({data})=>{
  if(worker!==own)return
  if(data.out){$('cancel').hidden=true;
   summary=data.out;let failed=summary.reduce((s,r)=>s+r.fail,0)
   status(`CPU worker · ${fmt((performance.now()-start)/1000)} s · ${failed} failed`)
   renderScores();render();own.terminate()
  }else status('Computing '+percent(data.p))
 }
 own.onerror=()=>status('Ensemble worker failed. Reload to retry.')
 $('cancel').onclick=()=>{
  if(worker===own){own.terminate();worker=null;status('Cancelled');$('cancel').hidden=true;$('bandkey').textContent='';$('scores').innerHTML=$('scores').innerHTML.replaceAll('…','—')}
 }
 own.postMessage(C)
}
function setView(v){
 view=v;$('surface').classList.toggle('on',v==='surface');$('phase').classList.toggle('on',v==='phase')
 $('def').textContent=view==='phase'?models[C.model].vars[0]+' projection':C.model==='damage'?'Unforced drift magnitude  |ẋ|  ·  log scale  ·  A slice':'Unforced potential  V(x)  ·  dimensionless'
 $('dim').hidden=view!=='phase';drawLand()
}
function renderScores(){
 $('scores').innerHTML=table('Full run',[
 ['Peak deviation',(_,j)=>fmt(scores[j].peak)],['90% return',(_,j)=>scores[j].failed?'failed':fmt(scores[j].t90)==='—'?'NR':fmt(scores[j].t90)],
 ['P(return)',(_,j)=>summary?(summary[j].ci?percent(summary[j].ci[0]):'—'):'…'],
 ['95% CI',(_,j)=>summary?.[j].ci?summary[j].ci.slice(1).map(v=>Math.round(v*100)).join('–')+'%':'—']
 ])+`<div class="note">Within ±${C.tol} of control for the last ${C.hold} t.${scores.some(v=>v.t90===null)?'<br>NR = no sustained return observed.':''}</div>`
}
function liveData(){return C.groups.map((p,j)=>index<runs[j].X.length?diagnostics(C.model,p,current(j),index*C.dt):null)}
function render(){
 if($('simulator').hidden)return
 let time=fmt(index*C.dt),m=C.model,M=models[m],live=liveData()
 $('now').textContent='t = '+time;$('time').textContent=time+' / '+C.T
 $('scrub').value=index;fill($('scrub'))
 $('states').innerHTML=table('Variable',M.vars.map((s,k)=>[s,(_,j)=>{
  let a=current(j)[k]
  return live[j]?`<span style="color:${color(j)}">${fmt(a,3)}${m==='damage'&&k>1?`<span class="mini"><i style="width:${percent(a)}"></i></span>`:''}</span>`:'—'
 }]))
 $('spectrum').innerHTML=table('Local drift',[['Max Re λ',(_,j)=>fmt(live[j]?.l?.[0]?.[0],3)],['Modes',(_,j)=>live[j]?.l?.length||'—']])+`<div class="note">Instantaneous slopes at the cursor. <button class="link" id="eig">All eigenvalues</button></div>`
 $('eig').onclick=operators
 $('bandkey').innerHTML=$('variable').value==='0'&&summary?'<i class="swatch" style="background:var(--a);opacity:.35"></i>90% band':''
 drawLand();drawTrace()
}
function stop(){cancelAnimationFrame(frame);playing=false;$('play').innerHTML=icon('play',16)}
function step(t){
 if(!playing)return
 carry+=Math.min(100,t-last)/1000*(C.T/12)*Number($('speed').value)/C.dt;last=t
 if(carry>=1){
  index=Math.min(Math.floor(carry)+index,Math.round(C.T/C.dt));carry%=1;render()
 }
 if(index>=C.T/C.dt)stop();else frame=requestAnimationFrame(step)
}
function play(){
 if(playing)return stop()
 if(timer)simulate()
 if(index>=C.T/C.dt)index=0
 playing=true;$('play').innerHTML=icon('stop',16);last=performance.now();carry=0;frame=requestAnimationFrame(step)
}
$('play').onclick=play
$('apply').onclick=()=>{try{validate(C)}catch{return}stop();index=0;render();if(matchMedia('(prefers-reduced-motion: reduce)').matches){index=+$( 'scrub').max;render()}else play()}
$('reset').onclick=()=>{if(guideIndex>=0)loadGuide(guideIndex);else{C=structuredClone(imported);setup()}}
$('scrub').oninput=e=>{stop();index=+e.target.value;render()}
$('rewind').onclick=()=>{stop();index=0;render()}
$('variable').onchange=render
$('dim').onchange=drawLand
$('surface').onclick=()=>setView('surface')
$('phase').onclick=()=>setView('phase')
$('expand').onclick=()=>{$('scene').classList.toggle('large');drawLand()}
document.onkeydown=e=>{if(e.key==='Escape'&&!$('modal').open)$('scene').classList.remove('large')}
$('theme').onclick=()=>{document.body.classList.toggle('light');controls();document.querySelectorAll('#chartkey .line').forEach((el,j)=>el.style.color=color(j));$('legend').innerHTML=rows((p,j)=>`<span>${dot(j)}Organism ${ids[j]}</span>`);renderScores();render()}
function drag(el,fn){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);fn(e,true)}
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))fn(e,false)}
}
drag($('trace'),e=>{stop();index=Math.round(clip((e.offsetX-timelineBox.L)/(timelineBox.R-timelineBox.L),0,1)*C.T/C.dt);render()})
let origin
drag($('land'),(e,first)=>{
 if(view!=='surface'||C.model!=='damage')return
 if(first)origin=[e.clientX,e.clientY,az,tilt]
 az=clip(origin[2]+(e.clientX-origin[0])/650,.12,.48)
 tilt=clip(origin[3]-(e.clientY-origin[1])/500,.26,.68);drawLand()
})
new ResizeObserver(()=>{if(C&&!$('simulator').hidden){drawLand();drawTrace()}}).observe($('scene'))

