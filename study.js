/* DevPath study workspace. All personal content is local and rendered as text. */
const DP_FLASH_INTERVALS=[0,1,3,7,14,30];
const dpDay=(d=new Date())=>d.toLocaleDateString('sv-SE');
function dpShiftDay(date,days){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+days);return dpDay(d)}
function dpFlashCards(){return lessons.flatMap((l,i)=>[
 {id:i+':0',week:i,question:l[4],answer:l[5][l[6]]+' — '+l[1]},
 {id:i+':1',week:i,question:'Resume: '+l[0],answer:detailedTheory[i][0]}
])}
function dpFlashDue(s,today=dpDay()){return dpFlashCards().filter(c=>!s.flashReview?.[c.id]||s.flashReview[c.id].due<=today)}
function dpFlashRate(s,id,known,today=dpDay()){
 if(!/^(?:[0-9]|1[0-3]):[01]$/.test(id))throw Error('Tarjeta inválida');
 s.flashReview??={};const before=s.flashReview[id];
 const level=known?Math.min(DP_FLASH_INTERVALS.length-1,(before?.level||0)+1):0;
 return s.flashReview[id]={level,due:dpShiftDay(today,DP_FLASH_INTERVALS[level])};
}
function dpStreak(s,today=dpDay()){let day=today,count=0;if(!s.studyDays?.[day])day=dpShiftDay(day,-1);while(s.studyDays?.[day]&&count<3660){count++;day=dpShiftDay(day,-1)}return count}
function dpCount(s){return Object.values(s||{}).filter(v=>v===true||v?.passed===true).length}
const dpNormalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function dpSearchTopics(query){
 const words=dpNormalize(query.trim()).split(/\s+/).filter(Boolean);
 if(!words.length)return [];
 const results=[];
 lessons.forEach((l,i)=>{
  const chapters=window.devpathCurriculum?.[i]||[];
  const items=[[l[0],l[1],l[3]],...chapters];
  items.forEach(([title,body,example],j)=>{const extra=j>0?window.devpathPedagogy?.[i]?.[j-1]:null;const all=dpNormalize(title+' '+body+' '+example+' '+(extra?.join(' ')||''));if(words.every(w=>all.includes(w)))results.push({i,j:j-1,title,body})});
 });
 return results.slice(0,40);
}
function dpElement(tag,attrs={},text=''){const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='class')e.className=v;else e.setAttribute(k,v)}if(text)e.textContent=text;return e}
function dpButton(text,fn,cls=''){const e=dpElement('button',{type:'button',class:cls},text);e.addEventListener('click',fn);return e}
function dpSection(title,cls=''){const e=dpElement('section',{class:'card '+cls});e.append(dpElement('h2',{},title));return e}
function dpTopicSelect(id,week){const select=dpElement('select',{id,'aria-label':'Tema de estudio'});lessons.forEach((l,i)=>select.append(dpElement('option',{value:i},(i+1)+'. '+l[0])));select.value=String(week);return select}
let dpStudyTab='Biblioteca',dpStudyWeek=null,dpFlashId=null,dpFlashShown=false;
function dpOpenStudy(tab='Biblioteca',week=null){dpStudyTab=tab;dpStudyWeek=week;dpFlashId=null;dpFlashShown=false;go('Estudio')}
function dpNoteBox(week){
 const section=dpSection('Mis apuntes');const label=dpElement('label',{for:'dpStudyNote'},'Apuntes de esta lección');const input=dpElement('textarea',{id:'dpStudyNote',maxlength:'12000',placeholder:'Escribe con tus propias palabras qué has aprendido…'});input.value=state.studyNotes?.[week]||'';
 const status=dpElement('p',{class:'muted','role':'status'},'Se guardan en tu dispositivo y se incluyen al exportar el progreso.');
 input.addEventListener('input',()=>{state.studyNotes??={};state.studyNotes[week]=input.value;status.textContent=save()?'Apuntes guardados.':'No se pudieron guardar. Exporta el progreso.'});
 const buttons=dpElement('div',{class:'actions'});buttons.append(dpButton('Exportar apuntes',()=>dpDownload(input.value,'devpath-apuntes-semana-'+(week+1)+'.txt','text/plain')),dpButton('Abrir lección',()=>openLesson(week)));
 section.append(label,input,status,buttons);return section
}
function dpCalendar(){
 const section=dpSection('Actividad · últimos 28 días');const today=dpDay();const grid=dpElement('div',{class:'dp-calendar','aria-label':'Calendario de actividad de los últimos 28 días'});
 for(let i=27;i>=0;i--){const day=dpShiftDay(today,-i),active=state.studyDays?.[day]===true;const label=day+' · '+(active?'Estudiado':'Sin actividad');grid.append(dpElement('span',{class:active?'studied':'',title:label,'aria-label':label},day.slice(-2)))}
 section.append(dpElement('p',{class:'muted'},dpCount(state.studyDays)+' días registrados · '+dpStreak(state)+' días de racha'),grid);return section
}
function dpStudyRender(){
 const a=document.getElementById('app');a.replaceChildren(dpElement('p',{class:'tag'},'TU ESPACIO DE APRENDIZAJE'),dpElement('h1',{},'Estudio'));
 const tabs=dpElement('div',{class:'dp-segment','aria-label':'Herramientas de estudio'});
 ['Biblioteca','Apuntes','Tarjetas','Calendario'].forEach(t=>{const b=dpButton(t,()=>{dpStudyTab=t;dpFlashId=null;dpFlashShown=false;dpStudyRender()},dpStudyTab===t?'primary':'');b.setAttribute('aria-pressed',String(dpStudyTab===t));tabs.append(b)});a.append(tabs);
 if(dpStudyTab==='Biblioteca'){
  const section=dpSection('Buscar conceptos');
  const label=dpElement('label',{for:'dpTopicSearch'},'Busca en las 14 semanas y sus ejemplos');const input=dpElement('input',{id:'dpTopicSearch',type:'search',placeholder:'Ej. HashMap, JOIN, REST…',maxlength:'100'});
  const results=dpElement('div',{class:'dp-search-results','aria-live':'polite'});
  function show(){results.replaceChildren();if(!input.value.trim()){results.append(dpElement('p',{class:'muted'},'Escribe un concepto para localizarlo en el manual.'));return}const matches=dpSearchTopics(input.value);if(!matches.length)results.append(dpElement('p',{class:'muted'},'No se encontraron conceptos. Prueba otro término.'));for(const m of matches){const button=dpButton('Semana '+(m.i+1)+' · '+m.title,()=>{openLesson(m.i);if(m.j>=0)document.querySelector('#dp-theory article:nth-of-type('+(m.j+1)+')')?.scrollIntoView({block:'start'})},'dp-result');results.append(button,dpElement('p',{class:'muted'},m.body.slice(0,180)))}}
  input.addEventListener('input',show);show();section.append(label,input,results);a.append(section);
  const saved=dpSection('Lecciones guardadas');let has=false;lessons.forEach((l,i)=>{if(state.bookmarks?.[i]){has=true;saved.append(dpButton(l[0],()=>openLesson(i),'dp-result'))}});if(!has)saved.append(dpElement('p',{class:'muted'},'Guarda tus lecciones favoritas desde el manual.'));a.append(saved);
  const reference=dpSection('Biblioteca de referencia');for(const [name,start,end] of [['Java',0,4],['SQL',4,6],['Backend y proyectos',6,14]]){const details=dpElement('details');details.append(dpElement('summary',{},name));for(let i=start;i<end;i++){const article=dpElement('article',{class:'dp-ref'});article.append(dpElement('h3',{},lessons[i][0]),dpElement('p',{},detailedTheory[i][0]));const pre=dpElement('div');pre.innerHTML=dpCodeBlock(lessons[i][3],i===4||i===5?'sql':'java');article.append(pre,dpButton('Estudiar tema',()=>openLesson(i)));details.append(article)}reference.append(details)}a.append(reference);
 }else if(dpStudyTab==='Apuntes'){
  const week=dpStudyWeek??state.lastLesson??0;const section=dpSection('Cuaderno de estudio');const select=dpTopicSelect('dpStudyWeek',week);select.addEventListener('change',()=>{dpStudyWeek=Number(select.value);dpStudyRender()});section.append(select);a.append(section,dpNoteBox(week));
 }else if(dpStudyTab==='Tarjetas'){
  const due=dpFlashDue(state);const section=dpSection('Memoria activa','dp-flash');const c=due.find(x=>x.id===dpFlashId)||due[0];section.append(dpElement('p',{class:'tag'},due.length+' de 28 pendientes'));
  if(!c){section.append(dpElement('h3',{},'Repaso al día'),dpElement('p',{},'Vuelve cuando toque el siguiente repaso.'));}else{
   dpFlashId=c.id;section.append(dpElement('p',{class:'muted'},lessons[c.week][0]),dpElement('h3',{},c.question));
   if(dpFlashShown){section.append(dpElement('p',{class:'dp-flash-answer'},c.answer));const actions=dpElement('div',{class:'actions'});for(const [label,known] of [['Necesito repasar',false],['Lo sabía',true]])actions.append(dpButton(label,()=>{dpFlashRate(state,c.id,known);recordStudy();const next=dpFlashDue(state).filter(x=>x.id!==c.id);dpFlashId=next[0]?.id||null;dpFlashShown=false;dpStudyRender()},known?'primary':''));section.append(actions)}else section.append(dpButton('Mostrar respuesta',()=>{dpFlashShown=true;dpStudyRender()},'primary'));
   section.append(dpButton('Abrir lección',()=>openLesson(c.week)))
  }a.append(section);
 }else a.append(dpCalendar(),dpElement('div',{class:'card muted'},'Los días se registran al estudiar una lección o repasar tarjetas. No se inventan rachas ni resultados.'));
}
function dpHomeDecorate(a){
 const hero=a.querySelector('.hero');if(!hero)return;
 const next=Number.isInteger(state.lastLesson)&&state.lastLesson>=0&&state.lastLesson<lessons.length?state.lastLesson:lessons.findIndex((_,i)=>!state.done[i]);
 const week=next<0?0:next;const n=dpCount(state.done);const due=dpFlashDue(state).length;
 hero.innerHTML='<div class="dp-hero-content"><p class="tag">TU RUTA PERSONAL</p><h1>Hola, David.</h1><p>Aprende, practica y domina el desarrollo backend, paso a paso.</p><div class="dp-next"><span class="tag">SIGUIENTE LECCIÓN</span><h2>'+esc(lessons[week][0])+'</h2><p class="muted">Semana '+(week+1)+' de 14</p><button class="primary" data-dp-click="openLesson:'+week+'">Continuar estudiando</button></div></div><div class="dp-hero-art" aria-hidden="true"><div class="dp-orbit"></div><div class="dp-terminal"><span class="dp-terminal-top">DevPath / Main.java</span><pre><span class="syn-keyword">public class</span> Developer {\n  <span class="syn-type">String</span> goal = <span class="syn-string">"Aprender"</span>;\n  <span class="syn-keyword">void</span> grow() {\n    practice();\n  }\n}</pre></div></div>';
 const grid=a.querySelector('.grid');const metrics=dpElement('div',{class:'dp-metrics'});for(const [label,value] of [['Itinerario',n+'/14 semanas'],['Racha',dpStreak(state)+' días'],['Tarjetas pendientes',due+''],['Retos superados',String(dpCount(state.practice)+dpCount(state.javaPractice))]]){const card=dpElement('div',{class:'card dp-metric'});card.append(dpElement('span',{class:'muted'},label),dpElement('strong',{},value));metrics.append(card)}hero.after(metrics);
 // Retain original learning features; restructure the first two static cards.
 const original=grid?.children;if(original?.length>=3){original[0].remove();original[0].classList.add('dp-secondary');original[1].classList.add('dp-secondary')}
 const plan=dpSection('Tu sesión de hoy','dp-daily');const items=[['01','Estudia la semana '+(week+1),()=>openLesson(week)],['02','Practica cuatro preguntas',()=>dpStartTraining('practice',week)],['03','Repasa '+due+' tarjetas',()=>dpOpenStudy('Tarjetas')]];
 for(const [number,label,fn] of items){const b=dpButton(number+'  '+label,fn,'dp-result');plan.append(b)}metrics.after(plan);
}
function dpLessonDecorate(a){
 const cards=Array.from(a.children).filter(e=>e.classList.contains('card'));if(cards.length<3)return;
 cards[0].id='dp-theory';cards[1].id='dp-practice';cards[2].id='dp-quiz';
 const toolbar=dpElement('div',{class:'dp-lesson-bar'});for(const [text,el] of [['Teoría',cards[0]],['Práctica',cards[1]],['Evaluación',cards[2]]])toolbar.append(dpButton(text,()=>el.scrollIntoView({block:'start'})));
 const bookmark=dpButton(state.bookmarks?.[selected]?'✓ Guardada':'Guardar lección',()=>{state.bookmarks??={};state.bookmarks[selected]=!state.bookmarks[selected];save();bookmark.textContent=state.bookmarks[selected]?'✓ Guardada':'Guardar lección';bookmark.setAttribute('aria-pressed',String(state.bookmarks[selected]))});bookmark.setAttribute('aria-pressed',String(!!state.bookmarks?.[selected]));toolbar.append(bookmark,dpButton('Apuntes',()=>dpOpenStudy('Apuntes',selected)));
 cards[0].before(toolbar);
 const outline=dpElement('details',{class:'dp-outline'});outline.append(dpElement('summary',{},'Índice de contenidos'));for(const article of cards[0].querySelectorAll('article')){const h=article.querySelector('h3');if(h)outline.append(dpButton(h.textContent,()=>article.scrollIntoView({block:'start'}),'dp-result'))}cards[0].querySelector('h2')?.after(outline);
 for(const pre of cards[0].querySelectorAll('pre.syntax-code')){const top=dpElement('div',{class:'dp-code-top'});top.append(dpElement('span',{},selected===4||selected===5?'SQL':selected>=11?'Ejemplo':'Java'),dpButton('Copiar',async()=>{try{await navigator.clipboard.writeText(pre.textContent);top.lastChild.textContent='Copiado'}catch{top.lastChild.textContent='Selecciona el código'}}));pre.before(top)}
}
function dpAfterRender(){
 const a=document.getElementById('app'),nav=document.getElementById('nav');
 const theme=nav.lastElementChild;if(theme){theme.remove();const old=document.getElementById('dpTheme');if(old)old.remove();theme.id='dpTheme';theme.title='Cambiar tema';document.querySelector('header').append(theme);theme.addEventListener('click',toggleDark)}
 const study=dpButton('Estudio',()=>dpOpenStudy());study.classList.add('dp-study-nav');study.insertAdjacentHTML('afterbegin','<span aria-hidden="true" class="dp-study-icon">▤</span>');if(page==='Estudio'){study.classList.add('active');study.setAttribute('aria-current','page')}nav.insertBefore(study,nav.children[4]||null);
 if(page==='Lección'){const route=nav.querySelector('[data-dp-click="go:Ruta"]');route?.classList.add('active');route?.setAttribute('aria-current','page');dpLessonDecorate(a)}
 if(page==='Inicio')dpHomeDecorate(a);
 if(page==='Estudio')dpStudyRender();
 if(page==='Progreso')a.append(dpCalendar());
 if(page==='Ruta'){const cards=a.querySelectorAll('.grid>.card');cards.forEach((c,i)=>{c.classList.add('dp-route-card');if(state.done[i])c.classList.add('dp-route-done')})}
}
