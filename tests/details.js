let c=guides[0].make()
JSON.stringify([probes.map(q=>organisms.map(o=>challenge(o,q).area)),c.groups.map(p=>path(c,p,c.seed).X.filter((_,i)=>i%40===0).slice(0,11).map(v=>v.map(x=>x.toFixed(2))))])
