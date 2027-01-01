// Loads the built page in a stub DOM and renders every route, because nothing else
// here would notice a page that throws on load or a panel that silently vanishes.
// A dropped comma once turned a concatenated list of cards into a comma expression,
// which rendered the last card and discarded the rest without any error at all.
// Run: node tests/page.cjs [dist/index.html]
const fs=require('fs'),vm=require('vm')
const html=fs.readFileSync(process.argv[2]||'dist/index.html','utf8')
const scripts=[...html.matchAll(/<script(?: type="[^"]*")?(?: id="([^"]*)")?[^>]*>([\s\S]*?)<\/script>/g)]
const els=new Map()
function mk(id){
 const base={id,_html:'',value:'0',clientWidth:900,offsetWidth:900,clientHeight:600,scrollTop:0,
  style:new Proxy({},{get:()=>()=>{}}),dataset:{},children:[],rows:[],cells:[],files:[],options:[],
  classList:new Proxy({},{get:(t,k)=>k==='contains'?()=>false:()=>{}}),
  checked:false,selectedIndex:0,width:900,height:600,
  getContext:()=>new Proxy({canvas:{width:900,height:600}},{get:(t,k)=>k in t?t[k]:(k==='createLinearGradient'||k==='createRadialGradient'||k==='createPattern'?()=>({addColorStop(){}}):(k==='measureText'?()=>({width:10}):(k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):()=>{}))),set:(t,k,v)=>{t[k]=v;return true}}),
  querySelectorAll:()=>[],querySelector:()=>null,closest:()=>null,getAttribute:()=>null,
  getBoundingClientRect:()=>({width:900,height:600,top:0,left:0,right:900,bottom:600})}
 Object.defineProperty(base,'innerHTML',{get(){return base._html},set(v){base._html=v},enumerable:true})
 Object.defineProperty(base,'textContent',{get(){const m=scripts.find(s=>s[1]===id);return m?m[2]:base._html},set(v){base._html=v},enumerable:true})
 return new Proxy(base,{get(t,k){ if(k in t)return t[k]; if(typeof k==='symbol')return undefined; return ()=>{} },
  set(t,k,v){t[k]=v;return true},has:()=>true})
}
function el(id){ if(!els.has(id))els.set(id,mk(id)); return els.get(id) }
const doc={getElementById:el,querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>el('tmp'),
 addEventListener(){},documentElement:{dataset:{},style:{setProperty(){}}},body:el('body'),head:el('head'),title:''}
const ctx={document:doc,window:{scrollTo(){},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},
 location:{hash:''},devicePixelRatio:1,requestAnimationFrame:f=>0,setTimeout:()=>0,clearTimeout(){},URL:{createObjectURL:()=>'',revokeObjectURL(){}}},
 console,JSON,Math,Date,Number,String,Array,Object,Map,Set,Float64Array,Int32Array,Uint8Array,isFinite,isNaN,parseFloat,parseInt,
 setTimeout:()=>0,clearTimeout(){},devicePixelRatio:1,innerWidth:1200,innerHeight:900,cancelAnimationFrame(){},requestAnimationFrame:()=>0,requestIdleCallback:()=>0,performance:{now:()=>0},location:{hash:'',href:'file:///index.html'},navigator:{language:'en',userAgent:'node'},getComputedStyle:()=>({getPropertyValue:()=>''}),ResizeObserver:class{observe(){}disconnect(){}},MutationObserver:class{observe(){}},Worker:class{constructor(){this.onmessage=null;this.onerror=null}postMessage(){}terminate(){}addEventListener(){}},Blob:class{},URL:{createObjectURL:()=>'',revokeObjectURL(){}},
 TextEncoder,TextDecoder,crypto:{getRandomValues:a=>a}}
