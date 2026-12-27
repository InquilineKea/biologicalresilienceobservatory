// Read locally generated rules as data. Only the listed simulator sources run.
function run(args){
 ObjC.import('Foundation')
 const read=name=>ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(name,$.NSUTF8StringEncoding,null))
 const policy5=JSON.parse(read('benchmarks/cohorts/'+((args.includes('tests/meter5.js'))?'start':'rules')+'.json'))
 return eval('const policy5=JSON.parse('+JSON.stringify(JSON.stringify(policy5))+')\n'+args.map(read).join('\n'))
}
