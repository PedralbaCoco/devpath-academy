/* Compatibilidad con el formato devpath-v1. No elimina claves desconocidas. */
const DP_PROGRESS_KEY = 'devpath-v1';
const dpObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const dpMaps = ['done','notes','quiz','quizAttempts','videos','extraJava','javaPractice','javaRuns','practice','extraNotes','projectFiles','studyDays','projects','reviewSchedule','trainingRecords','trainingSessions','studyNotes','bookmarks','flashReview'];
const dpCounter = v => Number.isSafeInteger(v)&&v>=0?v:0;
const dpIsCounter = v => Number.isSafeInteger(v)&&v>=0;
const dpString = v => typeof v==='string';
const dpBoolean = v => typeof v==='boolean';
const dpDate = v => typeof v==='string'&&v.length<=64;
const dpSchemas = {
  quizAttempts:{correct:dpIsCounter,wrong:dpIsCounter},
  javaPractice:{attempts:dpIsCounter,passed:dpBoolean,lastPassed:dpIsCounter,total:dpIsCounter,lastDate:dpDate},
  practice:{attempts:dpIsCounter,passed:dpBoolean,lastDate:dpDate},
  javaRuns:{code:dpString,output:dpString,date:dpDate},
  reviewSchedule:{level:v=>Number.isInteger(v)&&v>=0&&v<=4,due:dpDate},
  trainingRecords:{attempts:dpIsCounter,correct:dpIsCounter,lastCorrect:dpBoolean,lastAt:dpDate},
  flashReview:{level:v=>Number.isInteger(v)&&v>=0&&v<=5,due:v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)},
  trainingSessions:{mode:v=>['practice','interview'].includes(v),score:dpIsCounter,total:dpIsCounter,at:dpDate}
};
// Conserva extensiones desconocidas válidas sin permitir claves peligrosas ni estructuras desmesuradas.
function dpCheckTree(value){
  const stack=[[value,0]];let count=0;
  while(stack.length){
    const [item,depth]=stack.pop();
    if(++count>200000||depth>32)throw Error('Estructura de progreso demasiado compleja');
    if(item===null||typeof item!=='object')continue;
    for(const key of Object.keys(item)){
      if(['__proto__','constructor','prototype'].includes(key))throw Error('Clave no admitida');
      stack.push([item[key],depth+1]);
    }
  }
}
function dpValidateProgress(value) {
  if (!dpObject(value)) throw Error('El progreso debe ser un objeto.');
  dpCheckTree(value);
  if(Object.keys(value).some(k=>['__proto__','constructor','prototype'].includes(k)))throw Error('Clave no admitida');
  for (const key of dpMaps) {
    if (value[key] !== undefined && !dpObject(value[key])) throw Error('Campo inválido: '+key);
    if(Object.keys(value[key]||{}).some(k=>['__proto__','constructor','prototype'].includes(k)))throw Error('Clave no admitida: '+key);
  }
  for (const key of ['notes','extraNotes','extraJava','projectFiles','studyNotes']) {
    if (Object.values(value[key] || {}).some(v => typeof v !== 'string')) throw Error('Texto inválido: '+key);
  }
  for (const key of ['quizAttempts','javaPractice','practice','javaRuns','reviewSchedule','trainingRecords','trainingSessions','flashReview']) {
    if (Object.values(value[key] || {}).some(v => !dpObject(v))) throw Error('Registro inválido: '+key);
  }
  for(const key of ['done','videos','projects','studyDays','bookmarks']){
    if(Object.values(value[key]||{}).some(v=>typeof v!=='boolean'))throw Error('Indicador inválido: '+key);
  }
  if(Object.values(value.quiz||{}).some(v=>!Number.isInteger(v)||v<0||v>3))throw Error('Respuesta inválida');
  for(const [map,schema] of Object.entries(dpSchemas)){
    for(const record of Object.values(value[map]||{})){
      for(const [field,valid] of Object.entries(schema)){
        if(Object.hasOwn(record,field)&&!valid(record[field]))throw Error('Campo inválido: '+map+'.'+field);
      }
    }
  }
  if(value.lastLesson!==undefined&&(!Number.isInteger(value.lastLesson)||value.lastLesson<0||value.lastLesson>=14))throw Error('Lección inválida');
  if(value.tutorProfile!==undefined&&typeof value.tutorProfile!=='string')throw Error('Perfil inválido');
  if(value.trainingActive!==undefined){
    const t=value.trainingActive;
    if(!dpObject(t)||typeof t.id!=='string'||!t.id.length||t.id.length>100||!['practice','interview'].includes(t.mode)||!Array.isArray(t.ids)||t.ids.length<1||t.ids.length>14||new Set(t.ids).size!==t.ids.length||t.ids.some(id=>typeof id!=='string'||!/^w(?:[0-9]|1[0-3])q[1-4]$/.test(id))||!dpObject(t.answers)||!Number.isInteger(t.position)||t.position<0||t.position>=t.ids.length||Object.entries(t.answers).some(([id,v])=>!t.ids.includes(id)||!Number.isInteger(v)||v<0||v>3))throw Error('Sesión de práctica inválida');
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
    dpValidateProgress(value);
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

/* Fusión de copias locales. No usa cuentas, servidores ni credenciales. */
function dpMergeProgress(current,incoming){
 const a=dpValidateProgress(current),b=dpValidateProgress(incoming),conflicts=[];
 const result={...b,...a};
 const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
 const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 const numeric=v=>Number.isSafeInteger(v)&&v>=0?v:0;
 const newer=(x,y,field)=>String(y?.[field]||'')>String(x?.[field]||'')?y:x;
 const booleans=new Set(['done','videos','projects','studyDays','bookmarks']);
 const records=new Set(['javaPractice','practice','trainingRecords']);
 for(const map of dpMaps){
  if(!own(a,map)&&!own(b,map))continue;
  const left=a[map]||{},right=b[map]||{},merged={...right,...left};
  for(const key of Object.keys(right)){
   if(!own(left,key))continue;
   const x=left[key],y=right[key];if(same(x,y))continue;
   if(booleans.has(map)&&typeof x==='boolean'&&typeof y==='boolean')merged[key]=x||y;
   else if(map==='quizAttempts'){
    merged[key]={...y,...x,correct:Math.max(numeric(x.correct),numeric(y.correct)),wrong:Math.max(numeric(x.wrong),numeric(y.wrong))};
   }else if(records.has(map)){
    const best=newer(x,y,map==='trainingRecords'?'lastAt':'lastDate');
    merged[key]={...y,...x,...best,attempts:Math.max(numeric(x.attempts),numeric(y.attempts))};
    if(map==='trainingRecords')merged[key].correct=Math.max(numeric(x.correct),numeric(y.correct));
    else merged[key].passed=!!(x.passed||y.passed);
   }else if(map==='reviewSchedule'||map==='flashReview'){
    // Un repaso pendiente no se retrasa por fusionar otro dispositivo.
    merged[key]=String(y.due||'')<String(x.due||'')?y:x;
   }else if(map==='javaRuns'){
    const best=newer(x,y,'date');merged[key]=best;
    if(!same(x,y))conflicts.push(map+': '+key);
   }else conflicts.push(map+': '+key);
  }
  result[map]=merged;
 }
 for(const key of Object.keys(b)){
  if(!dpMaps.includes(key)&&own(a,key)&&!same(a[key],b[key]))conflicts.push(key);
 }
 return {value:dpValidateProgress(result),conflicts};
}
