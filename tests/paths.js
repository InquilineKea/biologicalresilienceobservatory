let c=guides[0].make()
JSON.stringify({configuration:c,paths:c.groups.map(p=>Array.from({length:c.N},(_,i)=>path(c,p,(c.seed+Math.imul(i,0x9e3779b9))>>>0)))})
