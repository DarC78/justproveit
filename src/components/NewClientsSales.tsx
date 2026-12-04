import {FormEvent,useCallback,useEffect,useRef,useState} from 'react';
import {useRouter} from 'next/router';
import {listNewClientsSales,NewClientsSalesResponse,NewClientPayment} from '@/lib/crmAdmin';
import SalesContactReview from './SalesContactReview';

export const talkMinutes=(seconds:number|null)=>seconds===null?'Indisponibil':`${(seconds/60).toLocaleString('ro-RO',{maximumFractionDigits:1})} min`;
const date=(value:string|null)=>value?new Date(value).toLocaleString('ro-RO',{timeZone:'Europe/London',dateStyle:'short',timeStyle:'short'}):'Necunoscut';
const money=(p:NewClientPayment)=>p.amountMinor===null?'Sumă neînregistrată în acest eveniment':`${(p.amountMinor/100).toLocaleString('ro-RO',{minimumFractionDigits:2,maximumFractionDigits:2})} ${p.currency||'(monedă necunoscută)'}`;
const kind=(p:NewClientPayment)=>p.kind==='subscription'?'Abonament':p.kind==='manual-payment'?'Plată manuală':'Plată unică';
const initial={name:'',email:'',phone:'',from:'',to:'',window:'before-client',limit:'25'};

