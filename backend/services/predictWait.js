const http=require('http');
// Estimate arrivals from recorded check-ins; older appointments lack timestamps.
module.exports=async function predictWait(group,mean,pos,remaining){
 const now=Date.now();
 const arrivals=group.filter(a=>a.checkedInAt&&now-new Date(a.checkedInAt).getTime()>=0&&now-new Date(a.checkedInAt).getTime()<=3600000).length;
 // No historical check-in data: use explicit demo assumptions, not measured rates.
 const rate=arrivals||0.6*60/mean;
 const durations=group.filter(a=>a.consultationStartedAt&&a.consultationCompletedAt).map(a=>(new Date(a.consultationCompletedAt)-new Date(a.consultationStartedAt))/60000).filter(x=>x>0);
 const m=durations.reduce((a,b)=>a+b,0)/durations.length;
 const cv=durations.length>=5?Math.sqrt(durations.reduce((a,b)=>a+(b-m)**2,0)/durations.length)/m:0.5;
 if(mean<8||mean>20||cv<.3||cv>.9||rate*mean/60<.25||rate*mean/60>.9)return null;
 const body=JSON.stringify({arrival_rate:rate,mean_service:mean,service_cv:cv,patients_ahead:pos,remaining});
 return new Promise(resolve=>{
  const req=http.request({hostname:'127.0.0.1',port:8000,path:'/predict',method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}},res=>{
   let data='';res.on('data',c=>{data+=c;if(data.length>8192)req.destroy()});res.on('error',()=>resolve(null));res.on('end',()=>{try{const r=JSON.parse(data);resolve(res.statusCode===200&&r.method==='hybrid_simulated'&&Number.isFinite(r.estimated_wait)&&r.estimated_wait>=0?{wait:r.estimated_wait,assumedRate:!arrivals,assumedCv:durations.length<5}:null)}catch{resolve(null)}});
  });req.setTimeout(1200,()=>req.destroy());req.on('error',()=>resolve(null));req.end(body);
 });
};
