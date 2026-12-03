import {useRef,useState} from 'react';
import {API_BASE_URL} from '@/lib/auth';
import {invalidatePhoneHistories} from '@/lib/phoneHistoryCache';
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',dateStyle:'medium',timeStyle:'medium'});
const at=(value?:string|null)=>value&&Number.isFinite(Date.parse(value))?clock.format(new Date(value)):'Time unavailable';
export default function ScheduledReplyStatus({token,messageId,contactId,status,scheduledAtUtc,canCancel,cancelledAtUtc,cancelledBy,errorMessage}:{token:string;messageId:string;contactId:string;status:string;scheduledAtUtc?:string;canCancel?:boolean;cancelledAtUtc?:string|null;cancelledBy?:string|null;errorMessage?:string|null}){
 const [confirm,setConfirm]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[blocked,setBlocked]=useState(false),[cancelled,setCancelled]=useState<{atUtc:string|null;by:string|null}|null>(null),flight=useRef(false);
 const done=cancelled||status==='cancelled',details=cancelled||{atUtc:cancelledAtUtc||null,by:cancelledBy||null};
 async function cancel(){
  if(flight.current||done||!canCancel||blocked)return;flight.current=true;setBusy(true);setError('');
  try{
   const base=(process.env.NEXT_PUBLIC_JPI_CRM_READ_API_BASE_URL||API_BASE_URL).replace(/\/+$/,'');
   const response=await fetch(`${base}/justproveit/admin/crm/contacts/${encodeURIComponent(contactId)}/scheduled-replies/${encodeURIComponent(messageId)}`,{method:'DELETE',headers:{Authorization:'Bearer '+token},cache:'no-store'}),data=await response.json();
   if(!response.ok){if(response.status===409||response.status===404)setBlocked(true);throw Error(data.error?.message||'Anularea nu a fost confirmată. Reîncearcă pentru a verifica starea.');}
   if(!data.success||data.action!=='cancel-scheduled-reply'||String(data.messageId).toLowerCase()!==messageId.toLowerCase()||String(data.contactId).toLowerCase()!==contactId.toLowerCase()||data.status!=='cancelled')throw Error('Anularea nu a putut fi verificată. Reîncearcă aceeași anulare.');
   invalidatePhoneHistories(token);setCancelled({atUtc:data.cancelledAtUtc||null,by:data.cancelledBy||null});setConfirm(false);
   window.dispatchEvent(new CustomEvent('crm-scheduled-reply',{detail:{contactId,messageId}}));
  }catch(e){setError(e instanceof Error?e.message:'Anularea nu a fost confirmată.');}finally{flight.current=false;setBusy(false);}
 }
 return <div className="scheduled-reply-status">
  <p role={done?'status':undefined}>{done?'Anulat — nu va fi trimis':status==='scheduled'?`Pending: scheduled for ${at(scheduledAtUtc)} (London)`:`Status: ${status}`}{!done&&errorMessage?` | ${errorMessage}`:''}</p>
  {done&&<p>{details.atUtc&&<>Anulat la {at(details.atUtc)} (London). </>}{details.by&&<>De: {details.by}.</>}</p>}
  {!done&&status==='scheduled'&&canCancel&&!blocked&&(!confirm?<button type="button" onClick={()=>setConfirm(true)}>Șterge mesajul programat</button>:<div><p>Anulezi trimiterea acestui mesaj?</p><button type="button" disabled={busy} onClick={()=>void cancel()}>{busy?'Se anulează...':error?'Reîncearcă anularea':'Confirmă ștergerea'}</button> <button type="button" disabled={busy} onClick={()=>{setConfirm(false);setError('');}}>Renunță</button></div>)}
  {error&&<p role="alert">{error}{blocked&&' Reîncarcă istoricul pentru starea actuală.'}</p>}
  <style jsx>{`p{font-size:12px;font-weight:600;margin:12px 0 0}button{margin-top:8px;border:1px solid #b42318;border-radius:5px;padding:7px 10px;background:white;color:#b42318;cursor:pointer}button:disabled{opacity:.5;cursor:default}[role=alert]{color:#b42318}`}</style>
 </div>;
}
