import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const dir=mkdtempSync(path.join(tmpdir(),'skillproof-studio-test-')),port=35190+Math.floor(Math.random()*1000),base='http://127.0.0.1:'+port;
const server=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../server.mjs');
const child=spawn(process.execPath,[server],{env:{...process.env,PORT:String(port),HOST:'127.0.0.1',SKILLPROOF_OPEN:'0',SKILLPROOF_DATA_DIR:dir,OPENAI_API_KEY:'',SKILLPROOF_LOCAL_AI_URL:process.env.TEST_LOCAL_AI||''},stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function call(route,data,cookie='',method){
 const r=await fetch(base+'/api/'+route,{method:method||(data===undefined?'GET':'POST'),headers:{...(data!==undefined?{'Content-Type':'application/json',Origin:base}:{}),...(cookie?{Cookie:cookie}:{})},body:data===undefined?undefined:JSON.stringify(data),signal:AbortSignal.timeout(200000)});
 return {status:r.status,json:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]};
}
try{
 for(let i=0;i<100;i++){try{if((await fetch(base)).ok)break;}catch{}if(i===99)throw Error('Startup failed');await wait(100);}
 const a=await call('register',{name:'Asha',email:'asha@example.test',password:'test-password-123'}),b=await call('register',{name:'Ben',email:'ben@example.test',password:'test-password-456'});
 assert.equal(a.status,200);assert.equal(b.status,200);
 const item=await call('studio/items',{kind:'flashcard',data:{front:'What is a stack?',back:'A LIFO structure.',subject:'CS',due:'2027-01-01'}},a.cookie);assert.equal(item.status,200);
 assert.equal((await call('studio/items',undefined,b.cookie)).json.items.length,0);
 assert.equal((await call('studio/review',{id:item.json.id,rating:'Good',date:'2027-01-01'},a.cookie)).json.due,'2027-01-04');
 assert.equal((await call('studio/items/'+item.json.id,{},b.cookie,'DELETE')).status,404);
 assert.equal((await call('studio/items',{kind:'session',data:{subject:'Math',minutes:25,date:'2027-01-01'}},a.cookie)).status,200);
 assert.equal((await call('studio/items',{kind:'task',data:{title:'Read',subject:'Math',date:'2027-01-01',minutes:30}},a.cookie)).status,200);
 assert.equal((await call('studio/items',{kind:'opportunity',data:{title:'Course',url:'javascript:alert(1)',due:'2027-01-01'}},a.cookie)).status,400);
 const qs=await call('studio/quiz/questions?exam=JEE%20Main',undefined,a.cookie);assert.equal(qs.json.questions.length,5);assert.ok(!('correct' in qs.json.questions[0]));
 const quiz=await call('studio/quiz',{exam:'JEE Main',answers:[1,2,1,2,1],date:'2027-01-01'},a.cookie);assert.equal(quiz.json.score,5);
 assert.equal((await call('studio/quiz',{exam:'toString'},a.cookie)).status,400);
 const group=await call('studio/groups',{title:'Math group',subject:'Math'},a.cookie),g=group.json.id;assert.ok(g);
 assert.equal((await call('studio/groups/'+g+'/posts',undefined,b.cookie)).status,403);
 assert.equal((await call('studio/groups/'+g+'/join',{},b.cookie)).status,200);
 assert.equal((await call('studio/groups/'+g+'/posts',{body:'Hello'},b.cookie)).status,200);
 const post=(await call('studio/groups/'+g+'/posts',undefined,a.cookie)).json.posts[0];assert.equal(post.authorId,b.json.user.id);
 assert.equal((await call('studio/groups/'+g+'/ban',{uid:b.json.user.id},a.cookie)).status,200);
 assert.equal((await call('studio/groups/'+g+'/join',{},b.cookie)).status,403);
 assert.equal((await call('studio/groups/'+g+'/unban',{uid:b.json.user.id},a.cookie)).status,200);
 assert.equal((await call('studio/groups/'+g+'/join',{},b.cookie)).status,200);
 assert.equal((await call('studio/flashcards',{subject:'Physics',notes:'Velocity is displacement per unit time. Speed is distance per unit time.',date:'2027-01-01'},a.cookie)).status,503);
 console.log('PASS: studio ownership, review scheduling, sessions, tasks, links, quiz scoring, group privacy and moderation');
}finally{child.kill();await new Promise(r=>child.once('exit',r));rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:100});}
