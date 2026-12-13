import pandas as pd
import numpy as np
import joblib
from pathlib import Path
from sklearn.model_selection import GroupShuffleSplit
from sklearn.metrics import mean_absolute_error, mean_squared_error
from xgboost import XGBRegressor
from queue_model import FEATURES

df=pd.read_csv('dataset/opd.csv')
train,test=next(GroupShuffleSplit(n_splits=1,test_size=.25,random_state=42).split(df,groups=df.run))
a,b=df.iloc[train],df.iloc[test]
model=XGBRegressor(n_estimators=180,max_depth=4,learning_rate=.05,n_jobs=2,random_state=42)
model.fit(a[FEATURES],a.actual_wait-a.baseline)
for name,pred in [('M/G/1',b.baseline),('Queue position',b.patients_ahead*b.mean_service+b.remaining),('Hybrid',np.maximum(0,b.baseline+model.predict(b[FEATURES])))]:
    print(f'{name}: MAE={mean_absolute_error(b.actual_wait,pred):.3f} min, RMSE={np.sqrt(mean_squared_error(b.actual_wait,pred)):.3f} min')
Path('models').mkdir(exist_ok=True); joblib.dump(model,'models/residual.joblib')
print('Model saved')
