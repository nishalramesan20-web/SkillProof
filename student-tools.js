"use strict";
let assistantHistory=[];
async function renderAssistant(){
 const pageEl=$("page"),c=panel("Student AI assistant"),log=el("div",null,"chatlog"),f=el("form");
 const status=await api("assistant");
 add(c,el("p","Ask about school, exams, courses, projects or general questions."),
  el("small",status.available?"Questions are sent to OpenAI to generate answers. Avoid sharing personal information.":"AI is not connected. You can search official course and exam resources here. A server API key enables AI answers."));
 const input=field(f,"Your question","question","","textarea",true);input.maxLength=3000;
 function showAnswer(j){
  log.append(el("small",j.mode),el("div",j.text,"bubble guideText"));
  if(j.sources?.length){const refs=el("div",null,"entry");refs.append(el("small","Sources"));for(const s of j.sources)refs.append(link(s.title,s.url),el("br"));log.append(refs);}
 }
 for(const m of assistantHistory){if(m.role==="user")log.append(el("div",m.content,"bubble mine"));else showAnswer({text:m.content,mode:"AI"});}
 submit(f,"Send question",async d=>{
  const question=String(d.get("question")).trim();if(!question)return;
  const messages=[...assistantHistory,{role:"user",content:question}].slice(-12);
  const pending=el("div","Thinking…","bubble");log.append(pending);
  try{
   const j=await api("assistant",{messages});pending.remove();
   log.append(el("div",question,"bubble mine"));showAnswer(j);
   if(j.mode==="AI")assistantHistory=[...messages,{role:"assistant",content:j.text}].slice(-10);
   f.reset();log.scrollTop=log.scrollHeight;
  }catch(e){pending.remove();throw e;}
 });
 add(c,log,f,actions(btn("Clear conversation",()=>{assistantHistory=[];log.replaceChildren();},"secondary")));pageEl.append(c);
}
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
let calendarMonth=null,calendarSelected=null;
async function renderCalendar(){
 const p=$("page");p.replaceChildren();
 if(!calendarMonth){const d=new Date();calendarMonth=new Date(d.getFullYear(),d.getMonth(),1);calendarSelected=dateKey(d);}
 const c=panel("Exam calendar"),details=panel("Selected date"),personal=panel("Personal reminders"),f=el("form"),list=el("div");
 const upcoming=panel("Upcoming official dates");add(p,c,details,upcoming,personal);
 add(c,el("p","Official exam notifications and your saved reminders. Dates can change. Check the linked notice before applying."));
 const loading=empty("Checking official notices…");c.append(loading);
 const [calendar,rem]=await Promise.all([api("exam-calendar"),api("reminders")]);loading.remove();
 const title=field(f,"Reminder title","title","","text",true),due=field(f,"Date","due",calendarSelected,"date",true),urlField=field(f,"Official link (optional)","url","","url");
 submit(f,"Save reminder",async d=>{await api("reminders",Object.fromEntries(d));await renderCalendar();notice("Reminder saved.");});
 add(personal,el("small","Reminders are shown here when you visit SkillProof."),f,list);
 function eventRows(day){return calendar.events.filter(e=>e.start<=day&&day<=e.end).map(e=>({...e,official:true})).concat(rem.reminders.filter(r=>r.due===day).map(r=>({title:r.title,start:r.due,end:r.due,kind:"Personal reminder",url:r.url,id:r.id})));}
 function remind(e){title.value=e.title+" · "+e.kind;due.value=calendarSelected;urlField.value=e.url||"";personal.scrollIntoView({behavior:"smooth",block:"start"});title.focus();}
 function draw(){
  const old=c.querySelector(".calendar-content");if(old)old.remove();
  const content=el("div",null,"calendar-content"),head=el("div",null,"row");
  add(head,btn("Previous",()=>move(-1),"secondary"),el("h3",calendarMonth.toLocaleDateString(undefined,{month:"long",year:"numeric"})),btn("Next",()=>move(1),"secondary"));
  content.append(head);
  const grid=el("div",null,"calendar-grid");
  for(const n of ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"])grid.append(el("small",n,"calendar-weekday"));
  for(let i=0;i<calendarMonth.getDay();i++)grid.append(el("div",null,"calendar-blank"));
  const count=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+1,0).getDate();
  for(let i=1;i<=count;i++){
   const key=dateKey(new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),i)),b=btn(String(i),()=>{calendarSelected=key;due.value=key;draw();},"calendar-day"+(key===calendarSelected?" selected":""));
   const events=eventRows(key);if(events.length)b.append(el("small",events.length+" event"+(events.length===1?"":"s"),"calendar-count"));grid.append(b);
  }
  content.append(grid);c.append(content);
  details.replaceChildren(el("h3","Events · "+calendarSelected));
  const events=eventRows(calendarSelected);
  if(!events.length)details.append(empty("No listed events on this date."));
  for(const e of events){const r=el("div",null,"entry");add(r,el("strong",e.title),el("small",[e.kind,e.tentative?"Tentative":"",e.source||""].filter(Boolean).join(" · ")));if(e.url)r.append(link("Open source",e.url));if(e.official)r.append(actions(btn("Set reminder",()=>remind(e),"secondary")));details.append(r);}
 }
 async function move(n){calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+n,1);calendarSelected=dateKey(calendarMonth);due.value=calendarSelected;draw();}
 draw();
 add(c,el("small",calendar.status.join(" · ")),el("small","Last checked "+new Date(calendar.checkedAt).toLocaleString()),link("Latest NTA calendar notice",calendar.ntaNotice));

 const filter=el("select"),upList=el("div"),all=el("option","All exams");all.value="";filter.append(all);
 const names=[...new Set(calendar.events.map(e=>e.title))].sort();
 for(const name of names){const o=el("option",name);o.value=name;filter.append(o);}
 function showUpcoming(){
  upList.replaceChildren();const today=dateKey(new Date());
  const events=calendar.events.filter(e=>e.end>=today&&(!filter.value||e.title===filter.value)).sort((a,b)=>a.start.localeCompare(b.start));
  if(!events.length)upList.append(empty("No upcoming dates in the available feeds."));
  for(const e of events.slice(0,25)){
   const r=el("div",null,"entry");
   add(r,el("strong",e.title),el("small",e.start+(e.end!==e.start?" – "+e.end:"")+" · "+e.kind+(e.tentative?" · Tentative":"")),
    actions(btn("View date",()=>{const [y,m]=e.start.split("-").map(Number);calendarMonth=new Date(y,m-1,1);calendarSelected=e.start;due.value=e.start;draw();c.scrollIntoView({behavior:"smooth"});},"secondary")));
   upList.append(r);
  }
 }
 filter.setAttribute("aria-label","Filter upcoming exams");filter.onchange=showUpcoming;
 add(upcoming,filter,upList);showUpcoming();
 for(const r of rem.reminders){const item=el("div",null,"entry");add(item,el("strong",r.title),el("small",r.due));if(r.url)item.append(link("Open link",r.url));item.append(actions(btn("Remove",async()=>{await api("reminders/"+r.id,{},"DELETE");await renderCalendar();},"secondary")));list.append(item);}
 if(!rem.reminders.length)list.append(empty("No saved reminders yet."));
 const portals=panel("Official exam websites");portals.append(el("small","For exams without a date in the calendar, check their official notices here."));
 for(const x of calendar.portals)portals.append(link(x.name,x.url),el("br"));p.append(portals);
}