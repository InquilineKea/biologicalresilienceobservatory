// Read only the repository's JS and local generated inputs. No dependencies.
function run(args){
 ObjC.import('Foundation')
 const read=n=>ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(n,$.NSUTF8StringEncoding,null))
 const input=JSON.parse(read('benchmarks/calibration/measurements.json'))
 const stage=args[0],fit=stage==='profile'?null:JSON.parse(read('benchmarks/calibration/fit.json'))
 if(stage==='repair')input.repair=JSON.parse(read('benchmarks/calibration/repair-input.json'))
 const src=['engine','network','reserves','maintenance','ledger','cohort','restriction','aging'].map(n=>read('src/'+n+'.js')).join('\n')
 const compute=eval(src+'\n'+read('tests/aging-experiment.js')+'\n;runExperiment')
 if(stage==='draws'){
  const col=args[1].endsWith('Fit')?2:0
  const gains=read('benchmarks/calibration/parameter-draws.csv').trim().split('\n').slice(1).map(r=>Number(r.split(',')[col]))
  args.push(JSON.stringify([...new Set(gains)].sort((a,b)=>a-b)))
 }
 return JSON.stringify(compute(stage,input,fit,args.slice(1)))
}
