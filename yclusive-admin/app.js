'use strict';
const paths = {
 dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 bank:'M4 5h14a2 2 0 0 1 2 2v13H6a2 2 0 0 1-2-2z M4 17h16 M8 9h8 M8 12h6',
 add:'M12 4v16 M4 12h16',
 preview:'M3 12s3-7 9-7 9 7 9 7-3 7-9 7-9-7-9-7z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
 results:'M4 20V4 M4 20h16 M8 16v-5 M13 16V7 M18 16v-8',
 toy:'M4 8l8-4 8 4v9l-8 4-8-4z M4 8l8 4 8-4 M12 12v9',
 storage:'M3 7l4-3h5l3 3h6v12H3z',
 usage:'M5 5c0-3 14-3 14 0v14c0 3-14 3-14 0z M5 5c0 3 14 3 14 0 M5 12c0 3 14 3 14 0',
 transfer:'M4 8h15l-4-4 M20 16H5l4 4',
 history:'M3 12a9 9 0 1 0 3-7 M3 4v6h6 M12 7v5l4 2',
 settings:'M12 3l2 3 4 1 1 4 2 2-3 3-1 4-4-1-3 2-3-3-4-1 1-4-1-3 4-2 2-4z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
 layers:'M3 8l9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5',
 age:'M5 5h14v15H5z M8 3v4 M16 3v4 M5 9h14 M9 13h2 M14 13h2',
 arrow:'M5 12h14 M14 7l5 5-5 5',
 menu:'M3 6h18 M3 12h18 M3 18h18',
 spark:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z'
};
function icon(name){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(paths[name]||paths.spark)+'"/></svg>'}
const pages=[['dashboard','Dashboard','dashboard'],['bank','Question Bank','bank'],['add','Add Question','add'],['preview','Quiz Preview','preview'],['results','Student Results','results'],['toy','Toy Categories','toy'],['storage','Storage Overview','storage'],['usage','Supabase Usage','usage'],['transfer','Import and Export','transfer'],['history','Activity History','history'],['settings','Settings','settings']];
const cats=['logical_reasoning','mathematical_numerical','spatial_creative','language_communication','memory_attention_strategy'];
const catNames=['Logical Reasoning','Mathematical Numerical','Spatial Creative','Language Communication','Memory Attention Strategy'];
const prefixes=['LOG','MAT','SPA','LAN','MEM'];
const colors=['#27836b','#387b91','#aa7846','#75845b','#8b667d'];
const ages=Array.from({length:13},(_,i)=>i+3);
const themes=['Forest','Ocean','Space','Desert','Jungle','Snow','Garden','City','Autumn','Canyon','Sky Islands','Cave'];
const palettes=[['#d9f4df','#a3d9b6'],['#d1f1ff','#8fcce8'],['#ddd9ff','#a4a8eb'],['#ffebc8','#edc58d'],['#d2efcc','#91c99b'],['#e4f3ff','#bad7f4'],['#f8dded','#e8b6d4'],['#dce5fb','#b2c3e7'],['#ffe3be','#e9b485'],['#f8d5c1','#df9f86'],['#d9f0ff','#b3d6f8'],['#ded7f1','#afa2cf']];
const $=s=>document.querySelector(s);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const catName=c=>catNames[cats.indexOf(c)]||String(c||'Unknown').replaceAll('_',' ');
const catOf=q=>q.category||q.domain||'unknown';
const ageOf=q=>Number(q.age??q.age_group);
const subOf=q=>q.sub_category||q.subskill||'';
const idOf=q=>q.question_id;
const mcq=q=>q.answer?.type==='single_choice'||Array.isArray(q.options)&&typeof q.correct_answer==='string';
const editable=q=>mcq(q)&&opts(q).length>=2&&opts(q).length<=6&&opts(q).every(o=>!!optId(o));
const opts=q=>q.content?.options||q.options||[];
const optId=o=>o.id||o.option_id;
const answer=q=>q.answer?.correct_id||q.correct_answer||'';
const fmt=n=>Number(n||0).toLocaleString('en-US');
let base=[],questions=[],assetMap={},page='dashboard',state={edits:{},added:[],toys:[],history:[],settings:{}},bank={search:'',age:'',cat:'',difficulty:'',status:'',page:1},previewId='',theme=0,previewIndex=0,previewChoice='',editing=null,importRows=[],importIssues=[],selected=new Set(),db;
let demoAttempts=[];
function notify(t){$('#toast').textContent=t;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('#toast').textContent='',3500)}
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open('yclusive-admin-demo-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('workspace');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function readState(){return new Promise((resolve,reject)=>{const r=db.transaction('workspace').objectStore('workspace').get('state');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function saveState(){return new Promise((resolve,reject)=>{const tx=db.transaction('workspace','readwrite');tx.objectStore('workspace').put(state,'state');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
function rebuild(){bankCache=null;dashboardCache=null;const m=new Map(base.map(q=>[idOf(q),q]));for(const q of state.added)m.set(idOf(q),q);for(const [id,q] of Object.entries(state.edits))m.set(id,q);questions=[...m.values()]}
async function record(action,id=''){state.history.unshift({date:new Date().toISOString(),action,id});await saveState();rebuild()}

let dataLoaded=false, dataPromise=null, archiveStats={}, bankCache=null, dashboardCache=null;
async function ensureQuestions(){
 if(dataLoaded)return;
 if(!dataPromise)dataPromise=(async()=>{
  const files=await Promise.all(ages.map(a=>fetch('data/questions-'+a+'.json').then(r=>{if(!r.ok)throw Error('Question data unavailable');return r.json()})));
  base=files.flat();dataLoaded=true;rebuild();bankCache=null;
 })().catch(e=>{dataPromise=null;throw e});
 return dataPromise;
}
async function load(){
 try{
  const get=async n=>{const r=await fetch('data/'+n+'.json');if(!r.ok)throw Error('Unable to load '+n);return r.json()};
  const [stats,toys,attempts,usage,assets,storage]=await Promise.all(['stats','toys','attempts','usage','assets','storage'].map(get));
  archiveStats=stats;assetMap=assets;window.seedToys=toys;demoAttempts=attempts;window.usageDemo=usage;window.storageList=storage;
  db=await openDB();const saved=await readState();if(saved)state=saved;else state.toys=structuredClone(toys);
  const requested=new URLSearchParams(location.search).get('page');
  if(pages.some(p=>p[0]===requested)&&requested!=='add')page=requested;
  if(['bank','add','preview','storage','transfer'].includes(page)||state.added.length||Object.keys(state.edits).length)await ensureQuestions();
  if(page==='storage')buildRefs();
  render();
 }catch(e){$('#app').innerHTML='<div class="panel loading"><h2>Workspace could not load</h2><p>'+esc(e.message)+'</p><p>Run the local web server as described in README.md.</p></div>'}
}
const art='<svg class="hero-art" viewBox="0 0 300 180" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><linearGradient id="book" x2="1" y2="1"><stop stop-color="#8065eb"/><stop offset="1" stop-color="#5477e4"/></linearGradient></defs><circle cx="166" cy="91" r="70" fill="#ffffff" opacity=".32"/><circle cx="166" cy="91" r="52" fill="none" stroke="#a899ed" stroke-dasharray="4 5"/><g transform="translate(75 31) rotate(-9 85 60)"><path d="M28 99l85-15 51 15-86 20z" fill="#6681df"/><path d="M29 102l49 15 85-19v12l-85 20-49-16z" fill="#5570d2"/><path d="M34 105l44 14 80-18v7l-80 18-44-14z" fill="#f7f1ff"/><path d="M37 82l82-16 42 15-83 20z" fill="#9a83f1"/><path d="M37 84l42 15 82-18v13l-82 20-42-16z" fill="#7559d4"/><path d="M43 87l36 13 77-17v7l-77 18-36-14z" fill="#f8f1ff"/><path d="M36 44l52-16 61 17-54 20z" fill="url(#book)"/><path d="M36 44v35l59 20 54-20V45L95 65z" fill="#7961db"/><path d="M41 49v26l51 17V68z" fill="#e9dfff"/><path d="M98 69v24l46-17V51z" fill="#c7d8ff"/><path d="M47 57l38 13 M47 65l38 13 M105 74l33-12 M105 82l33-12" stroke="#a99be8" stroke-width="2"/></g><g fill="#7258d9"><path d="M47 40l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><circle cx="239" cy="48" r="4"/><circle cx="57" cy="125" r="3"/></g><path d="M225 115l3 6 6 3-6 2-3 7-2-7-7-2 7-3z" fill="#5c7de4"/></svg>';
function shell(body){
 const title=pages.find(p=>p[0]===page)?.[1]||'Dashboard';
 return '<div class="shell"><div class="mobile-overlay" data-act="menu"></div><aside class="sidebar"><div class="brand"><div class="brandmark">Y</div><div><strong>Y-clusive</strong><span>Admin workspace</span></div></div><div class="navlabel">Workspace</div><nav class="nav">'+pages.map(([k,n,i],idx)=>(idx===4?'<div class="navlabel">Insights & tools</div>':'')+'<button data-page="'+k+'" class="'+(page===k?'active':'')+'">'+icon(i)+esc(n)+'</button>').join('')+'</nav><div class="sidefoot"><b>Local workspace</b>Standalone demonstration</div></aside><main class="main"><header class="topbar"><div class="crumb"><button class="menu secondary smallbtn" data-act="menu" aria-label="Open navigation">'+icon('menu')+'</button><span class="workspace">Workspace /</span><b>'+esc(title)+'</b></div><div class="topright"><span class="badge"><i class="dot"></i> Demo mode</span><button class="avatar" data-act="signin" aria-label="Show demo entry screen">YA</button></div></header><div class="content">'+body+'</div></main></div>';
}
function heading(title,desc,action=''){return '<div class="heading"><div><div class="eyebrow">Y-clusive workspace</div><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></div>'+action+'</div>'}
function panel(title,desc,body){return '<section class="panel"><div class="panelhead"><div><h2>'+esc(title)+'</h2><p>'+esc(desc)+'</p></div></div>'+body+'</section>'}
function counts(fn){const c={};for(const q of questions){const k=fn(q);c[k]=(c[k]||0)+1}return c}
function metric(label,value,ic,cls,hint){return '<div class="card metric"><div class="metric-top"><span class="metric-icon '+cls+'">'+icon(ic)+'</span><span class="hint">'+esc(hint)+'</span></div><div class="value">'+esc(value)+'</div><div class="label">'+esc(label)+'</div></div>'}
function rowBar(label,n,max,color){return '<div class="category-row"><div class="category-line"><span>'+esc(label)+'</span><span>'+fmt(n)+'</span></div><div class="track"><i style="width:'+(max?n/max*100:0)+'%;background:'+color+'"></i></div></div>'}

function dashboard(){
 const a={},c={},d={},types={};let total=0;
 if(dataLoaded){
  if(!dashboardCache)dashboardCache={a:counts(ageOf),c:counts(catOf),d:counts(q=>q.difficulty||'unknown'),types:counts(q=>q.question_type)};
  Object.assign(a,dashboardCache.a);Object.assign(c,dashboardCache.c);Object.assign(d,dashboardCache.d);Object.assign(types,dashboardCache.types);total=questions.length;
 }else{
  for(const [age,stat] of Object.entries(archiveStats)){
   a[age]=stat.total;total+=stat.total;
   for(const [k,n] of Object.entries(stat.categories))c[k]=(c[k]||0)+n;
   for(const [k,n] of Object.entries(stat.difficulty))d[k]=(d[k]||0)+n;
   for(const [k,n] of Object.entries(stat.types))types[k]=(types[k]||0)+n;
  }
 }
 const max=Math.max(...Object.values(a),1),cm=Math.max(...Object.values(c),1);
 const now=new Date(),today=now.toDateString(),month=now.getFullYear()+'-'+now.getMonth();
 const localToday=state.history.filter(h=>h.action==='Question added'&&new Date(h.date).toDateString()===today).length;
 const localMonth=state.history.filter(h=>h.action==='Question added'&&new Date(h.date).getFullYear()+'-'+new Date(h.date).getMonth()===month).length;
 const editedMonth=state.history.filter(h=>h.action==='Question edited'&&new Date(h.date).getFullYear()+'-'+new Date(h.date).getMonth()===month).length;
 return heading('Dashboard','Overview of the question bank and local activity.','<button class="primary" data-page="bank">Explore questions '+icon('arrow')+'</button>')+
 '<div class="metrics">'+metric('Total questions',fmt(total),'bank','','Records')+metric('Learning categories',Object.keys(c).length,'layers','blue','Catalog')+metric('Age levels',Object.keys(a).length,'age','teal','Ages 3–15')+metric('Demo completed quizzes',demoAttempts.filter(x=>x.status==='Completed').length,'results','orange','Sample')+'</div>'+
 '<div class="grid2">'+panel('Questions by age','Record count across age groups','<div class="chart">'+ages.map((n,i)=>'<div class="barcol" title="Age '+n+': '+fmt(a[n])+'"><div class="bar '+(i%2?'alt':'')+'" style="height:'+((a[n]||0)/max*92)+'%"></div></div>').join('')+'</div><div class="axis">'+ages.map(n=>'<span>'+n+'</span>').join('')+'</div>')+
 panel('Learning categories','Questions by category',cats.map((k,i)=>rowBar(catNames[i],c[k]||0,cm,colors[i])).join(''))+'</div>'+
 '<div class="bottomgrid">'+panel('Difficulty distribution','Current question bank',Object.entries(d).map(([k,n],i)=>rowBar(k,n,total,colors[i%5])).join(''))+
 panel('Content coverage','Based on archive records','<div class="progressline"><span>Age coverage</span><b>'+Object.keys(a).length+' / 13</b></div><div class="track"><i style="width:'+Object.keys(a).length/13*100+'%;background:#27836b"></i></div><div class="progressline"><span>Question formats</span><b>'+Object.keys(types).length+'</b></div><p class="muted">Local edits are saved in this browser.</p>')+'</div>'+
 '<div class="bottomgrid" style="margin-top:16px">'+panel('Local activity','Only actions recorded in this demo',rowBar('Added today',localToday,Math.max(localMonth,1),colors[0])+rowBar('Added this month',localMonth,Math.max(localMonth,1),colors[1])+rowBar('Edited this month',editedMonth,Math.max(editedMonth,localMonth,1),colors[2]))+
 panel('Service overview','Live reporting is not connected','<p class="muted">Total students, live quiz attempts, database size and Supabase file usage are unavailable. Sample results and local media sizes are available in their respective pages.</p>')+'</div>';
}
function select(name,values,current='',blank=''){
 return '<select name="'+esc(name)+'">'+(blank?'<option value="">'+esc(blank)+'</option>':'')+values.map(v=>{const [id,label]=Array.isArray(v)?v:[v,v];return '<option value="'+esc(id)+'" '+(String(id)===String(current)?'selected':'')+'>'+esc(label)+'</option>'}).join('')+'</select>';
}
function bankPage(){
 const cacheKey=JSON.stringify([bank.search,bank.age,bank.cat,bank.difficulty,bank.status]);
 const filtered=bankCache?.key===cacheKey?bankCache.rows:questions.filter(q=>(!bank.age||ageOf(q)===Number(bank.age))&&(!bank.cat||catOf(q)===bank.cat)&&(!bank.difficulty||q.difficulty===bank.difficulty)&&(!bank.status||q.status===bank.status)&&(!bank.search||(idOf(q)+' '+q.question_text).toLowerCase().includes(bank.search.toLowerCase())));
 bankCache={key:cacheKey,rows:filtered};
 const pagesN=Math.max(1,Math.ceil(filtered.length/20));bank.page=Math.min(bank.page,pagesN);
 const rows=filtered.slice((bank.page-1)*20,bank.page*20);
 return heading('Question Bank','Browse the full archive and edit supported MCQs locally.','<button class="primary" data-page="add">'+icon('add')+' Add question</button>')+
 '<section class="panel"><form id="bank-filters" class="toolbar"><input name="search" placeholder="Search ID or question text" value="'+esc(bank.search)+'">'+select('age',ages,bank.age,'All ages')+select('cat',cats.map((c,i)=>[c,catNames[i]]),bank.cat,'All categories')+select('difficulty',['easy','medium','hard'],bank.difficulty,'All difficulties')+select('status',['active','draft','inactive'],bank.status,'All statuses')+'<button class="primary smallbtn">Apply</button></form>'+
 '<p class="muted">'+fmt(filtered.length)+' matching questions · Select a question to view details.</p><div class="tablewrap"><table><thead><tr><th>Select</th><th>Question ID</th><th>Age</th><th>Category / question</th><th>Difficulty</th><th>Status</th><th>Actions</th></tr></thead><tbody>'+
 rows.map(q=>'<tr><td><input type="checkbox" data-select="'+esc(idOf(q))+'" '+(selected.has(idOf(q))?'checked':'')+' aria-label="Select question"></td><td class="id">'+esc(idOf(q))+'</td><td>'+ageOf(q)+'</td><td><b>'+esc(catName(catOf(q)))+'</b><br>'+esc(q.question_text)+'<br><small>'+esc(subOf(q).replaceAll('_',' '))+'</small></td><td>'+esc(q.difficulty)+'</td><td><span class="status '+(q.status==='draft'?'draft':'')+'">'+esc(q.status||'unknown')+'</span></td><td><button class="secondary smallbtn" data-view="'+esc(idOf(q))+'">View</button> '+(editable(q)?'<button class="secondary smallbtn" data-edit="'+esc(idOf(q))+'">Edit</button>':'<small>Read-only</small>')+'</td></tr>').join('')+
 '</tbody></table></div>'+(rows.length?'':'<div class="empty">No matching questions.</div>')+'<div class="pager"><button class="secondary smallbtn" data-pg="-1" '+(bank.page<=1?'disabled':'')+'>Previous</button><span>Page '+bank.page+' of '+pagesN+'</span><button class="secondary smallbtn" data-pg="1" '+(bank.page>=pagesN?'disabled':'')+'>Next</button></div></section>';
}
function field(label,control,full=false){return '<label class="field '+(full?'full':'')+'">'+esc(label)+control+'</label>'}
function input(n,v='',type='text',required=false){return '<input name="'+esc(n)+'" type="'+type+'" value="'+esc(v)+'" '+(required?'required':'')+'>'}
function area(n,v=''){return '<textarea name="'+esc(n)+'" required>'+esc(v)+'</textarea>'}
function nextId(age,cat){
 const prefix=prefixes[cats.indexOf(cat)]||'LOG';const used=new Set(questions.map(idOf));
 for(let i=1;i<=9999;i++){const s=prefix+'-'+String(age).padStart(2,'0')+'-'+String(i).padStart(4,'0');if(!used.has(s))return s}return '';
}
function formPage(){
 const q=editing?questions.find(x=>idOf(x)===editing):null;
 const age=q?ageOf(q):10,cat=q?catOf(q):cats[0],op=q?opts(q):[];
 const labels=q?op.map(optId):['A','B','C','D'];
 return heading(q?'Edit Question':'Add Question',q?'Changes are saved only in this browser.':'Create a local multiple-choice question using the senior schema.')+
 '<section class="panel"><form id="question-form"><div class="formgrid">'+
 field('Age',select('age',ages,age))+field('Category',select('category',cats.map((c,i)=>[c,catNames[i]]),cat))+
 field('Question ID',input('id',q?idOf(q):nextId(age,cat),'text',true))+field('Subcategory',input('sub',q?subOf(q):'','text',true))+
 field('Question text',area('text',q?.question_text||''),true)+field('Instruction',input('instruction',q?.instruction||'Choose one answer.','text',true),true)+
 labels.map((l,i)=>field('Option '+l,input('opt'+l,op[i]?.text||'','text',!q||!!op[i]?.text))).join('')+
 field('Correct answer',select('correct',labels,q?answer(q):'A'))+
 field('Difficulty',select('difficulty',['easy','medium','hard'],q?.difficulty||'easy'))+
 field('Explanation',area('explanation',q?.explanation||''),true)+field('Marks',input('marks',q?.marks||1,'number',true))+
 field('Status',select('status',['draft','active','inactive'],q?.status||'draft'))+
 '<label class="check full"><input type="checkbox" name="shuffle" '+(q?.shuffle_options?'checked':'')+'> Shuffle options</label></div>'+
 '<div class="actions"><button type="button" class="secondary" data-act="form-preview">Preview</button><button class="primary">Save locally</button><button type="button" class="secondary" data-page="bank">Cancel</button></div><p id="form-error" role="alert"></p></form></section>';
}
function formQuestion(){
 const f=$('#question-form'),v=new FormData(f),old=editing?questions.find(q=>idOf(q)===editing):null;
 const q=old?structuredClone(old):{schema_version:1,language:'en',question_type:'text_mcq',instruction_audio:null,content:{render_type:'text'},answer:{type:'single_choice'}};
 const id=old?idOf(old):String(v.get('id')).trim(),age=old?ageOf(old):Number(v.get('age')),category=old?catOf(old):v.get('category');
 if(!id||(!old&&questions.some(x=>idOf(x)===id)))throw Error('Question ID is missing or already exists.');
 if(old&&id!==editing&&questions.some(x=>idOf(x)===id))throw Error('Question ID already exists.');
 if(!old&&!new RegExp('^'+prefixes[cats.indexOf(category)]+'-'+String(age).padStart(2,'0')+'-[0-9]{4}$').test(id))throw Error('Use PREFIX-AGE-NNNN for the selected age and category.');
 if(!f.reportValidity())throw Error('Complete all required fields.');
 const labels=old?opts(old).map(optId):['A','B','C','D'];
 const options=labels.map(l=>({id:l,text:String(v.get('opt'+l)||'').trim()}));
 if(!old&&(options.some(o=>!o.text)||new Set(options.map(o=>o.text.toLowerCase())).size!==4))throw Error('Enter four distinct options.');
 const marks=Number(v.get('marks'));if(!Number.isInteger(marks)||marks<1)throw Error('Marks must be a positive integer.');
 Object.assign(q,{question_id:id,question_text:String(v.get('text')).trim(),instruction:v.get('instruction'),difficulty:v.get('difficulty'),explanation:v.get('explanation'),marks,shuffle_options:v.has('shuffle'),status:v.get('status')});
 if(old&&'domain' in old){q.age_group=age;q.domain=category;q.subskill=v.get('sub');q.options=options.map((o,i)=>({...old.options[i],text:o.text}));q.correct_answer=v.get('correct')}
 else{q.age=age;q.category=category;q.sub_category=v.get('sub');q.content={...q.content,options:options.map((o,i)=>({...old?.content?.options?.[i],...o}))};q.answer={...q.answer,type:'single_choice',correct_id:v.get('correct')}}
 return q;
}
function fileFor(asset){
 if(!asset)return '';
 const s=typeof asset==='string'?asset:asset.file||asset.filename||asset.relative_path||'';
 const name=s.split(/[\\/]/).pop().toLowerCase();return assetMap[name]||'';
}
function previewCard(q,interactive=true){
 if(!q)return '<div class="empty">Select a question to preview.</div>';
 const op=opts(q),pal=palettes[theme],media=q.media||q.content?.media||{},imgs=media.image_assets||[];
 const images=imgs.filter(a=>!op.some(o=>o.asset_id&&o.asset_id===a.asset_id)).map(a=>fileFor(a)).filter(Boolean).map(s=>'<img class="thumb" src="'+esc(s)+'" alt="Question illustration">').join(' ');
 const audio=fileFor(media.audio_asset);
 return '<div class="preview-stage" style="background:linear-gradient(150deg,'+pal[0]+','+pal[1]+')"><div class="scene" aria-hidden="true" style="background-image:url(assets/backgrounds/'+themes[theme].toLowerCase().replaceAll(' ','-')+'.svg)"></div><div class="preview-box"><div class="eyebrow">'+esc(catName(catOf(q)))+' · Age '+ageOf(q)+'</div><h2>'+esc(q.question_text)+'</h2><p class="muted">'+esc(q.instruction)+'</p><div>'+images+'</div>'+(audio?'<audio controls src="'+esc(audio)+'"></audio>':'')+
 (mcq(q)?'<div class="answers">'+op.map(o=>'<button type="button" class="answer '+(previewChoice===optId(o)?'selected':'')+'" data-choice="'+esc(optId(o))+'"><b>'+esc(optId(o))+'</b>'+esc(o.text||'Image option')+(fileFor(imgs.find(a=>a.asset_id===o.asset_id))?'<br><img class="thumb" src="'+esc(fileFor(imgs.find(a=>a.asset_id===o.asset_id)))+'" alt="">':'')+'</button>').join('')+'</div>':'<div class="note">This interaction format is read-only in the admin preview.</div><details><summary>Original question content</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(JSON.stringify(q.content||q.display||{},null,2))+'</pre></details>')+
 (interactive&&previewChoice?'<p class="note">'+(previewChoice===answer(q)?'Correct answer.':'Try another answer.')+'</p>':'')+'</div></div>';
}
let previewList=[];
function setPreview(id){
 const q=questions.find(x=>idOf(x)===id);if(!q){notify('Question ID not found');return}
 previewList=[q,...questions.filter(x=>idOf(x)!==id&&ageOf(x)===ageOf(q)&&mcq(x)).slice(0,24)];
 previewIndex=0;previewChoice='';page='preview';render();window.scrollTo(0,0);
}
function previewPage(){
 if(!previewList.length)previewList=questions.filter(q=>mcq(q)&&opts(q).length===4).slice(0,25);
 const q=previewList[previewIndex];
 return heading('Quiz Preview','Explore a playful preview of supported multiple-choice questions.')+
 '<section class="panel"><div class="toolbar"><label>Background </label>'+select('theme',themes.map((t,i)=>[i,t]),theme)+'<span class="badge">Question '+(previewIndex+1)+' of '+previewList.length+'</span></div>'+
 '<form id="preview-find" class="toolbar"><input name="id" placeholder="Enter a question ID to preview" required><button class="secondary smallbtn">Load question</button></form>'+
 previewCard(q)+'<div class="pager"><button class="secondary" data-prev="-1" '+(previewIndex<=0?'disabled':'')+'>Back</button><button class="secondary" data-prev="1" '+(previewIndex>=previewList.length-1?'disabled':'')+'>Next</button></div></section>';
}
function modal(title,body){$('#modal-root').innerHTML='<div class="overlay"><section class="dialog" role="dialog" aria-modal="true"><div class="dialoghead"><h2>'+esc(title)+'</h2><button class="secondary smallbtn" data-act="close">Close</button></div>'+body+'</section></div>'}
function resultsPage(){
 return heading('Student Results','Fictional assessment records for demonstration.')+'<div class="note">Illustrative practice summaries only. These results do not provide a clinical diagnosis.</div>'+
 panel('Assessment attempts','Sample records · 25 questions per completed assessment','<div class="tablewrap"><table><thead><tr><th>Demo student</th><th>Age</th><th>Date</th><th>Status</th><th>Total</th>'+catNames.map(n=>'<th>'+esc(n)+'</th>').join('')+'</tr></thead><tbody>'+demoAttempts.map(a=>'<tr><td class="id">'+esc(a.studentId)+'</td><td>'+a.age+'</td><td>'+esc(a.date)+'</td><td><span class="status">'+esc(a.status)+'</span></td><td><b>'+a.scores.reduce((x,y)=>x+y,0)+'/25</b></td>'+a.scores.map(n=>'<td>'+n+'/5</td>').join('')+'</tr>').join('')+'</tbody></table></div>')+
 '<div style="margin-top:16px">'+panel('Practice summaries','Illustrative category averages',catNames.map((n,i)=>rowBar(n,Math.round(demoAttempts.reduce((s,a)=>s+a.scores[i],0)/Math.max(demoAttempts.length,1)*10)/10,5,colors[i])).join(''))+'</div>';
}
function toysPage(){
 return heading('Toy Categories','Manage local descriptions and learning connections.','<button class="primary" data-act="toy-add">'+icon('add')+' Add category</button>')+
 '<div class="note">Sample catalogue · Suggestions describe learning activities and can be edited locally.</div><div class="bottomgrid">'+state.toys.map((t,i)=>panel(t.name,catName(t.category),'<p>'+esc(t.description)+'</p><p class="muted">Suitable ages · '+esc(t.ageRange)+'</p><div class="actions"><span class="status">'+esc(t.status)+'</span><button class="secondary smallbtn" data-toy="'+i+'">Edit</button></div>')).join('')+'</div>';
}
function toyForm(i){
 const t=i===null?{}:state.toys[i];
 modal(i===null?'Add toy category':'Edit toy category','<form id="toy-form" data-index="'+(i===null?'new':i)+'"><div class="formgrid">'+
 field('Category name',input('name',t.name||'','text',true))+field('Learning category',select('category',cats.map((c,j)=>[c,catNames[j]]),t.category||cats[0]))+
 field('Description',area('description',t.description||''),true)+field('Suitable age range',input('ageRange',t.ageRange||'','text',true))+field('Status',select('status',['active','draft','inactive'],t.status||'active'))+
 '</div><div class="actions"><button class="primary">Save locally</button><button type="button" class="secondary" data-act="close">Cancel</button></div></form>');
}
function storagePage(){
 const files=window.storageList||[],images=files.filter(f=>f.type==='Image').length,audio=files.filter(f=>f.type==='Audio').length,bytes=files.reduce((s,f)=>s+f.bytes,0);
 return heading('Storage Overview','Local copies of media found in the supplied archive.')+
 '<div class="metrics">'+metric('Known files',fmt(files.length),'storage','','Archive')+metric('Images',images,'preview','blue','Archive')+metric('Audio files',audio,'layers','teal','Archive')+metric('Local file size',(bytes/1048576).toFixed(1)+' MB','usage','orange','Archive')+'</div>'+
 panel('Media library','Select a file to preview it. Related question IDs are shown when a filename is referenced.','<div class="tablewrap"><table><thead><tr><th>File</th><th>Type</th><th>Size</th><th>Related questions</th><th>Preview</th></tr></thead><tbody>'+files.map((f,i)=>'<tr><td>'+esc(f.name)+'</td><td>'+esc(f.type)+'</td><td>'+fmt(Math.ceil(f.bytes/1024))+' KB</td><td>'+fmt((window.assetRefs||{})[f.name.toLowerCase()]?.length||0)+'</td><td><button class="secondary smallbtn" data-file="'+i+'">Preview</button></td></tr>').join('')+'</tbody></table></div>');
}
function buildRefs(){
 const refs={};for(const q of questions){const s=JSON.stringify(q);for(const f of window.storageList||[]){if(s.toLowerCase().includes(f.name.toLowerCase()))(refs[f.name.toLowerCase()]??=[]).push(idOf(q))}}window.assetRefs=refs;
}
function usagePage(){
 const u=state.usage||window.usageDemo;
 return heading('Supabase Usage','Reporting summaries for the standalone demonstration.')+
 '<div class="note">No live Supabase connection. Application question counts are separate from billing and service usage metrics.</div>'+
 panel('Reporting summary','Period · '+u.period,'<div class="metriclist">'+Object.entries(u.metrics).map(([k,v])=>'<div class="card metric"><div class="label">'+esc(k)+'</div><h2>'+esc(v)+'</h2></div>').join('')+
 ['New questions','Question edits','Quiz attempts','Student answers'].map(k=>'<div class="card metric"><div class="label">'+k+'</div><h2>Unavailable</h2></div>').join('')+'</div>')+
 '<div style="margin-top:16px">'+panel('Reporting sources','What would be needed for live reporting','<p>Database and file usage, transfer, request counts, active users and function calls require authorized Supabase reporting. Historical edits require recorded activity. Current row counts cannot establish past edits.</p><form id="usage-form"><div class="actions"><label class="secondary">Import reporting summary <input type="file" name="file" accept=".json,application/json" required></label><button class="primary">Load locally</button></div></form><p class="muted">Use the same JSON structure as data/usage.json. Imported values are labelled as a local reporting summary.</p>')+'</div>';
}
function transferPage(){
 const filter=bank.cat||'';
 return heading('Import and Export','Review JSON before adding it to the local workspace.')+
 '<div class="bottomgrid">'+panel('Import questions','Accept a JSON array or an object with a questions array.','<form id="import-form"><input type="file" name="file" accept=".json,application/json" required><div class="actions"><button class="primary">Review import</button></div></form><div id="import-review"></div>')+
 panel('Export questions','Downloads preserve the current question fields.','<form id="export-form"><div class="formgrid">'+field('Export scope',select('scope',[['all','All questions'],['age','Selected age'],['category','Selected category'],['selected','Selected in Question Bank']],'all'),true)+field('Age',select('age',ages,10))+field('Category',select('category',cats.map((c,i)=>[c,catNames[i]]),filter||cats[0]))+'</div><div class="actions"><button class="primary">Download JSON</button></div></form>')+'</div>';
}
function historyPage(){
 return heading('Activity History','Actions recorded by this standalone demo.')+panel('Local activity','This history covers actions in this browser only.',state.history.length?'<div class="tablewrap"><table><thead><tr><th>Date and time</th><th>Action</th><th>Question ID</th></tr></thead><tbody>'+state.history.map(h=>'<tr><td>'+esc(new Date(h.date).toLocaleString())+'</td><td>'+esc(h.action)+'</td><td>'+esc(h.id||'—')+'</td></tr>').join('')+'</tbody></table></div>':'<div class="empty">No local activity yet.</div>');
}
function settingsPage(){
 return heading('Settings','Manage this standalone workspace.')+
 panel('Demo workspace','Changes are stored in this browser using local browser storage.','<div class="actions"><button class="secondary" data-act="signin">Show demo entry screen</button><button class="secondary" data-act="backup">Export workspace changes</button><button class="danger" data-act="reset">Reset demo data</button></div><p class="muted" style="margin-top:14px">Reset clears only this panel’s local changes, toy edits and activity. Archive files remain unchanged.</p>');
}
function signin(){
 $('#app').innerHTML='<main class="signin panel"><div class="brand"><div class="brandmark">Y</div><div><strong>Y-clusive</strong><span>Admin workspace</span></div></div><div class="eyebrow">Standalone demonstration</div><h1>Welcome back</h1><p class="muted">Enter the local demonstration workspace.</p><div class="note" style="margin-top:18px">This entry screen is a demonstration and provides no production administrator access.</div><button class="primary" data-act="enter">Enter demo workspace '+icon('arrow')+'</button></main>';
}
function render(){
 const views={dashboard,bank:bankPage,add:formPage,preview:previewPage,results:resultsPage,toy:toysPage,storage:storagePage,usage:usagePage,transfer:transferPage,history:historyPage,settings:settingsPage};
 $('#app').innerHTML=shell(views[page]());$('#modal-root').innerHTML='';
 if(page==='add'&&editing){const f=$('#question-form');f.elements.age.disabled=true;f.elements.category.disabled=true;f.elements.namedItem('id').readOnly=true}
}
function go(p){page=p;if(p!=='add')editing=null;if(p==='add')editing=null;render();window.scrollTo(0,0)}
function download(name,obj){
 const blob=new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function reviewImport(rows){
 const existing=new Set(questions.map(idOf)),seen=new Set();importRows=[];importIssues=[];
 for(const q of rows){
  const id=q&&idOf(q);
  if(!id||typeof id!=='string'||!q.question_text||!ages.includes(ageOf(q))||!cats.includes(catOf(q))){importIssues.push('Invalid record');continue}
  if(existing.has(id)||seen.has(id)){importIssues.push('Duplicate: '+id);continue}
  if(mcq(q)&&(!opts(q).length||!opts(q).some(o=>optId(o)===answer(q)))){importIssues.push('Invalid answer: '+id);continue}
  seen.add(id);importRows.push(q);
 }
 const a={},c={};for(const q of importRows){a[ageOf(q)]=(a[ageOf(q)]||0)+1;c[catOf(q)]=(c[catOf(q)]||0)+1}
 const duplicates=importIssues.filter(x=>x.startsWith('Duplicate:')).length;
 $('#import-review').innerHTML='<div class="note" style="margin-top:12px">Found '+fmt(rows.length)+' · Valid '+fmt(importRows.length)+' · Invalid '+fmt(importIssues.length-duplicates)+' · Duplicates '+fmt(duplicates)+'</div>'+
 '<details><summary>Distribution and issues</summary><p>'+esc(JSON.stringify(a))+'</p><p>'+esc(JSON.stringify(c))+'</p><p>'+esc(importIssues.slice(0,30).join(', '))+'</p></details>'+
 '<button class="primary" data-act="import-confirm" '+(!importRows.length?'disabled':'')+'>Add valid records locally</button>';
}
function closeModal(){$('#modal-root').innerHTML='';previewChoice=''}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,[data-act]');if(!b||b.disabled)return;
 const d=b.dataset;
 try{
  if(d.page){go(d.page);return}
  if(d.pg){bank.page+=Number(d.pg);render();return}
  if(d.view){const q=questions.find(x=>idOf(x)===d.view);previewChoice='';modal(d.view,previewCard(q)+'<p class="muted" style="margin-top:12px">'+esc(q.question_type)+' · '+esc(subOf(q))+'</p><div class="actions"><button class="secondary" data-open-preview="'+esc(d.view)+'">Open in quiz preview</button></div>');return}
  if(d.openPreview){setPreview(d.openPreview);return}
  if(d.edit){editing=d.edit;page='add';render();window.scrollTo(0,0);return}
  if(d.toy!==undefined){toyForm(Number(d.toy));return}
  if(d.file!==undefined){
   const f=window.storageList[Number(d.file)],refs=(window.assetRefs||{})[f.name.toLowerCase()]||[];
   modal(f.name,(f.type==='Image'?'<img src="'+esc(f.path)+'" alt="Media preview" style="max-width:100%;max-height:300px">':'<audio controls src="'+esc(f.path)+'"></audio>')+'<p class="muted">Related question IDs</p><p>'+esc(refs.slice(0,50).join(', ')||'None found')+'</p>');return;
  }
  if(d.prev){previewIndex=Math.max(0,Math.min(previewList.length-1,previewIndex+Number(d.prev)));previewChoice='';render();return}
  if(d.choice){previewChoice=d.choice;if($('#modal-root').innerHTML){const dialog=b.closest('.dialog');dialog.querySelectorAll('.answer').forEach(x=>x.classList.toggle('selected',x.dataset.choice===d.choice));notify('Option '+d.choice+' selected')}else render();return}
  switch(d.act){
   case 'menu':$('.sidebar').classList.toggle('open');$('.mobile-overlay').classList.toggle('open');break;
   case 'close':closeModal();break;
   case 'form-preview':{const q=formQuestion();previewChoice='';modal('Question preview',previewCard(q));break}
   case 'toy-add':toyForm(null);break;
   case 'signin':signin();break;
   case 'enter':go('dashboard');break;
   case 'backup':download('yclusive-workspace-changes.json',state);await record('Workspace changes exported');notify('Workspace exported');break;
   case 'reset':
    modal('Reset local demo data','<p>This removes this panel’s local edits, imported questions, toy changes and activity history.</p><div class="actions"><button class="danger" data-act="reset-confirm">Confirm reset</button><button class="secondary" data-act="close">Cancel</button></div>');break;
   case 'reset-confirm':
    state={edits:{},added:[],toys:structuredClone(window.seedToys),history:[],settings:{}};await saveState();rebuild();selected.clear();previewList=[];window.assetRefs=null;closeModal();go('settings');notify('Demo workspace reset');break;
   case 'import-confirm':
    state.added.push(...importRows);await record('JSON imported · '+importRows.length+' questions');importRows=[];render();notify('Import saved locally');break;
  }
 }catch(err){notify(err.message||'Could not complete action')}
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.dataset.select!==undefined){if(el.checked)selected.add(el.dataset.select);else selected.delete(el.dataset.select)}
 if(el.name==='theme'){theme=Number(el.value);previewChoice='';render()}
 if(el.closest('#question-form')&&!editing&&['age','category'].includes(el.name)){
  const f=$('#question-form');f.elements.id.value=nextId(Number(f.elements.age.value),f.elements.category.value);
 }
});
document.addEventListener('submit',async e=>{
 const f=e.target,formId=f.getAttribute('id');e.preventDefault();
 try{
  if(formId==='bank-filters'){const v=new FormData(f);bank={search:v.get('search')||'',age:v.get('age'),cat:v.get('cat'),difficulty:v.get('difficulty'),status:v.get('status'),page:1};render()}
  if(formId==='question-form'){
   const q=formQuestion(),id=idOf(q);
   if(editing){state.edits[editing]=q;await record('Question edited',id)}else{state.added.push(q);await record('Question added',id)}
   editing=null;previewList=[];window.assetRefs=null;go('bank');notify('Question saved locally');
  }
  if(formId==='toy-form'){
   const t=Object.fromEntries(new FormData(f)),idx=f.dataset.index;
   if(idx==='new')state.toys.push(t);else state.toys[Number(idx)]={...state.toys[Number(idx)],...t};
   await record('Toy category updated');closeModal();render();notify('Toy category saved');
  }
  if(formId==='import-form'){
   const file=f.elements.file.files[0];const obj=JSON.parse(await file.text());const rows=Array.isArray(obj)?obj:obj.questions;
   if(!Array.isArray(rows))throw Error('Expected an array or an object with a questions array.');
   reviewImport(rows);
  }
  if(formId==='export-form'){
   const v=new FormData(f),scope=v.get('scope');
   const rows=questions.filter(q=>scope==='all'||scope==='age'&&ageOf(q)===Number(v.get('age'))||scope==='category'&&catOf(q)===v.get('category')||scope==='selected'&&selected.has(idOf(q)));
   if(!rows.length)throw Error('No questions match the selected scope.');
   download('yclusive-questions-'+scope+'.json',rows);await record('JSON exported · '+rows.length+' questions');notify('JSON download prepared');
  }
  if(formId==='usage-form'){
   const u=JSON.parse(await f.elements.file.files[0].text());
   if(typeof u.period!=='string'||!u.metrics||typeof u.metrics!=='object'||Array.isArray(u.metrics))throw Error('Expected a period and metrics object.');
   state.usage=u;await record('Reporting summary imported');render();notify('Summary loaded locally');
  }
  if(formId==='preview-find'){setPreview(String(f.elements.id.value).trim())}
 }catch(err){if($('#form-error'))$('#form-error').textContent=err.message;else notify(err.message||'Invalid data')}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
// Build the media reference index only when the storage view is opened.
const originalGo=go;
go=function(p){if(p==='storage'&&!window.assetRefs)buildRefs();originalGo(p)};
const navigateLoaded=go;
go=async function(p){
 if(['bank','add','preview','storage','transfer'].includes(p)&&!dataLoaded){
  $('#app').innerHTML='<div class="panel loading">Loading question workspace…</div>';
  try{await ensureQuestions()}catch(e){render();notify(e.message);return}
 }
 navigateLoaded(p);
};
load();
