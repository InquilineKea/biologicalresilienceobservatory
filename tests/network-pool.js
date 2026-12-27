// Vary the inventory directly, at the carbon preset's fixed oxidant input of 0.75.
const N=BioNet
JSON.stringify(N.sweep(N.config('carbon'),'carbon','pool',7))
