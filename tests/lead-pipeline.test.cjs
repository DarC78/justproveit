const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),ts=require('typescript'),React=require('react'),{JSDOM}=require('jsdom'),{createRoot}=require('react-dom/client');
test('pipeline filters and paginates server-side and opens the correct contact history',async()=>{
 const dom=new JSDOM('<div id="root"></div>',{url:'https://example.test'});global.window=dom.window;global.document=dom.window.document;global.IS_REACT_ACT_ENVIRONMENT=true;
 const previous=global.fetch,calls=[];global.fetch=async(url,options)=>{calls.push({url,options});return{ok:true,json:async()=>{const data=({sources:['FB','TikTok'],counts:{newLead:31,SimulationInProgress:0,SimulationDone:0,ScheduledCall:0,AgreedToBuy:0,clients:1},purchasedServices:[{value:'pension',label:'International pension'}],cohortTotal:31,total:31,asOfUtc:'2026-11-10T12:00Z',rows:[{contactId:'correct-contact',name:'Fixture',phone:'447700900123',pipelineStatus:'newLead',source:'FB',service:'Simulator',createdAtUtc:'2026-11-01',purchases:[{saleId:'sale',service:'pension',label:'International pension',purchasedAtUtc:'2026-11-02T10:00:00Z'}]}]});if(new URL(url).searchParams.get('status')==='ScheduledCall')data.rows=['selectedDay','unresolved','future'].map((section,i)=>({...data.rows[0],contactId:'scheduled-'+i,scheduleSection:section,booking:{intentId:'booking-'+i,contactId:'scheduled-'+i}}));if(new URL(url).searchParams.get('status')==='ToAdrian'&&new URL(url).searchParams.get('search')==='Fixture')data.rows=[{...data.rows[0],contactId:'scheduled-2',pipelineStatus:'ToAdrian'}];return data;}};};
 const code=ts.transpileModule(fs.readFileSync('src/components/LeadPipelinePanel.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX}}).outputText,mod={exports:{}};let history,actions,scheduledTable;
 const meetingsModule={exports:{}};new Function('require','module','exports',ts.transpileModule(fs.readFileSync('src/components/LeadNextMeetings.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText)(require,meetingsModule,meetingsModule.exports);
 const mocks={'./CallsToListenPanel':{__esModule:true,default:()=>null},
  './LeadNextMeetings':meetingsModule.exports,
  '@/lib/auth':{API_BASE_URL:'https://api.example.test'},
  '@/lib/allCustomers':{contactActionNotice:()=> 'Action saved'},
  '@/lib/bookedCalls':{bookingActionNotice:()=> 'Booking saved'},
  '@/lib/leadNotes':{useLeadNoteSummaries:()=>({summaries:{},refresh(){},error:''}),nextActionRowStyle:()=>undefined},
  './ContactActions':{__esModule:true,default:props=>{actions=props;return React.createElement('button',{onClick:()=>props.onChanged({action:'solve',success:true})},'Fixture Solve');}},
  './LeadPipelineRowActions':{__esModule:true,default:props=>{actions={...props,contactId:props.row.contactId,phone:props.row.phone};return React.createElement('button',{onClick:()=>props.onChanged('Action saved')},'Fixture Solve');}},
  './PipelineLeadControls':{__esModule:true,default:()=>null},'./BookingActions':{__esModule:true,default:()=>null},
  './ScheduledCallsTable':{__esModule:true,default:props=>{scheduledTable=props;return React.createElement('div',{'data-testid':'scheduled-table','data-show-date':String(props.showCallDate)},props.pipeline?'Scheduled pipeline table':'Other table');}},
  './LeadPhoneHistory':{__esModule:true,default:props=>{history=props;return React.createElement('button',{onClick:props.onCollapse},'Collapse history');}}
 };
 new Function('require','module','exports',code)(name=>mocks[name]||require(name),mod,mod.exports);
 let root=createRoot(document.getElementById('root'));const button=text=>[...document.querySelectorAll('button')].find(b=>b.textContent===text);
 try {
  await React.act(async()=>root.render(React.createElement(mod.exports.default,{token:'agent-token'})));
  const tabs=[...document.querySelectorAll('.pipeline-tab')];assert.match(tabs.at(-2).textContent,/To be listened/);assert.match(tabs.at(-1).textContent,/VIP:/);await React.act(async()=>tabs.at(-1).click());assert.equal(new URL(calls.at(-1).url).searchParams.get('status'),'VIP');for(const label of ['Show Leads Scheduled in the future','Show ended leads'])assert.equal(document.querySelector('[aria-label="'+label+'"]').checked,true);assert.equal(new URL(calls.at(-1).url).searchParams.get('showFutureScheduled'),'true');assert.equal(new URL(calls.at(-1).url).searchParams.get('showEnded'),'true');await React.act(async()=>document.querySelector('[aria-label="Show ended leads"]').click());assert.equal(new URL(calls.at(-1).url).searchParams.get('showEnded'),'false');await React.act(async()=>tabs[0].click());
  const headings=[...document.querySelectorAll('thead th')].map(x=>x.textContent);assert.deepEqual(headings.slice(-3),['Email','Next Meeting/Action date','Actions']);
  const container=document.createElement('div'),meetingView=createRoot(container);
  await React.act(async()=>meetingView.render(React.createElement(meetingsModule.exports.default,{meetings:[{id:'a',atUtc:'2099-01-01T12:00:00Z',kind:'call'},{id:'b',atUtc:'2099-06-01T12:00:00Z',kind:'adrian'}],nextActionDate:'2026-01-02'})));
  assert.match(container.textContent,/Booked call1 Jan 2099, 12:00 UK/);assert.match(container.textContent,/Call with Adrian1 Jun 2099, 13:00 UK/);assert.match(container.textContent,/Next Action Date02\/01\/2026/);assert.equal(container.querySelectorAll('time').length,3);await React.act(async()=>{meetingView.unmount();});
  assert.equal(calls[0].options.headers.Authorization,'Bearer agent-token');assert.match(document.body.textContent,/31 leads matching/);
  assert.equal(document.querySelector('[aria-label="Show ended leads"]').checked,false);
  assert.equal(new URL(calls.at(-1).url).searchParams.get('showEnded'),'false');
  await React.act(async()=>document.querySelector('[aria-label="Show ended leads"]').click());
  assert.equal(new URL(calls.at(-1).url).searchParams.get('showEnded'),'true');
  assert.equal(JSON.parse(window.localStorage.getItem('proveit.crm.leadPipeline.filters.v1:default')).showEnded,true);
  await React.act(async()=>document.querySelector('[aria-label="Show ended leads"]').click());
  assert.equal(document.querySelector('input[type="checkbox"]').checked,false);assert.equal(new URL(calls[0].url).searchParams.get('showFutureScheduled'),'false');
  assert.ok(button('447700900123').classList.contains('pipeline-phone-link'));assert.equal(document.querySelector('[aria-label="Show leads with a call booked"]'),null);
  await React.act(async()=>button('447700900123').click());assert.equal(history.contactId,'correct-contact');
  await React.act(async()=>button('Collapse history').click());assert.equal(button('Collapse history'),undefined);
  await React.act(async()=>button('Next').click());assert.equal(new URL(calls.at(-1).url).searchParams.get('offset'),'30');
  await React.act(async()=>[...document.querySelectorAll('button')].find(b=>b.textContent==='AgreedToBuy: 0').click());
  const query=new URL(calls.at(-1).url).searchParams;assert.equal(query.get('offset'),'0');assert.equal(query.get('status'),'AgreedToBuy');
  await React.act(async()=>{const select=document.querySelector('[aria-label="Lead source"]');select.value='TikTok';select.dispatchEvent(new dom.window.Event('change',{bubbles:true}));});
  assert.equal(new URL(calls.at(-1).url).searchParams.get('source'),'TikTok');assert.equal(new URL(calls.at(-1).url).searchParams.get('status'),'AgreedToBuy');
  const key='proveit.crm.leadPipeline.filters.v1:default';assert.equal(JSON.parse(window.localStorage.getItem(key)).status,'AgreedToBuy');
  // A full unmount/remount models a reload. Saved inbound days are also restored before the first request.
  window.localStorage.setItem(key,JSON.stringify({status:'AgreedToBuy',source:'TikTok',inboundDays:7}));
  await React.act(async()=>root.unmount());root=createRoot(document.getElementById('root'));const before=calls.length;
  await React.act(async()=>root.render(React.createElement(mod.exports.default,{token:'agent-token'})));
  assert.equal(calls.length,before+1);const restored=new URL(calls.at(-1).url).searchParams;assert.equal(restored.get('status'),'AgreedToBuy');assert.equal(restored.get('source'),'TikTok');assert.equal(restored.get('inboundDays'),'7');
  assert.equal(document.querySelector('[aria-label="Pipeline status"]').value,'AgreedToBuy');assert.equal(document.querySelector('[aria-label="Inbound contact in the last X days"]').value,'7');
  await React.act(async()=>button('Refresh').click());assert.equal(new URL(calls.at(-1).url).searchParams.get('status'),'AgreedToBuy');
  assert.equal(actions.contactId,'correct-contact');assert.equal(actions.phone,'447700900123');assert.equal(actions.token,'agent-token');assert.equal(actions.internalLead,undefined);
  const beforeAction=calls.length;await React.act(async()=>button('Fixture Solve').click());assert.equal(calls.length,beforeAction+1);assert.match(document.body.textContent,/Action saved/);assert.equal(new URL(calls.at(-1).url).searchParams.get('status'),'AgreedToBuy');assert.equal(new URL(calls.at(-1).url).searchParams.get('source'),'TikTok');
  const beforeNote=calls.length;await React.act(async()=>actions.onNoteSaved());assert.equal(calls.length,beforeNote+1);assert.equal(new URL(calls.at(-1).url).searchParams.get('showFutureScheduled'),'false');
  await React.act(async()=>document.querySelector('input[type="checkbox"]').click());assert.equal(new URL(calls.at(-1).url).searchParams.get('showFutureScheduled'),'true');assert.equal(new URL(calls.at(-1).url).searchParams.get('offset'),'0');assert.equal(new URL(calls.at(-1).url).searchParams.get('status'),'AgreedToBuy');assert.equal(JSON.parse(window.localStorage.getItem(key)).showFutureScheduled,true);
  await React.act(async()=>root.unmount());root=createRoot(document.getElementById('root'));await React.act(async()=>root.render(React.createElement(mod.exports.default,{token:'agent-token'})));assert.equal(document.querySelector('input[type="checkbox"]').checked,true);assert.equal(new URL(calls.at(-1).url).searchParams.get('showFutureScheduled'),'true');
  await React.act(async()=>root.unmount());root=createRoot(document.getElementById('root'));
  await React.act(async()=>root.render(React.createElement(mod.exports.default,{token:'another-token',userId:'another-user'})));
  assert.equal(new URL(calls.at(-1).url).searchParams.get('status'),'');assert.equal(new URL(calls.at(-1).url).searchParams.get('inboundDays'),'0');
  assert.equal(document.querySelector('input[type="checkbox"]').checked,false);
  await React.act(async()=>{const select=document.querySelector('[aria-label="Pipeline status"]');select.value='ScheduledCall';select.dispatchEvent(new dom.window.Event('change',{bubbles:true}));});
  assert.equal(new URL(calls.at(-1).url).searchParams.get('status'),'ScheduledCall');assert.equal(new URL(calls.at(-1).url).searchParams.get('offset'),'0');
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  assert.equal(document.querySelector('[aria-label="ScheduledDate"]').value,today);assert.equal(new URL(calls.at(-1).url).searchParams.get('scheduledDate'),today);assert.ok(document.querySelector('[data-testid="scheduled-table"]'));
  assert.equal(document.querySelector('[data-testid="scheduled-table"]').dataset.showDate,'true');
  assert.ok(document.querySelector('[aria-label="Older unresolved scheduled calls"]'));
  assert.match(document.body.textContent,/25 calls per page/);
  await React.act(async()=>button('Next').click());assert.equal(new URL(calls.at(-1).url).searchParams.get('offset'),'25');
  await React.act(async()=>document.querySelector('input[type="checkbox"]').click());
  assert.equal(new URL(calls.at(-1).url).searchParams.get('showFutureScheduled'),'true');
  assert.equal(new URL(calls.at(-1).url).searchParams.get('scheduledDate'),today);
  assert.equal(document.querySelector('[data-testid="scheduled-table"]').dataset.showDate,'true');
  await React.act(async()=>document.querySelector('input[type="checkbox"]').click());
  assert.ok(document.body.textContent.includes('All recorded call bookings across lead stages'));
  assert.equal(document.querySelector('[aria-label="Show leads with a call booked"]'),null);
  await React.act(async()=>root.unmount());root=createRoot(document.getElementById('root'));await React.act(async()=>root.render(React.createElement(mod.exports.default,{token:'another-token',userId:'another-user'})));
  assert.equal(document.querySelector('[aria-label="Pipeline status"]').value,'ScheduledCall');assert.equal(new URL(calls.at(-1).url).searchParams.get('status'),'ScheduledCall');
  await React.act(async()=>button('Clear').click());assert.equal(new URL(calls.at(-1).url).searchParams.get('status'),'');
  await React.act(async()=>{const select=document.querySelector('[aria-label="Pipeline status"]');select.value='clients';select.dispatchEvent(new dom.window.Event('change',{bubbles:true}));});
  assert.ok(document.body.textContent.includes('Purchased services / purchase date'));assert.ok(document.body.textContent.includes('International pension'));assert.ok(document.body.textContent.includes('2 Nov 2026'));
  await React.act(async()=>{const select=document.querySelector('[aria-label="Purchased service"]');select.value='pension';select.dispatchEvent(new dom.window.Event('change',{bubbles:true}));});
  assert.equal(new URL(calls.at(-1).url).searchParams.get('purchasedService'),'pension');assert.equal(JSON.parse(window.localStorage.getItem('proveit.crm.leadPipeline.filters.v1:another-user')).purchasedService,'pension');
  await React.act(async()=>root.unmount());root=createRoot(document.getElementById('root'));await React.act(async()=>root.render(React.createElement(mod.exports.default,{token:'another-token',userId:'another-user'})));
  assert.equal(document.querySelector('[aria-label="Purchased service"]').value,'pension');assert.equal(new URL(calls.at(-1).url).searchParams.get('status'),'clients');
  const options=[...document.querySelector('[aria-label="Pipeline status"]').options].map(o=>o.value);assert.equal(options.indexOf('ToAdrian'),options.indexOf('AgreedToBuy')+1);assert.equal(options.indexOf('clients'),options.indexOf('ToAdrian')+1);
  await React.act(async()=>{const select=document.querySelector('[aria-label="Pipeline status"]');select.value='ToAdrian';select.dispatchEvent(new dom.window.Event('change',{bubbles:true}));});assert.equal(new URL(calls.at(-1).url).searchParams.get('status'),'ToAdrian');assert.equal(document.querySelector('thead th').textContent,'Date / time (UK)');assert.equal(JSON.parse(window.localStorage.getItem('proveit.crm.leadPipeline.filters.v1:another-user')).status,'ToAdrian');
  await React.act(async()=>{const select=document.querySelector('[aria-label="Pipeline status"]');select.value='ScheduledCall';select.dispatchEvent(new dom.window.Event('change',{bubbles:true}));});
  await React.act(async()=>scheduledTable.onAdrianCall(scheduledTable.rows[0]));
  const handoff=new URL(calls.at(-1).url).searchParams;assert.equal(handoff.get('status'),'ToAdrian');assert.equal(handoff.get('search'),'Fixture');assert.equal(handoff.get('source'),'');assert.equal(handoff.get('inboundDays'),'0');assert.equal(handoff.get('offset'),'0');assert.equal(history.contactId,'scheduled-2');
 }finally{await React.act(async()=>root.unmount());global.fetch=previous;dom.window.close();delete global.window;delete global.document;}
});


test('meeting/action cell displays booked calls, Adrian calls, other future contacts and a date-only action',()=>{
 const mod={exports:{}};new Function('require','module','exports',ts.transpileModule(fs.readFileSync('src/components/LeadNextMeetings.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText)(require,mod,mod.exports);
 const html=require('react-dom/server').renderToStaticMarkup(React.createElement(mod.exports.default,{meetings:[{id:'call',atUtc:'2099-01-02T10:00:00Z',kind:'call'},{id:'adrian',atUtc:'2099-01-03T11:00:00Z',kind:'adrian'},{id:'contact',atUtc:'2099-01-04T12:00:00Z',kind:'contact'}],nextActionDate:'2099-01-05'}));
 for(const label of ['Booked call','Call with Adrian','Next contact','Next Action Date','05/01/2099'])assert.ok(html.includes(label),label);
 assert.ok(new JSDOM(html).window.document.querySelector('time[datetime="2099-01-05"]'));assert.ok(html.includes(' UK'));
});