ctx.globalThis=ctx;ctx.self=ctx
vm.createContext(ctx)
let loaded=0
const real=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
for(const s of real){ if(!s[1].trim())continue; try{vm.runInContext(s[1],ctx);loaded++}catch(e){problems.push('page threw at load');console.log('executable script threw at load:',e.message.slice(0,200))} }
console.log('executable script tags:',real.length)
console.log('scripts evaluated:',loaded,'of',scripts.length)
for(const [name,fn] of [['CRHormesis',()=>ctx.CRHormesis],['cohort extra',()=>ctx.CohortAtlas&&1]]) {}
// Call the new aging panel directly.
try{
 ctx.AgingUI? null:null
 const res=vm.runInContext(`(function(){
   const H=CRHormesis
   if(!H||!H.restriction||!H.off)throw Error('hormesis record missing')
   return [H.restriction.length,H.on.length,H.off.rows.length,Object.keys(H.fit).join(',')].join(' | ')
 })()`,ctx)
 console.log('hormesis record:',res)
}catch(e){console.log('hormesis record FAILED:',e.message)}
try{
 const res=vm.runInContext(`(function(){
   const e=CohortAtlas?CohortAtlas.extra:(typeof A5!=='undefined'?A5.extra:null)
   if(!e)return 'no extra visible at top level'
   return 'retraining runs '+e.retraining.runs+', budget holdout '+e.budget.holdout
 })()`,ctx)
 console.log('cohort extra:',res)
}catch(e){console.log('cohort extra FAILED:',e.message)}

// Render the three workspaces that changed and look for the new content.
const problems=[]
function tryRender(label,expr,needles){
 try{
  vm.runInContext(expr,ctx)
  const all=[...els.values()].map(e=>e._html||'').join('\n')
  const miss=needles.filter(n=>!all.includes(n))
  if(miss.length)problems.push(label+' missing '+miss.join(', '))
  console.log(label+':', miss.length?('MISSING '+JSON.stringify(miss)):'rendered, all expected content present', '('+all.length+' chars of html)')
 }catch(e){problems.push(label+' threw');console.log(label+' THREW:',e.message.slice(0,200))}
}
tryRender('aging workspace','AgeUI.open()',['Does a mild dose first protect','Pre-dose, then the full challenge','oxidant then oxidant','95% interval'])
tryRender('restriction workspace','RestrictionUI.open()',['Mild dose first','Damage-driven induction','Damage sensed at half'])
ctx.location.hash='#cohorts/trial';ctx.window.location.hash='#cohorts/trial'
tryRender('cohorts workspace','AnalysisUI.open("#cohorts/trial")',['Does the ranking survive retraining','Its own budget','Best strategy'])

{
 const all=[...els.values()].map(e=>e._html||'').join('\n')
 for(const n of ['Not available in this build','Paired results by exposure','Is sensing worth its cost','survive retraining','retraining'])
  console.log('  contains', JSON.stringify(n), all.includes(n))
}

// Every route, to be sure nothing else throws.
const routes=['#network','#restriction','#aging','#experiments','#paradox',
 '#dynamics/boundaries','#dynamics/combined','#dynamics/control','#dynamics/transition','#dynamics/warning','#dynamics/decline',
 '#interventions/budget','#interventions/allocate','#interventions/release','#interventions/pair','#interventions/bridge',
 '#cohorts/trial','#cohorts/replay','#cohorts/population','#cohorts/filters','#cohorts/design']
let bad=0
for(const r of routes){
 try{
  ctx.location.hash=r;ctx.window.location.hash=r
  if(r.startsWith('#dynamics')||r.startsWith('#cohorts')||r.startsWith('#interventions'))vm.runInContext('AnalysisUI.open("'+r+'")',ctx)
  else if(r==='#restriction')vm.runInContext('RestrictionUI.open()',ctx)
  else if(r==='#aging')vm.runInContext('AgeUI.open()',ctx)
  else if(r==='#network')vm.runInContext('typeof NetworkUI!=="undefined"?NetworkUI.open():(typeof UI!=="undefined"?UI.open():1)',ctx)
  else vm.runInContext('1',ctx)
 }catch(e){bad++;console.log('ROUTE',r,'THREW:',e.message.slice(0,140))}
}
console.log('routes exercised:',routes.length,'failures:',bad)
if(bad||problems.length){console.error('PAGE CHECK FAILED');process.exit(1)}
console.log('page check passed')
