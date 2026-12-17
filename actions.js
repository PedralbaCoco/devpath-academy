/* Delegación explícita: ningún atributo HTML se interpreta como JavaScript. */
(() => {
 const calls = Object.freeze({
  backup, checkQuiz, complete, connectTutor, disconnectTutor, dpCopyJava, dpOpenJava,
  dpReviewDirect, dpRunDirect, dpSaveJavaReview, dpStopDirect, markVideo, newTutor,
  runCode, saveProfile, sendTutor, stopCode, stopTutor, toggleDark, topicExam, dpHint,
  dpCheck, dpExportFiles, dpFileDownload, dpFileOpen, dpFileSave, dpReviewTutor,
  dpEndTraining, dpSubmitTraining, dpTrainingNext, dpTrainingTutor, dpCheckJava, dpExtraReview
 });
 function dispatch(event) {
  const name='data-dp-'+event.type;
  const el=event.target.closest?.('['+name+']');
  if(!el||!el.closest('#app, #nav'))return;
  const [action,...rest]=el.getAttribute(name).split(':');
  const arg=rest.join(':');
  const n=/^\d{1,2}$/.test(arg)?Number(arg):-1;
  if(event.type==='click'){
   if(!rest.length&&Object.hasOwn(calls,action)){calls[action]();return;}
   switch(action){
    case 'go': if(['Inicio','Ruta','Tutor IA','Retos','Progreso','Entrenamiento'].includes(arg))go(arg);break;
    case 'openLesson': if(n>=0&&n<lessons.length)openLesson(n);break;
    case 'nextLesson':openLesson(selected+1);break;
    case 'learningTask':if(n>=0&&n<4)learningTask(n);break;
    case 'projectTutor':if(n>=0&&n<projects.length)projectTutor(n);break;
    case 'selectVideo':if(n>=0)selectVideo(n,false);break;
    case 'trainingPractice':if(n>=0&&n<14)dpStartTraining('practice',n);break;
    case 'trainingInterview':dpStartTraining('interview');break;
    case 'trainingSelected':dpStartTraining('practice',Number(document.getElementById('dpTrainingWeek').value));break;
    case 'insertCode':if(['    ','()',';','{','}'].includes(arg))insertCode(arg);break;
    case 'importProgress':document.getElementById('import')?.click();break;
    case 'combineProgress':document.getElementById('mergeImport')?.click();break;
    case 'copyCode':navigator.clipboard?.writeText(document.getElementById('code').value).catch(()=>{});break;
    case 'reviewWithTutor':tutor(true);break;
    case 'saveJavaReviewWithTutor':dpSaveJavaReview(true);break;
    case 'reviewLesson':if(n>=0&&n<lessons.length){openLesson(n);document.querySelectorAll('input[name=q]').forEach(r=>r.checked=false);document.querySelector('input[name=q]')?.scrollIntoView({block:'center'});}break;
   }
  }else if(event.type==='change'){
   switch(action){
    case 'restoreProgress':if(el.id==='import')restore(el);break;
    case 'mergeProgress':if(el.id==='mergeImport')restore(el,true);break;
    case 'projectDone':if(n>=0&&n<projects.length)projectDone(n,el.checked);break;
    case 'dpSwitchTask':dpSwitchTask();break;
    case 'dpSwitchJavaChallenge':dpSwitchJavaChallenge();break;
    case 'selectFile':document.getElementById('dpFileName').value=el.value;dpFileOpen();break;
   }
  }else if(event.type==='input'){
   if(action==='sizeTutor')sizeTutor();
   if(action==='dpSaveExtra')dpSaveExtra(el.value);
  }
 }
 for(const type of ['click','change','input'])document.addEventListener(type,dispatch);
})();
