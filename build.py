"""Offline static packager. No dependency downloads or external assets."""
from pathlib import Path
root=Path(__file__).parent
def read(name):
    return (root/'src'/name).read_text()
core='\n'.join(map(read,['models.js','engine.js','operators.js','experiments.js']))
network=read('network.js')
atlas=(root/'benchmarks/dynamics/verified.json').read_text()
decline=(root/'benchmarks/dynamics/decline.json').read_text()
invest=(root/'benchmarks/interventions/atlas.json').read_text()
population=(root/'benchmarks/cohorts/atlas.json').read_text()
analysis='\n'.join(map(read,['reserves.js','dynamics.js','warnings.js','decline-view.js','maintenance.js','ledger.js','protocol.js','bridge.js','cohort.js','population.js','filters.js','design.js']))+'\nconst reserveAtlas='+atlas+',declineData='+decline+';\n'+ 'const interventionAtlas='+invest+';\n'+'const cohortAtlas='+population+';\n'+read('analysis-ui.js').replace('/*INTERVENTIONS*/',read('intervention-ui.js')).replace('/*COHORTS*/',read('cohort-ui.js'))
ui='\n'.join(map(read,['plots.js','app.js','panels.js','network-guides.js']))+'\n'+analysis+'\n'+read('network-ui.js')
html=read('shell.html').replace('/*CORE*/',core).replace('/*NET*/',read('engine.js')+'\n'+network).replace('/*CSS*/',read('ui.css')+'\n'+read('network.css')+'\n'+read('analysis.css')).replace('/*JS*/',core+'\n'+network+'\n'+ui)
assert html.count('</script>')==3
(root/'dist').mkdir(exist_ok=True)
(root/'dist/index.html').write_text(html)
print('Static build:',len(html.encode()),'bytes')
