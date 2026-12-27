;(()=>{
 const p=Maintenance.panel({},Maintenance.names.map((_,j)=>Maintenance.single(j)).concat([Maintenance.split]))
 let q=Protocol.trial(18,{sigma:0})
 return JSON.stringify([p.ref.burden,p.ref.energy,...p.rows.map(a=>[Maintenance.title(a.w),...a.s.map(v=>+v.toFixed(3)),a.a.energy]),q.a.rows.filter((r,i)=>!(i%4)).map(r=>+r.y.toFixed(3)),q.a.recovery])
})()
