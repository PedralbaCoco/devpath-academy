const dpTasks=[
{week:4,title:'Reto principal',prompt:'Consulta nombre y edad de bomberos activos mayores de 30, ordenados por edad descendente.',hints:['Identifica las columnas que necesitas y las dos condiciones que deben cumplirse.','Combina las condiciones con AND y ordena de mayor a menor.'],reference:'SELECT nombre,edad FROM bomberos WHERE activo=1 AND edad>30 ORDER BY edad DESC',ordered:true},
{week:4,title:'Valores desconocidos',prompt:'Devuelve los nombres de bomberos cuya edad no se conoce.',hints:['Un dato desconocido no equivale a cero.','Usa IS NULL.'],reference:'SELECT nombre FROM bomberos WHERE edad IS NULL'},
{week:4,title:'Personal activo por provincia',prompt:'Devuelve nombre y provincia de los bomberos activos de Zamora.',hints:['Necesitas dos condiciones simultáneas.','Compara provincia con una cadena de texto.'],reference:"SELECT nombre,provincia FROM bomberos WHERE activo=1 AND provincia='Zamora'"},
{week:5,title:'Reto principal',prompt:'Cuenta bomberos por provincia en la tabla bomberos.',hints:['Necesitas una fila por provincia.','Agrupa por provincia y cuenta filas.'],reference:'SELECT provincia,COUNT(*) FROM bomberos GROUP BY provincia'},
{week:5,title:'Brigadas sin incidencias',prompt:'Devuelve el nombre de cada brigada y su número de incidencias, incluyendo las que no tienen ninguna.',hints:['Conserva todas las brigadas.','LEFT JOIN y COUNT de la clave de incidencia.'],reference:'SELECT b.nombre,COUNT(i.id) FROM brigadas b LEFT JOIN incidencias i ON i.brigada_id=b.id GROUP BY b.id,b.nombre'},
{week:5,title:'Provincias con varios bomberos',prompt:'Devuelve provincia y número de bomberos de las provincias con al menos dos registros.',hints:['Filtra después de agrupar.','Usa HAVING con el recuento.'],reference:'SELECT provincia,COUNT(*) FROM bomberos GROUP BY provincia HAVING COUNT(*)>=2'}];
// Niveles nuevos al final para conservar el índice de los borradores existentes.
dpTasks.push(
 {week:4,title:'Aplicación · rango y orden',prompt:'Devuelve nombre y edad de bomberos con edad entre 30 y 45 inclusive, por edad ascendente y luego nombre ascendente.',hints:['BETWEEN incluye los límites.','Ordena por edad ASC, nombre ASC.'],reference:'SELECT nombre,edad FROM bomberos WHERE edad BETWEEN 30 AND 45 ORDER BY edad ASC,nombre ASC',ordered:true},
 {week:4,title:'Desafío · activos con edad desconocida o alta',prompt:'Devuelve nombre y edad de los bomberos activos de edad desconocida o al menos 40 años.',hints:['Agrupa la condición OR con paréntesis.','Usa IS NULL para la edad desconocida y >= 40 para la otra condición.'],reference:'SELECT nombre,edad FROM bomberos WHERE activo=1 AND (edad IS NULL OR edad>=40)'},
 {week:5,title:'Aplicación · media por provincia',prompt:'Devuelve provincia y media de edad de bomberos activos, agrupando solo los activos.',hints:['WHERE filtra antes de agrupar.','AVG ignora NULL.'],reference:'SELECT provincia,AVG(edad) FROM bomberos WHERE activo=1 GROUP BY provincia'},
 {week:5,title:'Desafío · brigadas con incidencias abiertas',prompt:'Devuelve nombre de cada brigada y número de incidencias ABIERTA, incluidas las brigadas con cero incidencias abiertas.',hints:['Conserva las brigadas con LEFT JOIN.','Coloca el filtro de estado en ON, no WHERE, y cuenta i.id.'],reference:"SELECT b.nombre,COUNT(i.id) FROM brigadas b LEFT JOIN incidencias i ON i.brigada_id=b.id AND i.estado='ABIERTA' GROUP BY b.id,b.nombre"}
);
let dpLastRun={},dpTestWorker=null,dpHintLevel=0,dpCheckGeneration=0,dpCancelQuery=null;
function dpCancelCheck(){dpCheckGeneration++;dpCancelQuery?.();}
function dpCurrentTask(){return dpTasks.filter(t=>t.week===selected)[Number(document.getElementById('dpTask')?.value||0)]}
function dpTaskPanel(){const tasks=dpTasks.filter(t=>t.week===selected);if(!tasks.length)return '';return '<label>Ejercicio <select id="dpTask" data-dp-change="dpSwitchTask">'+tasks.map((t,i)=>'<option value="'+i+'">'+esc(t.title)+'</option>').join('')+'</select></label><p id="dpPrompt">'+esc(tasks[0].prompt)+'</p><button data-dp-click="dpHint">Solicitar pista</button><p id="dpHint" role="status"></p><button data-dp-click="dpCheck">Comprobar solución</button><p id="dpCheck" role="status"></p>'}
function dpHint(){const t=dpCurrentTask();if(!t)return;document.getElementById('dpHint').textContent=t.hints[Math.min(dpHintLevel++,t.hints.length-1)]}
function dpSetCode(value){const e=document.getElementById('code');if(dpView){dpView.dispatch({changes:{from:0,to:dpView.state.doc.length,insert:value}})}else{e.value=value;e.dispatchEvent(new Event('input'))}}
function dpSwitchTask(){dpCancelCheck();const t=dpCurrentTask();dpHintLevel=0;document.getElementById('dpPrompt').textContent=t.prompt;document.getElementById('dpHint').textContent='';document.getElementById('dpCheck').textContent='';dpSetCode(Number(document.getElementById('dpTask').value)===0?(state.notes[selected]||''):(state.extraNotes?.[selected+':'+document.getElementById('dpTask').value]||''))}
function dpSaveCode(value){const i=Number(document.getElementById('dpTask')?.value||0);if(i){state.extraNotes??={};state.extraNotes[selected+':'+i]=value}else state.notes[selected]=value;save()}
function dpQuery(code,variant){return new Promise((resolve,reject)=>{
 if(typeof code!=='string'||code.length>100000){reject(Error('Consulta demasiado larga.'));return;}
 const w=new Worker('./sql-runner.js?v=3');dpTestWorker=w;
 const finish=(error,data)=>{clearTimeout(timer);w.terminate();if(dpTestWorker===w){dpTestWorker=null;dpCancelQuery=null}error?reject(error):resolve(data)};
 const timer=setTimeout(()=>finish(Error('Tiempo agotado')),20000);
 dpCancelQuery=()=>finish(Error('Comprobación cancelada'));
 w.onmessage=e=>finish(null,e.data);w.onerror=()=>finish(Error('No se pudo ejecutar SQLite'));
 w.postMessage({code,variant});
})}
function dpEqual(a,b,ordered){if(a.error||b.error||a.changes||a.results.length!==1||b.results.length!==1)return false;const x=a.results[0],y=b.results[0];if(x.columns.length!==y.columns.length||x.count!==y.count)return false;const rows=r=>{const v=r.values.map(row=>JSON.stringify(row));return ordered?v:v.sort()};return JSON.stringify(rows(x))===JSON.stringify(rows(y))}
async function dpCheck(){
 const t=dpCurrentTask(),out=document.getElementById('dpCheck'),code=document.getElementById('code').value;
 if(!t||!out)return;if(!code.trim()){out.textContent='Escribe una consulta primero.';return}
 dpCancelCheck();const generation=dpCheckGeneration;
 const valid=()=>generation===dpCheckGeneration&&out.isConnected&&dpCurrentTask()===t;
 const key=t.week+':'+t.title;state.practice??={};const p=state.practice[key]??={attempts:0,passed:false};p.attempts++;save();
 out.textContent='Comprobando con dos conjuntos de datos…';
 try{
  let ok=true;for(const variant of [false,true]){
   const actual=await dpQuery(code,variant);if(!valid())return;
   if(actual.error){out.textContent='Error: '+actual.error;return}
   const expected=await dpQuery(t.reference,variant);if(!valid())return;
   if(expected.error)throw Error('No se pudo comprobar la consulta de referencia.');
   if(!dpEqual(actual,expected,t.ordered))ok=false;
  }
  p.passed=p.passed||ok;p.lastDate=new Date().toISOString();recordStudy();
  out.textContent=ok?'✓ Superado: resultados correctos en ambos conjuntos de datos.':'Todavía no coincide con el resultado esperado. Revisa el enunciado o solicita una pista.';
 }catch(e){if(valid())out.textContent=e.message}
}
function dpPracticeStats(){const entries=Object.values(state.practice||{});return entries.filter(p=>p.passed).length+' retos SQL superados · '+entries.reduce((n,p)=>n+dpCounter(p.attempts),0)+' intentos'}
function dpFilesPanel(){return '<details><summary>Archivos del proyecto (guardado local)</summary><label>Nombre de archivo <input id="dpFileName" placeholder="Brigada.java"></label><button data-dp-click="dpFileOpen">Abrir o crear</button><select id="dpFileList" data-dp-change="selectFile"></select><textarea id="dpFileBody" spellcheck="false" placeholder="Contenido del archivo"></textarea><button data-dp-click="dpFileSave">Guardar archivo</button><button data-dp-click="dpFileDownload">Descargar archivo</button><button data-dp-click="dpExportFiles">Exportar todos (JSON)</button><p id="dpFileStatus"></p></details>'}
function dpFileList(){const el=document.getElementById('dpFileList');if(!el)return;el.replaceChildren(new Option('Seleccionar archivo',''));Object.keys(state.projectFiles||{}).sort().forEach(n=>el.add(new Option(n,n)))}
function dpFileOpen(){const n=document.getElementById('dpFileName').value.trim();if(!/^[a-zA-Z0-9_.-]{1,80}$/.test(n)||['__proto__','constructor','prototype'].includes(n)){document.getElementById('dpFileStatus').textContent='Nombre de archivo no válido.';return}document.getElementById('dpFileBody').value=state.projectFiles?.[n]||'';document.getElementById('dpFileStatus').textContent='Editando '+n}
function dpFileSave(){const n=document.getElementById('dpFileName').value.trim();if(!/^[a-zA-Z0-9_.-]{1,80}$/.test(n)||['__proto__','constructor','prototype'].includes(n)){document.getElementById('dpFileStatus').textContent='Nombre de archivo no válido.';return}state.projectFiles??={};state.projectFiles[n]=document.getElementById('dpFileBody').value;const saved=save();dpFileList();document.getElementById('dpFileStatus').textContent=saved?'Guardado: '+n:'No se pudo persistir. Descarga el archivo.'}
function dpFileDownload(){const n=document.getElementById('dpFileName').value.trim();if(!n)return;const url=URL.createObjectURL(new Blob([document.getElementById('dpFileBody').value],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}

function dpDiagnosis(){const rows=lessons.map((l,i)=>{const tasks=dpTasks.filter(t=>t.week===i),p=i<4?[state.javaPractice?.[i],state.javaPractice?.[i+':advanced']]:tasks.map(t=>state.practice?.[i+':'+t.title]),passed=p.filter(x=>x?.passed).length,attempts=p.reduce((n,x)=>n+dpCounter(x?.attempts),0),q=state.quizAttempts?.[i]||{};return {i,title:l[0],total:p.length,passed,attempts,wrong:dpCounter(q.wrong),correct:dpCounter(q.correct)}});return '<div class="card"><h2>Diagnóstico de aprendizaje</h2><p>Basado en tus intentos registrados, no en estimaciones de la IA.</p>'+rows.map(r=>'<p><strong>'+esc(r.title)+'</strong><br>'+ (r.total?r.passed+'/'+r.total+' retos verificados · '+r.attempts+' intentos':'Sin evaluación práctica automática')+' · '+r.correct+' aciertos y '+r.wrong+' errores registrados en cuestionarios. '+(r.wrong>r.correct?'Repaso recomendado.':r.total&&r.attempts&&r.passed<r.total?'Practica los retos pendientes.':'')+' <button data-dp-click="openLesson:'+r.i+'">Estudiar</button></p>').join('')+'<button data-dp-click="dpReviewTutor">Preparar repaso con IA</button></div>'}
function dpReviewTutor(){if(busyTutor)return;contextTutor='Diagnóstico local: '+JSON.stringify({quiz:state.quizAttempts||{},practice:state.practice||{}}).slice(0,2000);persistTutor();go('Tutor IA');document.getElementById('ask').value='Prepara un repaso personalizado basado en mis errores registrados. Distingue falta de datos de falta de dominio. Haz preguntas de una en una.'}
function dpExportFiles(){const files=state.projectFiles||{};const url=URL.createObjectURL(new Blob([JSON.stringify(files,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='devpath-proyecto.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
