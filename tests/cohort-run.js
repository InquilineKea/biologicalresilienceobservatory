// Loader for the cohort studies that take parameters. Everything after the first
// argument is a source file; the first argument is a JSON string exposed as ARGS.
function run(args){
 ObjC.import('Foundation')
 const read=name=>ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(name,$.NSUTF8StringEncoding,null))
 const params=args[0]
 const rules=read('benchmarks/cohorts/rules.json')
 const data=read('benchmarks/calibration/measurements.json')
 return eval('const ARGS='+JSON.stringify(JSON.parse(params))+'\nconst policy5=JSON.parse('+JSON.stringify(rules)+')\n'
  +'const DATA=JSON.parse('+JSON.stringify(data)+')\n'
  +args.slice(1).map(read).join('\n'))
}
