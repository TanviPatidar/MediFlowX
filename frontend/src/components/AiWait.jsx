import {useLanguage} from '../utils/language';
export default function AiWait({row}){
 const {t}=useLanguage();
 if(row?.status!=='waiting')return null;
 return <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50 p-4 space-y-2"><h3 className="font-bold text-teal-800">{t('Experimental AI estimate')}</h3>{row.ai?<><p className="text-2xl font-bold text-teal-700">{row.ai.wait.toFixed(1)} {t('min')}</p><p className="text-sm">{t('M/G/1 + XGBoost · simulated training data')}</p>{(row.ai.assumedRate||row.ai.assumedCv)&&<p className="text-sm">{t('Uses demo assumptions for missing queue statistics.')}</p>}</>:<p>{t('AI estimate unavailable; use the queue estimate.')}</p>}<p className="text-xs text-slate-600">{t('Queue estimate remains primary. Not clinically validated.')}</p></div>;
}
