// Runs one of the project's JXA test files under Node and prints what run() returns.
// The test files use only two macOS host features: ObjC.import and reading a file
// through NSString. Both are supplied here, so no project source needs changing.
const fs = require('fs'), vm = require('vm')
const [file, ...args] = process.argv.slice(2)
if (!file) { console.error('usage: osascript -l JavaScript <file> [args...]'); process.exit(2) }
globalThis.ObjC = { import() {}, unwrap: x => x }
globalThis.$ = {
  NSString: { stringWithContentsOfFileEncodingError: name => fs.readFileSync(name, 'utf8') },
  NSUTF8StringEncoding: 4
}
vm.runInThisContext(fs.readFileSync(file, 'utf8'), { filename: file })
const result = run(args)
if (result !== undefined) process.stdout.write(String(result) + '\n')
