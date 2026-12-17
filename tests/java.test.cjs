const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const vm=require('node:vm');
const {spawnSync}=require('node:child_process');
test('the four new Java reference programs pass every documented case',()=>{
 const root=path.join(__dirname,'..'),ctx=vm.createContext({});
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 vm.runInContext(fs.readFileSync(path.join(root,'java-challenges.js'),'utf8'),ctx);
 vm.runInContext(html.slice(html.indexOf('const dpJavaCases='),html.indexOf('function dpLearningPanel')),ctx);
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'devpath-java-'));
 try{
  for(let week=0;week<4;week++){
   const task=ctx.dpJavaChallenge(week,true),source=path.join(dir,'Main.java');
   fs.writeFileSync(source,task.solution);
   for(const [input,expected] of task.cases){
    const p=spawnSync('java',[source],{input:input+'\n',encoding:'utf8',timeout:15000});
    assert.equal(p.status,0,p.error?.message||p.stderr);
    assert.equal(p.stdout.trim(),expected,task.title+': '+input);
   }
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
