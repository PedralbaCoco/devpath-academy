// Cada versión debe enumerar exactamente las URLs utilizadas por index.html.
const CACHE='devpath-academy-security-v8';
const ASSETS=['./','./index.html','./manifest.json','./icon.png','./progress.js','./app.js','./study.js','./academy.css','./actions.js','./curriculum.js','./pedagogy.js','./syntax.js','./training.js','./java-challenges.js','./editor.js?v=studio2','./runner.js?v=3','./practice.js?v=5','./sql-runner.js','./sql-runner.js?v=3','./java-worker.js?v=secure1'];
const urls=new Set(ASSETS.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>(key==='devpath-v4'||key.startsWith('devpath-academy-security-'))&&key!==CACHE).map(key=>caches.delete(key))))));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
  if(request.mode==='navigate'){
    // Mantiene HTML y scripts de la misma versión durante toda la sesión.
    event.respondWith(caches.open(CACHE).then(cache=>cache.match('./index.html')).then(result=>result||fetch(request)));
  }else if(urls.has(request.url)){
    event.respondWith(caches.open(CACHE).then(cache=>cache.match(request)).then(result=>result||fetch(request)));
  }
});
