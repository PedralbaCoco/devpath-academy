const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'..');
function load(name,context={}) {
 const ctx=vm.createContext(context);
 vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),ctx);
 return ctx;
}
test('legacy progress round trip keeps all fields and unknown data',()=>{
 const original={done:{0:true},notes:{0:'class Main {}'},quiz:{0:1},javaRuns:{0:{code:'x',output:'y'}},extraNotes:{'4:1':'SELECT 1'},future:{a:42}};
 const data=new Map([['devpath-v1',JSON.stringify(original)]]);
 const ctx=load('progress.js',{localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},document:{getElementById:()=>null}});
 assert.equal(JSON.stringify(ctx.dpLoadProgress()),JSON.stringify(original));
 assert.equal(ctx.dpWriteProgress(ctx.dpLoadProgress()),true);
 assert.deepEqual(JSON.parse(data.get('devpath-v1')),original);
 assert.equal(ctx.dpWriteProgress({done:{},notes:{},quiz:{}},true),true);
 assert.deepEqual(JSON.parse(data.get('devpath-v1-before-import')),original);
});
test('damaged saved progress stays untouched until explicit restore',()=>{
 let raw='bad JSON';
 const ctx=load('progress.js',{localStorage:{getItem:()=>raw,setItem:(k,v)=>{raw=v}},document:{getElementById:()=>null}});
 assert.equal(ctx.dpWriteProgress(ctx.dpLoadProgress()),false);
 assert.equal(raw,'bad JSON');
 assert.throws(()=>ctx.dpValidateProgress({notes:[]}));
 assert.throws(()=>ctx.dpValidateProgress({practice:{x:null}}));
});
test('SQL evaluation respects row order, duplicates and rejects writes',()=>{
 const ctx=load('practice.js');
 const result=values=>({changes:0,results:[{columns:['x'],count:values.length,values}]});
 assert.equal(ctx.dpEqual(result([[1],[2]]),result([[2],[1]]),false),true);
 assert.equal(ctx.dpEqual(result([[1],[2]]),result([[2],[1]]),true),false);
 assert.equal(ctx.dpEqual(result([[1],[1]]),result([[1],[2]]),false),false);
 assert.equal(ctx.dpEqual({...result([[1]]),changes:1},result([[1]]),false),false);
});
test('all local HTML scripts and precached paths exist and parse',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 for(const match of html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)){
  if(match[1])new vm.Script(fs.readFileSync(path.join(root,match[1].split('?')[0]),'utf8'));
  else new vm.Script(match[2]);
 }
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 new vm.Script(sw);
 for(const match of sw.matchAll(/'\.\/([^']*)'/g))assert.ok(fs.existsSync(path.join(root,match[1].split('?')[0])),match[1]);
 for(const match of html.matchAll(/<script src="([^"]+)"/g))assert.ok(sw.includes("'./"+match[1]+"'"),match[1]);
 for(const match of html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g))assert.ok(sw.includes("'./"+match[1]+"'"),match[1]);
});
test('syntax highlighting distinguishes Java and SQL without altering example text',()=>{
 const ctx=load('syntax.js');
 const java='int edad = 35;\nString nombre = "David";\nboolean activo = true;\nSystem.out.println(nombre); // ejemplo';
 const highlighted=ctx.dpHighlight(java,'java');
 for(const [kind,value] of [['type','int'],['number','35'],['string','&quot;David&quot;'],['literal','true'],['method','println'],['comment','// ejemplo']])assert.ok(highlighted.includes('<span class="syn-'+kind+'">'+value+'</span>'),kind);
 const sql=ctx.dpHighlight("SeLeCt nombre FROM bomberos WHERE edad >= 18 AND nombre='O''Brien'; -- ejemplo",'sql');
 assert.ok(sql.includes('class="syn-keyword">SeLeCt'));
 assert.ok(sql.includes('class="syn-string">&#39;O&#39;&#39;Brien&#39;'));
 assert.ok(sql.includes('class="syn-comment">-- ejemplo'));
 assert.ok(!ctx.dpHighlight('int n=3; n--;','java').includes('syn-comment'));
 const curriculum=load('curriculum.js',{window:{}});
 for(const [i,chapter] of curriculum.window.devpathCurriculum.entries()){
  for(const [, ,sample] of chapter){
   assert.equal(ctx.dpHighlight(sample,i===4||i===5?'sql':'java').replace(/<\/?span(?: class="syn-[a-z]+")?>/g,''),ctx.dpSyntaxEscape(sample));
  }
 }
});
test('syntax markup escapes code and tutor content rather than injecting HTML',()=>{
 const ctx=load('syntax.js');
 const hostile='String s = "<img src=x onerror=alert(1)>";\n</script><script>alert(2)</script>';
 const html=ctx.dpHighlight(hostile);
 assert.ok(!html.includes('<img'));
 assert.ok(!html.includes('<script'));
 assert.equal(html.replace(/<\/?span(?: class="syn-[a-z]+")?>/g,''),ctx.dpSyntaxEscape(hostile));
 assert.equal(ctx.dpHighlight('<img src=x>','text'),'&lt;img src=x&gt;');
});
test('training bank has four valid progressive questions in every week and balanced interview scope',()=>{
 const ctx=load('training.js');
 const questions=vm.runInContext('dpQuestions',ctx);
 assert.equal(questions.length,56);
 assert.equal(new Set(questions.map(q=>q.id)).size,56);
 for(let week=0;week<14;week++){
  const group=questions.filter(q=>q.week===week);
  assert.equal(group.length,4);assert.deepEqual(Array.from(new Set(group.map(q=>q.level))),[1,2,3]);
  for(const q of group){assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(q.correct>=0&&q.correct<4&&q.explanation);}
 }
 const exam=ctx.dpSessionQuestions({},'interview',0);
 assert.equal(exam.length,14);
 assert.equal(new Set(exam.map(id=>questions.find(q=>q.id===id).week)).size,14);
 const state={lastLesson:3};
 assert.equal(ctx.dpRecommendWeek(state),3);
 assert.equal(ctx.dpTrainingAnswer(state,'w0q1',1),false);
 assert.equal(ctx.dpRecommendWeek(state),0);
 assert.equal(ctx.dpTrainingAnswer(state,'w0q1',0),true);
 assert.equal(ctx.dpTrainingStats(state,0).mastered,1);
 assert.equal(state.trainingRecords.w0q1.attempts,2);
 assert.throws(()=>ctx.dpTrainingAnswer(state,'w0q1',9));
 assert.ok(ctx.dpAdaptiveContext(state).includes('semana 1'));
});
test('merging two devices preserves legacy local drafts, unique incoming data and idempotent counters',()=>{
 const ctx=load('progress.js');
 const a={done:{0:true},notes:{0:'local'},quiz:{0:1},extraJava:{0:'java local'},projectFiles:{'Main.java':'local'},quizAttempts:{0:{correct:2,wrong:1}},trainingRecords:{w0q1:{attempts:2,correct:1,lastCorrect:false,lastAt:'2026-12-16'}},practice:{'4:Reto principal':{attempts:2,passed:true}},unknown:'local'};
 const b={done:{1:true},notes:{0:'remote',1:'incoming'},quiz:{1:0},extraJava:{'0:advanced':'java extra'},projectFiles:{'Other.java':'incoming'},quizAttempts:{0:{correct:3,wrong:1}},trainingRecords:{w0q1:{attempts:3,correct:2,lastCorrect:true,lastAt:'2026-12-17'}},practice:{'4:Reto principal':{attempts:3,passed:false}},unknown:'remote'};
 const {value:m,conflicts}=ctx.dpMergeProgress(a,b);
 assert.equal(m.notes[0],'local');assert.equal(m.notes[1],'incoming');assert.ok(m.done[0]&&m.done[1]);
 assert.equal(m.extraJava['0:advanced'],'java extra');assert.equal(m.projectFiles['Other.java'],'incoming');
 assert.equal(m.quizAttempts[0].correct,3);assert.equal(m.trainingRecords.w0q1.lastCorrect,true);
 assert.equal(m.practice['4:Reto principal'].passed,true);assert.equal(m.unknown,'local');
 assert.ok(conflicts.includes('notes: 0'));assert.equal(ctx.dpMergeProgress(m,b).value.quizAttempts[0].correct,3);
 assert.throws(()=>ctx.dpValidateProgress(JSON.parse('{"notes":{"__proto__":"bad"}}')));
 assert.throws(()=>ctx.dpValidateProgress({trainingActive:{id:'x',mode:'practice',ids:['bad'],position:0,answers:{}}}));
});
test('SQL reference solutions execute on both real SQLite datasets',()=>{
 const {DatabaseSync}=require('node:sqlite');
 const ctx=load('practice.js'),tasks=vm.runInContext('dpTasks',ctx);
 const source=fs.readFileSync(path.join(root,'sql-runner.js'),'utf8');
 const fixtures=Array.from(source.matchAll(/db\.run\("([^"]+)"\)/g),m=>m[1]);
 assert.equal(tasks.length,10);assert.equal(fixtures.length,2);
 for(const variant of [false,true]){
  const db=new DatabaseSync(':memory:');
  try{
   db.exec(fixtures[0]);if(variant)db.exec(fixtures[1]);
   for(const t of tasks){const rows=db.prepare(t.reference).all();assert.ok(rows.length,t.title);}
   const open=tasks.find(t=>t.title.includes('brigadas con incidencias abiertas'));
   const rows=db.prepare(open.reference).all();
   assert.equal(Object.values(rows.find(r=>r.nombre==='Este'))[1],0);
   if(variant)assert.equal(Object.values(rows.find(r=>r.nombre==='Oeste'))[1],0);
  }finally{db.close();}
 }
});
test('advanced Java tasks retain the legacy key and provide independent cases',()=>{
 const html=fs.readFileSync(path.join(root,'app.js'),'utf8');
 const constants=html.slice(html.indexOf('const dpJavaCases='),html.indexOf('function dpLearningPanel'));
 const ctx=load('java-challenges.js');vm.runInContext(constants,ctx);
 for(let week=0;week<4;week++){
  const basic=ctx.dpJavaChallenge(week,false),advanced=ctx.dpJavaChallenge(week,true);
  assert.equal(basic.key,String(week));assert.equal(advanced.key,week+':advanced');
  assert.ok(advanced.cases.length>=4);assert.ok(advanced.solution.includes('public class Main'));
  assert.ok(!advanced.solution.includes('// Escribe tu solución aquí'));
 }
});
test('study extensions validate and merge without altering previous progress',()=>{
 const ctx=load('progress.js');
 const a={notes:{0:'code'},studyNotes:{0:'local'},bookmarks:{0:true},flashReview:{'0:0':{level:2,due:'2026-12-20'}}};
 const b={studyNotes:{0:'remote',1:'new'},bookmarks:{1:true},flashReview:{'0:0':{level:1,due:'2026-12-18'}}};
 const {value,conflicts}=ctx.dpMergeProgress(a,b);
 assert.equal(value.notes[0],'code');assert.equal(value.studyNotes[0],'local');assert.equal(value.studyNotes[1],'new');
 assert.ok(value.bookmarks[0]&&value.bookmarks[1]);assert.equal(value.flashReview['0:0'].due,'2026-12-18');assert.ok(conflicts.includes('studyNotes: 0'));
 assert.throws(()=>ctx.dpValidateProgress({studyNotes:{0:7}}));
 assert.throws(()=>ctx.dpValidateProgress({flashReview:{'0:0':{level:99,due:'2026-12-18'}}}));
});
test('flash review dates and streak cross calendar boundaries',()=>{
 const ctx=load('study.js');const s={studyDays:{'2026-12-31':true,'2027-01-01':true}};
 assert.equal(ctx.dpStreak(s,'2027-01-01'),2);assert.equal(ctx.dpStreak(s,'2027-01-02'),2);
 assert.equal(ctx.dpFlashRate(s,'0:0',true,'2026-12-31').due,'2027-01-01');
 assert.equal(ctx.dpFlashRate(s,'0:0',true,'2027-01-01').due,'2027-01-04');
 assert.equal(ctx.dpFlashRate(s,'0:0',false,'2027-01-04').level,0);
 assert.throws(()=>ctx.dpFlashRate(s,'bad',true));
});
test('the expanded learning manual covers all 57 existing chapters in order',()=>{
 const ctx=vm.createContext({window:{}});
 for(const name of ['curriculum.js','pedagogy.js'])vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),ctx);
 const {devpathCurriculum:old,devpathPedagogy:extra,devpathObjectives:goals}=ctx.window;
 assert.equal(extra.length,14);assert.equal(goals.length,14);assert.equal(extra.flat().length,57);
 for(let i=0;i<14;i++){
  assert.equal(extra[i].length,old[i].length);assert.ok(goals[i].length>50);
  for(const entry of extra[i]){assert.equal(entry.length,5);assert.ok(entry.every(v=>typeof v==='string'&&v.trim().length>20));assert.ok(entry[0].length>200);assert.ok(entry[1].length>100)}
 }
});
