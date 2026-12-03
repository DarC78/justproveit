const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript');
const compile=p=>ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX}}).outputText;

function cancellationHarness(results=[]){
 const slots=[],calls=[],events=[],exports={};let cursor=0,tree;let props={token:'token',messageId:'message',contactId:'contact',status:'scheduled',canCancel:true,scheduledAtUtc:'2030-01-07T09:00Z'};
 const react={useState(v){const i=cursor++;if(!(i in slots))slots[i]=v;return[slots[i],v=>slots[i]=typeof v==='function'?v(slots[i]):v];},useRef(v){const i=cursor++;return slots[i]??={current:v};}};
 vm.runInNewContext(compile('src/components/ScheduledReplyStatus.tsx'),{exports,Intl,Date,Error,process:{env:{}},window:{dispatchEvent:e=>events.push(e)},CustomEvent:class{constructor(type,options){this.type=type;this.detail=options.detail;}},fetch:async(url,options)=>{calls.push({url,...options});const result=results.shift();if(result instanceof Error)throw result;return result||{ok:true,json:async()=>({success:true,action:'cancel-scheduled-reply',messageId:'message',contactId:'contact',status:'cancelled',cancelledAtUtc:'2030-01-06T20:00Z',cancelledBy:'Agent Test'})};},require:n=>n==='react'?react:n==='react/jsx-runtime'?{jsx:(type,props)=>({type,props}),jsxs:(type,props)=>({type,props})}:{API_BASE_URL:'https://api.invalid',invalidatePhoneHistories:()=>{}}});
 const walk=n=>!n?[]:Array.isArray(n)?n.flatMap(walk):typeof n==='object'?[n,...walk(n.props?.children)]:[],text=n=>!n?'':Array.isArray(n)?n.map(text).join(''):typeof n==='object'?text(n.props?.children):String(n);
 const render=changes=>{props={...props,...changes};cursor=0;tree=exports.default(props);};render();
 return {calls,events,render,text:()=>text(tree),button:label=>walk(tree).find(n=>n.type==='button'&&text(n)===label),async tick(){await new Promise(setImmediate);render();}};
}

