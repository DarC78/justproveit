import {useState} from 'react';
import type {AgentActivityHistogram} from '@/lib/crmAdmin';
const series=[{key:'loggedAgentCount',label:'Logged',color:'#dc2626',unit:'agents (at least 2.5 min)'},{key:'talkedMinutes',label:'Talking',color:'#16a34a',unit:'min'},{key:'clericalMinutes',label:'Clerical',color:'#eab308',unit:'min'},{key:'pauseMinutes',label:'Pause',color:'#111111',unit:'min'},{key:'count',label:'CRM activity',color:'#1746a2',unit:'events'}] as const;
type Bin=AgentActivityHistogram['bins'][number];
const value=(bin:Bin,key:typeof series[number]['key'])=>bin[key]||0;
const pixels=(bin:Bin,key:typeof series[number]['key'])=>key==='loggedAgentCount'?(value(bin,key)>0?5:0):value(bin,key)*(key==='count'?1:5);
const amount=(n:number)=>Number(n.toFixed(2)).toString();
const intervalEnd=(time:string)=>{const [h,m]=time.split(':').map(Number),minute=h*60+m+4;return String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');};
const describe=(b:Bin)=>`${b.date?b.date+' ':''}${b.time}-${intervalEnd(b.time)}${b.startUtc?' ('+b.startUtc+')':''}: ${series.map(s=>`${s.label} ${amount(value(b,s.key))} ${s.unit}`).join('; ')}`;
export default function AgentActivityChart({data,loading}:{data?:AgentActivityHistogram;loading:boolean}){
 const [active,setActive]=useState<number|null>(null);
 const max=(data?.bins||[]).reduce((highest,b)=>Math.max(highest,series.reduce((sum,s)=>sum+pixels(b,s.key),0)),0),plotHeight=Math.max(160,Math.ceil(max/25)*25),step=plotHeight/4;
 const days:Array<{date:string;start:number;length:number;activity:number}>=[];
 (data?.bins||[]).forEach((bin,i)=>{const date=bin.date||data?.date||'';let day=days.at(-1);if(!day||day.date!==date){day={date,start:i,length:0,activity:0};days.push(day);}day.length++;day.activity+=series.reduce((n,s)=>n+value(bin,s.key),0);});
 const binCount=Math.max(1,data?.bins.length||0),width=Math.max(1200,binCount*4+82),height=plotHeight+112,left=62,top=24,bottom=top+plotHeight,plot=width-left-20,barWidth=plot/binCount;
 const selected=active===null?null:data?.bins[active];
 const durations=data?.bins.reduce((n,b)=>n+value(b,'loggedAgentCount')+value(b,'talkedMinutes')+value(b,'clericalMinutes')+value(b,'pauseMinutes'),0)||0;
 const fromDate=data?.fromDate||data?.date,toDate=data?.toDate||data?.date;
 const period=fromDate&&toDate?(fromDate===toDate?fromDate:`${fromDate} to ${toDate}`):'Selected date range';
 return <section aria-label="CRM activity report" aria-busy={loading}>
  <h3>CRM activity and agent time - {period}</h3>
  <p>Continuous five-minute timeline: each date is shown separately, including overnight hours and intervals with no recorded activity. Values add across selected agents only. Bottom to top: logged red (5px when an agent is logged for at least 2.5 minutes), talking green, clerical yellow, pause black (5px per minute), then CRM blue (1px per action). Timezone: Romania (Europe/Bucharest).</p>
  <ul className="legend" aria-label="Chart legend">{series.map(s=><li key={s.key}><span style={{background:s.color}}/>{s.label} ({s.unit})</li>)}</ul>
  {loading?<p role="status">Loading activity...</p>:!data?<p role="status">CRM activity is unavailable for this report.</p>:data.layout!=='timeline'?<p role="status">The daily timeline is not available in this response. Refresh the report to load separate dates.</p>:<>
   <p><strong>{data.total} CRM events across {period}, 00:00 to 23:59 each day.</strong>{data.total===0&&durations===0?' No recorded activity in this period.':''} Presence heartbeats are excluded.</p>
   <p className="detail" aria-live="polite">{selected?describe(selected):'Hover over or focus a bar for minutes and CRM event counts.'}</p>
   <div className="chart-scroll">
    <svg width={width} height={height} style={{width,height,minWidth:width}} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Agent activity for ${period}, Romania time, ${data.total} CRM events. Each bar represents one dated five-minute interval. Empty dates and intervals remain visible.`}>
     <text x="8" y="14" fontSize="12">Pixels</text>
     {[0,1,2,3,4].map(i=>{const y=bottom-i*(bottom-top)/4;return <g key={i}><line x1={left} x2={width-20} y1={y} y2={y} stroke="#dce3ed"/><text x={left-10} y={y+4} textAnchor="end" fontSize="12">{i*step}</text></g>;})}
     {days.map(day=><g key={day.date} data-day={day.date}>
      <line x1={left+day.start*barWidth} x2={left+day.start*barWidth} y1={top} y2={bottom} stroke="#94a3b8" strokeDasharray="3 3"/>
      <text x={left+(day.start+day.length/2)*barWidth} y={bottom+47} textAnchor="middle" fontSize="12">{new Date(day.date+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'2-digit',month:'short',timeZone:'UTC'})}</text>
      {day.activity===0&&<text x={left+(day.start+day.length/2)*barWidth} y={top+18} textAnchor="middle" fontSize="10" fill="#64748b">No activity</text>}
     </g>)}
     {data.bins.map((b,i)=>{let base=0;return <g key={b.startUtc||`${b.date}-${b.time}-${i}`} tabIndex={0} role="graphics-symbol" aria-label={describe(b)} onMouseEnter={()=>setActive(i)} onMouseLeave={()=>setActive(null)} onFocus={()=>setActive(i)} onBlur={()=>setActive(null)}>
      <title>{describe(b)}</title>
      <rect x={left+i*barWidth} y={top} width={barWidth} height={bottom-top} fill="transparent"/>
      {series.map(s=>{const h=pixels(b,s.key);base+=h;return h>0?<rect key={s.key} data-series={s.key} x={left+i*barWidth+barWidth*.1} y={bottom-base} width={barWidth*.8} height={h} fill={s.color} stroke={active===i?'#64748b':'none'} strokeWidth="0.6"/>:null;})}
      {(days.length===1?Number(b.time.slice(0,2))%3===0&&b.time.endsWith(':00'):b.time==='00:00'||b.time==='12:00')&&<text x={left+i*barWidth+2} y={bottom+20} textAnchor="start" fontSize="10">{b.time}</text>}
     </g>;})}
     <text x={width/2} y={height-4} textAnchor="middle" fontSize="12">Date and time in Romania - 5-minute intervals</text>
    </svg>
   </div>
  </>}
  <style jsx>{`section{margin-top:28px;border-top:1px solid #dce3ed;padding-top:18px}h3{color:#163e85;margin:0 0 10px}p{color:#475569;font-size:13px;line-height:1.5}.legend{display:flex;flex-wrap:wrap;gap:18px;list-style:none;padding:0;color:#334155;font-size:13px}.legend li{display:flex;gap:6px;align-items:center}.legend span{width:13px;height:13px;border:1px solid #64748b;border-radius:2px}.detail{min-height:20px;font-variant-numeric:tabular-nums}.chart-scroll{overflow-x:auto;background:#fff;border:1px solid #dce3ed;border-radius:8px;padding:12px}svg{display:block;max-width:none;color:#334155}svg text{fill:currentColor}g:focus{outline:2px solid #64748b}`}</style>
 </section>;
}
