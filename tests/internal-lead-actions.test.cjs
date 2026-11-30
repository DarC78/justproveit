const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');const ts=require('typescript');
const compiled=ts.transpileModule(fs.readFileSync('src/components/InternalLeadActions.tsx','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
const tick=()=>new Promise(r=>setImmediate(r));
function harness(extra={}){
 const slots=[],effects=[],calls=[],results=[],changes=[];let cursor=0,tree,id=0;
 const react={useState(initial){const i=cursor++;if(!(i in slots))slots[i]=initial;return [slots[i],v=>{slots[i]=typeof v==='function'?v(slots[i]):v;}];},useRef(v){const i=cursor++;return slots[i]??={current:v};},useEffect(fn,deps){const i=cursor++;if(!slots[i]||deps.some((v,n)=>v!==slots[i][n])){slots[i]=deps;effects.push(fn);}}};
 const exports={};vm.runInNewContext(compiled,{exports,Intl,Date,process:{env:{}},crypto:{randomUUID:()=>`request-${++id}`},fetch:async(url,options)=>{if(!options.method)return {ok:true,json:async()=>({contactId:'contact',recordId:extra.contactId||'contact',notes:[],nextActionDate:extra.summary?.nextActionDate||null})};calls.push(JSON.parse(options.body));const result=results.shift();if(result instanceof Error)throw result;return {ok:true,json:async()=>result};},require:n=>n==='react'?react:n==='react/jsx-runtime'?{jsx:(type,props)=>({type,props}),jsxs:(type,props)=>({type,props})}:{API_BASE_URL:'http://fixture'}});
 const walk=n=>!n?[]:Array.isArray(n)?n.flatMap(walk):typeof n==='object'?[n,...walk(n.props?.children)]:[];
 const text=n=>!n?'':Array.isArray(n)?n.map(text).join(''):typeof n==='object'?text(n.props?.children):String(n);
 const nodes=type=>walk(tree).filter(n=>n.type===type),button=label=>nodes('button').find(n=>text(n)===label);
 function render(){cursor=0;tree=exports.default({token:'fixture',contactId:'contact',name:'Fixture',onChanged:r=>changes.push(r),...extra});for(const n of nodes('dialog'))n.props.ref.current={showModal(){}};effects.splice(0).forEach(fn=>fn());}
 return {render,nodes,button,calls,results,changes,async open(label='End lead'){render();button(label).props.onClick();await tick();render();},draft(value){nodes('textarea')[0].props.onChange({target:{value}});render();},submit(){return nodes('form')[0].props.onSubmit({preventDefault(){}});}};
}

test('End lead requires a reason, prevents double submission and retries with the same request ID',async()=>{const h=harness();await h.open();assert.equal(h.button('Confirm End lead').props.disabled,true);h.draft('  No longer interested  ');h.results.push(new Error('Temporary failure'));const first=h.submit();h.submit();await first;h.render();assert.equal(h.calls.length,1);assert.equal(h.calls[0].text,'No longer interested');assert.equal(h.calls[0].action,'end');h.results.push({success:true,action:'end',contactId:'contact',closed:true,note:{id:'note'}});await h.submit();assert.equal(h.calls[1].requestId,h.calls[0].requestId);assert.equal(h.changes.length,1);});
 test('Internal comments save without closing the lead; cancelling never posts',async()=>{const h=harness();await h.open('Add comment');h.button('Cancel').props.onClick();h.render();assert.equal(h.calls.length,0);await h.open('Add comment');h.draft('Private comment');h.results.push({success:true,action:'note',contactId:'contact',closed:false,note:{id:'note',text:'Private comment',atUtc:'2030-01-01T10:00:00Z',actor:'Fixture'}});await h.submit();h.render();assert.equal(h.calls[0].action,'note');assert.equal(h.changes.length,0);assert.equal(h.nodes('dialog').length,0);assert.equal(h.nodes('textarea').length,0);});

test('comments optionally set Next Action Date and display it immediately without solving the lead',async()=>{
 const h=harness({allowEnd:false});await h.open('Add comment');assert.equal(h.button('End lead'),undefined);assert.equal(h.button('Save comment').props.disabled,true);
 h.draft('Call when documents are ready');h.nodes('input').find(n=>n.props.type==='date').props.onChange({target:{value:'2030-02-03'}});h.render();
 h.results.push({success:true,action:'note',contactId:'contact',closed:false,nextActionDate:'2030-02-03',note:{id:'dated',kind:'note',text:'Call when documents are ready',nextActionDate:'2030-02-03',atUtc:'2030-01-01T10:00:00Z',actor:'Agent'}});
 await h.submit();h.render();assert.equal(h.calls[0].nextActionDate,'2030-02-03');assert.equal(h.changes.length,0);assert.equal(h.nodes('small').some(n=>JSON.stringify(n.props.children).includes('03/02/2030')),true);
});
test('an existing follow-up date is prefilled and may be explicitly cleared with a comment',async()=>{
 const h=harness({allowEnd:false,summary:{nextActionDate:'2030-02-03',noteCount:0}});await h.open('Add comment');assert.equal(h.nodes('input')[0].props.value,'2030-02-03');
 h.draft('Follow-up completed');h.nodes('input')[0].props.onChange({target:{value:''}});h.render();h.results.push({success:true,action:'note',contactId:'contact',closed:false,nextActionDate:null,note:{id:'cleared',kind:'note',text:'Follow-up completed',atUtc:'2030-01-01T10:00:00Z',actor:'Agent'}});await h.submit();h.render();assert.equal(h.calls[0].nextActionDate,null);
});
test('a comment without editing the date preserves another agents newer follow-up',async()=>{
 const h=harness({allowEnd:false,summary:{nextActionDate:'2030-02-03',noteCount:0}});await h.open('Add comment');h.draft('Internal update without changing the follow-up');
 h.results.push({success:true,action:'note',contactId:'contact',closed:false,nextActionDate:'2030-03-10',note:{id:'concurrent',kind:'note',text:'Internal update',atUtc:'2030-01-01T10:00:00Z',actor:'Agent'}});await h.submit();h.render();assert.equal(Object.hasOwn(h.calls[0],'nextActionDate'),false);assert.equal(h.nodes('dialog').length,0);assert.equal(h.nodes('small').some(n=>JSON.stringify(n.props.children).includes('10/03/2030')),true);
});


test('follow-up row colours use UK calendar dates including the summer midnight boundary',()=>{
 const exports={};const source=ts.transpileModule(fs.readFileSync('src/lib/leadNotes.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}}).outputText;
 vm.runInNewContext(source,{exports,require:()=>({}),Intl,Date});const style=exports.nextActionRowStyle,now=new Date('2026-07-01T23:30:00Z');
 assert.equal(style(null,now),undefined);assert.equal(style('',now),undefined);
 assert.equal(style('2026-07-01',now).backgroundColor,'#fee2e2');
 assert.equal(style('2026-07-02',now).backgroundColor,'#dcfce7');
 assert.equal(style('2026-07-03',now).backgroundColor,'#dbeafe');
 assert.equal(style('2026-12-31',new Date('2027-01-01T00:01:00Z')).backgroundColor,'#fee2e2');
});

test('postal steps save the selected fixed step and show persisted actor and date',async()=>{
 const code=ts.transpileModule(fs.readFileSync('src/components/PostalProgress.tsx','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
 const slots=[],effects=[],posts=[];let cursor=0,tree;const react={useState(initial){const i=cursor++;if(!(i in slots))slots[i]=initial;return [slots[i],v=>slots[i]=typeof v==='function'?v(slots[i]):v];},useRef(v){const i=cursor++;return slots[i]??={current:v};},useEffect(fn,deps){const i=cursor++;if(!slots[i]||deps.some((v,n)=>v!==slots[i][n])){slots[i]=deps;effects.push(fn);}}};
 const mod={};vm.runInNewContext(code,{exports:mod,Intl,Date,AbortController,process:{env:{}},crypto:{randomUUID:()=> 'request-1'},fetch:async(url,o)=>{assert.match(url,/customers\/customer-1\/internal$/);if(o.method){const b=JSON.parse(o.body);posts.push(b);return{ok:true,json:async()=>({success:true,action:'postal',recordId:'customer-1',note:{id:'stamp',postalStep:b.step,actor:'agent@example.com',atUtc:'2026-11-30T12:00:00Z'}})};}return{ok:true,json:async()=>({recordId:'customer-1',notes:[]})};},require:n=>n==='react'?react:n==='react/jsx-runtime'?{jsx:(type,props)=>({type,props}),jsxs:(type,props)=>({type,props})}:{API_BASE_URL:'http://fixture'}});
 const walk=n=>!n?[]:Array.isArray(n)?n.flatMap(walk):typeof n==='object'?[n,...walk(n.props?.children)]:[];
 function render(){cursor=0;tree=mod.default({token:'token',id:'customer-1',kind:'customer',name:'Client'});for(const n of walk(tree).filter(n=>n.type==='dialog'))n.props.ref.current={showModal(){}};effects.splice(0).forEach(fn=>fn());}
 render();walk(tree).find(n=>n.type==='button').props.onClick();render();await tick();render();const inputs=walk(tree).filter(n=>n.type==='input');assert.equal(inputs.length,3);assert.equal(posts.length,0);inputs[1].props.onChange();await tick();render();assert.deepEqual(JSON.parse(JSON.stringify(posts[0])),{action:'postal',step:'posted_to_ipc',requestId:'request-1'});assert.equal(walk(tree).filter(n=>n.type==='input')[1].props.checked,true);assert.equal(walk(tree).filter(n=>n.type==='input')[1].props.disabled,true);assert.match(JSON.stringify(tree),/agent@example.com/);
});
