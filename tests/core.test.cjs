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
