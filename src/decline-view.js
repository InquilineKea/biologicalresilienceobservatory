// The reserve axis is retained capacity. Read from right to left for decline.
function declineView(s,data,tools){
 const {note,tab,card,deck,plot,stat,stats,plus,f,midpoint}=tools
 const lookup=(a,x)=>a.find(row=>Math.abs(row[0]-x)<1e-8)
 const [low,high]=data.curves.map(curve=>lookup(curve,s.retain)),both=lookup(data.joint,s.retain)
 const labels=['Carbonyl 0.15','Carbonyl 2']
 const line=(a,k)=>a.map(row=>[row[0]*100,row[k]])
 const markers=data.roots.map(q=>midpoint(q)*100)
 const opts={cursor:s.retain*100,unit:'Capacity retained (%)'}
 const tableRows=data.curves.map((curve,i)=>{
  const row=lookup(curve,s.retain)
  return [labels[i],f(row[1]),f(row[2]),plus(row[3]),f(row[4]),f(row[5])]
 })
 const a=high[3]
 return stats(stat('Direct signal · low carbonyl',plus(low[3]),'Change in DNA burden')+
   stat('Direct signal · high carbonyl',plus(a),a>0?'Higher burden with signal':'Lower burden with signal')+
   stat('Combined damage',f(both[3]),'DNA interaction '+plus(both[1])))+
   deck(card('Does direct signaling help?',plot(data.curves.map((curve,i)=>[labels[i],line(curve,3)]),{...opts,markers})+
    note('PARP1 = 0.2. Each curve subtracts the DNA burden with intermediate signaling alone from the burden with both pathways active. Read right to left as reserve declines.'))+
   card('Burden with direct signaling',plot(data.curves.map((curve,i)=>[labels[i],line(curve,1)]),{...opts,zero:false})+
    note('Direct signaling lowers the high-carbonyl burden above 66.75% retained and below 51.26% on the sampled curve. The absolute burden continues to rise as capacity falls.')))+
   card('PARP1 = 0.2 · direct signal enabled vs. disabled',tab(['Input','DNA on','DNA off','Difference','Unmet work on','Unmet work off'],tableRows)+
    note('OGG1 = 1. Each run receives a DNA pulse of 1.1 and an oxidant pulse of 0.55. The vertical guides mark the three refined crossings. NAD⁺ salvage, NADPH replenishment and the mitochondrial energy ceiling decline together.'))+
   deck(card('Combined damage · PARP1 = 1.5',plot([['DNA interaction',line(data.joint,1)],['Oxidant interaction',line(data.joint,2)]],{...opts,markers:data.thresholds.map(q=>midpoint(q)*100)})+
     note('Carbonyl input 2 and DNA input 1.1. The two interaction terms cross zero at different capacities. Each subtracts the two single pulses and restores the matched reference.'))+
    card('Joint burden · PARP1 = 1.5',plot([['DNA burden',line(data.joint,3)],['Oxidants',line(data.joint,4)]],{...opts,zero:false})+
     note('Both burdens are integrated over 24 time units. The outcomes have separate scales. A negative interaction can accompany a high absolute burden.')))
}
