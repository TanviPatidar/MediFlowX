const router=require('express').Router();
const predictWait=require('../services/predictWait');
const {protect,authorize}=require('../middleware/authMiddleware');
const User=require('../models/User'), Doctor=require('../models/Doctor'), Patient=require('../models/Patient'), Appointment=require('../models/Appointment');
const wrap=fn=>async(req,res)=>{try{await fn(req,res)}catch(e){res.status(e.code===11000?409:['ValidationError','CastError'].includes(e.name)?400:500).json({message:e.code===11000?'Duplicate record or booking; refresh and retry': ['ValidationError','CastError'].includes(e.name)?e.message:'Request failed'})}};
router.use(protect);
router.get('/booking-config',wrap(async(req,res)=>res.json({platformFee:(await Settings.findById('hospital'))?.platformFee??20})));
router.get('/doctors',wrap(async(req,res)=>{const rows=await Doctor.find(req.user.role==='admin'?{}:{isVerified:true,isAvailable:true}).populate({path:'userId',select:'name',match:{isActive:true}});res.json(rows.filter(x=>x.userId));}));
router.post('/doctors',authorize('admin'),wrap(async(req,res)=>{const {name,email,password,phone,specialization,qualification,registrationNumber,experience,consultationFee,availableDays,startTime,endTime,averageConsultationTime}=req.body;if(typeof password!=='string'||password.length<8||Buffer.byteLength(password)>72||!/^\S+@\S+\.\S+$/.test(email||'')||!Array.isArray(availableDays)||!availableDays.length||!(startTime<endTime))return res.status(400).json({message:'Check password, email and schedule'});const d=new Doctor({specialization,qualification,registrationNumber,experience,consultationFee,availableDays,startTime,endTime,averageConsultationTime,isVerified:true});const u=new User({name,email,password,phone,role:'doctor'});d.userId=u._id;await d.validate();await u.save();try{await d.save()}catch(e){await User.deleteOne({_id:u._id});throw e}res.status(201).json({message:'Doctor created'});}));
router.get('/patient',authorize('patient'),wrap(async(req,res)=>res.json(await Patient.findOne({userId:req.user._id})||{})));
router.put('/patient',authorize('patient'),wrap(async(req,res)=>{const p=await Patient.findOne({userId:req.user._id})||new Patient({userId:req.user._id});for(const k of ['dateOfBirth','gender','bloodGroup','address','emergencyContact','allergies','chronicConditions'])if(Object.hasOwn(req.body,k))p[k]=req.body[k];await p.save();res.json(p);}));
router.post('/appointments',authorize('patient'),wrap(async(req,res)=>{const {doctor,date}=req.body;const d=await Doctor.findOne({_id:doctor,isAvailable:true,isVerified:true}).populate('userId','isActive');if(!d||!d.userId?.isActive)return res.status(400).json({message:'Doctor unavailable'});const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const dt=new Date(date+'T00:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(+dt)||dt.toISOString().slice(0,10)!==date||date<today||!d.availableDays.includes(dt.toLocaleDateString('en-US',{weekday:'long',timeZone:'UTC'})))return res.status(400).json({message:'Choose a valid available date'});const last=await Appointment.findOne({doctor,date}).sort({token:-1});const platformFee=(await Settings.findById('hospital'))?.platformFee??20;const a=await Appointment.create({patient:req.user._id,doctor,date,token:(last?.token||0)+1,consultationFee:d.consultationFee,platformFee,totalFee:d.consultationFee+platformFee});res.status(201).json(a);}));
router.get('/appointments',wrap(async(req,res)=>{let filter={};if(req.user.role==='patient')filter.patient=req.user._id;if(req.user.role==='doctor'){const d=await Doctor.findOne({userId:req.user._id});if(!d)return res.json([]);filter.doctor=d._id;}res.json(await Appointment.find(filter).populate('patient','name').populate({path:'doctor',populate:{path:'userId',select:'name'}}).sort({date:1,token:1}));}));
// Queue operations are restricted to today's OPD in India.
const todayIST=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const ordered=rows=>rows.sort((a,b)=>Number(!!b.emergency)-Number(!!a.emergency)||a.token-b.token);
router.get('/queue',wrap(async(req,res)=>{
 const date=todayIST(); let filter={date};
 if(req.user.role==='doctor'){const d=await Doctor.findOne({userId:req.user._id});if(!d)return res.json([]);filter.doctor=d._id;}
 if(req.user.role==='patient'){const own=await Appointment.find({date,patient:req.user._id});filter.doctor={$in:own.map(a=>a.doctor)};}
 const all=await Appointment.find(filter).populate('patient','name').populate({path:'doctor',populate:{path:'userId',select:'name'}}).lean();
 const visible=req.user.role==='patient'?all.filter(a=>String(a.patient?._id)===String(req.user._id)):all;
 res.json(await Promise.all(visible.map(async a=>{const group=all.filter(x=>String(x.doctor?._id)===String(a.doctor?._id));const waiting=ordered(group.filter(x=>x.status==='waiting'));const current=group.find(x=>x.status==='consulting');const pos=waiting.findIndex(x=>String(x._id)===String(a._id));const avg=a.doctor?.averageConsultationTime||15;const remaining=current?Math.max(0,avg-(Date.now()-new Date(current.consultationStartedAt||Date.now()).getTime())/60000):0;const ai=req.user.role==='patient'&&pos>=0?await predictWait(group,avg,pos,remaining):null;return {ai,_id:a._id,token:a.token,date:a.date,status:a.status,emergency:!!a.emergency,doctor:a.doctor?.userId?.name,patient:req.user.role==='patient'?undefined:a.patient?.name,position:pos<0?null:pos+1,wait:pos<0?null:Math.ceil(pos*avg+remaining),currentToken:current?.token??null};})));
}));
router.patch('/queue/:id',authorize('admin','doctor'),wrap(async(req,res)=>{
 const action=req.body.action;const filter={_id:req.params.id,date:todayIST()};
 if(req.user.role==='doctor'){const d=await Doctor.findOne({userId:req.user._id});if(!d)return res.status(403).json({message:'Doctor profile required'});filter.doctor=d._id;}
 const a=await Appointment.findOne(filter);if(!a)return res.status(404).json({message:'Appointment not found in today’s queue'});
 let update,expected;
 if(req.user.role==='admin'&&action==='checkin'){expected='booked';update={status:'waiting',checkedInAt:new Date()};}
 else if(req.user.role==='admin'&&['emergency','normal'].includes(action)){expected='waiting';update={emergency:action==='emergency'};}
 else if(req.user.role==='doctor'&&action==='start'){
 expected='waiting';const group={doctor:a.doctor,date:a.date};if(await Appointment.exists({...group,status:'consulting'}))return res.status(409).json({message:'Complete current consultation first'});
 const next=ordered(await Appointment.find({...group,status:'waiting'}))[0];if(!next||String(next._id)!==String(a._id))return res.status(409).json({message:'Start the first waiting patient in priority order'});update={status:'consulting',consultationStartedAt:new Date()};
 }else if(req.user.role==='doctor'&&action==='complete'){expected='consulting';update={status:'completed',consultationCompletedAt:new Date()};}
 else return res.status(403).json({message:'Action not allowed'});
 if(action==='start'){try{await Appointment.init()}catch(e){throw e;}}
 const result=await Appointment.findOneAndUpdate({...filter,status:expected},{$set:update},{new:true,runValidators:true});if(!result)return res.status(409).json({message:'Status changed; refresh queue'});res.json({message:'Queue updated'});
}));
const HealthRecord=require('../models/HealthRecord');
router.get('/records',authorize('patient','doctor'),wrap(async(req,res)=>{let filter={patient:req.user._id};if(req.user.role==='doctor'){const d=await Doctor.findOne({userId:req.user._id});if(!d)return res.json([]);filter={doctor:d._id};}res.json(await HealthRecord.find(filter).populate('patient','name').populate({path:'doctor',populate:{path:'userId',select:'name'}}).populate('appointment','date token').sort({createdAt:-1}));}));
router.post('/records',authorize('doctor'),wrap(async(req,res)=>{const d=await Doctor.findOne({userId:req.user._id});if(!d)return res.status(403).json({message:'Doctor profile required'});const a=await Appointment.findOne({_id:req.body.appointment,doctor:d._id,status:{$in:['consulting','completed']}});if(!a)return res.status(404).json({message:'Eligible appointment not found'});const {diagnosis,notes,medicines}=req.body;if(typeof diagnosis!=='string'||!diagnosis.trim()||!Array.isArray(medicines)||medicines.length>30)return res.status(400).json({message:'Enter diagnosis and valid medicines'});const r=await HealthRecord.create({appointment:a._id,patient:a.patient,doctor:d._id,diagnosis,notes,medicines:medicines.map(m=>({name:m.name,dosage:m.dosage,duration:m.duration,instructions:m.instructions}))});res.status(201).json(r);}));
router.get('/summary',authorize('admin'),wrap(async(req,res)=>{const [patients,doctors,appointments,paid]=await Promise.all([User.countDocuments({role:'patient'}),Doctor.countDocuments(),Appointment.countDocuments(),Appointment.aggregate([{$match:{paymentStatus:'paid',demoTransactionId:{$exists:true}}},{$group:{_id:null,total:{$sum:'$totalFee'}}}])]);res.json({patients,doctors,appointments,revenue:paid[0]?.total||0});}));
const {randomUUID}=require('crypto');
// Academic simulation only. Never enable this endpoint in production.
router.post('/payments/demo',authorize('patient'),wrap(async(req,res)=>{
 if(process.env.NODE_ENV==='production')return res.status(403).json({message:'Demo payments disabled in production'});
 const {appointment,method,outcome}=req.body;
 if(!['upi','card','bank'].includes(method)||!['success','failure'].includes(outcome))return res.status(400).json({message:'Invalid demo options'});
 const filter={_id:appointment,patient:req.user._id,status:{$ne:'cancelled'},paymentStatus:'pending'};
 if(!await Appointment.exists(filter))return res.status(409).json({message:'Pending appointment not found'});
 if(outcome==='failure')return res.status(402).json({message:'Simulated failure. No money collected. Retry anytime.'});
 const a=await Appointment.findOneAndUpdate(filter,{$set:{paymentStatus:'paid',demoTransactionId:'DEMO-'+randomUUID(),demoPaymentMethod:method,paidAt:new Date()}},{new:true,runValidators:true});
 if(!a)return res.status(409).json({message:'Payment already changed; refresh'});
 res.json({message:'Demo payment successful. No money collected.',transactionId:a.demoTransactionId});
}));

router.get('/patients',authorize('admin','doctor'),wrap(async(req,res)=>{
 let filter={};
 if(req.user.role==='doctor'){const d=await Doctor.findOne({userId:req.user._id});if(!d)return res.json([]);filter.doctor=d._id;}
 const visits=await Appointment.find(filter).select('patient date token status doctor').populate({path:'doctor',select:'userId',populate:{path:'userId',select:'name'}}).sort({date:-1}).lean();
 const ids=[...new Set(visits.map(v=>String(v.patient)))];
 const users=await User.find({role:'patient',...(req.user.role==='doctor'?{_id:{$in:ids}}:{})}).select(req.user.role==='admin'?'name email phone isActive createdAt':'name').sort({name:1}).lean();
 const profiles=req.user.role==='doctor'?await Patient.find({userId:{$in:ids}}).select('userId bloodGroup dateOfBirth allergies chronicConditions').lean():[];
 const records=req.user.role==='doctor'?await HealthRecord.find({doctor:filter.doctor,patient:{$in:ids}}).select('patient diagnosis notes medicines createdAt').sort({createdAt:-1}).lean():[];
 res.json(users.map(u=>({...u,appointments:visits.filter(v=>String(v.patient)===String(u._id)),profile:profiles.find(p=>String(p.userId)===String(u._id)),records:records.filter(r=>String(r.patient)===String(u._id))})));
}));
const Settings=require('../models/HospitalSettings');
router.get('/settings',authorize('admin'),wrap(async(req,res)=>res.json(await Settings.findById('hospital')||{hospitalName:'MediFlowX',contact:'',platformFee:20})));
router.put('/settings',authorize('admin'),wrap(async(req,res)=>{
 const {hospitalName,contact,platformFee}=req.body;
 if(typeof hospitalName!=='string'||!hospitalName.trim()||hospitalName.length>100||typeof contact!=='string'||contact.length>100||!Number.isInteger(platformFee)||platformFee<0||platformFee>10000)return res.status(400).json({message:'Invalid settings'});
 res.json(await Settings.findByIdAndUpdate('hospital',{$set:{hospitalName:hospitalName.trim(),contact:contact.trim(),platformFee}},{upsert:true,new:true,runValidators:true}));
}));

module.exports=router;
