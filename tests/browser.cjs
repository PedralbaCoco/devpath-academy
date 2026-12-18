const {chromium,webkit}=require('playwright');
const engine=process.env.BROWSER==='webkit'?webkit:chromium;
const assert=require('node:assert/strict');
(async()=>{
 const browser=await engine.launch({headless:true,...(engine===chromium?{args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})}:{})});
 try{
 const context=await browser.newContext({viewport:{width:375,height:667},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const page=await context.newPage();page.setDefaultTimeout(15000);const errors=[], external=[];
 page.on('pageerror', e=>errors.push(e.message));
 page.on('request', r=>{if(!r.url().startsWith('http://127.0.0.1:8765'))external.push(r.url())});
 await page.goto('http://127.0.0.1:8765/');
 // Regression: the bottom navigation must stay at the viewport bottom and
 // outside main, including iPhone portrait sizes and tutor mode.
 async function assertMobileShell(label){
  const g=await page.evaluate(()=>{
   const n=document.querySelector('#nav'),m=document.querySelector('main');
   const nr=n.getBoundingClientRect(),mr=m.getBoundingClientRect();
   return {position:getComputedStyle(n).position,sibling:n.parentElement===document.body,navTop:nr.top,navBottom:nr.bottom,mainBottom:mr.bottom,viewport:innerHeight,height:nr.height,
   navWidth:nr.width,viewportWidth:innerWidth};
  });
  assert.equal(g.position,'static',label+' nav must be in normal flow');
  assert.equal(g.sibling,true,label+' nav must be outside scrolling main');
  assert.ok(Math.abs(g.navBottom-g.viewport)<=2,label+' nav not at bottom: '+JSON.stringify(g));
  assert.ok(g.mainBottom<=g.navTop+1,label+' nav overlaps content: '+JSON.stringify(g));
  assert.ok(g.height>=54&&g.height<=120,label+' nav height: '+JSON.stringify(g));
  assert.ok(Math.abs(g.navWidth-g.viewportWidth)<=2,label+' nav width');
 }
 await assertMobileShell('375px home');
 for(const size of [{width:440,height:956},{width:320,height:568},{width:667,height:375}]){
  await page.setViewportSize(size);
  await assertMobileShell(size.width+'px home');
  await page.evaluate(()=>go('Tutor IA'));
  await assertMobileShell(size.width+'px tutor');
  await page.evaluate(()=>go('Inicio'));
 }
 await page.setViewportSize({width:375,height:667});
 await assertMobileShell('restored portrait');

 await page.evaluate(()=>localStorage.setItem('devpath-tutor-token','test-token-memory-only'));
 await page.evaluate(()=>localStorage.setItem('devpath-v1',JSON.stringify({done:{0:true},notes:{0:'Mi código Java',4:'SELECT 1'},quiz:{0:1},lastLesson:0,extraNotes:{'4:1':'SELECT 2'},future:42})));
 await page.reload();await page.getByText('1/14 semanas').waitFor();
 assert.equal(await page.evaluate(()=>localStorage.getItem('devpath-tutor-token')),null);
 assert.equal(await page.evaluate(()=>tokenTutor==='test-token-memory-only'),true);
 await page.getByRole('button',{name:'Continuar estudiando'}).click();
 assert.equal(await page.locator('#code').inputValue(),'Mi código Java');
 assert.equal(await page.locator('.dp-teach-chapter').count(),5);
 assert.equal(await page.locator('.dp-teach-check').count(),5);
 assert.ok(await page.getByText('Tu primer programa completo',{exact:true}).isVisible());
 const firstAnswer=page.locator('.dp-teach-answer').first();
 assert.equal(await firstAnswer.evaluate(e=>e.open),false);
 await firstAnswer.locator('summary').click();
 assert.equal(await firstAnswer.evaluate(e=>e.open),true);
 assert.ok(await firstAnswer.locator('p').isVisible());
 await firstAnswer.locator('summary').click();
 await page.evaluate(()=>document.querySelector('main').scrollTop=0);
 const example=page.locator('pre.syntax-code').first();
 assert.equal(await example.locator('.syn-type').first().textContent(),'int');
 assert.equal(await example.locator('.syn-number').first().textContent(),'35');
 assert.equal(await example.locator('.syn-string').first().textContent(),'"David"');
 assert.ok(await example.locator('.syn-type').first().evaluate(el=>getComputedStyle(el).color!==getComputedStyle(el.parentElement).color));
 await page.locator('#code').fill('public class Main {}');
 await page.locator('summary').filter({hasText:'Retos Java independientes'}).click();
 await page.locator('#dpExtraCode').fill('Fundamentos guardado');
 await page.locator('#dpJavaLevel').selectOption('advanced');
 await page.locator('#dpExtraCode').fill('Desafío guardado');
 await page.locator('#dpJavaLevel').selectOption('basic');
 assert.equal(await page.locator('#dpExtraCode').inputValue(),'Fundamentos guardado');
 for(let w=0;w<14;w++){
  await page.evaluate(w=>openLesson(w),w);
  assert.equal(await page.locator('.dp-teach-chapter').count(),w===0?5:4);
  assert.equal(await page.locator('.dp-teach-check').count(),w===0?5:4);
  assert.ok(await page.evaluate(()=>document.querySelector('main').scrollWidth<=document.querySelector('main').clientWidth+1),'manual overflow week '+w);
 }
 await page.evaluate(()=>openLesson(4));
 assert.equal(await page.locator('#code').inputValue(),'SELECT 1');
 assert.equal(await page.locator('pre.syntax-code .syn-keyword').first().textContent(),'CREATE');
 await page.locator('#dpTask').selectOption('1');assert.equal(await page.locator('#code').inputValue(),'SELECT 2');
 await page.locator('#code').fill('SELECT nombre FROM bomberos WHERE edad IS NULL');
 await page.locator('#dpTask').selectOption('0');assert.equal(await page.locator('#code').inputValue(),'SELECT 1');
 assert.equal(await page.locator('#dpTask option').count(),5);
 await page.evaluate(()=>dpStartTraining('practice',0));
 await page.locator('input[name=trainingAnswer][value="0"]').check();
 await page.getByRole('button',{name:'Confirmar respuesta'}).click();
 assert.ok((await page.locator('#trainingFeedback').textContent()).includes('Correcto'));
 await page.getByRole('button',{name:'Siguiente pregunta'}).click();
 assert.ok(await page.getByText('Pregunta 2 de 4',{exact:false}).isVisible());
 await page.reload();await page.evaluate(()=>go('Entrenamiento'));
 assert.ok(await page.getByText('Pregunta 2 de 4',{exact:false}).isVisible());
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('devpath-v1')).trainingRecords.w0q1.attempts),1);
 for(const p of ['Inicio','Ruta','Tutor IA','Retos','Progreso']){
 await page.evaluate(p=>go(p),p);
 assert.ok(await page.locator('#app').textContent());
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p+' horizontal overflow');
 await assertMobileShell(p);
 }
 await page.getByRole('button',{name:'Estudio',exact:true}).click();
 await page.locator('#dpTopicSearch').fill('HashMap');
 assert.ok(await page.locator('.dp-search-results .dp-result').count()>0);
 await page.getByRole('button',{name:'Apuntes',exact:true}).click();
 await page.locator('#dpStudyWeek').selectOption('0');
 await page.locator('#dpStudyNote').fill('<img src=x onerror=alert(1)> Mi apunte');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('devpath-v1')).studyNotes[0]),'<img src=x onerror=alert(1)> Mi apunte');
 await page.getByRole('button',{name:'Tarjetas',exact:true}).click();
 await page.getByRole('button',{name:'Mostrar respuesta'}).click();
 await page.getByRole('button',{name:'Lo sabía',exact:true}).click();
 assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('devpath-v1')).flashReview['0:0'].level===1));
 await page.getByRole('button',{name:'Calendario',exact:true}).click();
 assert.equal(await page.locator('.dp-calendar span').count(),28);
 await page.evaluate(()=>openLesson(0));
 await page.getByRole('button',{name:'Guardar lección',exact:true}).click();
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('devpath-v1')).bookmarks[0]),true);
 await page.getByRole('button',{name:'Estudio',exact:true}).click();
 await page.getByRole('button',{name:'Biblioteca',exact:true}).click();
 assert.ok(await page.getByRole('button',{name:'Java: variables y operadores',exact:true}).isVisible());
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'study overflow');
 await page.evaluate(()=>go('Progreso'));
 const beforeInvalid=await page.evaluate(()=>localStorage.getItem('devpath-v1'));
 page.once('dialog',dialog=>{assert.match(dialog.message(),/no válido/);return dialog.accept()});
 await page.locator('#import').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({done:{},notes:{},quiz:{},practice:{x:{attempts:'<b>inert marker</b>'}}}))});
 await page.waitForFunction(()=>document.getElementById('import').value==='');
 assert.equal(await page.evaluate(()=>localStorage.getItem('devpath-v1')),beforeInvalid);
 page.once('dialog',dialog=>dialog.accept());
 await page.locator('#mergeImport').setInputFiles({name:'progreso.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({done:{1:true},notes:{0:'conflicting',1:'nuevo'},quiz:{1:0}}))});
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('devpath-v1')).done[1]===true);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('devpath-v1')).notes[0]),'public class Main {}');
 if(engine===chromium){
  await page.evaluate(()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Service worker not ready')),15000))]));
  await page.reload();await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
  await context.setOffline(true);
 }
 await page.reload();
 await page.evaluate(()=>openLesson(0));assert.equal(await page.locator('#code').inputValue(),'public class Main {}');
 assert.equal(await page.locator('pre.syntax-code .syn-type').first().textContent(),'int');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('devpath-v1')).future),42);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('devpath-v1')).extraJava['0:advanced']),'Desafío guardado');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('devpath-v1')).trainingActive.position),1);
 await page.evaluate(()=>go('Entrenamiento'));
 assert.ok(await page.getByText('Pregunta 2 de 4',{exact:false}).isVisible());
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('devpath-v1')).extraNotes['4:1']),'SELECT nombre FROM bomberos WHERE edad IS NULL');
 await page.evaluate(()=>dpOpenStudy('Apuntes',0));
 assert.equal(await page.locator('#dpStudyNote').inputValue(),'<img src=x onerror=alert(1)> Mi apunte');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 assert.equal(await page.locator('[onclick],[oninput],[onchange]').count(),0);
 console.log('PASS '+(process.env.BROWSER||'chromium')+' mobile navigation, saved progress, SQL task isolation, '+(engine===chromium?'offline':'online')+' reload, no automatic third-party requests, no page errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
setTimeout(()=>{console.error('Browser smoke test timed out');process.exit(1)},120000).unref();
