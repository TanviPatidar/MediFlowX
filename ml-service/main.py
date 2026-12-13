from fastapi import FastAPI
from pydantic import BaseModel, Field
import pandas as pd
import joblib
from queue_model import FEATURES, baseline
app=FastAPI()
model=joblib.load('models/residual.joblib')
class QueueInput(BaseModel):
    arrival_rate: float=Field(gt=0)
    mean_service: float=Field(gt=0)
    service_cv: float=Field(gt=0)
    patients_ahead: int=Field(ge=0)
    remaining: float=Field(ge=0)
@app.get('/health')
def health(): return {'status':'ready','training_data':'simulated'}
@app.post('/predict')
def predict(q:QueueInput):
    values=q.model_dump(); values['baseline']=float(baseline(q.arrival_rate,q.mean_service,q.service_cv))
    if q.arrival_rate*q.mean_service/60>=.98 or not (8<=q.mean_service<=20 and .3<=q.service_cv<=.9):
        return {'estimated_wait':q.patients_ahead*q.mean_service+q.remaining,'method':'queue_fallback'}
    residual=float(model.predict(pd.DataFrame([values])[FEATURES])[0])
    return {'estimated_wait':round(max(0,values['baseline']+residual),2),'baseline':round(values['baseline'],2),'method':'hybrid_simulated'}
