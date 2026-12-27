"""Independent checks of the JS benchmark record, using the Python standard library."""
from pathlib import Path
from math import exp, sqrt, isclose
from itertools import permutations
import json

root = Path(__file__).resolve().parents[1]
record = json.loads((root / 'benchmarks/results.json').read_text())
checks = {}
def compare(name, observed, expected, atol=1e-7):
    error = abs(observed-expected)
    assert error <= atol, (name,observed,expected,error,atol)
    checks[name] = error

for j, (rate,noise) in enumerate([(1,1),(.25,.5),(1,2)]):
    result = record['data'][1]['results'][j]
    compare(f'OU relaxation {j}',result['ops']['tau'],1/rate)
    compare(f'OU driven peak {j}',result['stats']['peak'],2*(1-exp(-rate))/rate)
    compare(f'OU t90 {j}',result['stats']['t90'],__import__('math').log(10)/rate,.02501)
compare('OU stationary variance',record['ou']['moment'],.5,.035)
compare('OU normalized correlation',record['ou']['correlation'],exp(-1),.04)
compare('Cubic initial slope',record['data'][3]['results'][0]['ops']['J'][0][0],-2)
for j,mu in enumerate((.36,.0225)):
    compare(f'Fold tau {j}',record['data'][2]['results'][j]['ops']['tau'],1/(2*sqrt(mu)))
# For equal decay rates, the 2-norm of the shear propagator is explicit.
b=7
opt=sqrt(1-4/b**2)
compare('Peak shear gain',record['gains'][1]['peak'],exp(-opt)*(sqrt(4+(b*opt)**2)+b*opt)/2,.0002)
for k,v in enumerate([b*b*(1-13*exp(-4))/4,b*(1-5*exp(-4))/4,(1-exp(-4))/2]):
    compare('Control Gramian '+str(k),record['W']['Wc'][k],v,3e-6)
    compare('Observation Gramian '+str(k),record['W']['Wo'][2-k],v,3e-6)

def determinant(matrix):
    total = 0
    for order in permutations(range(len(matrix))):
        term = 1
        for i,j in enumerate(order):
            term *= matrix[i][j] * (-1)**sum(k>j for k in order[:i])
        total += term
    return total

def verify_modes(name,spectrum):
    mat=spectrum['J']
    for i,(re,im) in enumerate(spectrum['l']):
        shifted=[[x-(complex(re,im) if j==k else 0) for k,x in enumerate(row)] for j,row in enumerate(mat)]
        compare(name+' mode '+str(i),abs(determinant(shifted)),0,1e-8)
verify_modes('Current', record['spectrum'])
for i,r in enumerate(record['data'][0]['results']):
    verify_modes('Baseline '+str(i),r['ops'])

# Independent explicit midpoint integration with the opening coefficients.
# Integer pulse indices keep every endpoint aligned under refinement.
def rhs(state,s):
    x,d,r,a,e=state
    return (-x+.8*d+s-1.2*a*x-1.2*r*x+2.32*x**3/(.125+x**3),
            .01*(.02+.1*x+.2*s-.8*r*e*d/(.3+d)),
            .1*(.5*e*(1-r)-.8*r*d*d/(.16+d*d)-.05*r),
            .5*(x*x*(1-a)/(.09+x*x)-.3*a),
            .2*(1-e-.5*e*x-.2*e*a-.3*e*r*d/(.3+d)))

state=(.035,.055,.92,.04,.96)
err=0
for i in range(24000):
    s=.9 if 3000<=i<4000 else 0
    half=[z+.0005*v for z,v in zip(state,rhs(state,s))]
    state=[z+.001*v for z,v in zip(state,rhs(half,s))]
    if (i+1)%1000==0:
        sample=record['smooth'][(i+1)//1000]
        err=max(err,max(abs(u-v) for u,v in zip(state,sample)))
compare('Five-state midpoint vs RK4',err,0,2e-6)
assert record['stressTest']['stats']['failed'] and not record['stressTest']['stats']['eligible']
(root/'benchmarks/python-errors.json').write_text(json.dumps(checks,indent=2)+'\n')
print(len(record['assertions']), 'JavaScript assertions plus',len(checks),'Python numeric comparisons passed.')
print('Five-state max absolute difference:',err)
