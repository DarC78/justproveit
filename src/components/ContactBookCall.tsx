import {confirmEarlyManualBooking,isEarlyManualAppointment} from '@/lib/manualBookingConfirmation';
import {FormEvent,useEffect,useRef,useState} from 'react';
import {ContactActionResult,ContactBookingContext,ContactCallSlots,loadContactBooking,loadContactCallSlots,bookContactCall} from '@/lib/allCustomers';
const localDate=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'});
const localTime=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const label=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',dateStyle:'medium',timeStyle:'short'});
export default function ContactBookCall({token,contactId,name,disabled,onBooked}:{token:string;contactId:string;name:string;disabled?:boolean;onBooked:(result:ContactActionResult)=>void}){
 const [open,setOpen]=useState(false),[context,setContext]=useState<ContactBookingContext|null>(null),[loading,setLoading]=useState(false),[saving,setSaving]=useState(false),[error,setError]=useState('');
 const [date,setDate]=useState(''),[time,setTime]=useState('10:00'),[selected,setSelected]=useState('');
 const dialog=useRef<HTMLDialogElement>(null),busy=useRef(false),request=useRef('');
 const [availability,setAvailability]=useState<ContactCallSlots|null>(null),[slotsLoading,setSlotsLoading]=useState(false),[slotError,setSlotError]=useState(''),[refreshSlots,setRefreshSlots]=useState(0);
 useEffect(()=>{if(open)dialog.current?.showModal();},[open]);
 useEffect(()=>{
  if(!open||!context||!date)return;const controller=new AbortController();setSlotsLoading(true);setSlotError('');setAvailability(null);
  loadContactCallSlots(token,contactId,date,selected||null,controller.signal).then(result=>{if(controller.signal.aborted)return;setAvailability(result);setTime(current=>{const next=result.slots.some(s=>s.time===current)?current:(result.slots.find(s=>s.time>=(current||'10:00'))||result.slots.find(s=>s.time>='10:00')||result.slots[0])?.time||'';if(next!==current)request.current=crypto.randomUUID();return next;});}).catch(cause=>{if(!controller.signal.aborted)setSlotError(cause instanceof Error?cause.message:'Orele nu au putut fi încărcate.');}).finally(()=>{if(!controller.signal.aborted)setSlotsLoading(false);});
  return()=>controller.abort();
 },[open,context,date,selected,token,contactId,refreshSlots]);
 async function start(){
  if(busy.current)return;setOpen(true);setLoading(true);setContext(null);setError('');request.current=crypto.randomUUID();
  try{const value=await loadContactBooking(token,contactId);if(value.contactId.toLowerCase()!==contactId.toLowerCase()||!Array.isArray(value.bookings))throw Error('Leadul nu a putut fi verificat.');setContext(value);
   const first=value.bookings[0],now=new Date(),fallback=new Date(now);if(localTime.format(now)>='10:00')fallback.setUTCDate(fallback.getUTCDate()+1);setSelected(first?.id||'');setDate(first&&new Date(first.appointmentAtUtc)>now?localDate.format(new Date(first.appointmentAtUtc)):localDate.format(fallback));setTime(first&&new Date(first.appointmentAtUtc)>now?localTime.format(new Date(first.appointmentAtUtc)):'10:00');
  }catch(cause){setError(cause instanceof Error?cause.message:'Programarile nu au putut fi incarcate.');}finally{setLoading(false);}
 }
 async function save(event:FormEvent){event.preventDefault();if(busy.current||!context?.phone||slotsLoading||!availability||availability.date!==date||availability.bookingId!==(selected||null)||!availability.slots.some(s=>s.time===time))return;if(!confirmEarlyManualBooking(date,time))return;busy.current=true;setSaving(true);setError('');
  try{const booking=context.bookings.find(b=>b.id===selected);const result=await bookContactCall(token,contactId,{requestId:request.current,appointmentDate:date,appointmentTime:time,confirmEarlyAppointment:isEarlyManualAppointment(time),expectedPhone:context.phone,expectedBookingId:booking?.id||null,expectedAppointmentAtUtc:booking?.appointmentAtUtc||null});setOpen(false);onBooked(result);}
  catch(cause){setError(cause instanceof Error?cause.message:'Programarea nu a putut fi confirmata.');if((cause as {status?:number})?.status===409){request.current=crypto.randomUUID();setRefreshSlots(n=>n+1);}}finally{busy.current=false;setSaving(false);}
 }
 function change(){request.current=crypto.randomUUID();setError('');}
 return <><button type="button" disabled={disabled||saving||loading} onClick={()=>void start()}>Book a Call</button>
 {open&&<dialog ref={dialog} aria-label={`Book a Call pentru ${name}`} onCancel={event=>{if(saving)event.preventDefault();else setOpen(false);}}>
  <form onSubmit={save}><h3>Book a Call</h3><p>{name}</p>
   {loading&&<p role="status">Se incarca programarile...</p>}
   {context&&<><p>{context.phone||'Leadul nu are un numar de telefon valid.'}</p>
    {context.bookings.length>0?<label>Programarea de modificat<select value={selected} disabled={saving} onChange={e=>{setSelected(e.target.value);change();}}>{context.bookings.map(b=><option key={b.id} value={b.id}>{label.format(new Date(b.appointmentAtUtc))} UK {b.serviceName}</option>)}</select></label>:<p>Se va crea o programare noua.</p>}
    <label>Data (UK)<input type="date" required min={localDate.format(new Date())} value={date} disabled={saving} onChange={e=>{setDate(e.target.value);change();}}/></label>
    <label>Ora UK — intervale de 15 minute<select required value={time} disabled={saving||slotsLoading||!availability||availability.date!==date||availability.bookingId!==(selected||null)} onChange={e=>{setTime(e.target.value);change();}}><option value="">{slotsLoading?'Se încarcă orele disponibile…':'Selectează o oră disponibilă'}</option>{availability?.date===date&&availability.bookingId===(selected||null)&&availability.slots.map(slot=><option key={slot.startUtc} value={slot.time}>{slot.time} – {slot.endTime} UK</option>)}</select></label>
    {slotError&&<p role="alert">{slotError}</p>}{!slotsLoading&&availability?.date===date&&!availability.slots.length&&<p>Nu există intervale disponibile în această zi. Alege altă dată.</p>}
    <button type="button" disabled={saving||slotsLoading} onClick={()=>setRefreshSlots(n=>n+1)}>Reîncarcă orele</button>
    <p>Toate orele sunt in fusul Marii Britanii. Programările înainte de 10:00 necesită o confirmare suplimentară. Confirmarile si reminderele folosesc fluxul existent; mesajele vechii programari se anuleaza la reprogramare.</p>
    <button type="submit" disabled={saving||loading||slotsLoading||!context.phone||!time||availability?.date!==date||availability?.bookingId!==(selected||null)||!availability?.slots.some(s=>s.time===time)}>{saving?'Se salveaza...':context.bookings.length?'Confirma reprogramarea':'Confirma programarea'}</button>
   </>}
   {error&&<p role="alert">{error}</p>}
   <button type="button" disabled={saving} onClick={()=>setOpen(false)}>Renunta</button>
  </form>
 </dialog>}
  <style jsx>{`dialog{border:1px solid #cbd5e1;border-radius:12px;padding:24px;width:min(520px,calc(100vw - 32px));max-height:90vh;overflow:auto;color:#344054}dialog::backdrop{background:#10213d80}h3{font-size:21px;color:#17376e}label{display:grid;gap:6px;margin:12px 0;font-weight:600}input,select{box-sizing:border-box;width:100%;padding:10px;border:1px solid #94a3b8;border-radius:6px}p{font-size:13px;line-height:1.6}button{display:inline-block;margin:0;padding:7px 9px;border:1px solid #cbd5e1;border-radius:4px;background:white;color:#123c92;cursor:pointer;font-size:12px;font-weight:600}dialog button{margin:8px 8px 0 0}button:disabled{opacity:.5}[role=alert]{color:#b42318}`}</style>
 </>;
}
