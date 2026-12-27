;(()=>{
 const M=Maintenance,plans=M.grid().concat([M.split])
 const main=Ledger.panel(M.base,plans),top=main.rows.filter(a=>!a.error).sort((a,b)=>b.s[0]-a.s[0])[0]
 const locked=M.names.map((_,j)=>M.single(j)).concat([M.split,top.w])
 return JSON.stringify([main,Ledger.panel({...M.base,dt:.0125},locked),Ledger.panel(M.base,locked,.8)])
})()
