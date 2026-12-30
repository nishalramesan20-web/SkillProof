import {validDate} from './calendar-store.mjs';
const today=()=>new Date().toISOString().slice(0,10);
const plus=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
export async function initStudio(db){
 await db.exec("CREATE TABLE IF NOT EXISTS studio_items(id INTEGER PRIMARY KEY,uid INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,kind TEXT NOT NULL,data TEXT NOT NULL,updated INTEGER NOT NULL);"+
 "CREATE INDEX IF NOT EXISTS studio_owner ON studio_items(uid,kind);"+
 "CREATE TABLE IF NOT EXISTS studio_groups(id INTEGER PRIMARY KEY,owner INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,title TEXT NOT NULL,subject TEXT NOT NULL,description TEXT NOT NULL);"+
 "CREATE TABLE IF NOT EXISTS studio_members(gid INTEGER REFERENCES studio_groups(id) ON DELETE CASCADE,uid INTEGER REFERENCES users(id) ON DELETE CASCADE,PRIMARY KEY(gid,uid));"+
 "CREATE TABLE IF NOT EXISTS studio_bans(gid INTEGER REFERENCES studio_groups(id) ON DELETE CASCADE,uid INTEGER REFERENCES users(id) ON DELETE CASCADE,PRIMARY KEY(gid,uid));"+
"CREATE TABLE IF NOT EXISTS studio_posts(id INTEGER PRIMARY KEY,gid INTEGER REFERENCES studio_groups(id) ON DELETE CASCADE,uid INTEGER REFERENCES users(id) ON DELETE CASCADE,body TEXT NOT NULL,created INTEGER NOT NULL);"+
 "CREATE TABLE IF NOT EXISTS studio_reports(id INTEGER PRIMARY KEY,post INTEGER REFERENCES studio_posts(id) ON DELETE CASCADE,uid INTEGER REFERENCES users(id) ON DELETE CASCADE,reason TEXT NOT NULL);");
}
function clean(kind,b,fail){
 const str=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'';
 const date=(x)=>validDate(x)?x:'';
 const required=(x)=>{if(!x)fail(400,'Please fill in the required fields.');return x;};
 const link=x=>{if(!x)return '';try{const u=new URL(x);if(!['https:','http:'].includes(u.protocol))throw 0;return u.href.slice(0,1000);}catch{fail(400,'Use a valid web link.');}};
 if(kind==='flashcard')return {front:required(str(b.front,1000)),back:required(str(b.back,3000)),subject:str(b.subject,100)||'General',due:date(b.due)||today(),interval:Math.max(0,Math.min(365,Number(b.interval)||0)),reviews:Math.max(0,Number(b.reviews)||0)};
 if(kind==='doubt')return {question:required(str(b.question,1500)),answer:required(str(b.answer,12000)),subject:str(b.subject,100)||'General'};
 if(kind==='opportunity')return {title:required(str(b.title,150)),url:required(link(str(b.url,1000))),due:required(date(b.due)),category:['Internship','Scholarship','Course','Other'].includes(b.category)?b.category:'Other',notes:str(b.notes,1000)};
 if(kind==='session'){const minutes=Number(b.minutes);if(!Number.isInteger(minutes)||minutes<1||minutes>720)fail(400,'Minutes must be between 1 and 720.');return {subject:required(str(b.subject,100)),minutes,date:required(date(b.date))};}
 if(kind==='task')return {subject:required(str(b.subject,100)),title:required(str(b.title,150)),date:required(date(b.date)),minutes:Math.max(5,Math.min(480,Math.round(Number(b.minutes)||30))),done:b.done===true};
 fail(400,'Unknown item type.');
}
import {quizBank} from './quiz-bank.mjs';
import {localizedQuiz} from './quiz-ml.mjs';
export async function handleStudio(ctx){
 const {p,m,me,q,body,send,fail,answerStudent}=ctx,uid=me.id;
 const item=async (id)=>{const r=(await q('SELECT * FROM studio_items WHERE id=? AND uid=?').get(id,uid));if(!r)fail(404,'Item not found.');return r;};
 const save=async (kind,data)=>(await q('INSERT INTO studio_items(uid,kind,data,updated) VALUES(?,?,?,?)').run(uid,kind,JSON.stringify(data),Date.now())).lastInsertRowid;
 if(p==='/api/studio/items'&&m==='GET'){
  const items=(await q('SELECT id,kind,data,updated FROM studio_items WHERE uid=? ORDER BY updated DESC LIMIT 5000').all(uid)).map(r=>({...r,data:JSON.parse(r.data)}));return send({items});
 }
 if(p==='/api/studio/items'&&m==='POST'){
  const b=await body(),data=clean(b.kind,b.data||{},fail);return send({id:(await save(b.kind,data))});
 }
 let match=p.match(/^\/api\/studio\/items\/(\d+)$/);
 if(match&&['POST','DELETE'].includes(m)){
  const r=(await item(+match[1]));
  if(m==='DELETE'){(await q('DELETE FROM studio_items WHERE id=? AND uid=?').run(r.id,uid));return send({ok:true});}
  const b=await body(),data=clean(r.kind,b.data||{},fail);
  (await q('UPDATE studio_items SET data=?,updated=? WHERE id=? AND uid=?').run(JSON.stringify(data),Date.now(),r.id,uid));return send({ok:true});
 }
 if(p==='/api/studio/review'&&m==='POST'){
  const b=await body(),r=(await item(Number(b.id)));if(r.kind!=='flashcard'||!['Again','Hard','Good','Easy'].includes(b.rating))fail(400,'Invalid review.');
  const d=JSON.parse(r.data),interval=b.rating==='Again'?0:b.rating==='Hard'?1:b.rating==='Good'?Math.min(365,Math.max(3,(d.interval||1)*2)):Math.min(365,Math.max(7,(d.interval||1)*3));
  const date=validDate(b.date)?b.date:today(),next={...d,interval,due:plus(date,interval),reviews:(d.reviews||0)+1};
  (await q('UPDATE studio_items SET data=?,updated=? WHERE id=? AND uid=?').run(JSON.stringify(next),Date.now(),r.id,uid));
  (await save('review',{subject:d.subject,date,rating:b.rating,card:r.id}));return send({due:next.due});
 }
 if(p==='/api/studio/flashcards'&&m==='POST'){
  const b=await body(),notes=typeof b.notes==='string'?b.notes.trim().slice(0,6000):'',subject=typeof b.subject==='string'?b.subject.trim().slice(0,100):'General';
  if(notes.length<30)fail(400,'Add at least 30 characters of study notes.');
  try{
   const a=await answerStudent([{role:'user',content:'Create 5 concise study flashcards from the notes below. Return only a JSON array of objects with string fields front and back. Use only information in the notes. Subject: '+subject+(b.language==='ml'?'\nWrite card text in Malayalam.':'')+'\nNotes:\n'+notes.slice(0,2200)}]);
   const raw=a.text.slice(a.text.indexOf('['),a.text.lastIndexOf(']')+1),cards=JSON.parse(raw);
   if(!Array.isArray(cards)||!cards.length)throw 0;
   const ids=[];for(const c of cards.slice(0,10)){const d=clean('flashcard',{...c,subject,due:validDate(b.date)?b.date:today()},fail);ids.push((await save('flashcard',d)));}
   return send({count:ids.length});
  }catch(e){if(e.status)throw e;fail(503,'Online AI could not generate the cards. Check the API connection or add cards manually.');}
 }
 if(p==='/api/studio/quiz'&&m==='GET')return send({exams:Object.keys(quizBank)});
 if(p==='/api/studio/quiz'&&m==='POST'){
  const b=await body(),raw=Object.hasOwn(quizBank,b.exam)?quizBank[b.exam]:null;if(!raw)fail(400,'Choose a practice exam.');
  const bank=localizedQuiz(raw,b.exam,b.language);
  const answers=Array.isArray(b.answers)?b.answers:[],results=bank.map((x,i)=>({question:x.q,options:x.options,correct:x.correct,selected:Number.isInteger(answers[i])?answers[i]:-1,explanation:x.explanation}));
  const score=results.filter(x=>x.selected===x.correct).length;
  const id=(await save('quizResult',{exam:b.exam,score,total:bank.length,date:validDate(b.date)?b.date:today()}));return send({id,score,total:bank.length,results});
 }
 if(p==='/api/studio/quiz/questions'&&m==='GET'){
  const params=new URL(ctx.req.url,'http://localhost').searchParams,exam=params.get('exam'),raw=Object.hasOwn(quizBank,exam)?quizBank[exam]:null;if(!raw)fail(404,'Exam not found.');
  const bank=localizedQuiz(raw,exam,params.get('language'));
  return send({questions:bank.map(x=>({question:x.q,options:x.options}))});
 }
 if(p==='/api/studio/groups'&&m==='GET'){
  const groups=(await q('SELECT g.*,u.profile AS ownerProfile,(SELECT count(*) FROM studio_members WHERE gid=g.id) AS members,EXISTS(SELECT 1 FROM studio_members WHERE gid=g.id AND uid=?) AS joined FROM studio_groups g JOIN users u ON u.id=g.owner ORDER BY g.id DESC LIMIT 200').all(uid)).map(g=>({id:g.id,title:g.title,subject:g.subject,description:g.description,owner:g.owner===uid,ownerName:JSON.parse(g.ownerProfile).name,members:g.members,joined:!!g.joined}));return send({groups});
 }
 if(p==='/api/studio/groups'&&m==='POST'){
  const b=await body(),title=typeof b.title==='string'?b.title.trim().slice(0,100):'',subject=typeof b.subject==='string'?b.subject.trim().slice(0,80):'',description=typeof b.description==='string'?b.description.trim().slice(0,500):'';
  if(!title||!subject)fail(400,'Title and subject are required.');
  const id=(await q('INSERT INTO studio_groups(owner,title,subject,description) VALUES(?,?,?,?)').run(uid,title,subject,description)).lastInsertRowid;
  (await q('INSERT INTO studio_members VALUES(?,?)').run(id,uid));return send({id});
 }
 match=p.match(/^\/api\/studio\/groups\/(\d+)\/(join|leave|posts|report|remove|reports|ban|bans|unban)$/);
 if(match){
  const gid=+match[1],action=match[2],g=(await q('SELECT * FROM studio_groups WHERE id=?').get(gid));if(!g)fail(404,'Group not found.');
  const member=!!(await q('SELECT 1 FROM studio_members WHERE gid=? AND uid=?').get(gid,uid));
  if(action==='join'&&m==='POST'){if((await q('SELECT 1 FROM studio_bans WHERE gid=? AND uid=?').get(gid,uid)))fail(403,'You cannot rejoin this group.');(await q('INSERT OR IGNORE INTO studio_members VALUES(?,?)').run(gid,uid));return send({ok:true});}
  if(action==='leave'&&m==='POST'){if(g.owner===uid)fail(400,'Group owners cannot leave their group.');(await q('DELETE FROM studio_members WHERE gid=? AND uid=?').run(gid,uid));return send({ok:true});}
  if(!member)fail(403,'Join this group first.');
  if(action==='posts'&&m==='GET'){
   const posts=(await q('SELECT p.*,u.profile FROM studio_posts p JOIN users u ON u.id=p.uid WHERE gid=? ORDER BY p.id DESC LIMIT 100').all(gid)).map(p=>({id:p.id,body:p.body,created:p.created,name:JSON.parse(p.profile).name,own:p.uid===uid,authorId:g.owner===uid?p.uid:undefined}));return send({posts});
  }
  if(action==='posts'&&m==='POST'){
   const b=await body(),text=typeof b.body==='string'?b.body.trim().slice(0,1500):'';if(!text)fail(400,'Write a message.');
   (await q('INSERT INTO studio_posts(gid,uid,body,created) VALUES(?,?,?,?)').run(gid,uid,text,Date.now()));return send({ok:true});
  }
  if(action==='report'&&m==='POST'){
   const b=await body(),post=(await q('SELECT id FROM studio_posts WHERE id=? AND gid=?').get(Number(b.post),gid)),reason=typeof b.reason==='string'?b.reason.trim().slice(0,500):'';
   if(!post||!reason)fail(400,'Select a post and give a reason.');(await q('INSERT INTO studio_reports(post,uid,reason) VALUES(?,?,?)').run(post.id,uid,reason));const author=(await q('SELECT uid FROM studio_posts WHERE id=?').get(post.id)).uid;if(author!==uid)(await q('INSERT INTO reports(uid,other,reason,created) VALUES(?,?,?,?)').run(uid,author,'Study group '+gid+': '+reason,Date.now()));return send({ok:true});
  }
  if(action==='reports'&&m==='GET'&&g.owner===uid)return send({reports:(await q('SELECT r.id,r.post,r.reason FROM studio_reports r JOIN studio_posts p ON p.id=r.post WHERE p.gid=?').all(gid))});
  if(action==='remove'&&m==='POST'){
   const b=await body(),post=(await q('SELECT * FROM studio_posts WHERE id=? AND gid=?').get(Number(b.post),gid));if(!post)fail(404,'Post not found.');
   if(g.owner!==uid&&post.uid!==uid)fail(403,'Only the owner or author can remove this post.');
   (await q('DELETE FROM studio_posts WHERE id=?').run(post.id));return send({ok:true});
  }
  if(action==='ban'&&m==='POST'&&g.owner===uid){
   const b=await body(),other=Number(b.uid);if(other===uid||!(await q('SELECT 1 FROM studio_members WHERE gid=? AND uid=?').get(gid,other)))fail(400,'Member not found.');
   (await q('INSERT OR IGNORE INTO studio_bans VALUES(?,?)').run(gid,other));(await q('DELETE FROM studio_members WHERE gid=? AND uid=?').run(gid,other));return send({ok:true});
  }
  if(action==='bans'&&m==='GET'&&g.owner===uid)return send({bans:(await q('SELECT b.uid,u.profile FROM studio_bans b JOIN users u ON u.id=b.uid WHERE gid=?').all(gid)).map(x=>({uid:x.uid,name:JSON.parse(x.profile).name}))});
  if(action==='unban'&&m==='POST'&&g.owner===uid){const b=await body();(await q('DELETE FROM studio_bans WHERE gid=? AND uid=?').run(gid,Number(b.uid)));return send({ok:true});}
  fail(403,'Action unavailable.');
 }
 return send({error:'Studio route not found.'},404);
}
