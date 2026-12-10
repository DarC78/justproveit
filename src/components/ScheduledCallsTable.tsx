import LeadAgentAssignment from "./LeadAgentAssignment";
import Link from "next/link";
import {useState,useEffect,type ReactNode} from "react";
import PhoneHistoryModal from "./PhoneHistoryModal";
import LeadPhoneHistory from "./LeadPhoneHistory";
import BookingCallHistory from "./BookingCallHistory";
import BookingActions from "./BookingActions";
import {bookingActionNotice} from "@/lib/bookedCalls";
import {ScheduledCallRow} from "@/lib/crmAdmin";
import InternalLeadActions from './InternalLeadActions';
import {nextActionRowStyle,useLeadNoteSummaries} from '@/lib/leadNotes';
import {scheduledCallDisplay} from '@/lib/scheduledCallDisplay';

const londonDateTime=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/London",dateStyle:"medium",timeStyle:"short"});
const londonTime=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/London",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
function dateTime(value: string|null) {const timestamp=Date.parse(value||"");return Number.isFinite(timestamp)?londonDateTime.format(timestamp):"Unavailable";}
function YesNo({value}:{value:boolean|null|undefined}) {
  return <span className={value===true?"yes":value===false?"no":"unknown"}>{value===true?"Yes":value===false?"No":"Unavailable"}
    <style jsx>{`span{display:inline-block;border-radius:20px;padding:3px 9px;font-weight:700;font-size:12px}.yes{background:#e5f4e9;color:#196a35}.no{background:#fff2d6;color:#855a0b}.unknown{color:#667085}`}</style></span>;
}

