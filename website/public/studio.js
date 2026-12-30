"use strict";
let studioView="",studioGroup=0,quizState=null,plannerPreview=[],timerBusy=false;
const studioTiles=[
 ["Smart Revision","✦","Turn notes into flashcards and review them on a schedule."],
 ["Mock Exams","▤","Try short practice sets and review explanations."],
 ["Progress Analytics","▥","See study time, reviews and quiz results."],
 ["Focus Timer","◷","Time a study session and take a break."],
 ["Malayalam Mode","അ","Switch the interface between English and Malayalam."],
 ["Resume Builder","▧","Build a résumé from your portfolio and print it."],
 ["Study Groups","◎","Join subject groups and share moderated discussions."],
 ["Opportunity Tracker","◇","Save course, scholarship and internship deadlines."],
 ["Doubt Notebook","▣","Keep questions and explanations for later."],
 ["Personal Study Planner","▦","Plan study tasks around a deadline."]
];
const todayKey=()=>dateKey(new Date());
const dayPlus=(s,n)=>dateKey(plus(dateFrom(s),n));
function studioGo(view){studioView=view;studioGroup=0;quizState=null;plannerPreview=[];return renderStudio();}
function studioSelect(parent,label,values,current){
 const l=el("label",label),s=el("select");for(const v of values){const o=el("option",v);o.value=v;s.append(o);}if(current)s.value=current;l.append(s);parent.append(l);return s;
}
function studioForm(parent,title,fields,save,button="Save"){
 const c=panel(title),f=el("form"),inputs={};
 for(const [key,label,type="text",value="",required=true] of fields)inputs[key]=field(f,label,key,value,type,required);
 submit(f,button,async d=>{await save(Object.fromEntries(d),inputs);});c.append(f);parent.append(c);return {c,f,inputs};
}
async function studioItems(){return (await api("studio/items")).items;}
async function saveStudio(kind,data,id){await api("studio/items"+(id?"/"+id:""),id?{data}:{kind,data});}
async function removeStudio(id){if(confirm("Delete this saved item?")){await api("studio/items/"+id,{},"DELETE");await renderStudio();}}
function studioBack(root){root.append(actions(btn("← Study studio",()=>studioGo(""),"secondary")));}
function studioCard(root,title,sub){const c=panel(title);if(sub)c.append(el("small",sub));root.append(c);return c;}
function studioList(root,rows,kind){
 const c=studioCard(root,"Saved items");
 if(!rows.length)c.append(empty("Nothing saved yet."));
 for(const row of rows){
  const d=row.data,entry=el("div",null,"entry user-content");
  add(entry,el("h3",d.title||d.front||d.question||d.subject),el("p",d.back||d.answer||d.notes||""),el("small",[d.subject,d.due||d.date,d.minutes?d.minutes+" min":"",d.done?"Completed":""].filter(Boolean).join(" · ")));
  if(d.url)entry.append(link("Open opportunity",d.url));
  if(kind==="opportunity")entry.append(actions(btn("Add to calendar",async()=>{await api("calendar-events",{title:d.title+" deadline",start:d.due,end:d.due,allDay:true,category:"Study",notes:d.url});notice("Added to calendar.");},"secondary")));
  if(kind==="task")entry.append(actions(btn(d.done?"Mark incomplete":"Mark complete",async()=>{await saveStudio("task",{...d,done:!d.done},row.id);await renderStudio();},"secondary"),
   btn("Add to calendar",async()=>{await api("calendar-events",{title:d.title,start:d.date,end:d.date,allDay:true,category:"Study",notes:d.subject+" · "+d.minutes+" min"});notice("Added to calendar.");},"secondary")));
  if(kind!=="session")entry.append(actions(btn("Edit",()=>editStudio(kind,row,root),"secondary"),btn("Delete",()=>removeStudio(row.id),"danger")));
  else entry.append(actions(btn("Delete",()=>removeStudio(row.id),"danger")));
  c.append(entry);
 }
}
const studioFields={
 flashcard:[["front","Question","textarea"],["back","Answer","textarea"],["subject","Subject"],["due","Review date","date"]],
 doubt:[["question","Question","textarea"],["answer","Explanation","textarea"],["subject","Subject"]],
 opportunity:[["title","Opportunity name"],["url","Website link","url"],["due","Deadline","date"],["notes","Notes","textarea","",false]],
 task:[["title","Task name"],["subject","Subject"],["date","Study date","date"],["minutes","Minutes","number","30"]],
 session:[["subject","Subject"],["minutes","Minutes","number","25"],["date","Study date","date"]]
};
function editStudio(kind,row,root){
 const dlg=el("dialog",null,"calendar-dialog"),f=el("form");dlg.append(el("h3","Edit saved item"),f);
 for(const [key,label,type="text",value="",required=true] of studioFields[kind]){
  const v=row.data[key]??value;field(f,label,key,v,type,required);
 }
 if(kind==="opportunity")studioSelect(f,"Category",["Internship","Scholarship","Course","Other"],row.data.category).name="category";
 const close=()=>{dlg.close();dlg.remove();};
 submit(f,"Save changes",async d=>{await saveStudio(kind,{...row.data,...Object.fromEntries(d)},row.id);close();await renderStudio();});
 f.append(actions(btn("Cancel",close,"secondary")));dlg.addEventListener("cancel",()=>dlg.remove());document.body.append(dlg);dlg.showModal();
}
function addStudioForm(root,kind,title){
 const fields=studioFields[kind].map(([k,l,t="text",v="",r=true])=>[k,l,t,t==="date"?todayKey():v,r]);
 const form=studioForm(root,title,fields,async d=>{if(kind==="opportunity")d.category=category.value;await saveStudio(kind,d);await renderStudio();notice("Saved.");});
 let category;if(kind==="opportunity"){category=studioSelect(form.f,"Category",["Internship","Scholarship","Course","Other"],"Internship");form.f.insertBefore(category.parentElement,form.f.lastElementChild);}
}
async function renderStudio(){
 const p=$("page");p.replaceChildren();
 if(!studioView){
  const intro=el("section",null,"hero");add(intro,el("div","STUDENT TOOLKIT","eyebrow"),el("h1","Study studio"),el("p","Plan, practice and keep track of your learning in one place."));p.append(intro);
  const grid=el("div",null,"studio-grid");for(const [name,icon,desc] of studioTiles){
   const c=panel(),symbol=el("span",icon,"studio-icon");symbol.setAttribute("aria-hidden","true");
   add(c,symbol,el("h3",name),el("p",desc),btn("Open",()=>studioGo(name),"secondary"));grid.append(c);
  }p.append(grid);return;
 }
 if(studioView==="Malayalam Mode"){studioBack(p);const c=studioCard(p,"Language","Choose the language for the interface.");c.append(actions(btn("English",()=>setLanguage("en")),btn("മലയാളം",()=>setLanguage("ml"))));return;}
 const items=await studioItems(),by=k=>items.filter(x=>x.kind===k);
 studioBack(p);p.append(el("h2",studioView));
 if(studioView==="Smart Revision")return renderRevision(p,by("flashcard"));
 if(studioView==="Mock Exams")return renderQuiz(p,by("quizResult"));
 if(studioView==="Progress Analytics")return renderAnalytics(p,items);
 if(studioView==="Focus Timer")return renderFocus(p,by("session"));
 if(studioView==="Resume Builder")return renderResume(p);
 if(studioView==="Study Groups")return renderGroups(p);
 if(studioView==="Opportunity Tracker"){addStudioForm(p,"opportunity","Add opportunity");return studioList(p,by("opportunity"),"opportunity");}
 if(studioView==="Doubt Notebook"){addStudioForm(p,"doubt","Add a doubt");return studioList(p,by("doubt"),"doubt");}
 if(studioView==="Personal Study Planner")return renderPlanner(p,by("task"));
}
function renderRevision(p,cards){
 const due=cards.filter(x=>x.data.due<=todayKey()).sort((a,b)=>a.data.due.localeCompare(b.data.due));
 const c=studioCard(p,"Review cards",due.length+" due today · "+cards.length+" saved");
 if(due.length){
  const card=due[0],box=el("div",null,"revision-card");box.append(el("h3",card.data.front,"user-content"));
  const reveal=btn("Reveal answer",()=>{box.append(el("p",card.data.back,"user-content"));reveal.remove();const a=actions();
   for(const rating of ["Again","Hard","Good","Easy"])a.append(btn(rating,async()=>{await api("studio/review",{id:card.id,rating,date:todayKey()});await renderStudio();},"secondary"));box.append(a);
  });box.append(reveal);c.append(box);
 }else c.append(empty("No cards due. Add cards or return on their review date."));
 const ai=panel("Create cards with AI"),f=el("form");field(f,"Subject","subject","General");field(f,"Study notes","notes","","textarea",true);
 submit(f,"Generate flashcards",async d=>{const j=await api("studio/flashcards",{...Object.fromEntries(d),date:todayKey(),language:uiLanguage});await renderStudio();notice(j.count+" cards saved.");});ai.append(f);p.append(ai);
 addStudioForm(p,"flashcard","Add a flashcard");studioList(p,cards,"flashcard");
}
async function renderQuiz(p,results){
 const c=studioCard(p,"Practice tests","Short original practice sets. These are not official exam papers.");
 if(!quizState){
  const exams=(await api("studio/quiz")).exams,s=studioSelect(c,"Exam or subject",exams);
  c.append(actions(btn("Start practice",async()=>{const language=uiLanguage,j=await api("studio/quiz/questions?exam="+encodeURIComponent(s.value)+"&language="+language);quizState={exam:s.value,language,questions:j.questions,started:Date.now()};await renderStudio();})));
 }else if(quizState.result){
  const r=quizState.result;c.append(el("h3","Score "+r.score+" / "+r.total));
  for(const x of r.results){const e=el("div",null,"entry");add(e,el("strong",x.question),el("p","Your answer: "+(x.options[x.selected]||"Skipped")),el("p","Correct: "+x.options[x.correct]),el("small",x.explanation));c.append(e);}
  c.append(btn("New practice",async()=>{quizState=null;await renderStudio();},"secondary"));
 }else{
  const f=el("form");c.append(el("h3",quizState.exam));
  quizState.questions.forEach((x,i)=>{const fs=el("fieldset");fs.append(el("legend",(i+1)+". "+x.question));x.options.forEach((o,k)=>{const l=el("label",null,"check"),r=el("input");r.type="radio";r.name="q"+i;r.value=String(k);l.append(r,el("span",o));fs.append(l);});f.append(fs);});
  submit(f,"Finish and score",async d=>{const answers=quizState.questions.map((_,i)=>d.has("q"+i)?Number(d.get("q"+i)):-1);quizState.result=await api("studio/quiz",{exam:quizState.exam,language:quizState.language,answers,date:todayKey()});await renderStudio();});
  f.append(actions(btn("Cancel practice",async()=>{quizState=null;await renderStudio();},"secondary")));c.append(f);
 }
 const h=studioCard(p,"Practice history");for(const r of results.slice(0,20))h.append(el("p",r.data.exam+" · "+r.data.score+"/"+r.data.total+" · "+r.data.date));if(!results.length)h.append(empty("No completed tests yet."));
}
function renderAnalytics(p,items){
 const sessions=items.filter(x=>x.kind==="session"),quizzes=items.filter(x=>x.kind==="quizResult"),reviews=items.filter(x=>x.kind==="review");
 const days=Array.from({length:7},(_,i)=>dayPlus(todayKey(),i-6)),counts=days.map(d=>sessions.filter(s=>s.data.date===d).reduce((a,s)=>a+s.data.minutes,0));
 const c=studioCard(p,"Last 7 days"),total=counts.reduce((a,b)=>a+b,0);c.append(el("h3",total+" study minutes"));
 days.forEach((d,i)=>{const row=el("div",null,"metric-row"),meter=el("meter");meter.min=0;meter.max=Math.max(60,...counts);meter.value=counts[i];add(row,el("span",d),meter,el("strong",counts[i]+" min"));c.append(row);});
 const q=studioCard(p,"Quiz accuracy by exam"),groups=new Map();for(const x of quizzes){const a=groups.get(x.data.exam)||[0,0];a[0]+=x.data.score;a[1]+=x.data.total;groups.set(x.data.exam,a);}
 for(const [name,[a,b]] of [...groups].sort((x,y)=>x[1][0]/x[1][1]-y[1][0]/y[1][1]))q.append(el("p",name+" · "+Math.round(a/b*100)+"% ("+a+"/"+b+")"));
 if(!groups.size)q.append(empty("Complete a practice test to see accuracy."));
 const r=studioCard(p,"Revision activity");r.append(el("p",reviews.length+" flashcard reviews recorded."));
 const subjects=new Map();for(const s of sessions)subjects.set(s.data.subject,(subjects.get(s.data.subject)||0)+s.data.minutes);
 const sc=studioCard(p,"Study time by subject");for(const [n,m] of subjects)sc.append(el("p",n+" · "+m+" min"));if(!subjects.size)sc.append(empty("Log a focus session to see subject totals."));
}
const timerKey=()=>user?"skillproof.timer."+user.id:"";
function getTimer(){try{return JSON.parse(localStorage.getItem(timerKey())||"null");}catch{return null;}}
function putTimer(t){if(t)localStorage.setItem(timerKey(),JSON.stringify(t));else localStorage.removeItem(timerKey());}
function remaining(t){return t?Math.max(0,t.running?t.end-Date.now():t.remaining):0;}
async function completeTimer(t){
 if(timerBusy||!user)return;timerBusy=true;
 try{if(t.kind==="focus")await saveStudio("session",{subject:t.subject,minutes:t.minutes,date:todayKey()});putTimer(null);notice(t.kind==="focus"?"Focus session saved.":"Break finished.");if(page==="Study studio"&&studioView==="Focus Timer")await renderStudio();}
 catch{notice("Could not save the session. It will retry.");}finally{timerBusy=false;}
}
setInterval(()=>{if(!user)return;const t=getTimer();if(!t)return;const display=$("timerDisplay");if(display)display.textContent=timerText(remaining(t));if(t.running&&remaining(t)<=0)completeTimer(t);},1000);
function timerText(ms){const s=Math.ceil(ms/1000);return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");}
function renderFocus(p,sessions){
 const t=getTimer(),c=studioCard(p,"Focus timer","Timer state stays on this browser. Completed focus sessions are saved to your account.");
 const display=el("div",timerText(remaining(t)),"timer-display");display.id="timerDisplay";c.append(display);
 if(t){
  c.append(el("p",t.kind==="focus"?t.subject:"Break"));
  c.append(actions(btn(t.running?"Pause":"Resume",async()=>{const ms=remaining(t);putTimer({...t,running:!t.running,remaining:ms,end:Date.now()+ms});await renderStudio();},"secondary"),
   btn("Finish now",async()=>{const elapsed=Math.max(1,Math.floor((t.minutes*60000-remaining(t))/60000));if(t.kind==="focus")await saveStudio("session",{subject:t.subject,minutes:elapsed,date:todayKey()});putTimer(null);await renderStudio();},"secondary"),
   btn("Cancel timer",async()=>{putTimer(null);await renderStudio();},"danger")));
 }else{
  const f=el("form");field(f,"Subject","subject","General","text",true);field(f,"Focus minutes","minutes","25","number",true);
  submit(f,"Start focus",async d=>{const minutes=Number(d.get("minutes"));if(!Number.isInteger(minutes)||minutes<1||minutes>120)throw Error("Choose 1–120 minutes.");putTimer({kind:"focus",subject:String(d.get("subject")).slice(0,100),minutes,running:true,remaining:minutes*60000,end:Date.now()+minutes*60000});await renderStudio();});
  f.append(actions(btn("Start 5-minute break",async()=>{putTimer({kind:"break",minutes:5,running:true,remaining:300000,end:Date.now()+300000});await renderStudio();},"secondary")));c.append(f);
 }
 addStudioForm(p,"session","Log study time manually");studioList(p,sessions,"session");
}

async function renderResume(p){
 await reloadItems();
 const c=studioCard(p,"Resume builder","Review your details before printing or downloading.");
 const f=el("form"),name=field(f,"Full name","name",user.name,"text",true),headline=field(f,"Headline","headline",user.headline||""),
  contact=field(f,"Contact or portfolio link","contact",user.website||user.github||""),summary=field(f,"Summary","summary",user.about||"","textarea"),
  skills=field(f,"Skills","skills",user.skills||"","textarea");
 const sheet=el("article",null,"resume-sheet user-content");
 function preview(){
  sheet.replaceChildren();add(sheet,el("h1",name.value),el("h3",headline.value),el("p",contact.value),el("h3","Summary"),el("p",summary.value),el("h3","Skills"),el("p",skills.value));
  for(const [kind,label] of [["project","Projects"],["certificate","Certificates"]]){
   const entries=items.filter(x=>x.kind===kind);if(!entries.length)continue;sheet.append(el("h3",label));
   for(const x of entries){add(sheet,el("strong",x.body.title),el("p",[x.body.description||x.body.issuer,x.body.tech,x.body.link].filter(Boolean).join(" · ")));}
  }
 }
 f.oninput=preview;f.onsubmit=e=>e.preventDefault();c.append(f);
 c.append(actions(btn("Print or save PDF",()=>{preview();document.body.classList.add("printing-resume");window.print();},"secondary"),
  btn("Download text",()=>{preview();const blob=new Blob([sheet.innerText],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download="SkillProof-Resume.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},"secondary")));
 p.append(sheet);preview();
}
window.addEventListener("afterprint",()=>document.body.classList.remove("printing-resume"));
async function renderGroups(p){
 const groups=(await api("studio/groups")).groups;
 if(studioGroup){
  const g=groups.find(x=>x.id===studioGroup);if(!g||!g.joined){studioGroup=0;return renderStudio();}
  const c=studioCard(p,g.title,g.subject+" · "+g.members+" members"),base="studio/groups/"+g.id+"/";
  c.append(actions(btn("All groups",async()=>{studioGroup=0;await renderStudio();},"secondary")));
  const f=el("form");field(f,"Message","body","","textarea",true);
  submit(f,"Post message",async d=>{await api(base+"posts",Object.fromEntries(d));await renderStudio();});c.append(f);
  if(g.owner){c.append(btn("View reports",async()=>{const r=await api(base+"reports");const box=el("div",null,"entry");if(!r.reports.length)box.append(empty("No reports."));for(const x of r.reports)box.append(el("p","Post "+x.post+" · "+x.reason,"user-content"));c.append(box);},"secondary"));}
  if(g.owner){c.append(btn("Manage removed members",async()=>{const r=await api(base+"bans");const box=el("div",null,"entry");if(!r.bans.length)box.append(empty("No removed members."));for(const b of r.bans){const row=el("p");add(row,el("span",b.name,"user-content"),btn("Allow rejoining",async()=>{await api(base+"unban",{uid:b.uid});await renderStudio();},"secondary"));box.append(row);}c.append(box);},"secondary"));}
  const posts=(await api(base+"posts")).posts;
  if(!posts.length)c.append(empty("No messages yet."));
  for(const post of posts){
   const e=el("div",null,"entry user-content");add(e,el("strong",post.name),el("small",new Date(post.created).toLocaleString()),el("p",post.body));
   const a=actions(btn("Report",async()=>{const reason=prompt("Reason for reporting this message");if(reason?.trim()){await api(base+"report",{post:post.id,reason});notice("Report sent to the group owner.");}},"secondary"));
   if(post.own||g.owner)a.append(btn("Remove",async()=>{if(confirm("Remove this group message?")){await api(base+"remove",{post:post.id});await renderStudio();}},"danger"));
   if(g.owner&&!post.own&&post.authorId)a.append(btn("Remove member",async()=>{if(confirm("Remove this member and prevent rejoining?")){await api(base+"ban",{uid:post.authorId});await renderStudio();}},"danger"));
   e.append(a);c.append(e);
  }
  if(!g.owner)c.append(actions(btn("Leave group",async()=>{await api(base+"leave",{});studioGroup=0;await renderStudio();},"secondary")));
  return;
 }
 const c=studioCard(p,"Subject groups","Joining shares your display name and posts with group members. Group owners can remove posts and members.");
 if(!groups.length)c.append(empty("No groups yet. Create one below."));
 for(const g of groups){
  const e=el("div",null,"entry user-content");add(e,el("h3",g.title),el("p",g.description),el("small",g.subject+" · "+g.members+" members · "+g.ownerName));
  e.append(actions(btn(g.joined?"Open group":"Join group",async()=>{if(!g.joined)await api("studio/groups/"+g.id+"/join",{});studioGroup=g.id;await renderStudio();},"secondary")));c.append(e);
 }
 studioForm(p,"Create a group",[["title","Group name"],["subject","Subject"],["description","Description","textarea","",false]],async d=>{const r=await api("studio/groups",d);studioGroup=r.id;await renderStudio();},"Create group");
}
function renderPlanner(p,tasks){
 const c=panel("Build a study plan"),f=el("form"),subjects=field(f,"Subjects (comma separated)","subjects","","text",true),
  start=field(f,"Start date","start",todayKey(),"date",true),deadline=field(f,"Deadline","deadline",dayPlus(todayKey(),7),"date",true),
  minutes=field(f,"Minutes per day","minutes","45","number",true);
 const preview=el("div");submit(f,"Preview plan",async()=>{
  const names=subjects.value.split(",").map(s=>s.trim()).filter(Boolean).slice(0,12),n=Number(minutes.value);
  const days=Math.round((Date.parse(deadline.value)-Date.parse(start.value))/86400000)+1;
  if(!names.length||!Number.isInteger(n)||n<5||n>480||days<1||days>60||!Number.isFinite(days))throw Error("Choose subjects, 5–480 minutes and a date range of 1–60 days.");
  plannerPreview=[];
  for(let i=0;i<days;i++){
   const subject=names[i%names.length];plannerPreview.push({title:"Study "+subject,subject,date:dayPlus(start.value,i),minutes:n,done:false});
  }
  preview.replaceChildren(el("h3","Plan preview"));
  for(const t of plannerPreview)preview.append(el("p",t.date+" · "+t.subject+" · "+t.minutes+" min"));
  preview.append(btn("Save plan",async()=>{const plan=plannerPreview;for(const t of plan)await saveStudio("task",t);plannerPreview=[];await renderStudio();notice("Study plan saved.");}));
 });c.append(f,preview);p.append(c);addStudioForm(p,"task","Add a study task");studioList(p,tasks,"task");
}


const ml={
 "Overview":"അവലോകനം","My profile":"എന്റെ പ്രൊഫൈൽ","Projects":"പ്രോജക്റ്റുകൾ","Certificates":"സർട്ടിഫിക്കറ്റുകൾ","Explore":"കണ്ടെത്തുക","Messages":"സന്ദേശങ്ങൾ","AI assistant":"AI സഹായി","News brief":"വാർത്താ സംഗ്രഹം","Learning hub":"പഠന കേന്ദ്രം","Calendar":"കലണ്ടർ","Study studio":"പഠന സ്റ്റുഡിയോ",
 "Sign out":"പുറത്തുകടക്കുക","Create account":"അക്കൗണ്ട് സൃഷ്ടിക്കുക","Full name":"പൂർണ്ണ പേര്","Email":"ഇമെയിൽ","Password":"പാസ്‌വേഡ്","Already have an account? Sign in":"അക്കൗണ്ട് ഉണ്ടോ? പ്രവേശിക്കുക","New here? Create account":"പുതിയ ആളാണോ? അക്കൗണ്ട് സൃഷ്ടിക്കുക",
 "Show what you can do.":"നിങ്ങളുടെ കഴിവുകൾ അവതരിപ്പിക്കുക.","Your portfolio, learning guide and student community in one place.":"പോർട്ട്ഫോളിയോയും പഠനവും വിദ്യാർത്ഥി സമൂഹവും ഒരിടത്ത്.","STUDENT WORKSPACE":"വിദ്യാർത്ഥി പ്രവർത്തനസ്ഥലം","WORKSPACE":"പ്രവർത്തനസ്ഥലം","Student account":"വിദ്യാർത്ഥി അക്കൗണ്ട്","YOUR STUDENT WORKSPACE":"നിങ്ങളുടെ പഠനസ്ഥലം","SKILLPROOF STUDIO":"SKILLPROOF സ്റ്റുഡിയോ","TODAY'S STUDY IDEA":"ഇന്നത്തെ പഠന ആശയം",
 "Edit profile":"പ്രൊഫൈൽ തിരുത്തുക","Explore students":"വിദ്യാർത്ഥികളെ കണ്ടെത്തുക","Skills":"കഴിവുകൾ","Portfolio visibility":"പോർട്ട്ഫോളിയോ ദൃശ്യത","Privacy settings":"സ്വകാര്യത ക്രമീകരണങ്ങൾ","Your reminders":"നിങ്ങളുടെ ഓർമ്മപ്പെടുത്തലുകൾ","No reminders yet.":"ഓർമ്മപ്പെടുത്തലുകൾ ഇതുവരെ ഇല്ല.","Open exam calendar":"പരീക്ഷാ കലണ്ടർ തുറക്കുക","Quick actions":"ദ്രുത പ്രവർത്തനങ്ങൾ","Add project":"പ്രോജക്റ്റ് ചേർക്കുക","Add certificate":"സർട്ടിഫിക്കറ്റ് ചേർക്കുക","Ask AI assistant":"AI സഹായിയോട് ചോദിക്കുക","Open learning hub":"പഠന കേന്ദ്രം തുറക്കുക","Open calendar":"കലണ്ടർ തുറക്കുക","Open projects":"പ്രോജക്റ്റുകൾ തുറക്കുക","Open certificates":"സർട്ടിഫിക്കറ്റുകൾ തുറക്കുക",
 "Student AI assistant":"വിദ്യാർത്ഥി AI സഹായി","Your question":"നിങ്ങളുടെ ചോദ്യം","Send question":"ചോദ്യം അയയ്ക്കുക","Clear conversation":"സംഭാഷണം മായ്ക്കുക","Save to doubt notebook":"സംശയ പുസ്തകത്തിൽ സൂക്ഷിക്കുക","Thinking…":"ചിന്തിക്കുന്നു…",
 "Study studio":"പഠന സ്റ്റുഡിയോ","Smart Revision":"സ്മാർട്ട് റിവിഷൻ","Mock Exams":"മാതൃകാ പരീക്ഷകൾ","Progress Analytics":"പുരോഗതി വിശകലനം","Focus Timer":"ശ്രദ്ധ ടൈമർ","Malayalam Mode":"മലയാളം മോഡ്","Resume Builder":"റെസ്യൂമെ തയ്യാറാക്കുക","Study Groups":"പഠന ഗ്രൂപ്പുകൾ","Opportunity Tracker":"അവസരങ്ങളുടെ പട്ടിക","Doubt Notebook":"സംശയ പുസ്തകം","Personal Study Planner":"വ്യക്തിഗത പഠന പദ്ധതി",
 "Open":"തുറക്കുക","Back":"തിരികെ","Language":"ഭാഷ","Choose the language for the interface.":"ഇന്റർഫേസിന്റെ ഭാഷ തിരഞ്ഞെടുക്കുക.","Subject":"വിഷയം","Question":"ചോദ്യം","Answer":"ഉത്തരം","Explanation":"വിശദീകരണം","Review date":"ആവർത്തന തീയതി","Study notes":"പഠന കുറിപ്പുകൾ","Generate flashcards":"ഫ്ലാഷ് കാർഡുകൾ സൃഷ്ടിക്കുക","Add a flashcard":"ഫ്ലാഷ് കാർഡ് ചേർക്കുക","Review cards":"കാർഡുകൾ ആവർത്തിക്കുക","Reveal answer":"ഉത്തരം കാണിക്കുക","Again":"വീണ്ടും","Hard":"കഠിനം","Good":"നന്ന്","Easy":"എളുപ്പം",
 "Practice tests":"പരിശീലന പരീക്ഷകൾ","Exam or subject":"പരീക്ഷ അല്ലെങ്കിൽ വിഷയം","Start practice":"പരിശീലനം തുടങ്ങുക","Finish and score":"പൂർത്തിയാക്കി സ്കോർ കാണുക","New practice":"പുതിയ പരിശീലനം","Cancel practice":"പരിശീലനം റദ്ദാക്കുക","Practice history":"പരിശീലന ചരിത്രം","Last 7 days":"കഴിഞ്ഞ 7 ദിവസം","Quiz accuracy by exam":"പരീക്ഷാ കൃത്യത","Revision activity":"ആവർത്തന പ്രവർത്തനം","Study time by subject":"വിഷയം അനുസരിച്ചുള്ള പഠന സമയം",
 "Focus timer":"ശ്രദ്ധ ടൈമർ","Focus minutes":"ശ്രദ്ധ സമയം (മിനിറ്റ്)","Start focus":"പഠനം തുടങ്ങുക","Start 5-minute break":"5 മിനിറ്റ് ഇടവേള","Pause":"താൽക്കാലികമായി നിർത്തുക","Resume":"വീണ്ടും തുടങ്ങുക","Finish now":"ഇപ്പോൾ പൂർത്തിയാക്കുക","Cancel timer":"ടൈമർ റദ്ദാക്കുക","Log study time manually":"പഠന സമയം രേഖപ്പെടുത്തുക","Minutes":"മിനിറ്റ്","Study date":"പഠന തീയതി",
 "Resume builder":"റെസ്യൂമെ തയ്യാറാക്കുക","Headline":"തലക്കെട്ട്","Contact or portfolio link":"ബന്ധപ്പെടാനുള്ള ലിങ്ക്","Summary":"സംഗ്രഹം","Print or save PDF":"പ്രിന്റ് / PDF സൂക്ഷിക്കുക","Download text":"ടെക്സ്റ്റ് ഡൗൺലോഡ് ചെയ്യുക",
 "Subject groups":"വിഷയ ഗ്രൂപ്പുകൾ","Create a group":"ഗ്രൂപ്പ് സൃഷ്ടിക്കുക","Group name":"ഗ്രൂപ്പ് പേര്","Description":"വിവരണം","Create group":"ഗ്രൂപ്പ് സൃഷ്ടിക്കുക","Open group":"ഗ്രൂപ്പ് തുറക്കുക","Join group":"ഗ്രൂപ്പിൽ ചേരുക","Leave group":"ഗ്രൂപ്പ് വിടുക","All groups":"എല്ലാ ഗ്രൂപ്പുകളും","Message":"സന്ദേശം","Post message":"സന്ദേശം പോസ്റ്റ് ചെയ്യുക","View reports":"റിപ്പോർട്ടുകൾ കാണുക","Report":"റിപ്പോർട്ട് ചെയ്യുക","Remove":"നീക്കം ചെയ്യുക","Remove member":"അംഗത്തെ നീക്കം ചെയ്യുക",
 "Add opportunity":"അവസരം ചേർക്കുക","Opportunity name":"അവസരത്തിന്റെ പേര്","Website link":"വെബ് ലിങ്ക്","Deadline":"അവസാന തീയതി","Notes":"കുറിപ്പുകൾ","Category":"വിഭാഗം","Internship":"ഇന്റേൺഷിപ്പ്","Scholarship":"സ്കോളർഷിപ്പ്","Course":"കോഴ്‌സ്","Other":"മറ്റുള്ളവ","Open opportunity":"അവസരം തുറക്കുക",
 "Add a doubt":"സംശയം ചേർക്കുക","Build a study plan":"പഠന പദ്ധതി തയ്യാറാക്കുക","Subjects (comma separated)":"വിഷയങ്ങൾ (കോമ ഉപയോഗിച്ച് വേർതിരിക്കുക)","Start date":"ആരംഭ തീയതി","Minutes per day":"ദിവസേന മിനിറ്റ്","Preview plan":"പദ്ധതി മുൻകൂട്ടി കാണുക","Plan preview":"പദ്ധതിയുടെ കരട്","Save plan":"പദ്ധതി സൂക്ഷിക്കുക","Add a study task":"പഠന പ്രവർത്തനം ചേർക്കുക","Task name":"പ്രവർത്തനത്തിന്റെ പേര്","Mark complete":"പൂർത്തിയായി അടയാളപ്പെടുത്തുക","Mark incomplete":"പൂർത്തിയായിട്ടില്ല","Add to calendar":"കലണ്ടറിൽ ചേർക്കുക",
 "Save":"സൂക്ഷിക്കുക","Save changes":"മാറ്റങ്ങൾ സൂക്ഷിക്കുക","Edit":"തിരുത്തുക","Delete":"മായ്ക്കുക","Cancel":"റദ്ദാക്കുക","Saved items":"സൂക്ഷിച്ചവ","Nothing saved yet.":"ഇതുവരെ ഒന്നും സൂക്ഷിച്ചിട്ടില്ല.","Edit saved item":"സൂക്ഷിച്ച ഇനം തിരുത്തുക",
 "Syllabus library":"പാഠ്യപദ്ധതി ശേഖരം","Learning path":"പഠന പാത","Branch":"ബ്രാഞ്ച്","Semester":"സെമസ്റ്റർ","Board":"ബോർഡ്","Class":"ക്ലാസ്","Subject":"വിഷയം","Search":"തിരയുക","Student calendar":"വിദ്യാർത്ഥി കലണ്ടർ","Today":"ഇന്ന്","Calendar view":"കലണ്ടർ കാഴ്ച","Month":"മാസം","Week":"ആഴ്ച","Day":"ദിവസം","Agenda":"അജണ്ട","My events":"എന്റെ പരിപാടികൾ","Holidays":"അവധികൾ","Special days":"പ്രത്യേക ദിവസങ്ങൾ","Exams":"പരീക്ഷകൾ","Create event":"പരിപാടി സൃഷ്ടിക്കുക","Title":"തലക്കെട്ട്","Type":"തരം","All day":"ദിവസം മുഴുവൻ","End date":"അവസാന തീയതി","Save event":"പരിപാടി സൂക്ഷിക്കുക","Personal":"വ്യക്തിഗതം","Study":"പഠനം","Leave":"അവധി","Celebration":"ആഘോഷം"
};
Object.assign(ml,window.skillproofMalayalam||{});
Object.assign(ml,{
 "STUDENT TOOLKIT":"വിദ്യാർത്ഥി ഉപകരണങ്ങൾ","Plan, practice and keep track of your learning in one place.":"പഠനം ആസൂത്രണം ചെയ്യാനും പരിശീലിക്കാനും പുരോഗതി രേഖപ്പെടുത്താനും ഒരിടം.",
 "Turn notes into flashcards and review them on a schedule.":"കുറിപ്പുകൾ ഫ്ലാഷ് കാർഡുകളാക്കി സമയക്രമത്തിൽ ആവർത്തിക്കുക.",
 "Try short practice sets and review explanations.":"ചെറിയ പരിശീലന പരീക്ഷകൾ ചെയ്ത് വിശദീകരണങ്ങൾ നോക്കുക.",
 "See study time, reviews and quiz results.":"പഠന സമയം, ആവർത്തനങ്ങൾ, പരീക്ഷാഫലങ്ങൾ കാണുക.",
 "Time a study session and take a break.":"പഠന സമയം കണക്കാക്കി ഇടവേള എടുക്കുക.",
 "Switch the interface between English and Malayalam.":"ഇംഗ്ലീഷിനും മലയാളത്തിനുമിടയിൽ ഭാഷ മാറ്റുക.",
 "Build a résumé from your portfolio and print it.":"പോർട്ട്ഫോളിയോ ഉപയോഗിച്ച് റെസ്യൂമെ തയ്യാറാക്കി പ്രിന്റ് ചെയ്യുക.",
 "Join subject groups and share moderated discussions.":"വിഷയ ഗ്രൂപ്പുകളിൽ ചേർന്ന് ചർച്ചകൾ നടത്തുക.",
 "Save course, scholarship and internship deadlines.":"കോഴ്‌സ്, സ്കോളർഷിപ്പ്, ഇന്റേൺഷിപ്പ് അവസാന തീയതികൾ സൂക്ഷിക്കുക.",
 "Keep questions and explanations for later.":"ചോദ്യങ്ങളും വിശദീകരണങ്ങളും പിന്നീട് നോക്കാൻ സൂക്ഷിക്കുക.",
 "Plan study tasks around a deadline.":"അവസാന തീയതി അനുസരിച്ച് പഠനം ആസൂത്രണം ചെയ്യുക.",
 "Create cards with AI":"AI ഉപയോഗിച്ച് കാർഡുകൾ സൃഷ്ടിക്കുക","Manage removed members":"നീക്കം ചെയ്ത അംഗങ്ങളെ നിയന്ത്രിക്കുക","Allow rejoining":"വീണ്ടും ചേരാൻ അനുവദിക്കുക","No removed members.":"നീക്കം ചെയ്ത അംഗങ്ങളില്ല.","No reports.":"റിപ്പോർട്ടുകളില്ല.","No messages yet.":"സന്ദേശങ്ങളില്ല."
});
let uiLanguage="en";
try{uiLanguage=localStorage.getItem("skillproof.language")==="ml"?"ml":"en";}catch{}
const translationOriginal=new WeakMap(),translatedLast=new WeakMap();
function translateNode(node){
 if(node.nodeType!==Node.TEXT_NODE||!node.parentElement)return;
 const parent=node.parentElement;if(parent.closest(".bubble,.resume-sheet,.wordmark,textarea,code,pre,#languageToggle,#languageToggleAuth")||(parent.closest(".user-content")&&!parent.closest("button")))return;
 if(node.parentElement.tagName==="OPTION"&&!node.parentElement.hasAttribute("value"))return;
 let original=translationOriginal.get(node);
 if(original===undefined||node.data!==translatedLast.get(node)){original=node.data;translationOriginal.set(node,original);}
 const trimmed=original.trim(),nav=trimmed.match(/^(\S+\s{2})(.+)$/);
 let translated=nav&&Object.hasOwn(ml,nav[2])?nav[1]+ml[nav[2]]:Object.hasOwn(ml,trimmed)?ml[trimmed]:null;
 if(!translated&&parent.tagName==="H1"&&trimmed.startsWith("Welcome, "))translated="സ്വാഗതം, "+trimmed.slice(9);
 if(!translated&&parent.tagName==="H3"&&trimmed.startsWith("Score "))translated="സ്കോർ "+trimmed.slice(6);
 const value=uiLanguage==="ml"&&translated?original.replace(trimmed,translated):original;
 translatedLast.set(node,value);if(node.data!==value)node.data=value;
}
function translateTree(root){
 if(root.nodeType===Node.TEXT_NODE){translateNode(root);return;}
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=walk.nextNode())translateNode(n);
}
function setLanguage(lang){
 uiLanguage=lang==="ml"?"ml":"en";try{localStorage.setItem("skillproof.language",uiLanguage);}catch{}
 document.documentElement.lang=uiLanguage;
 for(const id of ["languageToggle","languageToggleAuth"]){const b=$(id);if(b){b.textContent=uiLanguage==="ml"?"English":"മലയാളം";b.setAttribute("aria-label",uiLanguage==="ml"?"Switch to English":"Switch to Malayalam");}}
 translateTree(document.body);
}
const authLang=el("button","മലയാളം","secondary");authLang.type="button";authLang.id="languageToggleAuth";
$("authToggle").after(authLang);
for(const id of ["languageToggle","languageToggleAuth"])$(id).onclick=()=>setLanguage(uiLanguage==="en"?"ml":"en");
setLanguage(uiLanguage);
new MutationObserver(records=>{for(const r of records){if(r.type==="characterData")translateNode(r.target);else for(const n of r.addedNodes)translateTree(n);}}).observe(document.body,{subtree:true,childList:true,characterData:true});
