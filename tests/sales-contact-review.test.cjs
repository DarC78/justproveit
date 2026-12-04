const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),React=require('react'),{JSDOM}=require('jsdom'),{createRoot}=require('react-dom/client');
for(const mode of ['assign','merge'])test(`Sales contact review previews ${mode} and requires explicit confirmation`,async()=>{
 const dom=new JSDOM('<div id="root"></div>',{url:'https://example.invalid'});global.window=dom.window;global.document=dom.window.document;global.IS_REACT_ACT_ENVIRONMENT=true;dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 const a={id:'a',name:'Client A',createdAtUtc:'2026-11-01',emails:[{id:'e',value:'a@example.invalid',primary:true}],phones:[],related:true},b={id:'b',name:'Client B',emails:[],phones:[{id:'p',value:'447700900222',primary:true}],related:true},calls=[];let changed=0;
 const review={clientId:'contact:a',client:{contactId:'a',name:'Client A',email:'a@example.invalid',phone:'447700900222'},contacts:[a,b],relatedCount:2};
 const mock=async(token,id,body)=>{calls.push({token,id,body});if(!body)return review;if(body.action.startsWith('preview'))return {clientId:id,action:mode==='merge'?'merge':'assignment',target:a,owners:[b],kind:'phone',value:'447700900222',reviewToken:'review',...(mode==='merge'?{mergeInput:{email:'',phone:'447700900222',requestId:body.requestId,otherContactId:'b'}}:{})};return {clientId:id,success:true};};
 const mod={exports:{}};new Function('require','module','exports',ts.transpileModule(fs.readFileSync('src/components/SalesContactReview.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX}}).outputText)(n=>n==='@/lib/salesIdentityReview'?{salesIdentityReviewRequest:mock}:require(n),mod,mod.exports);
 const root=createRoot(document.getElementById('root')),click=async label=>React.act(async()=>[...document.querySelectorAll('button')].find(b=>b.textContent===label).click());
 try{
  await React.act(async()=>root.render(React.createElement(mod.exports.default,{token:'token',clientId:'contact:a',onChanged:()=>changed++})));await click('Contacte și asocieri');assert.match(document.body.textContent,/Client A/);assert.match(document.body.textContent,/Client B/);assert.match(document.body.textContent,/2 contacte asociate/);assert.equal(calls.length,1);
  if(mode==='merge'){
   const select=[...document.querySelectorAll('select')].find(s=>s.value==='assign');await React.act(async()=>{select.value='merge';select.dispatchEvent(new dom.window.Event('change',{bubbles:true}));});
   const source=[...document.querySelectorAll('select')].find(s=>s.options[0]?.textContent==='Selectează celălalt dosar');await React.act(async()=>{source.value='b';source.dispatchEvent(new dom.window.Event('change',{bubbles:true}));});
  }
  await click('Previzualizează modificarea');assert.equal(calls.at(-1).body.action,mode==='merge'?'preview-merge':'preview-assignment');assert.ok(calls.at(-1).body.requestId);
  const label=mode==='merge'?'Confirmă unirea dosarelor':'Confirmă atribuirea',button=[...document.querySelectorAll('button')].find(b=>b.textContent===label);assert.equal(button.disabled,true);assert.equal(calls.filter(c=>c.body?.confirmed).length,0);
  await React.act(async()=>document.querySelector('input[type=checkbox]').click());await click(label);assert.equal(calls.at(-1).body.action,mode);assert.equal(calls.at(-1).body.reviewToken,'review');assert.equal(calls.at(-1).body.confirmed,true);assert.equal(calls.at(-1).body.targetId,'a');assert.equal(changed,1);assert.equal(document.querySelector('dialog'),null);
 }finally{await React.act(async()=>root.unmount());dom.window.close();}
});