test('scheduled card cancellation needs confirmation, prevents duplicate requests and shows persisted cancellation',async()=>{
 const h=cancellationHarness();h.button('Șterge mesajul programat').props.onClick();h.render();assert.equal(h.calls.length,0);h.button('Renunță').props.onClick();h.render();assert.equal(h.calls.length,0);
 h.button('Șterge mesajul programat').props.onClick();h.render();const confirm=h.button('Confirmă ștergerea');confirm.props.onClick();confirm.props.onClick();await h.tick();
 assert.equal(h.calls.length,1);assert.equal(h.calls[0].method,'DELETE');assert.match(h.calls[0].url,/contacts\/contact\/scheduled-replies\/message$/);assert.equal(h.calls[0].body,undefined);
 assert.match(h.text(),/Anulat — nu va fi trimis/);assert.match(h.text(),/Agent Test/);assert.equal(h.button('Șterge mesajul programat'),undefined);assert.equal(h.events[0].detail.contactId,'contact');
});
test('lost cancellation response retries the same message; a dispatch conflict never claims cancellation',async()=>{
 const h=cancellationHarness([Error('Network unavailable')]);h.button('Șterge mesajul programat').props.onClick();h.render();h.button('Confirmă ștergerea').props.onClick();await h.tick();assert.doesNotMatch(h.text(),/Anulat — nu va fi trimis/);
 h.button('Reîncearcă anularea').props.onClick();await h.tick();assert.equal(h.calls[0].url,h.calls[1].url);assert.match(h.text(),/Anulat — nu va fi trimis/);
 const conflict=cancellationHarness([{ok:false,status:409,json:async()=>({error:{message:'Trimiterea a început deja.'}})}]);conflict.button('Șterge mesajul programat').props.onClick();conflict.render();conflict.button('Confirmă ștergerea').props.onClick();await conflict.tick();assert.doesNotMatch(conflict.text(),/Anulat — nu va fi trimis/);assert.match(conflict.text(),/Trimiterea a început/);assert.equal(conflict.button('Confirmă ștergerea'),undefined);
});
test('claimed, sent and cancelled records cannot offer cancellation, and mismatched receipts are rejected',async()=>{
 const unavailable=cancellationHarness();unavailable.render({canCancel:false});assert.equal(unavailable.button('Șterge mesajul programat'),undefined);unavailable.render({canCancel:true,status:'accepted'});assert.equal(unavailable.button('Șterge mesajul programat'),undefined);unavailable.render({status:'cancelled'});assert.equal(unavailable.button('Șterge mesajul programat'),undefined);assert.match(unavailable.text(),/Anulat — nu va fi trimis/);
 const wrong=cancellationHarness([{ok:true,json:async()=>({success:true,action:'cancel-scheduled-reply',messageId:'other',contactId:'contact',status:'cancelled'})}]);wrong.button('Șterge mesajul programat').props.onClick();wrong.render();wrong.button('Confirmă ștergerea').props.onClick();await wrong.tick();assert.doesNotMatch(wrong.text(),/Anulat — nu va fi trimis/);assert.ok(wrong.button('Reîncearcă anularea'));
});
test('pending replies use peach history styling and a scheduled UK time without claiming delivery',()=>{
 const React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),mod={exports:{}};
 new Function('require','module','exports',compile('src/components/PhoneHistoryModal.tsx'))(n=>n==='react'||n==='react/jsx-runtime'?require(n):n==='@/lib/crmAdmin'?{}:{__esModule:true,default:()=>null},mod,mod.exports);
 const html=renderToStaticMarkup(React.createElement(mod.exports.PhoneHistoryTimeline,{paged:true,events:[{kind:'whatsapp',id:'scheduled',direction:'outbound',atUtc:'2026-11-15T13:00Z',author:'Synthetic agent',text:'Pending reply',messageType:'text',status:'scheduled',source:'Scheduled WhatsApp reply',scheduledAtUtc:'2026-11-16T09:00Z'}]}));
 assert.match(html,/class="outbound scheduled-pending"/);assert.match(html,/#ffedd5/);assert.match(html,/Pending: scheduled for/);assert.match(html,/16 Nov 2026, 09:00:00/);assert.doesNotMatch(html,/Accepted by WhatsApp|WhatsApp Mediatel/);
});

