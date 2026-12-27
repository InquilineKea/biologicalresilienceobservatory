function run(args){
 ObjC.import('Foundation')
 let read=name=>ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(name,$.NSUTF8StringEncoding,null))
 return eval(args.map(read).join('\n'))
}
