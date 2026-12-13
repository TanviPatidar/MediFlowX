import numpy as np
import pandas as pd
from queue_model import baseline
from pathlib import Path

def generate():
    rng=np.random.default_rng(42)
    rows=[]
    for run in range(120):
        mean=rng.uniform(8,20); cv=rng.uniform(.3,.9); rate=rng.uniform(.25,.9)*60/mean
        arrivals=np.cumsum(rng.exponential(60/rate, 350))
        sigma=np.sqrt(np.log1p(cv**2)); durations=rng.lognormal(np.log(mean)-sigma**2/2,sigma,350)
        ends=[]
        for i,(a,d) in enumerate(zip(arrivals,durations)):
            start=max(a,ends[-1] if ends else a)
            active=[e for e in ends if e>a]
            if i>=50:
                rows.append([run,rate,mean,cv,max(0,len(active)-1),max(0,active[0]-a) if active else 0,float(baseline(rate,mean,cv)),start-a])
            ends.append(start+d)
    df=pd.DataFrame(rows,columns=['run','arrival_rate','mean_service','service_cv','patients_ahead','remaining','baseline','actual_wait'])
    Path('dataset').mkdir(exist_ok=True); df.to_csv('dataset/opd.csv',index=False)
    print(f'Generated {len(df)} simulated observations')
if __name__=='__main__': generate()
