# Collects the preconditioning grid and the dose fit into one record, and states
# plainly what the fit does and does not establish.
import json
CHI=3.841459  # same 95% convention the gain fits use
grid=json.load(open("benchmarks/calibration/hormesis-grid.json"))
fits={}
for h in ("0.3","0.6","1.2"):
    d=json.load(open("benchmarks/calibration/hormesis-fit-%s.json"%h))
    s=d["scan"];best=min(s,key=lambda r:r["loss"])
    inside=[r["hormesis"] for r in s if r["loss"]<=best["loss"]+CHI]
    loo={r["hormesis"]:r for r in d["loo"]}
    zero=[r for r in s if r["hormesis"]==0][0]
    fits[h]=dict(best=best,support=[min(inside),max(inside)],zeroInside=min(inside)==0,
                 delta=round(zero["loss"]-best["loss"],4),zero=zero,
                 heldOutBest=loo[best["hormesis"]]["rmsePP"],heldOutZero=loo[0.0]["rmsePP"],
                 held=loo[best["hormesis"]]["held"])
assert grid["off"]["best"]<=0, "a mild pre-dose protected with the mechanism off"
on=[g for g in grid["on"] if g["best"]>1]
assert on, "the mechanism never protected at any setting"
ref=fits["0.6"]
assert ref["best"]["rmsePP"]<ref["zero"]["rmsePP"], "switching it on did not improve the dose fit"
assert ref["heldOutBest"]<ref["heldOutZero"], "switching it on did not improve the held-out doses"
out=dict(
 source="tests/hormesis.sh",
 question="Does a mild stress before a larger one protect, and does the data support it?",
 protocol="A pre-pulse of the stated dose, a gap, then the full 0.75 challenge. The applied dose is never discounted; the control is the same settings with the pre-pulse removed.",
 off=dict(bestSavedPct=grid["off"]["best"],rows=grid["off"]["rows"],pres=grid["off"]["pres"],
          note="With the mechanism off, no pre-dose at any gap ever lowered the damage that followed."),
 on=grid["on"],
 fit=fits,
 restriction=grid["restriction"],
 standing=dict(
  mechanism="One term: the damage the model already scores drives the same defense program the nutrient signal drives, added to it and capped at one.",
  constants=[dict(name="hormesis",role="gain",status="fitted",value=ref["best"]["hormesis"],support=ref["support"]),
             dict(name="hormesisHalf",role="half-saturation of the damage sensor",status="assumed",
                  value=0.6,note="Not identified by the data: 0.3, 0.6 and 1.2 fit about equally well and move the fitted gain from 0.08 to 0.18.")],
  default="Off. Every published number in this repository is produced with it off.",
  supports="The five mouse restriction doses. Leaving one dose out and predicting it, the error falls from %.1f to %.1f percentage points."%(ref["heldOutZero"],ref["heldOutBest"]),
  doesNotSupport="A gain of zero is still inside the 95%% interval (the loss falls by %.2f, and %.2f would be needed). No preconditioning dose series was fitted: the one well-matched study found, in mouse kidney, reports its group means only in a figure, with five animals a group and a single fixed gap."%(ref["delta"],CHI),
  cost="The defense keeps its build cost, so a pre-dose still spends energy; protection has to beat that cost to show up at all."))
json.dump(out,open("benchmarks/calibration/hormesis.json","w"),indent=1,sort_keys=True)
f=fits["0.6"]
print("hormesis off, best saved anywhere: %.3f%%"%grid["off"]["best"])
print("hormesis on, best saved: %.2f%%"%max(g["best"] for g in grid["on"]))
print("fitted gain %.2f (support %.2f to %.2f), dose error %.2f -> %.2f pp, held out %.2f -> %.2f pp"
 %(f["best"]["hormesis"],f["support"][0],f["support"][1],f["zero"]["rmsePP"],f["best"]["rmsePP"],f["heldOutZero"],f["heldOutBest"]))
for r in out["restriction"]:
    print("  gain %.2f half %.1f response %.2f: limits %.1f/%.1f/%.1f, saved at 35%% %.1f/%.1f/%.1f"%(
      r["hormesis"],r["hormesisHalf"],r["gain"],r["limits"]["young"],r["limits"]["old"],r["limits"]["weak"],
      r["at35"]["young"],r["at35"]["old"],r["at35"]["weak"]))
