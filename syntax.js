/* Resaltado local para ejemplos de lectura. No ejecuta ni modifica el código. */
const dpSyntaxWords = {
  java: new Set('abstract assert break case catch class const continue default do else enum extends final finally for goto if implements import instanceof interface native new package private protected public record return sealed static strictfp super switch synchronized this throw throws transient try var volatile while yield permits'.split(' ')),
  sql: new Set('SELECT DISTINCT FROM WHERE JOIN INNER LEFT RIGHT FULL OUTER CROSS ON AS GROUP BY HAVING ORDER ASC DESC LIMIT OFFSET UNION ALL INTERSECT EXCEPT INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE ALTER DROP INDEX VIEW PRIMARY KEY FOREIGN REFERENCES UNIQUE NOT NULL CHECK DEFAULT AND OR BETWEEN IN EXISTS LIKE IS CASE WHEN THEN ELSE END BEGIN COMMIT ROLLBACK TRANSACTION WITH RECURSIVE OVER PARTITION COUNT SUM AVG MIN MAX PRAGMA'.split(' ')),
  shell: new Set('git docker mvn mvnw npm npx java javac status add commit branch merge tag clean package test verify build run FROM COPY ENTRYPOINT RUN WORKDIR EXPOSE ENV CMD ARG LABEL'.split(' ')),
  http: new Set('GET POST PUT PATCH DELETE HEAD OPTIONS HTTP Accept Content-Type Authorization'.split(' '))
};
const dpSyntaxTypes = new Set('byte short int long float double char boolean void String Object Integer Long Double Float Boolean Character Byte Short Number Scanner List ArrayList Set HashSet Map HashMap'.split(' '));
const dpSqlTypes = new Set('INTEGER INT TEXT REAL BLOB NUMERIC VARCHAR CHAR BOOLEAN DATE DATETIME DECIMAL FLOAT DOUBLE'.split(' '));

function dpCodeLanguage(code, preferred='java'){
  if(preferred==='sql')return 'sql';
  const text=String(code).trimStart();
  if(/^(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+\//.test(text))return 'http';
  if(/^(?:git\s|docker\s|mvn\s|\.\/mvnw\b|FROM\s|COPY\s|ENTRYPOINT\s)/.test(text))return 'shell';
  if(/^#{1,6}\s/.test(text))return 'markdown';
  if(/^(?:SELECT\s|CREATE TABLE\s|INSERT INTO\s|UPDATE\s|WITH\s|BEGIN;)/i.test(text))return 'sql';
  return preferred;
}
function dpSyntaxEscape(text){
  return String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function dpHighlight(code, language='java'){
  const source=String(code);
  const lang=dpCodeLanguage(source,language);
  if(lang==='markdown')return source.split(/(\r?\n)/).map(line=>/^#{1,6}\s/.test(line)?'<span class="syn-keyword">'+dpSyntaxEscape(line)+'</span>':dpSyntaxEscape(line)).join('');
  if(!['java','sql','shell','http','javascript','json'].includes(lang))return dpSyntaxEscape(source);
  const comments=lang==='sql'?'--[^\\r\\n]*|/\\*[\\s\\S]*?(?:\\*/|$)':lang==='shell'?'#[^\\r\\n]*':'//[^\\r\\n]*|/\\*[\\s\\S]*?(?:\\*/|$)';
  const strings=lang==='sql'?"'(?:''|[^'])*(?:'|$)|\"(?:\"\"|[^\"])*(?:\"|$)":'"(?:\\\\[\\s\\S]|[^"\\\\])*"|\'(?:\\\\[\\s\\S]|[^\'\\\\])*\'|`(?:\\\\[\\s\\S]|[^`\\\\])*`';
  const tokens=new RegExp(comments+'|'+strings+'|@[A-Za-z_$][\\w$]*|\\b(?:0[xX][\\da-fA-F_]+|0[bB][01_]+|\\d[\\d_]*(?:\\.[\\d_]+)?(?:[eE][+-]?\\d+)?)[lLfFdD]?\\b|[A-Za-z_$][\\w$]*|[+*/%=&|!<>^~:-]+','g');
  const jsWords=new Set('const let var function class async await return if else for while new import export default try catch throw switch case break continue typeof instanceof'.split(' '));
  let output='',last=0;
  for(const match of source.matchAll(tokens)){
    const value=match[0],at=match.index;
    output+=dpSyntaxEscape(source.slice(last,at));
    let kind='';
    if(value.startsWith('/*')||value.startsWith('//')||(lang==='sql'&&value.startsWith('--'))||(lang==='shell'&&value.startsWith('#')))kind='comment';
    else if(/^["'`]/.test(value))kind='string';
    else if(/^\d/.test(value))kind='number';
    else if(/^@/.test(value))kind='annotation';
    else if(/^[+*/%=&|!<>^~:-]/.test(value))kind='operator';
    else if(/^(true|false|null|undefined)$/i.test(value))kind='literal';
    else if(lang==='sql'&&dpSqlTypes.has(value.toUpperCase()))kind='type';
    else if(lang==='java'&&dpSyntaxTypes.has(value))kind='type';
    else if(dpSyntaxWords[lang]?.has(lang==='sql'?value.toUpperCase():value)||(lang==='javascript'&&jsWords.has(value)))kind='keyword';
    else if(lang==='java'&&/^[A-Z]/.test(value))kind=/^[A-Z][A-Z_\d]*$/.test(value)?'literal':'type';
    else if((lang==='java'||lang==='javascript'||lang==='sql')&&/^\s*\(/.test(source.slice(at+value.length)))kind='method';
    const safe=dpSyntaxEscape(value);
    output+=kind?'<span class="syn-'+kind+'">'+safe+'</span>':safe;
    last=at+value.length;
  }
  return output+dpSyntaxEscape(source.slice(last));
}
function dpCodeBlock(code, language='java'){
  return '<pre class="syntax-code"><code>'+dpHighlight(code,language)+'</code></pre>';
}
