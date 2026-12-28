// The network has its own versioned state. Switching workspaces preserves both experiments.
;(()=>{
 const N=BioNet,baseMain=$('simulator'),net=$('net')
 const original={};for(let id of ['theme','export','methods','guides','lab'])original[id]=$(id).onclick
 const titles={carbon:'Carbonyl–glutathione competition',dna:'OGG1–PARP1 interactions'}
 const questions={carbon:'How much glutathione is available for peroxide clearance while carbonyls tie it up?',dna:'Does faster excision resolve damage or shift it into intermediates and NAD⁺ demand?'}
 const policyNames={proportional:'Proportional',equal:'Equal with redistribution',priority:'Weighted priorities',burden:'Burden responsive',dedicated:'Dedicated quotas'}
 const measureNames={auc:'Integral',min:'Minimum',max:'Peak',end:'Final value'}
 const nodes=N.modules.map(m=>m[0]).concat(['Free GSH'])
 const short=['Mito damage','Oxidants','Carbonyls','Bound GSH','GSSG','NADPH','Oxidized bases','Intermediates','PAR signal','NAD⁺','Protein damage','Backlog','Inflammation','Adaptation','Cargo','Free GSH']
 const hues=['c','b','b','a','a','a','d','d','c','c','b','d','b','a','d','a']
 const colors=i=>css(hues[i])
 const metricOptions=(v)=>N.names.map((s,i)=>opt(i,s,v)).join('')
 const options=(o,k)=>Object.entries(o).map(([id,label])=>opt(id,label,k)).join('')
 let c=N.config(),other,runsNet,focus=15,output=1,clock=5,raf,task,grid=null,layer='path',active=false,edge=null,debounce
 let sweepSpec={X:'carbon',Y:'oxid',n:7,out:1,key:'auc',mode:'I',i:4,j:3}
 const alternatives=()=>({...N.contrasts,split:c.segregated?'Shared GSH pool':'Separate GSH pools',budget:c.policy==='dedicated'?'Proportional energy':'Dedicated energy quotas'})
 const labelB=()=>alternatives()[c.contrast]
 const signed=x=>x==null?'—':(x>0?'+':'')+fmt(x,3)
 const noMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
 const clockRow=(i=0)=>runsNet[i].frames[Math.round(clock/c.dt)]
 function pause(){cancelAnimationFrame(raf);raf=null;if($('npause'))$('npause').innerHTML=icon('play',15)}
 function playNet(reset=false){
  if(raf&&!reset)return pause()
  pause();if(clock>=N.T||reset)clock=0
  if(noMotion()&&reset){clock=N.T;update();return}
  let then=performance.now(),at=clock
  $('npause').innerHTML=icon('stop',15)
  function anim(t){
   clock=Math.min(N.T,Math.round((at+(t-then)/500)/c.dt)*c.dt)
   update()
   if(clock<N.T)raf=requestAnimationFrame(anim);else pause()
  }
  raf=requestAnimationFrame(anim)
 }
 function preset(mode){
  c=N.config(mode);clock=5;focus=mode==='dna'?8:15;output=mode==='dna'?28:1
  layer='path';edge=null;grid=null
  Object.assign(sweepSpec,{X:N.axes[mode][0],Y:N.axes[mode][1],out:output,key:'auc',mode:'I'})
  layout()
 }
 const maps={
  pool:['Carbonyl × GSH','carbon','pool',1,'I',4,3],
  bases:['OGG1 × PARP1','dna','parp',6,'I',1,3],
  oxidants:['GSH sharing','carbon','oxid',1,'diff',4,3],
  burden:['Direct signaling','dna','parp',28,'diff',2,3]
 }
 function openMap(key){
  const [,mode,Y,out,view,i,j]=maps[key]
  c=N.config(mode)
  c[N.axes[mode][0]]=i/2;c[Y]=N.params[Y][2]+j*(N.params[Y][3]-N.params[Y][2])/6
  clock=5;focus=mode==='dna'?8:15;output=out;layer='path';edge=null
  Object.assign(sweepSpec,{X:N.axes[mode][0],Y,n:7,out,key:'auc',mode:view})
  layout();runGrid()
  requestAnimationFrame(()=>$('sweeps').scrollIntoView({block:'start'}))
 }
 const crPanel=()=>location.hash.startsWith("#restriction/history")?RestrictionUI:AgeUI
 function go(){
  let route=location.hash||'#restriction',visible=route.startsWith('#network')
  const restriction=route.startsWith('#restriction')
  $('cr').hidden=!restriction;$('crnav').classList.toggle('on',restriction)
  RestrictionUI.leave();AgeUI.leave()
  const pop=route.startsWith('#cohorts'),iv=route.startsWith('#interventions'),dyn=pop||iv||route.startsWith('#dynamics');active=visible;baseMain.hidden=visible||dyn||restriction;net.hidden=!visible;$('dyn').hidden=!dyn;$('dynnav').classList.toggle('on',dyn&&!iv&&!pop);$('popnav').classList.toggle('on',pop);$('intnav').classList.toggle('on',iv)
  $('lab').classList.toggle('on',!visible&&!dyn&&!restriction);$('network').classList.toggle('on',visible)
  pause();stop();$('scene').classList.remove('large')
  if(restriction){crPanel().open();return}
  if(dyn){AnalysisUI.open(route);return}
  if(visible){
   const key=route.split('/')[2]
   if(route.startsWith('#network/map/')&&Object.hasOwn(maps,key))openMap(key)
   else if(route==='#network/dna'&&c.mode!=='dna')preset('dna')
   else if(route==='#network/carbon'&&c.mode!=='carbon')preset('carbon')
   else if(!net.children.length)layout()
   else update()
  }else{render();window.scrollTo(0,0)}
 }
 $('crnav').onclick=()=>{if(location.hash==='#restriction')window.scrollTo(0,0);else location.hash='restriction'}
 $('network').onclick=()=>{if(active)net.scrollIntoView();else location.hash='network'}
 $('lab').onclick=()=>{if(active||!$('dyn').hidden||!$('cr').hidden)location.hash='simulator';else original.lab()}
 $('guides').onclick=()=>{if(active||!$('dyn').hidden||!$('cr').hidden){location.hash='simulator';go()}original.guides()}
 $('methods').onclick=()=>!$('cr').hidden?crPanel().methods():!$('dyn').hidden?AnalysisUI.methods():active?methodsNet():original.methods()
 $('export').onclick=()=>!$('cr').hidden?crPanel().exportView():!$('dyn').hidden?AnalysisUI.exportView():active?exportNet():original.export()
 $('theme').onclick=()=>{original.theme();if(active&&runsNet){update();if(grid)heat()}}
 $('modal').addEventListener('show',pause)
 document.addEventListener('click',e=>{if(active&&e.target.closest('#paradox'))pause()},true)
 window.addEventListener('hashchange',go)
 function range(k){
  let [label,,lo,hi]=N.params[k]
  return slider('net-'+k,label,c[k],lo,hi,.01)
 }
 function layout(){
  const carbon=c.mode==='carbon',keys=carbon?['carbon','oxid','pool','release']:['ogg','parp','finish','salvage']
  net.innerHTML=`<section class="intro"><div><div class="kicker"><span>Molecular network</span><i></i>Illustrative · synthetic</div>
  <h1>${titles[c.mode]}</h1><p>${questions[c.mode]}</p></div>
  <div class="tools"><button id="nreset" title="Restore preset" aria-label="Restore network preset">${icon('reset')}</button><button id="nrun" class="primary">${icon('play',16)} Apply stress</button></div></section>
  <div class="nbar"><div class="switch"><button data-preset="carbon" class="${carbon?'on':''}">Carbonyls & GSH</button><button data-preset="dna" class="${carbon?'':'on'}">OGG1 & PARP1</button></div>
  <button id="nloops">${icon('recover',16)} Feedback loops</button><button id="nall">${icon('tune',16)} Module settings</button><button id="nheat">${icon('matrix',16)} Parameter sweep</button></div>
  <div role="alert" class="error" id="nerror" hidden></div>
  <div class="ngrid">
  <aside class="ncard ncontrol"><div class="row"><h2>${icon('tune')} Experiment</h2><button id="ncontrols" class="link">Try controls</button></div>
  <div><label>Compare A with B<select id="ncontrast">${options(alternatives(),c.contrast)}</select></label>
  <p id="baseline" class="note"></p><p class="note" id="nmatch"></p></div>
  <div class="division"><div class="row"><b>${carbon?'Detoxification':'Base excision repair'}</b><button id="nadvanced" class="link">Edit</button></div>${keys.map(range).join('')}</div>
  <div class="division"><label>Energy allocation<select id="npolicy">${options(policyNames,c.policy)}</select></label>${range('energy')}
  <button class="wide" id="npools">Resource flows ${icon('more',15)}</button></div>
  <div class="division"><div class="row"><b>Pulse train</b><button class="link" id="npulse">Edit</button></div><p class="note">${c.count} × ${c.duration} t from t = ${c.onset} · spacing ${c.spacing}</p></div>
  </aside>
  <section class="ncard nscene"><div class="row heading"><h2>${icon('layers')} Live reactions</h2>
  <div class="switch" id="nviews"><button data-layer="path">Pathway</button><button data-layer="all">All modules</button><button data-layer="flow">Energy</button></div></div>
  <div class="note" id="nlegend"></div><div id="nsvg"></div>
  <div class="row"><span class="note" id="nhelp"></span><span class="clock" id="nclock"></span></div></section>
  <aside class="ncard ndata">
  <div class="row"><h2>${icon('pulse')} Inspector</h2><button class="link" id="nterms">All fluxes ${icon('more',14)}</button></div>
  <select id="nfocus" aria-label="Inspect module">${nodes.map((s,i)=>opt(i,s,focus)).join('')}</select>
  <div id="nsummary"></div><div class="division" id="nlinks"></div><div id="nbalances" class="division"></div>
  </aside>
  <section class="ncard ntime"><div class="row heading"><h2>${icon('chart')} Response</h2><select aria-label="Network response" id="nmetric">${metricOptions(output)}</select></div>
  <div class="drawing"><canvas aria-label="Matched network time series" id="nplot"></canvas></div>
  <div class="legend"><span><i class="line" style="color:var(--a)"></i>A · current</span><span><i class="line dashed" style="color:var(--b)"></i>B · ${labelB()}</span><span id="nreadout"></span></div>
  <div class="player"><button id="nrewind" class="bare" aria-label="Network baseline">${icon('back')}</button><button id="npause" class="bare" aria-label="Play or pause network">${icon('play')}</button><input id="ncursor" type="range" aria-label="Network time" min="0" max="24" step="${c.dt}" value="${clock}"><span id="nt" class="number"></span></div>
  </section></div>
  <footer><span id="nstatus"></span><button id="ncheck">Check timestep</button><button id="nsave">Save / load</button><button id="nmethods">Equations & evidence</button></footer>
  <section id="sweeps" class="ncard"></section>`
  net.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{
   let mode=b.dataset.preset
   if(mode!==c.mode)preset(mode)
   history.replaceState(null,'','#network/'+mode)
  })
  net.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>setLayer(b.dataset.layer))
  $('nreset').onclick=()=>{history.replaceState(null,'','#network/'+c.mode);preset(c.mode)}
  $('nrun').onclick=()=>{flush();if(runsNet)playNet(true)}
  $('ncontrols').onclick=controlsNet; $('nloops').onclick=feedback;$('nall').onclick=()=>moduleDialog(focus===15?4:focus)
  $('npulse').onclick=()=>edit('pulse');$('nadvanced').onclick=()=>edit('kinetics')
  $('nheat').onclick=()=>{$('sweeps').scrollIntoView({block:'start'});if(!task&&!grid)runGrid()}
  $('npools').onclick=()=>setLayer('flow')
  $('nterms').onclick=ledger;$('nsave').onclick=exportNet;$('nmethods').onclick=methodsNet
  $('ncheck').onclick=refine
  $('nfocus').onchange=e=>choose(+e.target.value)
  $('nmetric').onchange=e=>{output=+e.target.value;update()}
  $('ncontrast').onchange=e=>{c.contrast=e.target.value;layout()}
  $('npolicy').onchange=e=>{c.policy=e.target.value;layout()}
  for(let k of [...keys,'energy']){
   const el=$('net-'+k);fill(el)
   el.oninput=()=>{
    pause();c[k]=+el.value;fill(el);el.previousElementSibling.querySelector('output').textContent=fmt(c[k])
    clearTimeout(debounce);invalidate();debounce=setTimeout(compute,85)
   }
  }
  $('npause').onclick=()=>{flush();if(runsNet)playNet()}
  $('nrewind').onclick=()=>{pause();clock=0;update()}
  $('ncursor').oninput=e=>{pause();clock=+e.target.value;update()}
  drag($('nplot'),e=>{pause();clock=c.dt*Math.round(clip((e.offsetX-46)/($('nplot').clientWidth-61),0,1)*N.T/c.dt);update()})
  makeSweep();compute()
 }
 function setLayer(k){layer=k;edge=null;update()}
 function choose(j){focus=j;output=j;edge=null;$('nfocus').value=j;$('nmetric').value=j;update()}
 function flush(){if(debounce)compute()}
 function compute(){
  clearTimeout(debounce);debounce=null;pause();invalidate()
  other=N.compare(c);clock=clip(Math.round(clock/c.dt)*c.dt,0,N.T)
  $('baseline').textContent='A · '+(c.segregated?'Separate':'Shared')+' GSH · '+policyNames[c.policy].toLowerCase()+' energy'
  try{
   runsNet=[N.simulate(c),N.simulate(other)]
   $('nmatch').textContent=JSON.stringify(c)===JSON.stringify(other)?'Control already active in A. The pair is identical.':''
   $('nerror').hidden=true
   for(let el of net.querySelectorAll('.nscene,.ntime,.ndata'))el.hidden=false
   $('nstatus').textContent=`RK4 · Δt ${c.dt} · ${c.sigma?'seed '+c.seed:'deterministic'} · max budget excess ${Math.max(...runsNet.map(r=>r.maxBudgetError)).toExponential(1)} · 24 t`
   update()
  }catch(e){
   runsNet=null;$('nerror').hidden=false;$('nerror').textContent=e.message
   $('nstatus').textContent='Pair stopped · no incomplete results shown'
   for(let el of net.querySelectorAll('.nscene,.ntime,.ndata'))el.hidden=true
  }
 }
 function update(){
  if(!active||!runsNet)return
  $('nclock').textContent='t = '+fmt(clock)
  $('nt').textContent=fmt(clock)+' / 24';$('ncursor').value=clock;fill($('ncursor'))
  net.querySelectorAll('[data-layer]').forEach(el=>el.classList.toggle('on',el.dataset.layer===layer))
  const r=clockRow()
  if(layer==='flow')flows(r);else graph(r)
  inspect(r);plotNet()
 }
 function plotNet(){
  const {g,w,h}=canvas('nplot');if(!w||!h)return
  const lines=runsNet.map(run=>run.frames.map(f=>f.values[output]))
  const ymax=Math.max(.01,...lines.flat())*1.06
  const {X,Y,T,B}=axes(g,w,h,[0,24],[0,ymax],w<420?4:6,3)
  for(let i=0;i<c.count;i++){
   let x=c.onset+c.spacing*i
   g.fillStyle=css('c')+'27';g.fillRect(X(x),T,X(x+c.duration)-X(x),B-T)
  }
  stroke(g,[[X(clock),T],[X(clock),B]],css('dim'),1,[3,3])
  for(let j=0;j<2;j++){
   stroke(g,lines[j].map((v,i)=>[X(i*c.dt),Y(v)]),color(j),2,j?[5,4]:[])
   orb(g,X(clock),Y(clockRow(j).values[output]),color(j),3.6)
  }
  $('nreadout').textContent='Δ A−B '+signed(clockRow().values[output]-clockRow(1).values[output])
 }
 const coords={
  carbon:{2:[90,86],3:[299,68],15:[300,218],1:[501,125],4:[515,300],5:[302,376],10:[88,236],13:[97,370]},
  dna:{1:[90,90],6:[300,73],7:[504,145],8:[307,248],9:[302,378],0:[90,255],12:[505,350]},
  all:{2:[74,58],3:[222,58],15:[370,58],4:[520,58],10:[74,170],13:[222,170],1:[370,170],5:[520,170],11:[74,282],0:[222,282],6:[370,282],7:[520,282],14:[74,394],9:[222,394],8:[370,394],12:[520,394]}
 }
 function graph(r){
  const full=layer==='all',R=full?23:31
  const width=clip(460*$('nsvg').clientWidth/Math.max(1,$('nsvg').clientHeight),600,1100)
  const loc=Object.fromEntries(Object.entries(coords[full?'all':c.mode]).map(([j,[x,y]])=>[j,[x*width/600,y]]))
  const ids=Object.keys(loc).map(Number)
  $('nlegend').innerHTML='<span style="color:var(--a)">＋ Source</span>　　 <span style="color:var(--b)">− Sink</span>　　 A · width follows rate'
  $('nhelp').textContent=edge==null?'Select a node or arrow to inspect its terms.':r.links[edge][3]+' · A '+signed(r.links[edge][2])+' · B '+signed(clockRow(1).links[edge][2])
  let svg=`<svg viewBox="0 0 ${width} 460" aria-label="Interactive molecular network" role="group"><defs>
   <pattern id="nmgrid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r=".92" fill="var(--edge)"/></pattern>
   ${['a','b'].map(k=>`<marker id="nm${k}" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="var(--${k})"/></marker>`).join('')}</defs><rect width="${width}" height="460" fill="url(#nmgrid)" opacity=".48"/>`
  let selectedLabel=''
  r.links.forEach(([i,j,v,title,loop],k)=>{
   if(!loc[i]||!loc[j])return
   let [x,y]=loc[i],[u,w]=loc[j],dx=u-x,dy=w-y,len=Math.hypot(dx,dy)
   const bend=({10:36,11:-36,14:45,27:-45,16:30,15:30,18:37,20:37,19:-47,22:45,26:-52,0:30,1:30,4:-23,7:-12,8:20})[k]??(len>275?51:0)
   let cx=(x+u)/2-bend*dy/len,cy=(y+w)/2+bend*dx/len
   function cut(x,y){let a=Math.atan2(cy-y,cx-x);return [x+(R+7)*Math.cos(a),y+(R+7)*Math.sin(a)]}
   let path='M'+cut(x,y)+' Q'+[cx,cy]+' '+cut(u,w)
   let hi=edge===k||edge===null&&(focus===j||focus===i),cl=v>=0?'a':'b'
   let a=v===0?.15:hi?1:full?.37:.67
   if(edge===k){
    let mx=(x+u+2*cx)/4,my=(y+w+2*cy)/4
    selectedLabel=`<g pointer-events="none" transform="translate(${mx},${my})"><rect x="-32" y="-12" width="64" height="24" rx="6" stroke="var(--${cl})" fill="var(--panel)"/><text y="4" font-family="var(--mono)" text-anchor="middle" font-size="13" fill="var(--${cl})">${signed(v)}</text></g>`
   }
   svg+=`<g class="netedge" data-edge="${k}" role="button" tabindex="0" aria-label="${title} ${signed(v)}"><title>${title}  ${signed(v)}</title><path d="${path}" fill="none" stroke="transparent" stroke-width="16"/><path d="${path}" fill="none" stroke="var(--${cl})" stroke-width="${1+Math.min(5,Math.sqrt(Math.abs(v))*5)}" opacity="${a}" marker-end="url(#nm${cl})" stroke-dasharray="${v===0?'4 6':'none'}"/></g>`
  })
  for(let j of ids){
   const [x,y]=loc[j],v=r.values[j],color=colors(j),frac=j===15?v/c.pool:r.demand[j]?r.grants[j]/r.demand[j]:0
   let strong=focus===j
   svg+=`<g class="netnode" transform="translate(${x},${y})" data-id="${j}" tabindex="0" role="button" aria-label="${nodes[j]} ${fmt(v,3)}"><title>${N.names[j]} · ${fmt(v,3)}</title>
   <circle r="${R+5}" fill="var(--panel)" stroke="${strong?color:'var(--edge)'}" stroke-width="${strong?2:1}"/>
   <circle r="${R}" fill="${color}" opacity="${strong?.24:.09}"/>
   <circle r="${R}" fill="none" stroke="${color}" stroke-width="3" pathLength="100" stroke-dasharray="${frac*100} 100" transform="rotate(-90)"/>
   <text y="5" font-size="${full?12:15}" font-family="var(--mono)" fill="var(--text)">${fmt(v)}</text>
   <text y="${R+24}" font-size="${full?13:15}" font-weight="600" fill="${strong?color:'var(--text)'}" stroke="var(--panel)" stroke-width="5" paint-order="stroke">${short[j]}</text>${!full&&short[j]!==nodes[j]?`<text y="${R+40}" font-size="12" fill="var(--dim)" stroke="var(--panel)" stroke-width="4" paint-order="stroke">${nodes[j]}</text>`:''}</g>`
  }
  $('nsvg').innerHTML=svg+selectedLabel+'</svg>'
  const bind=(selector,fn)=>net.querySelectorAll(selector).forEach(b=>{
   b.onclick=()=>fn(b.dataset)
   b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn(b.dataset)}}
  })
  bind('[data-id]',d=>{pause();choose(+d.id)})
  bind('[data-edge]',d=>{pause();edge=+d.edge;focus=r.links[edge][1];$('nfocus').value=focus;update()})
 }
 function flows(r){
  $('nlegend').textContent='A · granted work by module · select a row to inspect'
  $('nhelp').textContent='Available '+fmt(r.values[25],3)+' · spent '+fmt(r.values[26],3)+' · unmet '+fmt(r.values[27],3)
  let cap=Math.max(.001,...r.demand)
  $('nsvg').innerHTML='<div class="nflows">'+N.modules.map(([name],j)=>`<button data-flow="${j}"><span>${name}</span><span class="ntrack"><i style="width:${percent(r.demand[j]/cap)}"></i><i style="width:${percent(r.grants[j]/cap)};background:${colors(j)}"></i></span><span>${fmt(r.grants[j],3)} / ${fmt(r.demand[j],3)}</span></button>`).join('')+'</div>'
  net.querySelectorAll('[data-flow]').forEach(b=>b.onclick=()=>{pause();choose(+b.dataset.flow)})
 }
 function ntable(rows,title='At cursor'){
  return `<table><tr><th>${title}</th><th style="color:var(--a)">A</th><th style="color:var(--b)">B</th></tr>${rows.map(([s,a,b])=>`<tr><td>${s}</td><td>${fmt(a,3)}</td><td>${fmt(b,3)}</td></tr>`).join('')}</table>`
 }
 function inspect(r){
  let j=focus,b=clockRow(1),pool=j===15
  let data=pool?[15,3,4,16,17].map(i=>[N.names[i],r.values[i],b.values[i]]):[
   [N.names[j],r.values[j],b.values[j]],['Net change / t',r.dx[j],b.dx[j]],['Realized flux',r.v[j],b.v[j]],['Energy request',r.demand[j],b.demand[j]],['Energy grant',r.grants[j],b.grants[j]]]
  $('nsummary').innerHTML=ntable(data)+`<p class="note">${pool?'Free + conjugated + 2 × GSSG = '+fmt(c.pool,3):N.modules[j][2]}</p><button id="ntune" class="link">${pool?'Edit GSH pools':'Tune '+nodes[j]} ${icon('more',14)}</button>`
  $('ntune').onclick=()=>pool?edit('kinetics'):moduleDialog(j)
  let links=r.links.map((a,k)=>[...a,k]).filter(([i,h])=>i===j||h===j)
  if(edge!==null)links.sort((a,b)=>(b.at(-1)===edge)-(a.at(-1)===edge))
  $('nlinks').innerHTML='<h3>Interaction rates</h3>'+links.slice(0,4).map(a=>{
   let [i,h,v,s,key]=a,k=a.at(-1)
   return `<button class="nterm ${edge===k?'sel':''}" data-term="${k}"><span>${s}</span><b style="color:var(--${v<0?'b':'a'})">${signed(v)}</b></button>`
  }).join('')+`<button id="nmodify" class="link">${edge!==null?'Inspect selected term':'Inspect incoming and outgoing terms'} ${icon('more',14)}</button>`
  net.querySelectorAll('[data-term]').forEach(el=>el.onclick=()=>{pause();edge=+el.dataset.term;update();termInfo(edge)})
  $('nmodify').onclick=()=>edge!==null?termInfo(edge):ledger(true)
  const list=c.mode==='dna'?[6,7,24,28]:[1,2,18,20]
  $('nbalances').innerHTML=ntable(list.map(i=>[N.names[i],...runsNet.map(s=>s.auc[i])]),'Integral · 24 t')+`<p class="note">Minimum ${c.mode==='dna'?'NAD⁺':'free GSH'} · ${runsNet.map((s,j)=>'AB'[j]+' '+fmt(s.min[c.mode==='dna'?9:15],3)).join(' · ')}</p>`
 }

 function modal(title,html){pause();flush();show(title,html)}
 function changeForm(title,html,apply){
  modal(title,`<form id="nmform">${html}<p id="nmproblem" class="error" role="alert"></p><button class="primary">Update network</button></form>`)
  $('nmform').onsubmit=e=>{
   e.preventDefault()
   try{let next=structuredClone(c);apply(next);N.validate(next);c=next;$('modal').close();layout()}
   catch(e){$('nmproblem').textContent=e.message}
  }
 }
 function edit(k){
  let keys=k==='pulse'?['onset','duration','count','spacing','seed','sigma','carbon','oxid','dna']:Object.keys(N.params).filter(k=>!['onset','duration','count','spacing','seed','sigma'].includes(k))
  let body=keys.map(k=>{
   let [label,,lo,hi]=N.params[k]
   return field('nk'+k,label,c[k],lo,hi,['seed','count'].includes(k)?1:['duration','onset','spacing'].includes(k)?.5:'any')
  }).join('')
  let extra=k==='pulse'?`<label>RK4 step<select id="nh">${[.05,.025,.0125].map(v=>opt(v,v,c.dt)).join('')}</select></label>`:`<label>GSH topology<select id="nsep">${opt(0,'One shared pool',+c.segregated)}${opt(1,'Two fixed pools',+c.segregated)}</select></label>`
  let explanation=k==='pulse'?'Pulses add. Time runs from 0 to 24. Variation is the log standard deviation of independent, mean-one multipliers sampled every 0.5 t per module. Both scenarios use the same draws.':'All coefficients are illustrative. Separate pools reserve the selected fraction of total GSH for GPx, leaving the rest for carbonyl capture. Share for GPx applies only to the separate-pool scenario.'
  changeForm(k==='pulse'?'Pulse train & numerical settings':'Kinetics & resource pools',`<p>${explanation}</p><div class="fields">${extra}${body}</div>`,d=>{
   for(let k of keys)d[k]=+$('nk'+k).value
   if(k==='pulse')d.dt=+$('nh').value;else d.segregated=!!+$('nsep').value
  })
 }
 function moduleDialog(j){
  let draft=structuredClone(c)
  const defs={work:['Activity',0,2],tau:['Time multiplier',.5,5],priority:['Priority',.1,5],external:['Extra pulse',0,2],jitter:['Noise multiplier',0,2]}
  const read=()=>{for(let key in defs)draft[key][j]=+$('m'+key).value}
  changeForm('Module settings',`<label>Choose a module<select id="nmchoose">${N.modules.map(([s],i)=>opt(i,s,j)).join('')}</select></label>
  <div id="nmfields"></div>
  <p>Activity zero disables the listed process. Its substrates and other reactions remain. A larger time multiplier slows the process. Priority operates under weighted allocation. Extra pulses are added to the standard stimulus. Noise requires nonzero input variation.</p>
  <label>Energy allocation<select id="nmstrategy">${options(policyNames,c.policy)}</select></label>`,d=>{
   read();for(let k in defs)d[k]=draft[k];d.policy=$('nmstrategy').value;focus=j;edge=null
  })
  function populate(){
   $('nmfields').innerHTML=`<h3>${N.modules[j][2]}</h3><p>Extra pulse · ${['damage','oxidants','carbonyls','conjugate release','GSSG reduction','NADPH loss','base lesions','intermediates','PAR decay','NAD⁺ loss','damaged proteins','cargo','inflammation','adaptive decay','lysosomal load'][j]}</p><div class="fields">${Object.entries(defs).map(([k,[s,a,b]])=>field('m'+k,s,draft[k][j],a,b)).join('')}</div>`
  }
  populate();$('nmchoose').onchange=e=>{read();j=+e.target.value;populate()}
 }
 function controlsNet(){
  const carbon=c.mode==='carbon'
  const examples=carbon?[
   ['Balanced inputs','Set both pulse inputs to 1. Compare peak free GSH loss and integrated oxidants with one shared pool versus equal reserved shares.'],
   ['Heavy carbonyl load','Raise carbonyl input to 2.5 and oxidant input to 1.5. Does the direction of the A versus B difference change?'],
   ['Isolate GSH competition','Set both inputs to 1, remove adduct and adaptation feedback, increase supply to 3 and lower work cost to 0.1. In the sweep compare the oxidant interaction at (1,1) with and without pool sharing.']
  ]:[
   ['Matched activities','Set OGG1 and PARP1 to 1. Compare the integral of DNA burden in A with B, where direct signaling is off. Both retain intermediate-driven signaling.'],
   ['Raise PARP1 activity','Hold OGG1 at 1 and raise PARP1 to 1.5. Compare remaining lesions, repair intermediates, minimum NAD⁺ and unmet demand.'],
   ['Relax the energy constraint','Keep OGG1 at 1 and PARP1 at 1.5, but increase supply to 3 and lower cost to 0.1. Test whether the extra OGG1 signal still has the same effect.']
  ]
  modal('Mechanism controls',`<p>Start a fresh matched comparison. Loading a control replaces edits and clears the current grid. Inputs and rates are synthetic.</p>`+
   examples.map(([name,txt],j)=>`<div class="item row"><div><b>${j+1}. ${name}</b><p>${txt}</p></div><button data-example="${j}">Load ${j+1}</button></div>`).join(''))
  $('paper').querySelectorAll('[data-example]').forEach(el=>el.onclick=()=>{
   const id=+el.dataset.example
   c=networkControl(c.mode,id)
   edge=null;focus=carbon?15:8;output=carbon?1:28;clock=5;layer='path'
   Object.assign(sweepSpec,{X:N.axes[c.mode][0],Y:N.axes[c.mode][1],n:7,key:'auc',mode:carbon?'I':'diff',out:output})
   $('modal').close();layout()
  })
 }
 function feedback(){
  changeForm('Feedback loops',`<p>Switch a coupling off or adjust its strength. Each change reruns both matched scenarios. A zero direct OGG1 signal leaves intermediate-driven PAR production intact. A zero NAD⁺ coefficient removes its effect on energy supply.</p>
  <div class="fields">${field('nthresh','Signal threshold',c.K,.05,2)}${field('ngain','Adaptive gain',c.gain,0,3)}</div>
  ${Object.entries(N.loops).map(([k,[label,base]])=>`<div class="nedit"><label><input type="checkbox" id="nen${k}" ${c.edges[k]?'checked':''}> ${label}</label>${field('nv'+k,'Strength',c.edges[k]||base,0,3)}</div>`).join('')}`,d=>{
   d.K=+$('nthresh').value;d.gain=+$('ngain').value
   for(let k in d.edges)d.edges[k]=$('nen'+k).checked?+$('nv'+k).value:0
  })
 }
 function termInfo(k){
  pause();let a=clockRow().links[k],b=clockRow(1).links[k]
  let [i,j,v,name,loop]=a
  modal(name,`<h3>${nodes[i]} → ${nodes[j]}</h3>
   <p>At t = ${fmt(clock)}, the selected contribution is ${signed(v)} in A and ${signed(b[2])} in B.</p>
   <p>${k===26?'This is the difference between the current supply and the supply at full NAD⁺ for the same mitochondrial state. The entire energy budget changes.':'The sign describes a source or sink for the destination quantity. The same reaction can appear on several edges. Coupled inputs share one reaction rate.'}</p>
   <p>${loop?'The linked control is '+N.loops[loop][0]+'. Current A coefficient '+fmt(c.edges[loop],3)+'.':'Resource allocation and reaction kinetics determine the realized rate.'}</p>
   <button id="ntermedit">${loop?'Edit feedback':'Edit kinetics'}</button>`)
  $('ntermedit').onclick=()=>loop?feedback():edit('kinetics')
 }
 function ledger(local=false){
  if(!runsNet)return
  pause()
  const a=clockRow(),b=clockRow(1)
  modal('Flux ledger · t = '+fmt(clock),`<p>Each row shows a calculated rate per model time. Multiple arrows can describe a single reaction. Signs describe the change in the destination. The NAD⁺ supply edge reports the change relative to full NAD⁺.</p>
  ${ntable(a.links.map(([i,j,v,name],k)=>local&&i!==focus&&j!==focus?null:[name,v,b.links[k][2]]).filter(Boolean),'Term')}
  <h3>Resource balance</h3>
  ${ntable([25,26,27].map(i=>[N.names[i],a.values[i],b.values[i]]),'Throughput')}
  <p>Dedicated quotas reserve 1/15 of the current supply per channel. Proportional allocation scales demand uniformly. Equal, priority and burden policies redistribute unused grants until requests are filled or the ceiling binds.</p>
  <table><tr><th>A · process</th><th>Request</th><th>Granted</th><th>Flux</th></tr>${N.modules.map(([s],i)=>`<tr><td>${s}</td><td>${fmt(a.demand[i],3)}</td><td>${fmt(a.grants[i],3)}</td><td>${fmt(a.v[i],3)}</td></tr>`).join('')}</table>
  <p>Largest absolute GSH balance residual in A and B · ${Math.max(...runsNet.map(r=>r.maxGshError)).toExponential(2)}</p>`)
 }
 function refine(){
  pause();if(!runsNet)return
  try{
   let fine=[c,other].map(p=>N.simulate({...p,dt:p.dt===.0125?.025:p.dt/2}))
   let rows=N.names.map((name,k)=>[name,...fine.map((run,j)=>{
    let [a,b]=c.dt===.0125?[run,runsNet[j]]:[runsNet[j],run]
    return Math.max(...a.frames.map((r,t)=>Math.abs(r.values[k]-b.frames[t*2].values[k])))
   })])
   modal('Step refinement',`<p>Maximum absolute difference at matched sample times. The same half-unit input draws are used at both steps. Comparing Δt = ${Math.max(c.dt,.025)} and ${Math.max(c.dt,.025)/2}.</p>
   <table><tr><th>Coordinate</th><th>A</th><th>B</th></tr>${rows.map(([s,a,b])=>`<tr><td>${s}</td><td>${a.toExponential(2)}</td><td>${b.toExponential(2)}</td></tr>`).join('')}</table>`)
  }catch(e){modal('Refinement stopped','<p class="error">'+e.message+'</p>')}
 }
 function methodsNet(){
  modal('Molecular network methods',`<p>These 15 open-system modules are illustrative. All activities and times are dimensionless. None of the coefficients is a measured enzyme rate or a mapping from a genotype.</p>
   <h3>Reading the graph</h3><p>A node shows the current state of A. Its ring gives the fraction of requested energy received, or the fraction of GSH free for the free-pool node. Zero demand leaves the ring empty. Edges show selected terms in the equations. Click an arrow for its contribution. The dashed orange trace shows the matched B comparison named above the controls.</p>
   <h3>Carbonyl competition</h3><pre>G = Gtotal − conjugated − 2 GSSG
capture ∝ H(carbonyl) H(G for capture)
GPx ∝ H(oxidant) H(G for GPx)²
return ∝ H(conjugated)
reduction ∝ H(GSSG) H(NADPH)</pre>
   <p>H(x) = x/(K+x). Glyoxalase II returns GSH after temporary sequestration. GSSG reduction returns two equivalents and draws on NADPH. The separate-pool comparison partitions the same inventory. It changes immediate access as well as competition. Compare no carbonyl pulse in each topology to distinguish those effects.</p>
   <h3>OGG1 and PARP1</h3><pre>lesions′ = input + oxidation − excision
intermediates′ = excision + input − completion
PAR′ = PARP1 flux − turnover
NAD⁺′ = salvage − PARP1 flux − baseline use</pre>
   <p>Excision transfers lesions to a lumped downstream repair intermediate. PARP1 responds to that intermediate and optionally an extra OGG1 engagement term. PAR can promote completion. Excised lesions can coexist with high intermediate burden. NAD⁺ and NADPH are separate stocks.</p>
   <h3>Shared capacity</h3><p>Requests equal desired flux × unit cost. Available energy is a throughput ceiling affected by mitochondrial damage and NAD⁺. The allocator enforces total grants ≤ supply at every RK4 stage. A module’s time multiplier divides requested activity. Pulse variability is piecewise constant lognormal input noise. Sweeps use common draws and report conditional single-run results.</p>
   <h3>Scientific context</h3><p>These works motivate the reaction choices. The kinetics, allocations and feedback strengths are independent hypotheses.</p>
   <p><a target="_blank" rel="noreferrer" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9686547/">Glyoxalase II and GSH release</a> · <a target="_blank" rel="noreferrer" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7047114/">Glutathione and NADPH</a></p>
   <p><a target="_blank" rel="noreferrer" href="https://pubmed.ncbi.nlm.nih.gov/22057269/">OGG1 interaction with PARP1</a> · <a target="_blank" rel="noreferrer" href="https://pubmed.ncbi.nlm.nih.gov/32199820/">NAD⁺ metabolism and PARP1</a></p>`)
 }
 function makeSweep(){
  const s=sweepSpec,choices=Object.fromEntries(N.factors.map(k=>[k,N.params[k][0]]))
  $('sweeps').innerHTML=`<div class="row heading"><h2>${icon('matrix')} Parameter sweep</h2><div class="tools"><button id="nstop" hidden>Cancel</button><button class="primary" id="nstart">${icon('play',15)} Run sweep</button></div></div>
  <div class="nexamples"><span>Explore reversals</span>${Object.entries(maps).map(([k,v])=>`<button data-map="${k}">${v[0]}</button>`).join('')}</div>
  <p>Examples reset the protocol. The first two show interactions in A and the last two show A − B. Each pair uses identical input draws.</p>
  <div class="fields"><label>Horizontal factor<select id="sx">${options(choices,s.X)}</select></label><label>Vertical factor<select id="sy">${options(choices,s.Y)}</select></label>
  <label>Grid<select id="sn">${[5,7,9,13].map(n=>opt(n,n+' × '+n,s.n)).join('')}</select></label>
  <label>Outcome<select id="sout">${metricOptions(s.out)}</select></label><label>Statistic<select id="skey">${options(measureNames,s.key)}</select></label>
  <label>Display<select id="smode">${options({I:'Interaction A',J:'Interaction B',D:'Interaction A − B',a:'Outcome A',b:'Outcome B',diff:'Outcome A − B'},s.mode)}</select></label></div>
  <div class="note" id="nprogress" role="status"></div><div id="nresult"></div>`
  for(let [id,k] of [['sx','X'],['sy','Y'],['sn','n'],['sout','out'],['skey','key'],['smode','mode']])$(id).onchange=e=>{
    s[k]=['n','out'].includes(k)?+e.target.value:e.target.value
    if(['X','Y','n'].includes(k))invalidate()
    else if(grid)heat()
  }
  net.querySelectorAll('[data-map]').forEach(el=>el.onclick=()=>{
   const key=el.dataset.map
   history.replaceState(null,'','#network/map/'+key)
   openMap(key)
  })
  $('nstart').onclick=runGrid;$('nstop').onclick=invalidate
 }
 function invalidate(){
  task?.terminate();task=null;grid=null
  $('nprogress').textContent='Grid uses the current protocol. A change of parameters clears earlier results.'
  $('nresult').innerHTML='';$('nstop').hidden=true;$('nstart').disabled=false
 }
 function runGrid(){
  flush();pause();invalidate()
  let s=sweepSpec
  if(s.X===s.Y){$('nprogress').textContent='Choose two different factors.';return}
  $('nstart').disabled=true;$('nstop').hidden=false;$('nprogress').textContent='Running on a background worker…'
  const code='onmessage=({data:d})=>{try{postMessage({result:BioNet.sweep(d.c,d.X,d.Y,d.n,p=>postMessage({p}))})}catch(e){postMessage({error:e.message})}}'
  let url=URL.createObjectURL(new Blob([$('netcore').textContent,'\n',code],{type:'text/javascript'}))
  const mine=task=new Worker(url);URL.revokeObjectURL(url)
  function done(){mine.terminate();task=null;$('nstart').disabled=false;$('nstop').hidden=true}
  mine.onmessage=({data})=>{
   if(mine!==task)return
   if(data.p){$('nprogress').textContent='Computing matched pairs · '+percent(data.p);return}
   done()
   if(data.error){$('nprogress').textContent=data.error;return}
   grid=data.result
   if(location.hash.startsWith('#network/map/'))requestAnimationFrame(()=>$('sweeps').scrollIntoView({block:'start'}))
   s.i=Math.round((grid.n-1)*(c[s.X]-N.params[s.X][2])/(N.params[s.X][3]-N.params[s.X][2]));s.j=Math.round((grid.n-1)*(c[s.Y]-N.params[s.Y][2])/(N.params[s.Y][3]-N.params[s.Y][2]))
   $('nprogress').textContent=`${2*grid.n**2} trajectories requested · ${grid.failed} failed pairs · ${c.sigma?'one paired seed '+c.seed:'deterministic'} · RK4 Δt ${c.dt}`
   heat()
  }
  mine.onerror=()=>{if(task===mine){done();$('nprogress').textContent='Worker stopped. Try a smaller grid.'}}
  mine.postMessage({c,X:s.X,Y:s.Y,n:s.n})
 }
 function point(i,j){
  const s=sweepSpec
  let a=N.effect(grid,i,j,s.key,s.out,'a'),b=N.effect(grid,i,j,s.key,s.out,'b')
  return {a,b,value:{I:a.I,J:b.I,D:a.I==null||b.I==null?null:a.I-b.I,a:a.v,b:b.v,diff:a.v==null?null:a.v-b.v}[s.mode]}
 }
 function heat(){
  let s=sweepSpec,n=grid.n
  let matrix=grid.grid.map((r,j)=>r.map((_,i)=>point(i,j).value))
  let vals=matrix.flat().filter(v=>v!==null),abs=Math.max(1e-12,...vals.map(Math.abs))
  let shade=v=>v===null?'var(--track)':`color-mix(in srgb,var(--${v<0?'b':'a'}) ${Math.sqrt(Math.abs(v)/abs)*88}%,var(--soft))`
  const signChange=(a,b)=>a!=null&&b!=null&&Math.min(Math.abs(a),Math.abs(b))>1e-9&&a*b<0
  const reversals=[]
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   for(let [u,v] of [[i+1,j],[i,j+1]]){
    if(u>=n||v>=n||!signChange(matrix[j][i],matrix[v][u]))continue
    const l=grid.grid[j][i],r=grid.grid[v][u],alongX=u!==i
    const text=alongX?`Y = ${fmt(l.y,3)} · X from ${fmt(l.x,3)} to ${fmt(r.x,3)}`:`X = ${fmt(l.x,3)} · Y from ${fmt(l.y,3)} to ${fmt(r.y,3)}`
    const pick=(x,y)=>`<button class="link" data-pick="${x},${y}">${signed(matrix[y][x])}</button>`
    reversals.push(`<div class="row"><span>${text}</span><span>${pick(i,j)} → ${pick(u,v)}</span></div>`)
   }
  }
  const open=$('ncross')?.open
  let html=''
  for(let j=n-1;j>=0;j--){
   html+=`<small>${fmt(grid.grid[j][0].y)}</small>`
   matrix[j].forEach((v,i)=>{
    html+=`<button data-cell="${i},${j}" aria-label="x ${fmt(grid.grid[j][i].x)} y ${fmt(grid.grid[j][i].y)} value ${fmt(v,4)}" style="background:${shade(v)};color:${v!=null&&Math.abs(v)/abs>.35?'var(--bg)':'var(--text)'}" class="${s.i===i&&s.j===j?'picked':''}">${v==null?'×':n<10?fmt(Math.abs(v)<.005?0:v,2):''}</button>`
   })
  }
  html+='<span></span>'+grid.grid[0].map(v=>'<small>'+fmt(v.x)+'</small>').join('')
  let {i,j}=s,r=grid.grid[j][i],{a,b,value}=point(i,j)
  const rowLabels=['Both selected','Only X raised','Only Y raised','Both minima']
  $('nresult').innerHTML=`<div class="nmap"><h3>↑ ${N.params[s.Y][0]}</h3><div class="nmatrix" style="--n:${n}">${html}</div><div class="row"><small>${N.params[s.X][0]} →</small><small><span style="color:var(--b)">−${fmt(abs,3)}</span>　0　<span style="color:var(--a)">+${fmt(abs,3)}</span></small></div>
   <details id="ncross" ${open?'open':''}><summary>${reversals.length} sign-changing intervals</summary>
   <p>Adjacent X or Y samples with opposite signs. Select either endpoint. Zeros within 10⁻⁹ and unavailable cells are excluded. More crossings may exist between samples.</p>${reversals.join('')}</details></div>
   <div class="neffect"><h3>${N.names[s.out]} · ${measureNames[s.key].toLowerCase()}</h3>
   <p>${N.params[s.X][0]} ${fmt(r.x)}　·　${N.params[s.Y][0]} ${fmt(r.y)}</p>
   <div class="nlarge">${fmt(value,4)}</div><small>${$('smode').selectedOptions[0].textContent}</small>
   ${ntable([...rowLabels.map((k,t)=>[k,a.corners[t],b.corners[t]]),['Interaction',a.I,b.I]],'Factor settings')}
   <p>I = F(x,y) − F(x,y₀) − F(x₀,y) + F(x₀,y₀). The lower bounds are the reference. Positive values mean more of this outcome than the additive prediction. Interpretation depends on outcome and scale.</p>
   <p class="note">${r.error||'Select a cell to inspect its four matched conditions. Color intensity uses a square-root scale. × indicates unavailable data.'}</p>
   <div class="tools"><button id="nuse" ${r.error?'disabled':''}>Load selected pair</button><button id="ngridcsv">Export CSV</button></div></div>`
  net.querySelectorAll('[data-cell]').forEach(el=>el.onclick=()=>{
   const cell=el.dataset.cell
   ;[s.i,s.j]=cell.split(',').map(Number);heat()
   net.querySelector('[data-cell="'+cell+'"]').focus({preventScroll:true})
  })
  net.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>net.querySelector('[data-cell="'+b.dataset.pick+'"]').click())
  $('nuse').onclick=()=>{history.replaceState(null,'','#network/'+c.mode);c={...c,[s.X]:r.x,[s.Y]:r.y};output=s.out;layout();window.scrollTo(0,0)}
  $('ngridcsv').onclick=()=>{
   let data=[['version','seed','dt',s.X,s.Y,'measure','outcome','A','B','I_A','I_B','display','value','error','configuration']]
   grid.grid.forEach((row,j)=>row.forEach((r,i)=>{
    let z=point(i,j)
    data.push([N.version,c.seed,c.dt,r.x,r.y,s.key,N.names[s.out],z.a.v,z.b.v,z.a.I,z.b.I,s.mode,z.value,r.error||'','"'+JSON.stringify(c).replaceAll('"','""')+'"'])
   }))
   download('network-sweep.csv',data.map(row=>row.join(',')).join('\n'),'text/csv')
  }
 }
 function exportNet(){
  pause();flush()
  const record={version:N.version,configuration:c,comparison:other,clock,output,focus,sweep:sweepSpec,
   status:'Illustrative model. Dimensionless. RK4. Single matched input sequence. No biological calibration.',
   columns:N.names,results:runsNet?.map(({frames,...metrics})=>metrics),sweepRows:grid?.grid}
  modal('Network export & replay',`<p>JSON includes the protocol, coefficients, module controls, comparison, diagnostics and any completed sweep. A reload recomputes the pair. Run sweep again to regenerate its grid.</p>
   <div class="tools"><button class="primary" id="nfile">Export JSON</button><button id="ncsv" ${runsNet?'':'disabled'}>Time series CSV</button><button id="nimport">Import JSON</button><input hidden id="ninput" type="file" accept=".json,application/json"></div>
   <h3>Portable record</h3><textarea id="rawjson" aria-label="Network JSON"></textarea>
   <div class="tools"><button id="nselect">Select text</button><button id="nrestore">Load JSON text</button></div><p role="alert" id="nbad"></p>`)
  const text=JSON.stringify(record)
  $('rawjson').value=text
  $('nfile').onclick=()=>download('observatory-network.json',text)
  $('nselect').onclick=()=>$('rawjson').select()
  $('ncsv').onclick=()=>{
   let out=[['group','time',...N.names,'configuration']]
   runsNet.forEach((run,j)=>run.frames.forEach((r,i)=>out.push(['AB'[j],i*c.dt,...r.values,i===0?'"'+JSON.stringify(j?other:c).replaceAll('"','""')+'"':''])))
   download('network.csv',out.map(a=>a.join(',')).join('\n'),'text/csv')
  }
  function restoreNet(text){
   try{
    if(text.length>5000000)throw Error('Maximum file size is 5 MB.')
    let obj=JSON.parse(text),src=N.validate(obj.configuration||obj)
    let d=N.config(src.mode)
    for(let k in d)if(k!=='edges')d[k]=src[k]
    for(let k in d.edges)d.edges[k]=src.edges[k]
    c=d;edge=null;clock=Number.isFinite(obj.clock)?obj.clock:5
    focus=Number.isInteger(obj.focus)?clip(obj.focus,0,15):15
    output=Number.isInteger(obj.output)?clip(obj.output,0,N.names.length-1):1
    const s=obj.sweep
    if(s&&N.factors.includes(s.X)&&N.factors.includes(s.Y)&&s.X!==s.Y&&[5,7,9,13].includes(s.n)&&Number.isInteger(s.out)&&N.names[s.out]&&Object.keys(measureNames).includes(s.key)&&['I','J','D','a','b','diff'].includes(s.mode)){
     for(let k of ['X','Y','n','out','key','mode'])sweepSpec[k]=s[k]
    }else [sweepSpec.X,sweepSpec.Y]=N.axes[c.mode]
    $('modal').close();layout();history.replaceState(null,'','#network/'+c.mode)
   }catch(e){$('nbad').textContent=e.message}
  }
  $('nrestore').onclick=()=>restoreNet($('rawjson').value)
  $('nimport').onclick=()=>$('ninput').click()
  $('ninput').onchange=async e=>{const f=e.target.files[0];if(f?.size<=5000000)restoreNet(await f.text());else $('nbad').textContent='Use a file smaller than 5 MB.'}
 }
 window.addEventListener('resize',()=>{if(active&&runsNet)update()})
 go()
})()
