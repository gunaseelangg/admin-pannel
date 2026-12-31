const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=name=>JSON.parse(fs.readFileSync(path.join(root,'data',name+'.json'),'utf8'));
const assert=(condition,message)=>{if(!condition)throw Error(message);console.log('PASS',message)};
const all=[];
for(let age=3;age<=15;age++){
 const rows=read('questions-'+age);
 assert(rows.length===(age<=9?2500:500),'Age '+age+' record count');
 assert(rows.every(q=>Number(q.age??q.age_group)===age),'Age '+age+' field values');
 all.push(...rows);
}
assert(all.length===20500,'Total question count');
assert(new Set(all.map(q=>q.question_id)).size===all.length,'Unique question IDs');
assert(all.every(q=>q.question_id&&q.question_text&&(q.category||q.domain)),'Required question fields');
assert(read('storage').every(f=>fs.existsSync(path.join(root,f.path))),'Included media files');
