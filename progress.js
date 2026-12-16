/* Compatibilidad con el formato devpath-v1. No elimina claves desconocidas. */
const DP_PROGRESS_KEY = 'devpath-v1';
const dpObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const dpMaps = ['done','notes','quiz','quizAttempts','videos','extraJava','javaPractice','javaRuns','practice','extraNotes','projectFiles','studyDays','projects','reviewSchedule'];
function dpValidateProgress(value) {
  if (!dpObject(value)) throw Error('El progreso debe ser un objeto.');
  for (const key of dpMaps) {
    if (value[key] !== undefined && !dpObject(value[key])) throw Error('Campo inválido: '+key);
  }
  for (const key of ['notes','extraNotes','extraJava','projectFiles']) {
    if (Object.values(value[key] || {}).some(v => typeof v !== 'string')) throw Error('Texto inválido: '+key);
  }
  for (const key of ['quizAttempts','javaPractice','practice','javaRuns','reviewSchedule']) {
    if (Object.values(value[key] || {}).some(v => !dpObject(v))) throw Error('Registro inválido: '+key);
  }
  return {...value, done:value.done || {}, notes:value.notes || {}, quiz:value.quiz || {}};
}
let dpReadBlocked=false;
function dpLoadProgress() {
  try {
    const raw=localStorage.getItem(DP_PROGRESS_KEY);
    return dpValidateProgress(raw===null ? {} : JSON.parse(raw));
  } catch {
    dpReadBlocked=true;
    return dpValidateProgress({});
  }
}
function dpStorageNotice(message) {
  const el=document.getElementById('storageNotice');
  if(el){el.hidden=!message;el.textContent=message;}
}
function dpWriteProgress(value, restoring=false) {
  try {
    if(dpReadBlocked && !restoring) throw Error('Datos originales protegidos');
    if(restoring) {
      const previous=localStorage.getItem(DP_PROGRESS_KEY);
      if(previous!==null) localStorage.setItem('devpath-v1-before-import',previous);
    }
    localStorage.setItem(DP_PROGRESS_KEY,JSON.stringify(value));
    dpReadBlocked=false;
    dpStorageNotice('');
    return true;
  } catch {
    dpStorageNotice('No se pudo guardar en este dispositivo. Exporta el progreso antes de cerrar. Los datos originales no se han borrado.');
    return false;
  }
}
function dpDownload(content,name,type='application/json') {
  const url=URL.createObjectURL(new Blob([content],{type}));
  const a=document.createElement('a');a.href=url;a.download=name;
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
