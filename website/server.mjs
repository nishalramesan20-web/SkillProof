import {initStudio,handleStudio} from './student-studio.mjs';
import http from 'node:http';
import {getNews,sources} from './news.mjs';
import {catalog} from './student-catalog.mjs';
import {publicDays} from './holiday-events.mjs';
import {validDate,validateEvent,occurrences,exportCalendar} from './calendar-store.mjs';
import {examCalendar} from './exam-calendar.mjs';
import {aiAvailable,aiProvider,answerStudent as answerCloud,resourceAnswer,nptelCourses} from './student-assistant.mjs';
import {execFile} from 'node:child_process';
import {openDatabase} from './database.mjs';
import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto';
import {readFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.dirname(fileURLToPath(import.meta.url));
const dataDir=process.env.SKILLPROOF_DATA_DIR||path.join(root,'data');
const db=await openDatabase(dataDir);
await db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE NOT NULL,hash TEXT NOT NULL,salt TEXT NOT NULL,profile TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid INTEGER REFERENCES users(id) ON DELETE CASCADE,expires INTEGER);
CREATE TABLE IF NOT EXISTS files(id INTEGER PRIMARY KEY,uid INTEGER REFERENCES users(id) ON DELETE CASCADE,type TEXT,name TEXT,bytes BLOB);
CREATE TABLE IF NOT EXISTS entries(id INTEGER PRIMARY KEY,uid INTEGER REFERENCES users(id) ON DELETE CASCADE,kind TEXT,body TEXT,public INTEGER,file INTEGER REFERENCES files(id) ON DELETE SET NULL);
CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY,sender INTEGER REFERENCES users(id) ON DELETE CASCADE,recipient INTEGER REFERENCES users(id) ON DELETE CASCADE,body TEXT,created INTEGER);
CREATE TABLE IF NOT EXISTS blocks(uid INTEGER REFERENCES users(id) ON DELETE CASCADE,other INTEGER REFERENCES users(id) ON DELETE CASCADE,PRIMARY KEY(uid,other));
CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY,uid INTEGER REFERENCES users(id) ON DELETE CASCADE,other INTEGER REFERENCES users(id) ON DELETE CASCADE,reason TEXT,created INTEGER);
CREATE TABLE IF NOT EXISTS reminders(id INTEGER PRIMARY KEY,uid INTEGER REFERENCES users(id) ON DELETE CASCADE,title TEXT,url TEXT,due TEXT);
CREATE TABLE IF NOT EXISTS calendar_events(id INTEGER PRIMARY KEY,uid INTEGER REFERENCES users(id) ON DELETE CASCADE,data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS learning(uid INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, preferences TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS entry_owner ON entries(uid);
CREATE INDEX IF NOT EXISTS message_pair ON messages(sender,recipient,id);`);
await initStudio(db);
const q=s=>db.prepare(s);
const fail=(status,message)=>{throw Object.assign(new Error(message),{status});};
const str=(v,n=500)=>typeof v==='string'?v.trim().slice(0,n):'';
function url(v){const s=str(v,1000);if(!s)return '';try{const u=new URL(s);if(!['https:','http:'].includes(u.protocol))throw 0;return u.href;}catch{fail(400,'Use a valid http or https link.');}}
const prof=u=>JSON.parse(u.profile);
const own=u=>({id:u.id,...prof(u)});
const pub=u=>{const p=prof(u);return {id:u.id,name:p.name,headline:p.headline,about:p.about,college:p.college,skills:p.skills,github:p.github,linkedin:p.linkedin,website:p.website,avatar:p.avatar,public:true,chat:p.chat};};
const blocked=async (a,b)=>!!(await q('SELECT 1 FROM blocks WHERE (uid=? AND other=?) OR (uid=? AND other=?)').get(a,b,b,a));
const limits=new Map();
function throttle(k,n,ms){let v=limits.get(k);if(!v||v.until<Date.now()){v={n:0,until:Date.now()+ms};limits.set(k,v);}if(++v.n>n)fail(429,'Please try again later.');}
async function answerFor(uid,messages){
 if(!aiAvailable())fail(503,'Online AI is not configured on the server.');
 throttle('ai-user:'+uid,10,60000);
 const daily=Math.max(1,Math.min(10000,Number(process.env.SKILLPROOF_AI_DAILY_LIMIT)||100));
 throttle('ai-day:'+new Date().toISOString().slice(0,10),daily,86400000);
 return answerCloud(messages);
}
setInterval(()=>{for(const [k,v] of limits)if(v.until<Date.now())limits.delete(k);},60000).unref();
function cookie(token,age){return 'sp_session='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age+(process.env.SECURE_COOKIE==='1'?'; Secure':'');}
async function session(res,id){const t=randomBytes(32).toString('hex');(await q('INSERT INTO sessions VALUES(?,?,?)').run(t,id,Date.now()+604800000));res.setHeader('Set-Cookie',cookie(t,604800));}
async function current(req){const t=(req.headers.cookie||'').match(/(?:^|;\s*)sp_session=([a-f0-9]{64})(?:;|$)/)?.[1];return t&&(await q('SELECT users.* FROM users JOIN sessions ON users.id=sessions.uid WHERE token=? AND expires>?').get(t,Date.now()));}
async function body(req){let chunks=[],size=0;for await(const c of req){size+=c.length;if(size>7500000)fail(413,'File too large.');chunks.push(c);}try{const b=JSON.parse(Buffer.concat(chunks).toString()||'{}');if(!b||typeof b!=='object'||Array.isArray(b))throw 0;return b;}catch{fail(400,'Invalid request.');}}
const entries=async (id,onlyPublic=false)=>(await q('SELECT id,kind,body,public,file FROM entries WHERE uid=?'+(onlyPublic?' AND public=1':'')+' ORDER BY id DESC').all(id)).map(e=>({...e,body:JSON.parse(e.body)}));
const server=http.createServer(async(req,res)=>{
res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','same-origin');res.setHeader('X-Frame-Options','DENY');
res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
const send=(o,s=200)=>{res.writeHead(s,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(o));};
try{
const u=new URL(req.url,'http://localhost'),p=u.pathname,m=req.method;
if(!p.startsWith('/api/')){
 const f={'/':'index.html','/app.js':'app.js','/style.css':'style.css','/learning.js':'learning.js','/student-tools.js':'student-tools.js','/studio.js':'studio.js','/translations.js':'translations.js','/geometry.svg':'geometry.svg','/pwa.js':'pwa.js','/sw.js':'sw.js','/manifest.webmanifest':'manifest.webmanifest','/icon-192.png':'icon-192.png','/icon-512.png':'icon-512.png','/icon-180.png':'icon-180.png'}[p];
 if(!f||m!=='GET')return send({error:'Not found'},404);
 const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',svg:'image/svg+xml',css:'text/css; charset=utf-8',webmanifest:'application/manifest+json',png:'image/png'};
 res.writeHead(200,{'Content-Type':mime[f.split('.').pop()],'Cache-Control':'no-cache'});return res.end(readFileSync(path.join(root,'public',f)));
}
if(p==='/api/health'&&m==='GET'){(await q('SELECT 1').get());return send({status:'ok'});}
if(m!=='GET'){let origin;try{origin=new URL(req.headers.origin).host;}catch{fail(403,'Invalid origin.');}if(origin!==req.headers.host||req.headers['sec-fetch-site']==='cross-site')fail(403,'Invalid origin.');if(!req.headers['content-type']?.startsWith('application/json'))fail(415,'JSON required.');}
const me=(await current(req));
if(p==='/api/me'&&m==='GET')return send({user:me?own(me):null});
if(['/api/register','/api/login'].includes(p)&&m==='POST'){
throttle('auth:'+req.socket.remoteAddress,30,600000);
const b=await body(req),email=str(b.email,254).toLowerCase(),pw=typeof b.password==='string'?b.password:'';
if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||pw.length<10||pw.length>128)fail(400,'Enter a valid email and password of 10–128 characters.');
let user=(await q('SELECT * FROM users WHERE email=?').get(email));
if(p==='/api/register'){const name=str(b.name,80);if(!name)fail(400,'Name required.');if(user)fail(409,'Unable to create account. Try signing in.');const salt=randomBytes(16).toString('hex'),hash=scryptSync(pw,salt,64).toString('hex');const id=(await q('INSERT INTO users(email,hash,salt,profile) VALUES(?,?,?,?)').run(email,hash,salt,JSON.stringify({name,public:false,chat:false}))).lastInsertRowid;user=(await q('SELECT * FROM users WHERE id=?').get(id));}
else{const hash=scryptSync(pw,user?.salt||'invalid-account',64);if(!user||!timingSafeEqual(hash,Buffer.from(user.hash,'hex')))fail(401,'Incorrect email or password.');}
(await session(res,user.id));return send({user:own(user)});
}
if(/^\/api\/public\/\d+$/.test(p)&&m==='GET'){
const id=+p.split('/').pop(),u=(await q('SELECT * FROM users WHERE id=?').get(id));
if(!u||!prof(u).public)fail(404,'Portfolio unavailable.');
return send({user:pub(u),entries:(await entries(id,true))});
}
if(/^\/api\/public-file\/\d+$/.test(p)&&m==='GET'){
const f=(await q('SELECT * FROM files WHERE id=?').get(+p.split('/').pop()));
if(!f)fail(404,'File not found.');
const owner=(await q('SELECT * FROM users WHERE id=?').get(f.uid)),op=prof(owner);
if(!op.public||!(op.avatar===f.id||(await q('SELECT 1 FROM entries WHERE uid=? AND file=? AND public=1').get(f.uid,f.id))))fail(404,'File not found.');
res.writeHead(200,{'Content-Type':f.type,'Content-Disposition':f.type==='application/pdf'?'attachment; filename="certificate.pdf"':'inline','Cache-Control':'no-store'});return res.end(Buffer.from(f.bytes));
}
if(!me)fail(401,'Please sign in.');
if(m!=='GET')throttle('user:'+me.id,180,60000);
if(p.startsWith('/api/studio/'))return await handleStudio({req,p,m,me,q,body:()=>body(req),send,fail,answerStudent:messages=>answerFor(me.id,messages)});
if(p==='/api/logout'&&m==='POST'){const t=(req.headers.cookie||'').match(/sp_session=([a-f0-9]{64})/)?.[1];(await q('DELETE FROM sessions WHERE token=?').run(t||''));res.setHeader('Set-Cookie',cookie('',0));return send({ok:true});}
if(p==='/api/profile'&&m==='POST'){const b=await body(req),old=prof(me);const next={name:str(b.name,80),headline:str(b.headline,120),college:str(b.college,120),about:str(b.about,2000),skills:str(b.skills,500),github:url(b.github),linkedin:url(b.linkedin),website:url(b.website),public:b.public===true,chat:b.chat===true,avatar:old.avatar||null};if(!next.name)fail(400,'Name required.');if(b.avatar===null)next.avatar=null;else if(b.avatar){const f=(await q('SELECT id,type FROM files WHERE id=? AND uid=?').get(Number(b.avatar),me.id));if(!f||!f.type.startsWith('image/'))fail(400,'Invalid photo.');next.avatar=f.id;}(await q('UPDATE users SET profile=? WHERE id=?').run(JSON.stringify(next),me.id));return send({user:{id:me.id,...next}});}
if(p==='/api/files'&&m==='POST'){const b=await body(req),bytes=Buffer.from(str(b.data,7300000),'base64'),type=str(b.type,40);const valid=(type==='image/png'&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))||(type==='image/jpeg'&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255)||(type==='image/webp'&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP')||(type==='application/pdf'&&bytes.toString('ascii',0,5)==='%PDF-');if(!valid||bytes.length>5242880)fail(400,'Upload PNG, JPEG, WebP or PDF up to 5 MB.');const id=(await q('INSERT INTO files(uid,type,name,bytes) VALUES(?,?,?,?)').run(me.id,type,str(b.name,150),bytes)).lastInsertRowid;return send({id});}
if(/^\/api\/files\/\d+$/.test(p)&&m==='GET'){const f=(await q('SELECT * FROM files WHERE id=?').get(+p.split('/').pop()));if(!f)fail(404,'File not found.');const owner=(await q('SELECT * FROM users WHERE id=?').get(f.uid)),op=prof(owner);const visible=op.public&&(op.avatar===f.id||!!(await q('SELECT 1 FROM entries WHERE uid=? AND file=? AND public=1').get(f.uid,f.id)));if(f.uid!==me.id&&(!visible||(await blocked(me.id,f.uid))))fail(403,'Private file.');res.writeHead(200,{'Content-Type':f.type,'Content-Disposition':f.type==='application/pdf'?'attachment; filename="certificate.pdf"':'inline','Cache-Control':'no-store'});return res.end(Buffer.from(f.bytes));}
if(p==='/api/entries'&&m==='GET')return send({entries:(await entries(me.id))});
if(p==='/api/entries'&&m==='POST'){const b=await body(req),kind=str(b.kind,20),title=str(b.title,150);if(!['project','certificate'].includes(kind)||!title)fail(400,'Title required.');const content={title,description:str(b.description,2000),issuer:str(b.issuer,150),date:str(b.date,20),link:url(b.link),tech:str(b.tech,300)};let file=null;if(b.file){const f=(await q('SELECT id FROM files WHERE id=? AND uid=?').get(Number(b.file),me.id));if(!f)fail(400,'Invalid file.');file=f.id;}if(b.id){const r=(await q('UPDATE entries SET kind=?,body=?,public=?,file=? WHERE id=? AND uid=?').run(kind,JSON.stringify(content),b.public===true?1:0,file,Number(b.id),me.id));if(!r.changes)fail(404,'Entry not found.');}else (await q('INSERT INTO entries(uid,kind,body,public,file) VALUES(?,?,?,?,?)').run(me.id,kind,JSON.stringify(content),b.public===true?1:0,file));return send({entries:(await entries(me.id))});}
if(/^\/api\/entries\/\d+$/.test(p)&&m==='DELETE'){(await q('DELETE FROM entries WHERE id=? AND uid=?').run(+p.split('/').pop(),me.id));return send({entries:(await entries(me.id))});}
if(p==='/api/explore'&&m==='GET'){const search=str(u.searchParams.get('q'),100).toLowerCase();const users=(await q('SELECT * FROM users WHERE id<>? AND id NOT IN (SELECT other FROM blocks WHERE uid=? UNION SELECT uid FROM blocks WHERE other=?) ORDER BY id DESC').all(me.id,me.id,me.id)).filter(x=>prof(x).public).map(pub).filter(x=>(x.name+' '+x.skills+' '+x.headline).toLowerCase().includes(search)).slice(0,100);return send({users});}
if(/^\/api\/portfolio\/\d+$/.test(p)&&m==='GET'){const id=+p.split('/').pop(),user=(await q('SELECT * FROM users WHERE id=?').get(id));if(!user||(id!==me.id&&(!prof(user).public||(await blocked(me.id,id)))))fail(404,'Portfolio unavailable.');return send({user:pub(user),entries:(await entries(id,id!==me.id))});}
if(p==='/api/messages'&&m==='GET'){const other=Number(u.searchParams.get('with'));if(!other){const users=(await q('SELECT * FROM users WHERE id IN (SELECT CASE WHEN sender=? THEN recipient ELSE sender END FROM messages WHERE sender=? OR recipient=?) AND id NOT IN (SELECT other FROM blocks WHERE uid=? UNION SELECT uid FROM blocks WHERE other=?)').all(me.id,me.id,me.id,me.id,me.id)).map(pub);return send({users});}if((await blocked(me.id,other)))fail(403,'Conversation unavailable.');return send({messages:(await q('SELECT id,sender,body,created FROM messages WHERE (sender=? AND recipient=?) OR (sender=? AND recipient=?) ORDER BY id DESC LIMIT 200').all(me.id,other,other,me.id)).reverse()});}
if(p==='/api/messages'&&m==='POST'){const b=await body(req),other=Number(b.to),target=(await q('SELECT * FROM users WHERE id=?').get(other)),text=str(b.text,1500);if(!target||other===me.id||!prof(me).public||!prof(me).chat||!prof(target).public||!prof(target).chat||(await blocked(me.id,other))||!text)fail(403,'Both profiles must be public with chat enabled.');throttle('chat:'+me.id,30,60000);(await q('INSERT INTO messages(sender,recipient,body,created) VALUES(?,?,?,?)').run(me.id,other,text,Date.now()));return send({ok:true});}
if(['/api/block','/api/report'].includes(p)&&m==='POST'){const b=await body(req),other=Number(b.id);if(other===me.id||!(await q('SELECT id FROM users WHERE id=?').get(other)))fail(400,'Invalid user.');if(p==='/api/block')(await q('INSERT OR IGNORE INTO blocks VALUES(?,?)').run(me.id,other));else{const reason=str(b.reason,500);if(!reason)fail(400,'Reason required.');(await q('INSERT INTO reports(uid,other,reason,created) VALUES(?,?,?,?)').run(me.id,other,reason,Date.now()));}return send({ok:true});}
if(p==='/api/news-sources'&&m==='GET')return send({sources});
if(p==='/api/news'&&m==='GET'){try{return send(await getNews(u.searchParams.get('category')||'world'));}catch{return send({error:'This news feed is unavailable. Try another source or open the publisher website.'},503);}}
if(p==='/api/learning'&&m==='GET'){const row=(await q('SELECT preferences FROM learning WHERE uid=?').get(me.id));return send({preferences:row?JSON.parse(row.preferences):{}});}
if(p==='/api/learning'&&m==='POST'){
const b=await body(req),json=JSON.stringify(b);
if(json.length>32000)fail(400,'Learning preferences are too large.');
const allowed=['mode','branch','sem','university','syllabusUrl','board','grade','subject','boardUrl','exam','internQuery','done','jobs','custom','courseName','courseTerm','courseUrl','nptelQuery'];
if(Object.keys(b).some(k=>!allowed.includes(k)))fail(400,'Invalid learning preferences.');
for(const key of ['syllabusUrl','boardUrl','courseUrl'])if(b[key])b[key]=url(b[key]);
if(b.jobs&&!Array.isArray(b.jobs))fail(400,'Invalid saved opportunities.');
if(b.jobs){if(b.jobs.length>100)fail(400,'Too many opportunities.');b.jobs=b.jobs.map(x=>({title:str(x.title,150),url:url(x.url),due:str(x.due,10)}));}
(await q('INSERT INTO learning(uid,preferences) VALUES(?,?) ON CONFLICT(uid) DO UPDATE SET preferences=excluded.preferences').run(me.id,JSON.stringify(b)));return send({ok:true});
}
if(p==='/api/calendar'&&m==='GET'){
 const from=u.searchParams.get('from'),to=u.searchParams.get('to'),region=u.searchParams.get('region')||'Kerala';
 if(!validDate(from)||!validDate(to)||to<from||Date.parse(to)-Date.parse(from)>370*86400000||!['Kerala','India','None'].includes(region))fail(400,'Invalid calendar range.');
 const saved=(await q('SELECT * FROM calendar_events WHERE uid=?').all(me.id)).flatMap(r=>occurrences({...JSON.parse(r.data),id:r.id,uid:r.uid},from,to));
 const reminders=(await q('SELECT * FROM reminders WHERE uid=? AND due>=? AND due<=?').all(me.id,from,to)).map(r=>({id:r.id,title:r.title,start:r.due,end:r.due,allDay:true,category:'Reminder',url:r.url,legacy:true}));
 const days=await publicDays(from,to,region);
 return send({events:saved,reminders,days});
}
if(p==='/api/calendar-events'&&m==='POST'){
 const b=await body(req);let event;try{event=validateEvent(b);}catch(e){fail(400,e.message);}
 if((await q('SELECT count(*) AS n FROM calendar_events WHERE uid=?').get(me.id)).n>=1000&&!b.id)fail(400,'Calendar limit reached.');
 if(b.id){const r=(await q('UPDATE calendar_events SET data=? WHERE id=? AND uid=?').run(JSON.stringify(event),Number(b.id),me.id));if(!r.changes)fail(404,'Event not found.');}
 else (await q('INSERT INTO calendar_events(uid,data) VALUES(?,?)').run(me.id,JSON.stringify(event)));
 return send({ok:true});
}
if(/^\/api\/calendar-events\/\d+$/.test(p)&&m==='DELETE'){
 const r=(await q('DELETE FROM calendar_events WHERE id=? AND uid=?').run(+p.split('/').pop(),me.id));if(!r.changes)fail(404,'Event not found.');return send({ok:true});
}
if(p==='/api/calendar-export'&&m==='GET'){
 const events=(await q('SELECT * FROM calendar_events WHERE uid=?').all(me.id)).map(r=>({...JSON.parse(r.data),id:r.id,uid:r.uid}));
 res.writeHead(200,{'Content-Type':'text/calendar; charset=utf-8','Content-Disposition':'attachment; filename="skillproof-calendar.ics"','Cache-Control':'no-store'});
 return res.end(exportCalendar(events));
}
if(p==='/api/reminders'&&m==='GET')return send({reminders:(await q('SELECT * FROM reminders WHERE uid=? ORDER BY due').all(me.id))});
if(p==='/api/reminders'&&m==='POST'){
const b=await body(req),title=str(b.title,150),due=str(b.due,10),link=url(b.link||b.url);
if(!title||!/^\d{4}-\d{2}-\d{2}$/.test(due)||Number.isNaN(Date.parse(due)))fail(400,'Enter a title and valid date.');
(await q('INSERT INTO reminders(uid,title,url,due) VALUES(?,?,?,?)').run(me.id,title,link,due));
return send({ok:true});
}
if(/^\/api\/reminders\/\d+$/.test(p)&&m==='DELETE'){
(await q('DELETE FROM reminders WHERE id=? AND uid=?').run(+p.split('/').pop(),me.id));return send({ok:true});
}
if(p==='/api/student-catalog'&&m==='GET')return send(catalog());
if(p==='/api/exam-calendar'&&m==='GET')return send(await examCalendar());
if(p==='/api/nptel'&&m==='GET'){
 try{return send({courses:await nptelCourses(str(u.searchParams.get('q'),100))});}
 catch{return send({error:'NPTEL is unavailable right now. Open its official catalog and try again later.'},503);}
}
if(p==='/api/assistant'&&m==='GET')return send({available:aiAvailable(),provider:aiProvider()});
if(p==='/api/assistant'&&m==='POST'){
 throttle('assistant:'+me.id,12,60000);
 const b=await body(req);
 if(!Array.isArray(b.messages)||b.messages.length<1||b.messages.length>12)fail(400,'Ask a question.');
 const messages=b.messages.map(x=>({role:x?.role,content:str(x?.content,3000)}));
 if(messages.some(x=>!['user','assistant'].includes(x.role)||!x.content)||messages.at(-1).role!=='user')fail(400,'Invalid conversation.');
 if(!aiAvailable())return send(await resourceAnswer(messages.at(-1).content));
 try{return send(await answerFor(me.id,messages));}
 catch(e){if(e.status)throw e;const safe=['Could not reach the GPT service. Please try again.','The OpenAI API key was rejected. Restart SkillProof with a valid key.','OpenAI rate or usage limit reached. Check API billing and try again later.','GPT could not answer. Check the API model and access, then try again.','GPT returned no answer. Please try again.'];return send({error:safe.includes(e.message)?e.message:'GPT service unavailable. Please try again.'},503);}
}
return send({error:'Not found'},404);
}catch(e){if(!res.headersSent)send({error:e.status?e.message:'Something went wrong. Please try again.'},e.status||500);else res.end();}
});
server.listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1',()=>{const address='http://localhost:'+server.address().port;console.log('SkillProof: '+address);if(process.env.SKILLPROOF_OPEN==='1' && process.platform==='win32')execFile('rundll32.exe',['url.dll,FileProtocolHandler',address]);});




server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port 3000 is already in use. Close the other SkillProof window and try again.':e.message);process.exitCode=1;});

