import numpy as np
FEATURES = ['arrival_rate','mean_service','service_cv','patients_ahead','remaining','baseline']
def baseline(rate, mean, cv):
    rho = np.minimum(np.asarray(rate)*mean/60, 0.98)
    return rho*mean*(1+cv**2)/(2*(1-rho))