export default function ScheduledCallsTable({token,rows,attention=false,pipeline=false,showCallDate=false,showCallbackPriority=false,onChanged,renderExtraActions,renderNextMeetings}:{
  renderNextMeetings?:(row:ScheduledCallRow)=>ReactNode;token:string;rows:(ScheduledCallRow&{leadSource?:string})[];attention?:boolean;pipeline?:boolean;showCallDate?:boolean;showCallbackPriority?:boolean;onChanged:(notice:string)=>void;renderExtraActions?:(row:ScheduledCallRow)=>ReactNode;
}) {
  const [historyBooking,setHistoryBooking]=useState<ScheduledCallRow|null>(null);
  const [now,setNow]=useState(()=>new Date());
  useEffect(()=>{const timer=window.setInterval(()=>setNow(new Date()),30000);return()=>window.clearInterval(timer);},[]);
  const notes=useLeadNoteSummaries(token,rows.map(row=>({id:row.contactId,kind:'contact'})));
  return <>{notes.error&&<p role="alert">{notes.error}</p>}<div className="table-scroll" tabIndex={0} role="region" aria-label={attention?"Attention calls table":"Scheduled calls table"}>
    <table><thead><tr>
      <th scope="col">Call time (UK)</th><th scope="col">Name</th><th scope="col">Agent</th><th scope="col">Phone number</th>
      <th scope="col">Apeluri din ziua programarii si dupa / callcoduri</th>
      <th scope="col">Became a lead</th><th scope="col">Call booked on</th>
      {!pipeline&&<><th scope="col">Booking email sent</th><th scope="col">Booking WhatsApp sent</th>
      <th scope="col">Reminder email sent</th><th scope="col">Reminder WhatsApp sent</th>
      <th scope="col">Manual calls that day</th><th scope="col">Agent conversations that day</th><th scope="col">On dialler now</th>
      <th scope="col">On WhatsApp Business</th><th scope="col">Solved on WhatsApp</th>
      <th scope="col">WhatsApp client in ziua programarii</th><th scope="col">WhatsApp noi in ziua programarii</th></>}
      {pipeline&&<th scope="col">WhatsApp messages in ziua programarii</th>}
      {renderNextMeetings&&<th scope="col">Next Meeting/Action date</th>}<th scope="col">Actiuni programare</th>
    </tr></thead><tbody>{rows.map(row=><tr key={row.intentId} style={pipeline?(nextActionRowStyle(notes.summaries['contact:'+row.contactId.toLowerCase()]?.nextActionDate,now)?.backgroundColor==='#dbeafe'?{backgroundColor:'#dbeafe'}:{backgroundColor:scheduledCallDisplay(row.appointmentAtUtc,now,(row.meaningfulCallsSinceAppointment??0)>0||!!row.onWhatsAppBusiness||!!row.solvedOnWhatsApp).backgroundColor}):nextActionRowStyle(notes.summaries['contact:'+row.contactId.toLowerCase()]?.nextActionDate)}>
      <td>{showCallbackPriority&&row.callbackPriority===0&&<strong className="callback-priority">P0 - Client returned after our call</strong>}<time dateTime={row.appointmentAtUtc}>{(attention||showCallDate||pipeline)?dateTime(row.appointmentAtUtc):londonTime.format(new Date(row.appointmentAtUtc))}</time>{pipeline&&<small>{scheduledCallDisplay(row.appointmentAtUtc,now).label}</small>}</td>
      <th scope="row">{row.adrianReadOnly?row.name||"Client":row.phone?<Link href={{pathname:"/admin/crm",query:{tab:"details",phone:row.phone}}}>{row.name||"Client"}</Link>:row.name||"Client"}
        <small>{pipeline?row.leadSource:(row.intentType==="MANUAL_BOOK"?"Manual booking":"Calendly")}{!pipeline&&row.serviceName?` · ${row.serviceName}`:""}</small>
        {attention&&row.attentionReasons?.map(reason=><small className="reason" key={reason}>{reason}</small>)}
        {attention&&row.lastMediatelWhatsAppFromClient&&<small>Last client message: {dateTime(row.lastMediatelWhatsAppAtUtc)}</small>}
      </th>
      <td>{row.adrianReadOnly?<strong className="adrian-booking">Call booked with Adrian</strong>:<LeadAgentAssignment token={token} contactId={row.contactId} assignment={row.assignment} calledAgents={row.calledAgents} onChanged={onChanged}/>}</td>
      <td className="phone">{row.phone?<button type="button" className="phone-history" aria-haspopup="dialog"
        aria-label={`Open WhatsApp and call history for ${row.phone}`} onClick={()=>setHistoryBooking(row)}>{row.phone}</button>:"Unavailable"}</td>
      <td className="history"><BookingCallHistory booking={row}/></td>
      <td>{dateTime(row.leadCreatedAtUtc)}</td><td>{dateTime(row.bookedAtUtc)}</td>
      {!pipeline&&<><td><YesNo value={row.bookingEmailSent}/></td><td><YesNo value={row.bookingWhatsAppSent}/></td>
      <td><YesNo value={row.reminderEmailSent}/></td><td><YesNo value={row.reminderWhatsAppSent}/></td>
      <td className="number">{row.manualCallsToday??"Unavailable"}</td><td className="number">{row.agentConversationsToday??"Unavailable"}</td>
      <td><YesNo value={row.onDialler}/></td>
      <td><YesNo value={row.onWhatsAppBusiness}/>{row.onWhatsAppBusiness&&<small>{dateTime(row.whatsAppBusinessAtUtc)}<br/>{row.whatsAppBusinessBy}</small>}</td>
      <td><YesNo value={row.solvedOnWhatsApp}/>{row.solvedOnWhatsApp&&<small>{dateTime(row.solvedOnWhatsAppAtUtc ?? null)}<br/>{row.solvedOnWhatsAppBy}</small>}</td>
      <td className="number">{row.whatsAppClientMessages??"Unavailable"}</td><td className="number">{row.whatsAppTeamMessages??"Unavailable"}</td></>}
      {pipeline&&<td className="number">{row.whatsAppClientMessages==null||row.whatsAppTeamMessages==null?'Unavailable':row.whatsAppClientMessages+row.whatsAppTeamMessages}</td>}
      {renderNextMeetings&&<td>{renderNextMeetings(row)}</td>}<td className="history">{!row.adrianReadOnly&&(pipeline&&renderExtraActions?renderExtraActions(row):<><BookingActions token={token} booking={row}
        onChanged={result=>onChanged(bookingActionNotice(result))}
        onSolved={()=>onChanged("Rezolvarea pe WhatsApp a fost inregistrata.")}
        onBusinessMarked={()=>onChanged("Continuarea conversatiei pe WhatsApp Business a fost inregistrata.")}/><InternalLeadActions token={token} contactId={row.contactId} name={row.name||'Lead'} allowEnd={false} onChanged={()=>{}} summary={notes.summaries['contact:'+row.contactId.toLowerCase()]} onNoteSaved={notes.refresh}/>{renderExtraActions?.(row)}</>)}</td>
    </tr>)}</tbody></table>
    <style jsx>{`
      .table-scroll{overflow-x:auto;border:1px solid #dce3ee;border-radius:7px}
      table{width:100%;min-width:1650px;border-collapse:collapse;font-size:12px;text-align:left}thead{background:#eef3fb;color:#17376e}
      th,td{padding:14px 12px;border-bottom:1px solid #e2e8f0;vertical-align:top}thead th{min-width:100px;font-size:11px;line-height:1.5}
      tbody th{min-width:175px;font-weight:700}tbody tr:last-child th,tbody tr:last-child td{border-bottom:0}tbody tr:hover{background:#f8fafc}
      .adrian-booking{color:#b42318}.callback-priority{display:block;color:#b42318;margin-bottom:6px}small{display:block;font-size:11px;color:#667085;font-weight:400;margin-top:5px}.reason{color:#a3480b;font-weight:600}
      time{color:#143b92;font-size:15px;font-weight:800}.phone{white-space:nowrap}.history{min-width:240px}
      .number{text-align:center;font-variant-numeric:tabular-nums;font-weight:700}
      .phone-history{border:0;background:none;padding:0;color:#123c92;text-decoration:underline;font:inherit;cursor:pointer}.phone-history:focus-visible{outline:2px solid #123c92;outline-offset:4px}
    `}</style>
  </div>{historyBooking?.adrianReadOnly?<dialog open aria-label="Lead WhatsApp and call history" style={{position:"fixed",inset:0,zIndex:1000,width:"min(1100px,95vw)",maxHeight:"90vh",overflow:"auto"}} onKeyDown={event=>{if(event.key==="Escape")setHistoryBooking(null);}}><button type="button" autoFocus onClick={()=>setHistoryBooking(null)}>Close history</button><LeadPhoneHistory key={historyBooking.contactId} token={token} contactId={historyBooking.contactId} phone={historyBooking.phone} name={historyBooking.name||"Client"} onCollapse={()=>setHistoryBooking(null)}/></dialog>:historyBooking&&<PhoneHistoryModal key={historyBooking.intentId} token={token} booking={historyBooking} onClose={()=>setHistoryBooking(null)}/>}</>;
}
