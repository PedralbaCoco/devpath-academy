const {chromium,webkit}=require('playwright');
const engine=process.env.BROWSER==='webkit'?webkit:chromium;
const assert=require('node:assert/strict');
(async()=>{
 const browser=await engine.launch({headless:true,...(engine===chromium?{args:['--no-sandbox']}:{})});
 try{
 const context=await browser.newContext({viewport:{width:375,height:667},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const page=await context.newPage();page.setDefaultTimeout(15000);const errors=[], external=[];
 page.on('pageerror', e=>errors.push(e.message));
 page.on('request', r=>{if(!r.url().startsWith('http://127.0.0.1:8765'))external.push(r.url())});
 await page.goto('http://127.0.0.1:8765/');
 await page.evaluate(()=>localStorage.setItem('devpath-v1',JSON.stringify({done:{0:true},notes:{0:'Mi código Java',4:'SELECT 1'},quiz:{0:1},lastLesson:0,extraNotes:{'4:1':'SELECT 2'},future:42})));
 await page.reload();await page.getByText('1/14 semanas').waitFor();
 await page.getByRole('button',{name:'Continuar estudiando'}).click();
 assert.equal(await page.locator('#code').inputValue(),'Mi código Java');
 const example=page.locator('pre.syntax-code').first();
 assert.equal(await example.locator('.syn-type').first().textContent(),'int');
 assert.equal(await example.locator('.syn-number').first().textContent(),'35');
 assert.equal(await example.locator('.syn-string').first().textContent(),'"David"');
 assert.ok(await example.locator('.syn-type').first().evaluate(el=>getComputedStyle(el).color!==getComputedStyle(el.parentElement).color));
 await page.locator('#code').fill('public class Main {}');
 await page.evaluate(()=>openLesson(4));
 assert.equal(await page.locator('#code').inputValue(),'SELECT 1');
 assert.equal(await page.locator('pre.syntax-code .syn-keyword').first().textContent(),'CREATE');
 await page.locator('#dpTask').selectOption('1');assert.equal(await page.locator('#code').inputValue(),'SELECT 2');
 await page.locator('#code').fill('SELECT nombre FROM bomberos WHERE edad IS NULL');
 await page.locator('#dpTask').selectOption('0');assert.equal(await page.locator('#code').inputValue(),'SELECT 1');
 for(const p of ['Inicio','Ruta','Tutor IA','Retos','Progreso']){
 await page.evaluate(p=>go(p),p);
 assert.ok(await page.locator('#app').textContent());
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p+' horizontal overflow');
 }
 if(engine===chromium){
  await page.evaluate(()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Service worker not ready')),15000))]));
  await page.reload();await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
  await context.setOffline(true);
 }
 await page.reload();
 await page.evaluate(()=>openLesson(0));assert.equal(await page.locator('#code').inputValue(),'public class Main {}');
 assert.equal(await page.locator('pre.syntax-code .syn-type').first().textContent(),'int');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('devpath-v1')).future),42);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('devpath-v1')).extraNotes['4:1']),'SELECT nombre FROM bomberos WHERE edad IS NULL');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('PASS '+(process.env.BROWSER||'chromium')+' mobile navigation, saved progress, SQL task isolation, '+(engine===chromium?'offline':'online')+' reload, no automatic third-party requests, no page errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
setTimeout(()=>{console.error('Browser smoke test timed out');process.exit(1)},90000).unref();
