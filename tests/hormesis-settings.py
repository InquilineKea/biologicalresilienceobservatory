# Hands the grid run the settings the dose fit picked, so the two halves of the
# study describe the same model rather than two different ones.
import json
out={"gains":[0.1,0.3,1],"halves":[0.6],"settings":[{"hormesis":0,"hormesisHalf":0.6,"gain":2.06}]}
for h in ("0.3","0.6","1.2"):
    d=json.load(open("benchmarks/calibration/hormesis-fit-%s.json"%h))
    b=min(d["scan"],key=lambda r:r["loss"])
    out["settings"].append({"hormesis":b["hormesis"],"hormesisHalf":float(h),"gain":round(b["gain"],3)})
print(json.dumps(out))
