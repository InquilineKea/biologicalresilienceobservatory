const R=Reserves
const settings=[.1668701171875,.1669921875,.1671142578125,.167236328125]
JSON.stringify(settings.map(x=>[x,...[.05,.025,.0125].map(dt=>R.contrast([.4,.4,.4],3,x,c=>BioNet.simulate({...c,dt},false)))]))
