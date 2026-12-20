import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const dir=mkdtempSync(path.join(tmpdir(),'skillproof-test-'));
const port=34000+Math.floor(Math.random()*10000),base='http://127.0.0.1:'+port;
const proc=spawn(process.execPath,[new URL('./server.mjs',import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1')],{env:{...process.env,PORT:String(port),SKILLPROOF_DATA_DIR:dir,OPENAI_API_KEY:''},stdio:['ignore','pipe','pipe']});
let stderr='';proc.stderr.on('data',d=>stderr+=d);
async function call(route,data,cookie='',method){const r=await fetch(base+'/api/'+route,{method:method||(data===undefined?'GET':'POST'),headers:{...(data!==undefined?{'Content-Type':'application/json',Origin:base}:{}),...(cookie?{Cookie:cookie}:{})},body:data===undefined?undefined:JSON.stringify(data)});return {status:r.status,body:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]};}
try{
for(let i=0;i<80;i++){try{await fetch(base+'/api/me');break;}catch{if(i===79)throw Error(stderr);await new Promise(r=>setTimeout(r,100));}}
const a=await call('register',{name:'Asha',email:'asha@example.test',password:'test-password-123'});
assert.equal(a.status,200);const ac=a.cookie,aid=a.body.user.id;
const b=await call('register',{name:'Ben',email:'ben@example.test',password:'test-password-456'});assert.equal(b.status,200);const bc=b.cookie,bid=b.body.user.id;
assert.equal((await call('learning',{mode:'BTech',branch:'Mechanical Engineering',sem:'3',custom:{'BTech|Mechanical Engineering|3':['Fluid mechanics']}},ac)).status,200);
assert.equal((await call('learning',undefined,ac)).body.preferences.sem,'3');
assert.deepEqual((await call('learning',undefined,bc)).body.preferences,{});
assert.equal((await call('learning',{unknown:true},ac)).status,400);
assert.equal((await call('news-sources',undefined,ac)).body.sources.length,10);
assert.equal((await call('news?category=invalid',undefined,ac)).status,503);
assert.equal((await call('public/'+aid)).status,404);
assert.equal((await call('explore',undefined,bc)).body.users.length,0);
assert.equal((await call('profile',{name:'Asha',skills:'Python',public:true,chat:true},ac)).status,200);
assert.equal((await call('profile',{name:'Ben',public:true,chat:true},bc)).status,200);
const e=await call('entries',{kind:'project',title:'Portfolio',description:'A project',public:true},ac);assert.equal(e.status,200);
await call('entries',{kind:'certificate',title:'Private certificate',public:false},ac);
assert.equal((await call('public/'+aid)).body.entries.length,1);
assert.equal((await call('explore',undefined,bc)).body.users.length,1);
assert.equal((await call('messages',{to:aid,text:'Hello'},bc)).status,200);
assert.equal((await call('messages?with='+bid,undefined,ac)).body.messages[0].body,'Hello');
assert.equal((await call('block',{id:bid},ac)).status,200);
assert.equal((await call('messages',{to:aid,text:'Again'},bc)).status,403);
assert.equal((await call('portfolio/'+aid,undefined,bc)).status,404);
assert.equal((await call('entries/'+e.body.entries[0].id,{},bc,'DELETE')).status,200);
assert.equal((await call('public/'+aid)).body.entries.length,1);
const catalog=(await call('student-catalog',undefined,ac)).body;
assert.ok(catalog.ktu.CSE.some(x=>x.sem===8));
assert.ok(catalog.school.CBSE['12']);
assert.equal((await call('assistant',undefined,ac)).body.available,false);
const answer=await call('assistant',{messages:[{role:'user',content:'NEET'}]},ac);
assert.equal(answer.body.mode,'Resource search');
assert.ok(answer.body.sources.some(x=>x.title==='NEET'));
assert.equal((await call('assistant',{messages:[{role:'system',content:'test'}]},ac)).status,400);
assert.equal((await call('guide',{question:'Python'},ac)).status,404);
assert.equal((await call('reminders',{title:'Course',due:'2027-01-01',link:'https://nptel.ac.in'},ac)).status,200);
assert.equal((await call('reminders',undefined,ac)).body.reminders.length,1);
await call('logout',{},ac);assert.equal((await call('entries',undefined,ac)).status,401);
assert.equal((await call('login',{email:'asha@example.test',password:'test-password-123'})).status,200);
console.log('PASS: authentication, privacy, public portfolio, entries, ownership, messaging, blocking, syllabus, assistant, reminders and logout');
}finally{proc.kill();await new Promise(r=>proc.once('exit',r));rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:100});}

