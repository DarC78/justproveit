const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),ts=require('typescript'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const compile=file=>ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX}}).outputText;
test('outcome summary renders all four metrics in order, distinguishes missing values and sits between existing rows',()=>{
 const mod={exports:{}};new Function('require','module','exports',compile('src/components/AgentOutcomeMetrics.tsx'))(require,mod,mod.exports);
 const render=data=>renderToStaticMarkup(React.createElement(mod.exports.default,{data}));
 const html=render({totals:{callsPlaced:1234,validCalls:120,salesIntentions:12,sales:0},warnings:[]});
 assert.match(html,/1,234/);assert.match(html,/>0<\/strong>/);
 const labels=['Calls placed','Valid calls','Sales intentions','Sales'];let last=-1;for(const label of labels){const at=html.indexOf('>'+label+'<');assert.ok(at>last);last=at;}
 assert.equal((render(null).match(/Unavailable/g)||[]).length,4);
 const partial=render({totals:{callsPlaced:8,validCalls:4,salesIntentions:1,sales:null},warnings:[]});assert.equal((partial.match(/Unavailable/g)||[]).length,1);
 const source=fs.readFileSync('src/pages/admin/crm.tsx','utf8'),at=source.indexOf('<div className="agent-report-summary">'),summary=source.slice(at,source.indexOf('</div>',at));
 assert.ok(summary.indexOf('Logged To Mediatel')<summary.indexOf('<AgentOutcomeMetrics'));
 assert.ok(summary.indexOf('<AgentOutcomeMetrics')<summary.indexOf('<AgentCrmMetrics'));
 assert.match(source,/setOutcomeMetrics\(result.outcomeMetrics\|\|null\)/);
});
