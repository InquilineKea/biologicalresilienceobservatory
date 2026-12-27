const pair=(a,b)=>[a,b]
function guide(title,question,expect,limit,make){return {title,question,expect,limit,make}}
const guides=[
 guide('Identical biomarkers, different futures','How much does hidden reserve change recovery after the same pulse?','Compare the two 90% return times. Then equalize the reserves and rerun. The paths should coincide.','The starting state is matched, but it need not be at equilibrium. Each organism has its own unforced control.',()=>config('damage',[.92,.12].map(r=>({r,br:1.2,g:2.32,sigma:.1})),{amp:.9})),
 guide('The variance trap','Does equal long-run variability imply equal recovery speed?','Open the spectrum to compare τ and stationary variance. A and B share variance, while A and C share τ.','The variance formula assumes constant noise and stationary, unforced dynamics. A short trace need not match it.',()=>config('ou',[{k:1,sigma:1},{k:.25,sigma:.5},{k:1,sigma:2}],{amp:2})),
 guide('A disappearing recovery mode','Which equilibrium will recover more slowly as μ approaches zero?','Compare the initial slopes and the effect of a small pulse. Divide μ by four to double the local relaxation time.','This local scaling applies at a positive, fixed μ. Finite pulses can escape.',()=>config('fold',[{mu:.36,sigma:0},{mu:.0225,sigma:0}],{amp:.04})),
 guide('A noisy crossing','Can a system cross its threshold without losing local stability?','Compare crossing counts with matched drift and unequal σ. Increase the ensemble size to check uncertainty.','Crossing θ once does not imply persistent impairment.',()=>config('cubic',[{sigma:.04},{sigma:.22}],{amp:.18})),
 guide('Stable but fragile','Can two systems with the same eigenvalues amplify the same driver differently?','Inspect maximum gain in the operator panel. Vary shear while keeping both decay rates fixed.','Maximum gain uses an optimal initial direction. The applied pulse is a particular input.',()=>config('shear',[{shear:.7},{shear:7}],{amp:.55})),
 guide('Basin erosion','What happens when the threshold moves closer while local damping stays fixed?','At x = 0 the slope is −kθ. Both start at −1. Raise the pulse until the smaller basin loses its trajectory.','Noise can reverse a crossing. Start with σ = 0.',()=>config('cubic',[{theta:.5,k:2,sigma:0},{theta:.2,k:5,sigma:0}],{amp:.34})),
 guide('Repair saturation','Will production exceed clearance even at high substrate abundance?','Plot damage. Compare production with the upper bound vᵣre. Increase vᵣ and check whether accumulation persists.','Energy depletion and reserve depletion can also reduce the realized flux.',()=>config('damage',[.05,.55].map(p0=>({p0,ed:.1})),{amp:.65,count:4,gap:6},{T:40})),
 guide('Stress memory','Does the second pulse arrive while adaptation is still high?','Change the onset spacing and plot adaptation. Compare the two peaks and the matched unforced paths.','Residual dysfunction and damage can mimic sensitization.',()=>config('damage',[{ea:.7},{ea:0}],{amp:.75,count:2,gap:6})),
 guide('Repair under scarcity','How does constrained energy supply change the cost of repeated stress?','Inspect reserve, damage and energy as you shorten the spacing. Only the supply rate differs initially.','This is a single energy pool with no tissue-specific calibration.',()=>config('damage',[{pe:1,ed:.08},{pe:.05,ed:.08}],{count:5,gap:4})),
 guide('Declining repair','Can repair decline be hard to detect from dysfunction alone?','Compare damage with dysfunction over a longer horizon. Set the decline rate to zero as a negative control.','A rising damage source could create similar trajectories.',()=>config('damage',[{loss:0,ed:.08},{loss:.09,ed:.08}],{amp:.6,count:3,gap:15},{T:60})),
 guide('Drifting baseline','Will a moving setpoint bias comparison against the initial state?','Compare raw state and deviation from the matched reference. With linear drift the two deviation curves coincide.','The unperturbed counterfactual is available only in the simulator.',()=>config('ou',[{drift:0},{drift:.06}],{amp:1.6})),
 guide('Growing fluctuations','Can variance increase without a change in the restoring force?','Inspect the ensemble bands for identical k and different noise growth. Check the instantaneous Jacobian.','A growing noise scale violates stationarity. Do not infer a fold from a widening band.',()=>config('ou',[{rise:0},{rise:.12}],{amp:1})),
 guide('Engineering benchmark','What does the supplied parameter set actually do?','Both groups use the supplied coefficients. Change a single biological parameter in B and inspect its consequences.','Illustrative coefficients alone do not establish bistability, oscillation or aging.',()=>config('damage',[{sigma:0},{sigma:0}]))
]
// A separate synthetic, reserve-limited cubic. Stress enters directly and
// through a transient driver. Shortage draws down the finite spare pool.
const organisms=[[1,.94,.86,.12],[.35,.94,.86,.12],[1,.24,.86,.12],[1,.94,.34,3]]
const probes=[['Single shock',.55,.75,1,3,0],['Pulse train',.1,.65,8,2,0],['Resource shortage',.032,5,1,6,.08],['Brief probe',.1,.6,1,2,0]]
function challenge(org,protocol,h=.01){
 const [k,R,beta,b]=org,[name,amp,width,num,interval,cost]=protocol
 let x=0,y=0,r=R,peak=0,area=0,track=[]
 const f=([x,y,r],p,s)=>[-k*Math.min(1,r/.2)*x*(beta-x)*(1-x)/beta+s+b*y+.36*x*(1-x)*Math.max(0,1-r/.2),-1.6*y+.7*s,.045*(R-r)-(.3*s+cost+.055*x)*r/(.04+r)]
 for(let i=0;i<24/h;i++){
  let t=(i+.5)*h-2,s=t>=0&&t<num*interval&&t%interval<width?amp:0
  ;[x,y,r]=advance([x,y,r],f,{},s,t,h,true)
  if(!Number.isFinite(x)||r<0||r>1)throw Error('Probe failed')
  if(i%10===0)track.push(x)
  peak=Math.max(x,peak);area+=x*h
 }
 return {peak,area,r,x,track}
}
