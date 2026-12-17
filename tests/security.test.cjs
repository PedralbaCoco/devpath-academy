const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'..');
function file(name){return fs.readFileSync(path.join(root,name),'utf8')}
function ctx(...files){const context=vm.createContext({});for(const f of files)vm.runInContext(file(f),context);return context}
test('restoring and merging reject injected counters, impossible values, dangerous nested keys',()=>{
 const c=ctx('progress.js','practice.js');
 const marker='<b>inert audit marker</b>';
 for(const input of [{practice:{x:{attempts:marker}}},{javaPractice:{0:{attempts:marker}}},{quizAttempts:{0:{correct:marker}}},{trainingRecords:{x:{attempts:-1}}},{trainingSessions:{x:{score:1.5}}},{reviewSchedule:{0:{level:9}}},{quiz:{0:7}},{done:{0:'true'}},JSON.parse('{"future":{"nested":{"__proto__":{}}}}')]){
  assert.throws(()=>c.dpValidateProgress(input));
  assert.throws(()=>c.dpMergeProgress({},input));
 }
 const valid=c.dpValidateProgress({done:{0:true},notes:{0:marker},quiz:{0:1},practice:{x:{attempts:3,passed:true}},unknown:{v:'future'}});
 assert.equal(valid.notes[0],marker);
 assert.equal(valid.unknown.v,'future');
 vm.runInContext('const state={practice:{x:{attempts:'+JSON.stringify(marker)+',passed:false}}}',c);
 assert.ok(!c.dpPracticeStats().includes(marker));
});
test('CSP blocks inline scripts, inline event attributes, eval and unexpected origins',()=>{
 const html=file('index.html');
 const csp=html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
 assert.match(csp,/default-src 'none'/);
 assert.match(csp,/object-src 'none'/);
 assert.match(csp,/base-uri 'none'/);
 const script=csp.match(/script-src ([^;]+)/)[1];
 assert.ok(!script.includes('unsafe-inline')&&!script.includes('unsafe-eval'));
 assert.equal((html.match(/<script(?! src=)/g)||[]).length,0);
 for(const p of ['index.html','app.js','practice.js','training.js','java-challenges.js']){
  assert.doesNotMatch(file(p),/\bon(?:click|input|change|error|load)="/,p);
 }
 assert.doesNotMatch(file('app.js'),/localStorage\.setItem\('devpath-tutor-token'/);
});
test('Worker rejects invalid requests and enforces native bindings before Gemini',async()=>{
 const src=file('worker/index.js');
 const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
 let auth=0,tutor=0,upstream=0;let allowAuth=true,allowTutor=true;
 const env={TUTOR_TOKEN:'test-only-not-real',GEMINI_API_KEY:'fake',GEMINI_MODEL:'test',AUTH_LIMIT:{limit:async()=>({success:!!(++auth&&allowAuth)})},TUTOR_LIMIT:{limit:async()=>({success:!!(++tutor&&allowTutor)})}};
 const headers={'Origin':'https://pedralbacoco.github.io','Authorization':'Bearer test-only-not-real','Content-Type':'application/json'};
 const req=(data,override={},method='POST')=>new Request('https://example.invalid/',{method,headers:{...headers,...override},body:method==='POST'?data:undefined});
 const body=JSON.stringify({messages:[{role:'user',text:'Hola'}],context:''});
 const orig=globalThis.fetch;
 globalThis.fetch=async (url,options)=>{upstream++;assert.match(url,/^https:\/\/generativelanguage\.googleapis\.com\//);assert.equal(options.redirect,'error');return new Response(JSON.stringify({candidates:[{content:{parts:[{text:'Hola'}]}}]}));};
 try{
  assert.equal((await worker.fetch(req(body,{Origin:'https://example.invalid'}),env)).status,403);
  assert.equal((await worker.fetch(req(body,{},'GET'),env)).status,405);
  assert.equal((await worker.fetch(req(body,{Authorization:'Bearer incorrect'}),env)).status,401);
  assert.equal((await worker.fetch(req(body,{'Content-Type':'text/plain'}),env)).status,415);
  assert.equal((await worker.fetch(req('x'.repeat(65537)),env)).status,413);
  assert.equal((await worker.fetch(req('{"messages":[null]}'),env)).status,400);
  assert.equal((await worker.fetch(req('{"messages":[{"role":"user","text":"Hola"}],"context":{}}'),env)).status,400);
  assert.equal(upstream,0);
  allowAuth=false;assert.equal((await worker.fetch(req(body),env)).status,429);allowAuth=true;
  allowTutor=false;assert.equal((await worker.fetch(req(body),env)).status,429);allowTutor=true;
  assert.equal(upstream,0);
  const response=await worker.fetch(req(body),env);
  assert.equal(response.status,200);assert.equal(response.headers.get('Cache-Control'),'no-store');assert.equal((await response.json()).answer,'Hola');assert.equal(upstream,1);
 }finally{globalThis.fetch=orig}
});