export default function NewClientsSales({token,onError}:{token:string;onError:(message:string)=>void}){
 const router=useRouter(),[form,setForm]=useState(initial),[query,setQuery]=useState({...initial,offset:'0'}),[data,setData]=useState<NewClientsSalesResponse|null>(null),[loading,setLoading]=useState(false),[error,setError]=useState('');
 const request=useRef(0),errorCallback=useRef(onError);errorCallback.current=onError;
 const load=useCallback(async()=>{const seq=++request.current;setLoading(true);setError('');try{const response=await listNewClientsSales(token,query);if(seq!==request.current)return;setData(response);errorCallback.current('');}catch(e){if(seq!==request.current)return;const message=e instanceof Error?e.message:'Nu am putut încărca clienții.';setError(message);errorCallback.current(message);}finally{if(seq===request.current)setLoading(false);}},[token,query]);
 useEffect(()=>{void load();return()=>{request.current++;};},[load]);
 // Payment webhooks can arrive just after a successful checkout returns to the CRM.
 const queryValue=(key:string)=>{const value=router.query[key];return Array.isArray(value)?value[0]:value;};
 const checkout=['checkout','payment','sale'].some(k=>queryValue(k)==='success')||Boolean(queryValue('session_id'));
 useEffect(()=>{if(!checkout)return;let attempts=0;const timer=window.setInterval(()=>{if(++attempts>=10)window.clearInterval(timer);void load();},12000);return()=>window.clearInterval(timer);},[checkout,load]);
 function submit(e:FormEvent){e.preventDefault();setData(null);setQuery({...form,offset:'0'});}
 const field=(key:keyof typeof initial,label:string,type='text')=><label className="text-sm">{label}<input type={type} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})} className="mt-1 block w-full rounded border border-slate-300 p-2"/></label>;
 const current=data?.offset??+query.offset;
 return <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
  <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">Clienți noi</h2><p className="text-sm text-slate-600">Un rând per client, la primul abonament sau prima plată, inclusiv plățile manuale. Ratele și achizițiile ulterioare nu creează clienți noi.</p></div><button type="button" disabled={loading} onClick={()=>void load()} className="rounded border px-4 py-2 disabled:opacity-50">Reîncarcă</button></div>
  <form onSubmit={submit} className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
   {field('name','Nume')}{field('email','Email')}{field('phone','Telefon')}{field('from','Client nou din','date')}{field('to','Client nou până la','date')}
   <label className="text-sm">Fereastra apelurilor<select value={form.window} onChange={e=>setForm({...form,window:e.target.value})} className="mt-1 block w-full rounded border p-2"><option value="before-client">30 zile înainte de a deveni client</option><option value="latest">Ultimele 30 zile până azi</option></select></label>
   <label className="text-sm">Clienți pe pagină<select value={form.limit} onChange={e=>setForm({...form,limit:e.target.value})} className="mt-1 block w-full rounded border p-2"><option>10</option><option>25</option><option>50</option></select></label>
   <div className="flex items-end"><button className="rounded bg-slate-900 px-4 py-2 text-white" disabled={loading}>Aplică filtrele</button></div>
  </form>
  <p className="text-sm text-slate-600">Datele sunt afișate în ora UK. Lead = cea mai veche dată înregistrată în sursele CRM asociate. Timpul de conversație exclude soneria, așteptarea și apelurile marcate mesagerie vocală/fără răspuns; nu reprezintă durata totală a apelului. Sunt incluse apelurile Mediatel.</p>
  {error&&<p role="alert" className="text-red-700">{error}</p>}
  {loading&&<p role="status">Se încarcă clienții și apelurile…</p>}
  {data&&!error&&<>
   <p className="text-sm">{data.total} clienți · actualizat {date(data.asOfUtc)} · {data.window==='latest'?'ultimele 30 zile până azi':'30 zile înainte de prima conversie'}</p>
   <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b bg-slate-50">{['Client','Lead din','Client din / prima plată','Conversație 30 zile','Agenți','Apeluri și plăți'].map(h=><th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>
    {data.clients.map(c=><tr key={c.id} className="border-b align-top">
     <td className="p-3"><strong>{c.name||'Nume necunoscut'}</strong><div>{c.email||'Fără email'}</div><div>{c.phone||'Fără telefon'}</div><SalesContactReview token={token} clientId={c.id} onChanged={()=>void load()}/></td>
     <td className="p-3 whitespace-nowrap">{date(c.leadAtUtc)}</td>
     <td className="p-3"><div>{date(c.clientAtUtc)}</div><div>{kind(c.conversion)} · {money(c.conversion)}</div>{c.conversion.service&&<div>{c.conversion.service}</div>}</td>
     <td className="p-3"><strong>{talkMinutes(c.totalTalkSeconds)}</strong><div>{c.callStatus==='available'?`${new Set(c.calls.map(call=>call.callId)).size} apeluri`:c.callStatus==='unavailable'?'Dialler indisponibil — reîncărcați':'Telefon lipsă sau asociere ambiguă'}</div>{c.identityWarning&&<p className="text-amber-800">Unele numere lipsesc sau sunt comune mai multor contacte. Apelurile ambigue nu sunt atribuite.</p>}</td>
     <td className="p-3">{c.agents.length?c.agents.map(a=><div key={a.id}>{a.name}: <strong>{talkMinutes(a.talkSeconds)}</strong> ({a.callCount})</div>):c.callStatus==='available'?'Niciun apel cu conversație':'Indisponibil'}</td>
     <td className="min-w-80 p-3"><details><summary className="cursor-pointer font-semibold">Vezi apelurile ({c.calls.length} intervenții agent)</summary><p className="my-2 text-xs">{date(c.windowStartUtc)} – {date(c.windowEndUtc)}</p>
      {c.callStatus!=='available'?<p>Apeluri indisponibile.</p>:c.calls.length===0?<p>Niciun apel cu timp de conversație în această perioadă.</p>:<table className="w-full text-xs"><thead><tr><th>Data</th><th>Agent</th><th>Conversație</th><th>Callcode / ID</th></tr></thead><tbody>{c.calls.map(call=><tr key={`${call.callId}:${call.agentId}`} className="border-t"><td className="py-2">{date(call.atUtc)}</td><td>{call.agent}</td><td>{talkMinutes(call.talkSeconds)}</td><td>{call.callCodeLabel||call.callCode} / {call.callId}</td></tr>)}</tbody></table>}
     </details><details className="mt-3"><summary className="cursor-pointer">Abonamente și plăți</summary>{c.payments.map(p=><div key={p.id} className="mt-2 border-t pt-2">{date(p.atUtc)} · {kind(p)} · {money(p)}<div className="break-all text-xs">{p.reference}</div></div>)}</details></td>
    </tr>)}
    {!data.clients.length&&<tr><td colSpan={6} className="p-6 text-center">Niciun client nou pentru filtrele selectate.</td></tr>}
   </tbody></table></div>
   <div className="flex items-center justify-between"><button disabled={loading||current===0} onClick={()=>{setData(null);setQuery({...query,offset:String(Math.max(0,current-+query.limit))});}} className="rounded border px-4 py-2 disabled:opacity-40">Anterior</button><span>{data.total?`${current+1}–${Math.min(data.total,current+data.clients.length)} din ${data.total}`:'0 clienți'}</span><button disabled={loading||current+data.limit>=data.total} onClick={()=>{setData(null);setQuery({...query,offset:String(current+data.limit)});}} className="rounded border px-4 py-2 disabled:opacity-40">Următor</button></div>
  </>}
 </section>;
}