test('contact and booking history cards expose cancellation only for the server-eligible scheduled record',()=>{
 const React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),control={exports:{}},timeline={exports:{}};
 new Function('require','module','exports',compile('src/components/ScheduledReplyStatus.tsx'))(n=>n==='react'||n==='react/jsx-runtime'?require(n):n==='@/lib/phoneHistoryCache'?{invalidatePhoneHistories(){}}:{API_BASE_URL:'https://fixture'},control,control.exports);
 new Function('require','module','exports',compile('src/components/PhoneHistoryModal.tsx'))(n=>n==='react'||n==='react/jsx-runtime'?require(n):n==='./ScheduledReplyStatus'?{__esModule:true,default:control.exports.default}:n==='@/lib/crmAdmin'?{}:{__esModule:true,default:()=>null},timeline,timeline.exports);
 const event={kind:'whatsapp',id:'scheduled-reply:message',direction:'outbound',atUtc:'2030-01-06T20:00Z',author:'Agent',text:'Draft',messageType:'text',status:'scheduled',source:'Scheduled WhatsApp reply',scheduledAtUtc:'2030-01-07T09:00Z',scheduledReplyId:'message',scheduledReplyContactId:'original-contact',canCancelScheduledReply:true};
 for(const kind of ['contact','booking']){
  const render=e=>renderToStaticMarkup(React.createElement(timeline.exports.PhoneHistoryTimeline,{paged:true,imageTarget:{token:'token',kind,id:'viewing-target'},events:[e]}));
  assert.match(render(event),/Șterge mesajul programat/);assert.doesNotMatch(render({...event,canCancelScheduledReply:false}),/Șterge mesajul programat/);
  const html=render({...event,status:'cancelled',canCancelScheduledReply:false,cancelledBy:'Agent Test',cancelledAtUtc:'2030-01-06T21:00Z'});assert.match(html,/Anulat — nu va fi trimis/);assert.match(html,/Agent Test/);assert.doesNotMatch(html,/Pending: scheduled/);
 }
});
test('scheduled reply uses the shared draft directly and preserves the same request after failure',async()=>{
 const slots=[],effects=[],calls=[],changes=[],exports={};let cursor=0,tree,fail=true,cancelReplay=false;
 const react={useState(v){const i=cursor++;if(!(i in slots))slots[i]=v;return[slots[i],v=>slots[i]=v];},useRef(v){const i=cursor++;return slots[i]??={current:v};},useEffect(fn,deps){const i=cursor++;if(!slots[i]||deps.some((v,j)=>v!==slots[i][j])){slots[i]=deps;effects.push(fn);}}};
 vm.runInNewContext(compile('src/components/ScheduleWhatsAppReply.tsx'),{exports,Intl,Date,Error,process:{env:{}},crypto:{randomUUID:()=> 'stable-request'},CustomEvent:class{},window:{dispatchEvent(){}},fetch:async(_url,options)=>{calls.push(options);if(options.method==='POST'&&fail){fail=false;throw Error('SIMULATED uncertain response');}return{ok:true,json:async()=>({success:true,action:'schedule-reply',contactId:'contact',messageId:'queued',status:cancelReplay?'cancelled':'scheduled',scheduledAtUtc:'2030-01-07T09:00:00Z'})};},require:n=>n==='react'?react:n==='react/jsx-runtime'?{jsx:(type,props)=>({type,props}),jsxs:(type,props)=>({type,props})}:{API_BASE_URL:'https://api.invalid',invalidatePhoneHistories:()=>{}}});
 const walk=n=>!n?[]:Array.isArray(n)?n.flatMap(walk):typeof n==='object'?[n,...walk(n.props?.children)]:[],text=n=>!n?'':Array.isArray(n)?n.map(text).join(''):typeof n==='object'?text(n.props?.children):String(n),nodes=t=>walk(tree).filter(n=>n.type===t),button=s=>nodes('button').find(n=>text(n)===s);
 const locks=[];
 const render=(draft=' Future reply ')=>{cursor=0;tree=exports.default({token:'token',contactId:'contact',text:draft,phone:'447700900123',onLockChange:v=>locks.push(v),onScheduled:()=>changes.push(true)});};
 render('');assert.equal(button('Schedule Reply').props.disabled,true);assert.equal(calls.length,0);
 render();assert.equal(nodes('dialog').length,0);assert.equal(nodes('textarea').length,0);
 button('Schedule Reply').props.onClick();button('Schedule Reply').props.onClick();await new Promise(setImmediate);render();
 assert.equal(calls.length,1);assert.equal(calls[0].method,'POST');assert.equal(JSON.parse(calls[0].body).text,'Future reply');assert.deepEqual(locks,[true]);assert.ok(button('Retry same message'));
 button('Retry same message').props.onClick();await new Promise(setImmediate);render('');
 assert.equal(calls.length,2);assert.equal(calls[0].body,calls[1].body);assert.equal(changes.length,1);assert.deepEqual(locks,[true,true,false]);assert.equal(nodes('dialog').length,0);assert.match(text(tree),/Scheduled for/);
 cancelReplay=true;render('Reviewed draft');button('Schedule Reply').props.onClick();await new Promise(setImmediate);render();assert.match(text(tree),/Mesajul a fost anulat/);assert.doesNotMatch(text(tree),/Scheduled for/);assert.equal(changes.length,1);assert.equal(calls.length,3);
});
