import {HeartPulse, UserRound, CalendarDays} from "lucide-react";
import {useRef} from "react";
import QRCode from "qrcode";
import {useLanguage} from "../utils/language";
import {useEffect,useState} from 'react';
import api from '../services/api';
const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const initial={name:'',email:'',password:'',phone:'',specialization:'',qualification:'',registrationNumber:'',experience:0,consultationFee:300,startTime:'09:00',endTime:'17:00',averageConsultationTime:15,availableDays:days.slice(0,6)};
const field='border border-slate-300 rounded-lg p-3 w-full';
const btn='bg-teal-600 text-white rounded-lg px-4 py-3 disabled:opacity-50';
export default function HospitalModule({page,role}){
 const {t}=useLanguage();
 const [rows,setRows]=useState([]),[form,setForm]=useState(initial),[profile,setProfile]=useState({}),[date,setDate]=useState(''),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
 const [platformFee,setPlatformFee]=useState(null);
 const [dobInvalid,setDobInvalid]=useState(false);
 const [search,setSearch]=useState(''),[maxFee,setMaxFee]=useState(''),[availableOnly,setAvailableOnly]=useState(false);
 const weekday=date?new Date(date+'T00:00:00Z').toLocaleDateString('en-US',{weekday:'long',timeZone:'UTC'}):null;
 const doctors=['Find Doctors','Manage Doctors'].includes(page), appointments=page==='Appointments', patient=page==='My Profile'&&role==='patient';
 const load=async()=>{try{if(doctors||appointments)setRows((await api.get('/hospital/'+(doctors?'doctors':'appointments'))).data);if(page==='Find Doctors')setPlatformFee((await api.get('/hospital/booking-config')).data.platformFee);if(patient)setProfile((await api.get('/hospital/patient')).data);}catch(e){setMsg(e.response?.data?.message||e.message)}};
 useEffect(()=>{load()},[page]);
 const act=async(fn)=>{setBusy(true);setMsg('');try{await fn();setMsg('Saved successfully');await load()}catch(e){setMsg(e.response?.data?.message||e.message)}finally{setBusy(false)}};
 const filtered=page==='Find Doctors'?rows.filter(d=>`${d.userId?.name||''} ${d.specialization||''}`.toLowerCase().includes(search.toLowerCase().trim())&&(maxFee===''||Number(d.consultationFee)<=Number(maxFee))&&(!availableOnly||!weekday||d.availableDays?.includes(weekday))):rows;
 return <section className="space-y-5"><h1 className="text-2xl font-bold">{t(page)}</h1>{msg&&<p role="status" className="bg-slate-100 p-3 rounded">{t(msg)}</p>}
 {page==='Manage Doctors'&&<form className="bg-white p-5 rounded-xl grid md:grid-cols-2 gap-4" onSubmit={e=>{e.preventDefault();act(async()=>{await api.post('/hospital/doctors',form);setForm(initial)})}}>{Object.keys(initial).filter(k=>k!=='availableDays').map(k=><label key={k} className="capitalize">{t(k)}<input required className={field} type={k==='password'?'password':k==='email'?'email':k.endsWith('Time')&&k!=='averageConsultationTime'?'time':typeof initial[k]==='number'?'number':'text'} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}<div className="md:col-span-2 flex flex-wrap gap-3">{days.map(d=><label key={d}><input type="checkbox" checked={form.availableDays.includes(d)} onChange={e=>setForm({...form,availableDays:e.target.checked?[...form.availableDays,d]:form.availableDays.filter(x=>x!==d)})}/> {t(d)}</label>)}</div><button disabled={busy} className={btn}>{t("Add Doctor")}</button></form>}
 {page==='Find Doctors'&&<DateField id="appointment-date" label="Appointment date" date={date} setDate={setDate}/>}
 {page==='Find Doctors'&&<div className="bg-white border rounded-xl p-4 grid sm:grid-cols-3 gap-3"><label>{t("Search doctors")}<input className={field} value={search} onChange={e=>setSearch(e.target.value)} placeholder={t("Name or specialization")}/></label><label>{t("Maximum consultation fee")}<input className={field} type="number" min="0" value={maxFee} onChange={e=>setMaxFee(e.target.value)}/></label><label className="self-center"><input type="checkbox" checked={availableOnly} disabled={!date} onChange={e=>setAvailableOnly(e.target.checked)}/> {t("Available on selected date")}</label></div>}
 {doctors&&<div className="grid md:grid-cols-2 gap-4">{filtered.map(d=><article key={d._id} className="bg-white border rounded-xl p-5 space-y-2"><h2 className="font-bold text-lg">{d.userId?.name}</h2><p>{d.specialization} · {d.qualification}</p><p>{d.availableDays.map(t).join(', ')}</p><p>{d.startTime} – {d.endTime}</p><p>{t("Consultation")}  ₹{d.consultationFee}</p>{page==='Find Doctors'&&<><p>{t("Total with platform fee")} : {platformFee===null?'—':`₹${d.consultationFee+platformFee}`}</p><button className={btn} disabled={platformFee===null||!date||busy||!d.availableDays?.includes(weekday)} onClick={()=>act(async()=>{const {data}=await api.post('/hospital/appointments',{doctor:d._id,date});alert(`${t("Booked.")} ${t("Token")} ${data.token}. ${t("Payment pending.")}`)})}>{t("Book Appointment")}</button></>}</article>)}{!filtered.length&&<p>{t("No doctors found.")}</p>}</div>}
 {appointments&&<div className="space-y-3">{rows.map(a=><article key={a._id} className="bg-white border rounded-xl p-5"><b>{t("Token")}  {a.token} · {a.date}</b><p>{t("Doctor")} : {a.doctor?.userId?.name}</p>{role!=='patient'&&<p>{t("Patient")} : {a.patient?.name}</p>}<p>{t("Status")} : {t(a.status)} · {t("Payment")} : {t(a.paymentStatus)} · ₹{a.totalFee}</p>{role==='patient'&&<TicketCard appointment={a}/>}</article>)}{!rows.length&&<p>{t("No appointments yet.")}</p>}</div>}
 {patient&&<HealthCard profile={profile}/>}
 {patient&&<form className="bg-white rounded-xl p-5 space-y-4" onSubmit={e=>{e.preventDefault();if(dobInvalid)return;act(()=>api.put('/hospital/patient',profile))}}><p>{JSON.parse(sessionStorage.getItem('user')||'{}').name}</p><DateField id="birth-date" label="Date of birth" date={profile.dateOfBirth?.slice(0,10)||''} setDate={v=>setProfile(p=>({...p,dateOfBirth:v||null}))} birth onInvalid={setDobInvalid}/><label>{t("Gender")}<select className={field} value={profile.gender||''} onChange={e=>setProfile({...profile,gender:e.target.value||undefined})}><option value="">{t("Select")}</option>{['male','female','other'].map(x=><option key={x} value={x}>{t(x)}</option>)}</select></label><label>{t("Blood group")}<select className={field} value={profile.bloodGroup||'unknown'} onChange={e=>setProfile({...profile,bloodGroup:e.target.value})}>{['unknown','A+','A-','B+','B-','AB+','AB-','O+','O-'].map(x=><option key={x} value={x}>{t(x)}</option>)}</select></label><label>{t("Address")}<textarea className={field} value={profile.address||''} onChange={e=>setProfile({...profile,address:e.target.value})}/></label><button className={btn} disabled={busy||dobInvalid}>{t("Save Profile")}</button></form>}
 </section>
}

function printCard(node,title,t){
 const w=window.open('','_blank'); if(!w){alert(t('Allow pop-ups to print'));return;}
 w.document.title=title; const style=w.document.createElement('style');style.textContent='body{font:16px Arial,sans-serif;padding:30px;color:#123} img{width:150px;height:150px} p{margin:10px 0} .ticket-print{max-width:420px;border:1px solid #99f6e4;border-radius:16px;padding:24px;margin:auto} .card-footer{border-top:1px solid #99f6e4;padding-top:12px;margin-top:16px;font-size:12px;color:#64748b} svg{width:28px;height:28px} h2{color:#0f766e}';w.document.head.append(style);w.document.body.append(node.cloneNode(true));
 const images=Array.from(w.document.images);Promise.all(images.map(i=>i.decode().catch(()=>{}))).then(()=>{w.focus();w.print()});
}
function TicketCard({appointment:a}){
 const {t}=useLanguage();const ref=useRef(null);const [qr,setQr]=useState('');const [open,setOpen]=useState(false);
 useEffect(()=>{let live=true;QRCode.toDataURL(`MediFlowX:appointment:${a._id}`,{width:180,margin:2}).then(v=>{if(live)setQr(v)}).catch(()=>{});return()=>{live=false}},[a._id]);
 return <div className="mt-3"><button className={btn} onClick={()=>setOpen(!open)}>{t(open?'Hide ticket':'Digital OPD ticket')}</button>{open&&<><div ref={ref} className="ticket-print mt-4 max-w-md overflow-hidden border border-teal-200 bg-white rounded-2xl shadow-sm"><div className="bg-teal-700 text-white p-5"><h2 className="flex items-center gap-2 text-xl font-bold"><HeartPulse/> MediFlowX</h2><p className="text-sm">{t("Digital OPD ticket")}</p></div><div className="p-5 space-y-3"><div className="text-center border-b border-slate-200 pb-4"><p className="text-sm text-slate-500">{t("Token")}</p><p className="text-4xl font-bold text-teal-700">{String(a.token).padStart(3,'0')}</p><p>{t(a.status)}</p></div><p>{t("Doctor")}: <b>{a.doctor?.userId?.name}</b></p><p>{t("Appointment date")}: {a.date}</p><p>{t("Payment")}: {t(a.paymentStatus)} · ₹{a.totalFee}</p><div className="flex flex-col items-center border-t border-dashed border-slate-300 pt-4">{qr&&<img src={qr} alt={t("Appointment reference QR")} width="150" height="150"/>}<p className="text-sm text-slate-500 text-center">{t("Reference only — staff check-in required.")}</p></div><p className="card-footer border-t border-teal-100 pt-3 text-xs text-slate-500 text-center">{t("Academic demo — not for clinical use")}</p></div></div><button className="mt-3 border rounded-lg px-4 py-2" onClick={()=>printCard(ref.current,'MediFlowX OPD ticket',t)}>{t("Print / Save as PDF")}</button></>}</div>
}
function HealthCard({profile}){const {t}=useLanguage();const user=JSON.parse(sessionStorage.getItem('user')||'{}');const ref=useRef(null);return <div className="max-w-xl"><div ref={ref} className="ticket-print bg-teal-50 border border-teal-200 rounded-2xl p-6 space-y-4"><h2 className="flex items-center gap-2 text-xl font-bold text-teal-700"><HeartPulse/> MediFlowX</h2><p className="text-xs uppercase tracking-wider text-slate-500">{t("Digital health card")}</p><div className="flex flex-wrap items-center gap-4 border-t border-teal-200 pt-4"><div className="bg-teal-100 text-teal-700 rounded-xl p-5"><UserRound size={42}/></div><div className="min-w-0 flex-1 space-y-2"><p className="text-xl font-bold">{user.name}</p><p className="text-sm break-all">{t("Patient ID")}: {user.id||'—'}</p><p>{t("Blood group")}: {profile.bloodGroup&&profile.bloodGroup!=='unknown'?profile.bloodGroup:t("Not provided")}</p><p>{t("Date of birth")}: {profile.dateOfBirth?.slice(0,10)||t("Not provided")}</p></div></div><p className="card-footer border-t border-teal-200 pt-3 text-xs text-slate-500">{t("Academic demo — not for clinical use")}</p></div><button className="mt-3 border rounded-lg px-4 py-2" onClick={()=>printCard(ref.current,'MediFlowX health card',t)}>{t("Print / Save as PDF")}</button></div>}

function DateField({id,label,date,setDate,birth=false,onInvalid}){
 const {t}=useLanguage();
 const display=v=>v?v.split('-').reverse().join('-'):'';
 const [draft,setDraft]=useState(display(date));
 const picker=useRef(null), lastSent=useRef(date);
 const [touched,setTouched]=useState(false);
 const now=new Date();
 const today=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
 const hindi=t('Appointment date')!=='Appointment date';
 useEffect(()=>{if(date!==lastSent.current){lastSent.current=date;setDraft(display(date));onInvalid?.(false)}},[date]);
 const valid=v=>{const parsed=new Date(v+'T00:00:00Z');return !!v&&v>='0001-01-01'&&Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===v&&(birth?v<=today:v>=today)};
 const commit=(v,invalid)=>{lastSent.current=v;setDate(v);onInvalid?.(invalid)};
 const update=raw=>{
  const d=raw.replace(/\D/g,'').slice(0,8);
  setDraft([d.slice(0,2),d.slice(2,4),d.slice(4)].filter(Boolean).join('-'));
  const iso=d.length===8?`${d.slice(4)}-${d.slice(2,4)}-${d.slice(0,2)}`:'';
  commit(valid(iso)?iso:'',!!d&&!valid(iso));
 };
 const error=!!draft&&!date&&(touched||draft.length===10);
 return <div className="space-y-1">
  <label htmlFor={id+'-text'}>{t(label)}</label>
  <div className="flex items-stretch gap-2">
   <input id={id+'-text'} className={field+' min-w-0 flex-1'} type="text" inputMode="numeric" autoComplete="off" placeholder="DD-MM-YYYY" value={draft} onChange={e=>update(e.target.value)} onBlur={()=>setTouched(true)} aria-invalid={error} aria-describedby={id+'-help'}/>
   <div className="relative shrink-0 w-14 rounded-lg border border-slate-300 bg-white flex items-center justify-center overflow-hidden">
    <CalendarDays size={20} aria-hidden="true" className="pointer-events-none"/>
    <input ref={picker} type="date" min={birth?'0001-01-01':today} max={birth?today:undefined} value={date} aria-label={hindi?'कैलेंडर से तारीख चुनें':'Select date from calendar'} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onClick={()=>{try{picker.current?.showPicker?.()}catch{}}} onChange={e=>{const v=e.target.value;setDraft(display(v));commit(valid(v)?v:'',!!v&&!valid(v));setTouched(true)}}/>
   </div>
  </div>
  <p id={id+'-help'} className={error?'text-sm text-red-600':'text-sm text-slate-500'}>{error?(birth?(hindi?'जन्म की सही तारीख डालें।':'Enter a valid date of birth, not in the future.'):(hindi?'आज या भविष्य की सही तारीख डालें।':'Enter a valid date today or later.')):(hindi?'तारीख लिखें या कैलेंडर से चुनें।':'Type the date or select from the calendar.')}</p>
 </div>
}
