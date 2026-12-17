/* Banco original y versionado. Los IDs no dependen del orden de las respuestas. */
// Cada bloque corresponde a una semana: fundamentos, lectura, aplicación y desafío.
const dpQuestionRows=[
[
['¿Qué tipo guarda un número entero de 64 bits?',['long','int','float','boolean'],0,'long admite enteros de 64 bits; int usa 32 bits.'],
['¿Qué imprime este código?',['3','3.5','4','7'],0,'La división de dos int trunca la parte decimal.','int resultado = 7 / 2;\nSystem.out.println(resultado);'],
['¿Qué expresión comprueba que edad es par?',['edad % 2 == 0','edad / 2 == 0','edad % 2 == 1','edad * 2 == 0'],0,'El resto de dividir un entero par entre dos es cero, también para los negativos.'],
['¿Qué imprime?',['false','true','Error de compilación','null'],0,'equals compara el contenido; Java distingue mayúsculas y minúsculas.','String a = "Java";\nSystem.out.println(a.equals("java"));']
],
[
['¿Cuál es el primer índice de un array Java?',['1','0','-1','Depende del tipo'],1,'Los arrays comienzan en cero.'],
['¿Qué devuelve el método?',['6','3','2','Error'],0,'El foreach recorre todos los elementos y acumula su suma.','static int total(int[] a) {\n int s = 0;\n for (int n : a) s += n;\n return s;\n}\n// total(new int[]{1,2,3})'],
['¿Cómo accedes al último elemento de un array no vacío a?',['a[a.length]','a[a.length - 1]','a[-1]','a.last()'],1,'El último índice válido es length - 1.'],
['¿Qué conviene hacer antes de calcular la media de int[] a?',['Ordenarlo','Cambiar los valores a cero','Comprobar que no esté vacío y dividir en double','Dividir siempre por 10'],2,'Comprobar el tamaño evita división por cero; convertir a double evita truncamiento.']
],
[
['¿Qué propósito tiene private?',['Permitir acceso desde cualquier clase','Proteger el acceso directo a un miembro','Crear una instancia','Eliminar un atributo'],1,'private restringe el acceso directo, facilitando encapsular invariantes.'],
['¿Qué distingue un constructor de un método típico?',['Tiene el nombre de la clase y no declara retorno','Siempre devuelve void','Siempre es static','Solo acepta String'],0,'El constructor inicializa una instancia y no escribe un tipo de retorno.'],
['¿Por qué usar un método para cambiar la edad?',['Para que siempre sea negativa','Para evitar usar objetos','Para validar antes de modificar el estado','Porque Java no tiene atributos'],2,'El método puede proteger las reglas, por ejemplo rechazar edades negativas.'],
['¿Qué diseño representa mejor una brigada con varios miembros?',['Brigada extends Bombero','Una clase por cada miembro','Un campo String con todas las edades','Brigada contiene List<Bombero>'],3,'Composición: una brigada tiene miembros, no es un bombero.']
],
[
['¿Qué colección elimina duplicados?',['List','Set','ArrayList','String'],1,'Set representa elementos únicos según igualdad.'],
['¿Qué resultado tiene size()?',['3','1','2','0'],2,'Un HashSet no almacena dos veces el mismo valor.','Set<String> s = new HashSet<>();\ns.add("a"); s.add("b"); s.add("a");\nSystem.out.println(s.size());'],
['¿Qué estructura facilita contar incidencias por provincia?',['Map<String,Integer>','boolean[] sin claves','Una variable double','Un Set<Integer>'],0,'Map asocia cada provincia con su contador.'],
['¿Qué excepción es razonable capturar al leer Integer.parseInt?',['IOException','NullPointerException para todas las entradas','NumberFormatException','Throwable siempre'],2,'NumberFormatException señala que el texto no representa un entero válido.']
],
[
['¿Qué cláusula filtra filas?',['GROUP BY','SELECT','WHERE','ORDER BY'],2,'WHERE filtra antes de agrupar.'],
['¿Cómo se seleccionan edades desconocidas?',['edad = NULL','edad IS NULL','edad = 0','edad <> NULL'],1,'SQL usa IS NULL para comprobar un valor desconocido.'],
['¿Qué devuelve esta consulta?',['Solo León','Todas las filas','Activos de Zamora','Inactivos de Zamora'],2,'AND requiere que ambas condiciones sean verdaderas.','SELECT nombre FROM bomberos\nWHERE activo = 1 AND provincia = \'Zamora\';'],
['¿Qué orden muestra primero las edades más altas?',['ORDER BY edad ASC','GROUP BY edad','ORDER BY edad DESC','ORDER BY nombre'],2,'DESC ordena de mayor a menor; ASC indica orden ascendente.']
],
[
['¿Qué JOIN conserva todas las brigadas aunque no tengan incidencias?',['INNER JOIN','LEFT JOIN desde brigadas','CROSS JOIN','RIGHT JOIN desde brigadas'],1,'LEFT JOIN conserva las filas de la tabla a la izquierda.'],
['¿Cuándo se utiliza HAVING?',['Para crear una tabla','Para ordenar filas','Para filtrar grupos agregados','Para renombrar columnas'],2,'HAVING filtra después de GROUP BY.'],
['En LEFT JOIN, ¿qué COUNT permite que una brigada sin incidencias tenga cero?',['COUNT(*)','COUNT(i.id)','COUNT(1)','COUNT(b.id)'],1,'COUNT(i.id) no cuenta los NULL de la parte derecha.'],
['¿Qué asegura BEGIN y COMMIT en una operación con varias escrituras?',['Que los datos siempre se borran','Que cada fila se ordena','Que no existen errores','Que se agrupen en una transacción'],3,'La transacción permite confirmar conjuntamente las operaciones o revertirlas.']
],
[
['¿Qué verbo HTTP se utiliza para consultar un recurso sin modificarlo?',['POST','GET','DELETE','PATCH'],1,'GET tiene semántica de lectura.'],
['¿Qué código indica que se ha creado un recurso?',['200','404','201','500'],2,'201 Created comunica una creación exitosa.'],
['¿Qué devolverías si una incidencia solicitada no existe?',['404','201','301','204 siempre'],0,'404 Not Found expresa que no se encontró el recurso.'],
['¿Para qué sirve un DTO de entrada?',['Para guardar la contraseña en el código','Para ejecutar SQL directamente','Para representar y validar los datos del contrato HTTP','Para substituir todas las entidades'],2,'Un DTO separa el contrato HTTP del modelo interno y permite validaciones.']
],
[
['¿Dónde deben vivir las reglas de asignación de brigadas?',['En CSS','En la capa de servicio','En el navegador exclusivamente','En el nombre del archivo'],1,'El servicio concentra reglas de negocio.'],
['¿Qué favorece la inyección por constructor?',['Dependencias explícitas y fáciles de sustituir en pruebas','Ocultar todas las dependencias','Variables globales','Evitar los tests'],0,'Las dependencias explícitas facilitan construir y probar el servicio.'],
['Una brigada no está disponible. ¿Qué debe hacer el servicio?',['Asignarla sin comprobación','Cambiarla a disponible silenciosamente','Rechazar la asignación según las reglas de negocio','Borrar la brigada'],2,'Debe preservar la regla de disponibilidad y comunicar el error.'],
['¿Qué ventaja tiene separar repositorio y servicio?',['Elimina la persistencia','Mezcla reglas y acceso a datos','Impide transacciones','Permite cambiar persistencia sin reescribir reglas'],3,'La separación reduce acoplamiento y mejora la capacidad de prueba.']
],
[
['¿Qué anotación JPA identifica una clase persistente?',['@Test','@Entity','@Service','@Override'],1,'@Entity indica que la clase representa una entidad persistente.'],
['¿Qué relación representa varias incidencias asignadas a una sola brigada?',['ManyToOne desde Incidencia','OneToOne siempre','ManyToMany siempre','No existe relación'],0,'Varias incidencias pueden referirse a una misma brigada.'],
['¿Qué riesgo tiene acceder a una relación LAZY fuera del contexto de persistencia?',['Que se convierta en String','Que siempre se borre','Que la carga falle al no disponer del contexto','Que el ID se duplique'],2,'La carga diferida puede necesitar una sesión activa; prepara el DTO dentro del servicio.'],
['¿Dónde conviene delimitar una operación que actualiza dos entidades de forma conjunta?',['En un botón del cliente','En un método de servicio transaccional','En un getter','En el CSS'],1,'Una transacción de servicio agrupa cambios de negocio.']
],
[
['¿Qué significa Arrange, Act, Assert?',['Preparar, ejecutar y comprobar','Guardar, leer y borrar','Compilar, desplegar y reiniciar','Ordenar, concatenar y filtrar'],0,'La estructura separa preparación, acción y comprobación.'],
['¿Qué prueba que una operación lanza una excepción esperada?',['assertEquals','assertTrue','assertThrows','System.out.println'],2,'assertThrows comprueba que el bloque lanza el tipo esperado.'],
['¿Qué casos elegirías para validar una edad mínima de 18?',['30 y 40 únicamente','17, 18 y 19','Solo 100','Solo un String'],1,'Los valores alrededor del límite detectan errores de comparación.'],
['¿Por qué no basta una cobertura alta?',['Porque los tests no se ejecutan','Porque la cobertura mide velocidad','Porque la cobertura reemplaza las revisiones','Porque ejecutar líneas no garantiza comprobar resultados correctos'],3,'La cobertura indica qué se ejecutó, no si las aserciones detectan fallos.']
],
[
['¿Qué permite un mock?',['Cambiar el lenguaje','Simular una dependencia','Publicar sin pruebas','Generar contraseñas'],1,'Un mock aísla el comportamiento de la unidad bajo prueba.'],
['¿Qué comprueba verify(repo, never()).deleteById(1L)?',['Que no se llamó a deleteById con 1L','Que se eliminó todo','Que no existe repo','Que se llamó dos veces'],0,'never() exige cero invocaciones con los argumentos indicados.'],
['¿Qué debe probar una prueba de integración?',['Solo el color de un botón','Solo un mock sin comportamiento','La colaboración real entre componentes relevantes','Que todos los métodos sean privados'],2,'Una prueba de integración comprueba contratos entre componentes.'],
['¿Qué pruebas harías si una asignación inválida no puede guardarse?',['Solo comprobar que no lanza nada','Comprobar la excepción y verificar que no se guarda','Cambiar el mock para aceptar todo','Comprobar únicamente el nombre del servicio'],1,'Combina el resultado observable con verificar que no hubo una escritura indebida.']
],
[
['¿Qué hace git add?',['Publica en GitHub','Borra el historial','Prepara cambios para un commit','Crea una base de datos'],2,'git add lleva cambios al área de preparación.'],
['¿Cuál es el archivo principal de configuración Maven?',['package.json','pom.xml','Dockerfile','index.html'],1,'pom.xml define dependencias y construcción de Maven.'],
['¿Qué comando Maven ejecuta pruebas y empaqueta el proyecto?',['mvn package','git status','docker ps','mvn help'],0,'package recorre las fases anteriores, incluidas las pruebas habituales.'],
['¿Qué práctica favorece reproducibilidad y seguridad en Docker?',['Guardar secretos en la imagen','Usar latest sin revisión','Copiar todo el directorio personal','Fijar versiones y no incorporar secretos en la imagen'],3,'Las versiones fijadas y secretos externos reducen variabilidad y exposición.']
],
[
['¿Qué conviene definir antes de implementar endpoints?',['Colores del editor','Modelo de dominio, reglas y contrato','Datos personales reales','Una única clase gigante'],1,'Las reglas y contratos orientan la implementación.'],
['¿Qué endpoint representa la consulta de una incidencia por ID?',['GET /incidencias/1','POST /incidencias/1 siempre','GET /borrarTodo','PUT /incidencias'],0,'GET sobre un recurso identificado permite consultarlo.'],
['¿Qué deberías validar en un alta de incidencia?',['Nada si el JSON es válido','Solo el nombre del archivo','Campos exigidos, estado y reglas de asignación','Solo la hora del dispositivo'],2,'La validez sintáctica no sustituye las reglas del dominio.'],
['¿Qué escenario prueba una regla de transición de estado?',['Solo listar registros','Crear un archivo README','Comprobar colores','Intentar cerrar una incidencia ya cerrada y verificar la respuesta'],3,'Los casos de transición inválida prueban invariantes del flujo.']
],
[
['¿Qué debería incluir un README de proyecto?',['Solo el nombre','Propósito, requisitos, ejecución y pruebas','Contraseñas de producción','El código duplicado entero'],1,'La documentación debe permitir reproducir el proyecto sin revelar secretos.'],
['¿Qué comando Maven permite comprobar el proyecto desde una compilación limpia?',['git add','mvn clean verify','docker stop','mkdir'],1,'clean elimina resultados previos y verify ejecuta las fases hasta comprobar la construcción.'],
['¿Cómo demostrarías una funcionalidad en el portfolio?',['Con un ejemplo reproducible de API y su resultado verificado','Con resultados inventados','Con una contraseña de acceso real','Con capturas de código sin explicar nada'],0,'La evidencia reproducible muestra qué funciona y cómo comprobarlo.'],
['¿Qué hacer si detectas una credencial publicada en un commit?',['Ocultar el README','Solo borrarla del último archivo','Revocar o rotar la credencial y gestionar su exposición','Compartirla con todos'],2,'Borrar un archivo no elimina una credencial del historial; hay que invalidarla.']
]
];
const dpQuestions=dpQuestionRows.flatMap((rows,week)=>rows.map(([prompt,options,correct,explanation,code],n)=>({id:'w'+week+'q'+(n+1),week,level:n===0?1:n===3?3:2,prompt,options,correct,explanation,code})));
const dpQuestionById=new Map(dpQuestions.map(q=>[q.id,q]));
const dpLevels=['','Fundamentos','Aplicación','Desafío'];
function dpTrainingStats(s,week){
 const questions=dpQuestions.filter(q=>week===undefined||q.week===week),records=s.trainingRecords||{};
 const attempted=questions.filter(q=>records[q.id]?.attempts>0).length;
 const mastered=questions.filter(q=>records[q.id]?.lastCorrect===true).length;
 return {total:questions.length,attempted,mastered,wrong:questions.filter(q=>records[q.id]?.lastCorrect===false).length};
}
function dpRecommendWeek(s){
 const seen=Array.from({length:14},(_,i)=>({i,...dpTrainingStats(s,i)}));
 const weak=seen.filter(x=>x.wrong>0).sort((a,b)=>b.wrong-a.wrong||a.i-b.i)[0];
 if(weak)return weak.i;
 const started=seen.find(x=>x.attempted>0&&x.mastered<x.total);
 if(started)return started.i;
 const next=Number.isInteger(s.lastLesson)&&s.lastLesson>=0&&s.lastLesson<14?s.lastLesson:0;
 if(seen[next].mastered<seen[next].total)return next;
 return seen.find(x=>x.mastered<x.total)?.i??next;
}
function dpSessionQuestions(s,mode,week){
 if(mode==='interview')return Array.from({length:14},(_,i)=>{
   const pool=dpQuestions.filter(q=>q.week===i&&q.level>=2);
   return pool.sort((a,b)=>(s.trainingRecords?.[a.id]?.attempts||0)-(s.trainingRecords?.[b.id]?.attempts||0)||a.id.localeCompare(b.id))[0].id;
 });
 const pool=dpQuestions.filter(q=>q.week===week);
 return pool.map(q=>q.id);
}
function dpTrainingAnswer(s,id,answer,date=new Date().toISOString()){
 const q=dpQuestionById.get(id);
 if(!q||!Number.isInteger(answer)||answer<0||answer>=q.options.length)throw Error('Respuesta inválida');
 const r=s.trainingRecords?.[id]||{};
 s.trainingRecords??={};s.trainingRecords[id]={attempts:(Number.isSafeInteger(r.attempts)&&r.attempts>=0?r.attempts:0)+1,correct:(Number.isSafeInteger(r.correct)&&r.correct>=0?r.correct:0)+(answer===q.correct?1:0),lastCorrect:answer===q.correct,lastAt:date};
 return answer===q.correct;
}
function dpAdaptiveContext(s){
 const weak=Array.from({length:14},(_,i)=>({i,...dpTrainingStats(s,i)})).filter(x=>x.attempted);
 if(!weak.length)return 'Banco de práctica sin intentos aún; no inferir nivel.';
 const missed=dpQuestions.filter(q=>s.trainingRecords?.[q.id]?.lastCorrect===false).slice(0,4).map(q=>q.prompt).join(' | ');
 return 'Banco de práctica (último resultado por pregunta): '+weak.map(x=>'semana '+(x.i+1)+': '+x.mastered+'/'+x.attempted+' acertadas entre las contestadas, '+(x.total-x.attempted)+' sin probar').join('; ')+'. Reforzar semana '+(dpRecommendWeek(s)+1)+'. Errores concretos: '+(missed||'ninguno registrado')+'.';
}
function dpTrainingPanel(compact=false){
 const stats=dpTrainingStats(state),week=dpRecommendWeek(state);
 if(compact)return '<section class="card"><div class="tag">Entrenamiento</div><h2>'+stats.mastered+'/'+stats.total+' preguntas acertadas</h2><p>Recomendación: '+esc(lessons[week][0])+'</p><div class="actions"><button class="primary" onclick="dpStartTraining(\'practice\','+week+')">Practicar</button><button onclick="go(\'Retos\')">Ver entrenamiento</button></div>'+(state.trainingActive?'<p><button onclick="go(\'Entrenamiento\')">'+(state.trainingActive.finished?'Ver resultado':'Continuar sesión')+'</button></p>':'')+'</section>';
 return '<section class="card training-panel"><div class="tag">Entrenamiento</div><h2>Practica y demuestra lo aprendido</h2><p>'+stats.mastered+' de '+stats.total+' preguntas acertadas en el último intento · '+stats.attempted+' practicadas.</p><div class="bar" role="progressbar" aria-label="Preguntas acertadas" aria-valuenow="'+stats.mastered+'" aria-valuemax="'+stats.total+'"><span style="width:'+(stats.mastered/stats.total*100)+'%"></span></div><p><strong>Recomendación:</strong> '+esc(lessons[week][0])+'</p><div class="actions"><button class="primary" onclick="dpStartTraining(\'practice\','+week+')">Practicar tema recomendado</button><button onclick="dpStartTraining(\'interview\')">Simulacro técnico · 14 preguntas</button></div><label for="dpTrainingWeek">Practicar otro tema</label><select id="dpTrainingWeek">'+lessons.map((l,i)=>'<option value="'+i+'"'+(i===week?' selected':'')+'>'+esc(l[0])+'</option>').join('')+'</select> <button onclick="dpStartTraining(\'practice\',Number(document.getElementById(\'dpTrainingWeek\').value))">Empezar práctica</button>'+(state.trainingActive?'<p><button onclick="go(\'Entrenamiento\')">' +(state.trainingActive.finished?'Ver último resultado':'Continuar sesión pendiente')+ '</button></p>':'')+dpInterviewHistory()+dpOralInterview()+'</section>';
}
const dpOralPrompts=[
 ['Java','Explica cuándo elegirías un List, Set o Map y pon un ejemplo real.','Distingue orden, duplicados y asociación clave-valor; justifica la elección.'],
 ['SQL','Describe cómo obtendrías todas las brigadas y cuántas incidencias tiene cada una. ¿Cómo conservarías las brigadas sin incidencias?','Menciona LEFT JOIN, GROUP BY y COUNT de una clave no nula.'],
 ['Backend','Describe cómo impedirías asignar una incidencia a una brigada ocupada desde un endpoint REST.','Identifica DTO, validación de negocio, servicio, persistencia, transacción y respuesta HTTP.'],
 ['Pruebas','Explica cómo probarías la asignación válida e inválida sin depender de una base real.','Distingue Arrange-Act-Assert, mock del repositorio y verificación de ausencia de escritura si falla.']
];
function dpOralInterview(){
 return '<details><summary>Preguntas abiertas de entrevista</summary><p>Practica explicando en voz alta. Compara después con los criterios; no se asigna una nota automática a una respuesta libre.</p>'+dpOralPrompts.map(([area,q,r])=>'<article><h3>'+esc(area)+'</h3><p>'+esc(q)+'</p><details><summary>Ver criterios de una buena respuesta</summary><p>'+esc(r)+'</p></details></article>').join('')+'</details>';
}
function dpInterviewHistory(){
 const entries=Object.values(state.trainingSessions||{}).filter(x=>x.mode==='interview').sort((a,b)=>String(b.at).localeCompare(String(a.at))).slice(0,3);
 return entries.length?'<h3>Últimos simulacros</h3>'+entries.map(x=>'<p>'+esc(String(x.at).slice(0,10))+' · '+esc(x.score)+'/'+esc(x.total)+'</p>').join(''):'';
}
function dpStartTraining(mode,week=0){
 if(!['practice','interview'].includes(mode)||!Number.isInteger(week)||week<0||week>=14)return;
 if(state.trainingActive&&!confirm('¿Iniciar otra sesión? Los aciertos ya registrados se conservan.'))return;
 const ids=dpSessionQuestions(state,mode,week);
 state.trainingActive={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10),mode,ids,answers:{},position:0,at:new Date().toISOString(),finished:false};
 save();go('Entrenamiento');
}
function dpTrainingView(){
 const session=state.trainingActive;
 if(!session||!Array.isArray(session.ids)||!session.ids.length||session.ids.some(id=>!dpQuestionById.has(id)))return dpTrainingPanel();
 if(session.finished)return dpTrainingResults(session);
 const q=dpQuestionById.get(session.ids[session.position]);
 if(!q)return dpTrainingPanel();
 const answered=Object.prototype.hasOwnProperty.call(session.answers,q.id);
 const chosen=session.answers[q.id],practice=session.mode==='practice';
 // Rotación estable en cada sesión, evitando memorizar la posición correcta.
 const offset=(session.id.length+session.id.charCodeAt(session.id.length-1)+session.position)%q.options.length;
 const order=q.options.map((_,i)=>(i+offset)%q.options.length);
 return '<section class="card training-panel"><button onclick="go(\'Retos\')">← Retos</button><div class="tag">'+(practice?'Práctica guiada':'Simulacro técnico')+'</div><h1>'+esc(lessons[q.week][0])+'</h1><p>'+dpLevels[q.level]+' · Pregunta '+(session.position+1)+' de '+session.ids.length+'</p><div class="bar"><span style="width:'+(session.position/session.ids.length*100)+'%"></span></div><h2>'+esc(q.prompt)+'</h2>'+(q.code?dpCodeBlock(q.code,q.week===4||q.week===5?'sql':'java'):'')+'<fieldset class="training-options"><legend>Elige una respuesta</legend>'+order.map(i=>'<label class="training-option"><input type="radio" name="trainingAnswer" value="'+i+'"'+(answered?' disabled':'')+(chosen===i?' checked':'')+'>'+esc(q.options[i])+'</label>').join('')+'</fieldset><p id="trainingFeedback" role="status" tabindex="-1">'+(answered&&practice?(chosen===q.correct?'✓ Correcto. ':'✗ No es correcto. ')+esc(q.explanation):answered?'Respuesta guardada.':'')+'</p><div class="actions">'+(answered?'<button class="primary" onclick="dpTrainingNext()">'+(session.position===session.ids.length-1?'Ver resultado':'Siguiente pregunta')+'</button>':'<button class="primary" onclick="dpSubmitTraining()">Confirmar respuesta</button>')+(practice?'<button onclick="openLesson('+q.week+')">Consultar lección</button>':'')+'</div><p class="muted">'+(practice?'Recibes una explicación inmediata.':'Sin pistas ni correcciones hasta terminar. No es una certificación profesional.')+'</p></section>';
}
function dpSubmitTraining(){
 const session=state.trainingActive,q=dpQuestionById.get(session?.ids?.[session.position]),radio=document.querySelector('input[name=trainingAnswer]:checked');
 if(!session||!q||Object.prototype.hasOwnProperty.call(session.answers,q.id))return;
 if(!radio){document.getElementById('trainingFeedback').textContent='Selecciona una respuesta.';return;}
 const answer=Number(radio.value);dpTrainingAnswer(state,q.id,answer);session.answers[q.id]=answer;
 recordStudy();render();document.getElementById('trainingFeedback')?.focus();
}
function dpTrainingNext(){
 const s=state.trainingActive;if(!s||s.finished||!Object.prototype.hasOwnProperty.call(s.answers,s.ids[s.position]))return;
 if(s.position<s.ids.length-1)s.position++;
 else{
   s.finished=true;
   const score=s.ids.filter(id=>s.answers[id]===dpQuestionById.get(id).correct).length;
   state.trainingSessions??={};state.trainingSessions[s.id]={mode:s.mode,score,total:s.ids.length,at:new Date().toISOString()};
   const entries=Object.entries(state.trainingSessions).sort((a,b)=>String(b[1].at).localeCompare(String(a[1].at)));
   state.trainingSessions=Object.fromEntries(entries.slice(0,60));
 }
 save();render();window.scrollTo(0,0);
}
function dpTrainingResults(s){
 const score=s.ids.filter(id=>s.answers[id]===dpQuestionById.get(id).correct).length;
 return '<section class="card"><div class="tag">Resultado de '+(s.mode==='interview'?'simulacro':'práctica')+'</div><h1>'+score+'/'+s.ids.length+' respuestas correctas</h1><p>Revisa las explicaciones y vuelve a practicar las áreas pendientes.</p>'+s.ids.map(id=>{const q=dpQuestionById.get(id),answer=s.answers[id];return '<details><summary>'+(answer===q.correct?'✓ ':'✗ ')+esc(q.prompt)+'</summary><p>Tu respuesta: '+esc(q.options[answer]??'Sin respuesta')+'</p><p>Correcta: '+esc(q.options[q.correct])+'</p><p>'+esc(q.explanation)+'</p><button onclick="openLesson('+q.week+')">Repasar lección</button></details>'}).join('')+'<div class="actions"><button class="primary" onclick="dpEndTraining()">Volver a retos</button><button onclick="dpTrainingTutor()">Preparar repaso con IA</button></div></section>';
}
function dpEndTraining(){delete state.trainingActive;save();go('Retos')}
function dpTrainingTutor(){
 if(busyTutor)return;contextTutor=dpAdaptiveContext(state);persistTutor();go('Tutor IA');document.getElementById('ask').value='Prepara un repaso personalizado sobre los errores del banco de práctica. Hazme preguntas de una en una y aumenta dificultad cuando esté preparado.';sizeTutor();
}
