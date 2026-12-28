;(()=>{
 const paths={}
 for(let [label,o] of Object.entries({moderate:{},deep:{cut:.5},refeed:{during:0},combined:{stress:3},off:{sensing:false}}))paths[label]=Restriction.compare(o)
 return JSON.stringify(paths)
})()
