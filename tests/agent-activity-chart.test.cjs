const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
const mod={exports:{}};const code=ts.transpileModule(fs.readFileSync('src/components/AgentActivityChart.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
new Function('require','module','exports',code)(require,mod,mod.exports);
test('activity chart renders every interval and accessible counts, including the last minute',()=>{
 const bins=Array.from({length:288},(_,i)=>({date:'2026-11-19',time:String(Math.floor(i/12)).padStart(2,'0')+':'+String(i%12*5).padStart(2,'0'),count:i===287?7:0}));
 const html=renderToStaticMarkup(React.createElement(mod.exports.default,{loading:false,data:{layout:'timeline',date:'2026-11-19',bins,total:7,timeZone:'Europe/Bucharest',intervalMinutes:5}}));
 assert.equal((html.match(/role="graphics-symbol"/g)||[]).length,288);assert.match(html,/23:55-23:59: Logged 0 agents \(at least 2.5 min\); Talking 0 min; Clerical 0 min; Pause 0 min; CRM activity 7 events/);assert.match(html,/00:00-00:04: Logged 0 agents \(at least 2.5 min\); Talking 0 min; Clerical 0 min; Pause 0 min; CRM activity 0 events/);assert.match(html,/2026-11-19/);assert.match(html,/Europe\/Bucharest/);
});
test('activity chart distinguishes missing data from a loaded zero-activity day',()=>{
 const render=data=>renderToStaticMarkup(React.createElement(mod.exports.default,{loading:false,data}));assert.match(render(undefined),/unavailable/);assert.match(render({layout:'timeline',date:'2026-11-19',bins:[],total:0}),/No recorded activity/);assert.match(render({date:'2026-11-19',bins:[],total:0}),/daily timeline is not available/);
});

test('heading, totals and accessible description reflect the loaded inclusive date range',()=>{
 const html=renderToStaticMarkup(React.createElement(mod.exports.default,{loading:false,data:{layout:'timeline',date:'2026-11-29',fromDate:'2026-11-23',toDate:'2026-11-29',bins:[],total:12}}));
 assert.match(html,/<h3>CRM activity and agent time - 2026-11-23 to 2026-11-29<\/h3>/);
 assert.match(html,/12 CRM events across 2026-11-23 to 2026-11-29, 00:00 to 23:59 each day/);
 assert.match(html,/aria-label="Agent activity for 2026-11-23 to 2026-11-29/);
 assert.match(html,/Values add across selected agents only/);
});

test('overlapping durations and CRM events retain four distinct colours and units in the same bar',()=>{
 const html=renderToStaticMarkup(React.createElement(mod.exports.default,{loading:false,data:{layout:'timeline',date:'2026-11-19',total:4,bins:[{date:'2026-11-19',time:'06:00',count:4,talkedMinutes:2.5,clericalMinutes:1,pauseMinutes:2}]}}));
 assert.match(html,/Talking 2.5 min; Clerical 1 min; Pause 2 min; CRM activity 4 events/);for(const color of ['#16a34a','#eab308','#111111','#1746a2'])assert.ok(html.includes('fill="'+color+'"'));for(const key of ['talkedMinutes','clericalMinutes','pauseMinutes','count'])assert.ok(html.includes('data-series="'+key+'"'));assert.ok(!html.includes('No recorded activity'));
});

test('seven dates have separate dividers and zero-activity intervals draw no coloured bars',()=>{
 const bins=Array.from({length:2016},(_,i)=>({date:`2026-11-${23+Math.floor(i/288)}`,time:String(Math.floor(i%288/12)).padStart(2,'0')+':'+String(i%12*5).padStart(2,'0'),count:i===72||i===1800?1:0}));
 const html=renderToStaticMarkup(React.createElement(mod.exports.default,{loading:false,data:{layout:'timeline',date:'2026-11-29',fromDate:'2026-11-23',toDate:'2026-11-29',bins,total:2}}));
 assert.equal((html.match(/data-day="2026-11-/g)||[]).length,7);assert.equal((html.match(/role="graphics-symbol"/g)||[]).length,2016);
 assert.equal((html.match(/data-series="count"/g)||[]).length,2);assert.equal((html.match(/>No activity</g)||[]).length,5);
 assert.match(html,/2026-11-23 06:00-06:04/);assert.match(html,/2026-11-29 06:00-06:04/);
 assert.ok(!html.includes('plot/216'));assert.match(html,/Each bar represents one dated five-minute interval/);
});

test('pixel stack order and sizes remain exact even beside a large CRM spike',()=>{
 const html=renderToStaticMarkup(React.createElement(mod.exports.default,{loading:false,data:{layout:'timeline',date:'2026-11-19',total:1004,bins:[{time:'06:00',count:4,loggedAgentCount:2,loggedMinutes:8,talkedMinutes:2.5,clericalMinutes:1,pauseMinutes:2},{time:'06:05',count:1000}]}}));
 const rects=[...html.matchAll(/<rect[^>]*data-series="([^"]+)"[^>]*>/g)].slice(0,5).map(m=>({key:m[1],height:Number(m[0].match(/height="([^"]+)"/)[1]),y:Number(m[0].match(/ y="([^"]+)"/)[1])}));
 assert.deepEqual(rects.map(r=>[r.key,r.height]),[['loggedAgentCount',5],['talkedMinutes',12.5],['clericalMinutes',5],['pauseMinutes',10],['count',4]]);
 for(let i=1;i<rects.length;i++)assert.equal(rects[i].y+rects[i].height,rects[i-1].y);
 assert.match(html,/fill="#dc2626"/);assert.match(html,/fill="#16a34a"/);assert.ok(!html.includes('width:100%'));
});

test('a logged-only slot is visible activity and a missing qualifying login has no red segment',()=>{
 const render=bins=>renderToStaticMarkup(React.createElement(mod.exports.default,{loading:false,data:{layout:'timeline',date:'2026-11-19',total:0,bins}}));
 assert.doesNotMatch(render([{time:'06:00',count:0,loggedAgentCount:1}]),/No recorded activity/);
 assert.doesNotMatch(render([{time:'06:00',count:0,loggedAgentCount:0,loggedMinutes:2.49}]),/data-series="loggedAgentCount"/);
});
