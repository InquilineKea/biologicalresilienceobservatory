;(()=>{
 const M=Maintenance
 return JSON.stringify([.35,.5,.65].map(limit=>M.panel({limit},M.grid().concat([M.split]))))
})()
