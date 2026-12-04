const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),React=require('react'),{JSDOM}=require('jsdom'),{createRoot}=require('react-dom/client');
test('new-client view renders agent talk and calls, pages clients, switches window and reports errors',async()=>{
 const dom=new JSDOM('<div id="root"></div>',{url:'https://example.test'});global.window=dom.window;global.document=dom.window.document;global.IS_REACT_ACT_ENVIRONMENT=true;
 const requests=[];let fail=false;
 const payment={id:'p1',atUtc:'2026-12-01T12:00Z',kind:'manual-payment',amountMinor:5000,currency:'GBP',reference:'BANK1'};
 const report={clients:[{id:'client1',name:'Synthetic Client',email:'test@example.invalid',phone:'447700900123',leadAtUtc:'2026-11-01T12:00Z',clientAtUtc:payment.atUtc,conversion:payment,payments:[payment],windowStartUtc:'2026-11-04T12:00Z',windowEndUtc:'2026-12-04T12:00Z',callStatus:'available',totalTalkSeconds:150,agents:[{id:10,name:'Daniel',talkSeconds:150,callCount:1}],calls:[{callId:'123',agentId:10,agent:'Daniel',atUtc:'2026-11-30T12:00Z',talkSeconds:150,callCode:7,callCodeLabel:'CALLBACK'}]}],total:26,limit:25,offset:0,window:'latest',asOfUtc:'2026-12-04T12:00Z'};
 const mod={exports:{}},mocks={'next/router':{useRouter:()=>({query:{}})},'@/lib/crmAdmin':{listNewClientsSales:async(token,query)=>{requests.push({token,query});if(fail)throw Error('Report unavailable');return {...report,offset:+query.offset,window:query.window};}}};
 mocks['./SalesContactReview']={__esModule:true,default:()=>React.createElement('button',{type:'button'},'Contacte și asocieri')};
 new Function('require','module','exports',ts.transpileModule(fs.readFileSync('src/components/NewClientsSales.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX}}).outputText)(n=>mocks[n]||require(n),mod,mod.exports);
 const root=createRoot(document.getElementById('root')),click=async label=>React.act(async()=>[...document.querySelectorAll('button')].find(b=>b.textContent===label).click());
 try{
  await React.act(async()=>root.render(React.createElement(mod.exports.default,{token:'token',onError:()=>{}})));
  assert.equal(requests[0].token,'token');assert.equal(requests[0].query.window,'before-client');assert.match(document.body.textContent,/Synthetic Client/);assert.match(document.body.textContent,/Daniel: 2,5 min/);assert.match(document.body.textContent,/CALLBACK \/ 123/);assert.match(document.body.textContent,/50,00 GBP/);
  await click('Următor');assert.equal(requests.at(-1).query.offset,'25');await click('Anterior');assert.equal(requests.at(-1).query.offset,'0');
  const select=[...document.querySelectorAll('select')].find(s=>s.value==='before-client');await React.act(async()=>{select.value='latest';select.dispatchEvent(new dom.window.Event('change',{bubbles:true}));});
  await React.act(async()=>document.querySelector('form').dispatchEvent(new dom.window.Event('submit',{bubbles:true,cancelable:true})));assert.equal(requests.at(-1).query.window,'latest');assert.match(document.body.textContent,/ultimele 30 zile până azi/);
  fail=true;await click('Reîncarcă');assert.match(document.querySelector('[role=alert]').textContent,/Report unavailable/);assert.equal(document.querySelector('table'),null);
 }finally{await React.act(async()=>root.unmount());dom.window.close();}
});
