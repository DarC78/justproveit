import {useEffect,useRef,useState} from 'react';
import {API_BASE_URL} from '@/lib/auth';

const steps=[['posted_to_client','Envelope Posted to Client'],['posted_to_ipc','Client posted the envelope to IPC'],['ipc_confirmation','Client confirmed IPC confirmation']] as const;
type Stamp={id:string;postalStep:string;actor:string|null;atUtc:string};
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',dateStyle:'medium',timeStyle:'short'});
export default function PostalProgress({token,id,kind,name,disabled,onSaved}:{token:string;id:string;kind:'contact'|'customer';name:string;disabled?:boolean;onSaved?:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),busy=useRef(false),[open,setOpen]=useState(false),[loading,setLoading]=useState(false),[saving,setSaving]=useState(''),[error,setError]=useState(''),[stamps,setStamps]=useState<Stamp[]>([]);
 const base=process.env.NEXT_PUBLIC_JPI_CRM_READ_API_BASE_URL||API_BASE_URL,url=`${base.replace(/\/+$/,'')}/justproveit/admin/crm/${kind==='customer'?'customers':'contacts'}/${encodeURIComponent(id)}/internal`;
 useEffect(()=>{if(!open)return;dialog.current?.showModal();const controller=new AbortController();setLoading(true);setError('');setStamps([]);
  fetch(url,{headers:{Authorization:`Bearer ${token}`},cache:'no-store',signal:controller.signal}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error?.message||'Unable to load postal steps.');if((kind==='customer'?d.recordId:d.contactId)?.toLowerCase()!==id.toLowerCase()||!Array.isArray(d.notes))throw Error('Postal record could not be verified.');if(!controller.signal.aborted)setStamps(d.notes.filter((n:Stamp)=>steps.some(([key])=>key===n.postalStep)));}).catch(e=>{if(!controller.signal.aborted)setError(e.message||'Unable to load postal steps.');}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
  return()=>controller.abort();
 },[open,url,token,id,kind]);
 async function confirm(step:string){if(busy.current||loading||stamps.some(n=>n.postalStep===step))return;busy.current=true;setSaving(step);setError('');try{
  const r=await fetch(url,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({action:'postal',step,requestId:crypto.randomUUID()})}),d=await r.json();
  if(!r.ok)throw Error(d.error?.message||'Unable to save postal confirmation.');if(!d.success||d.action!=='postal'||(kind==='customer'?d.recordId:d.contactId)?.toLowerCase()!==id.toLowerCase()||d.note?.postalStep!==step||!Number.isFinite(Date.parse(d.note.atUtc)))throw Error('Confirmation could not be verified. Reopen postal steps to check before retrying.');
  setStamps(current=>[...current.filter(n=>n.postalStep!==step),d.note]);onSaved?.();
 }catch(e){setError(e instanceof Error?e.message:'Unable to save postal confirmation.');}finally{busy.current=false;setSaving('');}}
 return <><button type="button" disabled={disabled} onClick={()=>setOpen(true)}>Postal steps</button>{open&&<dialog ref={dialog} aria-label="Postal steps" onCancel={e=>{if(busy.current)e.preventDefault();else setOpen(false);}}>
  <h3>Postal steps</h3><p>{name}</p><p>Tick each step after you have confirmed it. Times shown are UK time.</p>
  {loading?<p role="status">Loading postal steps…</p>:steps.map(([key,label])=>{const stamp=stamps.find(n=>n.postalStep===key);return <div className="step" key={key}><label><input type="checkbox" checked={!!stamp} disabled={!!stamp||!!saving||!!error} onChange={()=>void confirm(key)}/>{label}</label>{stamp&&<small>Confirmed {clock.format(new Date(stamp.atUtc))} by {stamp.actor||'CRM user'}</small>}{saving===key&&<small role="status">Saving…</small>}</div>;})}
  {error&&<p role="alert">{error} Close and reopen to reload the saved confirmations.</p>}<button type="button" disabled={!!saving} onClick={()=>setOpen(false)}>Close</button>
 </dialog>}<style jsx>{`button{border:1px solid #cbd5e1;border-radius:4px;padding:7px 9px;background:white;color:#123c92;cursor:pointer;font-size:12px;font-weight:600}button:disabled{opacity:.5}dialog{border:1px solid #dce3ee;border-radius:12px;padding:24px;width:min(560px,calc(100vw - 32px));color:#344054}dialog::backdrop{background:#10213d80}h3{font-size:21px;font-weight:600}p{margin:12px 0}.step{padding:14px 0;border-top:1px solid #eee}label{display:flex;align-items:center;gap:10px}input{width:18px;height:18px}small{display:block;margin:8px 0 0 28px;color:#667085}[role=alert]{color:#b42318}`}</style></>;
}
