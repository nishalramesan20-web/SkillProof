"use strict";
let assistantHistory=[];
function formatAnswer(text){
 const root=el("div",null,"bubble guideText");
 function inline(parent,value){
  const parts=value.split(/(\*\*[^*]+\*\*|\x60[^\x60]+\x60)/g);
  for(const part of parts){
   if(part.startsWith("**")&&part.endsWith("**"))parent.append(el("strong",part.slice(2,-2)));
   else if(part.startsWith(String.fromCharCode(96))&&part.endsWith(String.fromCharCode(96)))parent.append(el("code",part.slice(1,-1)));
   else parent.append(document.createTextNode(part));
  }
 }
 let list=null,code=null;
 for(const line of String(text).split(/\r?\n/)){
  if(line.trim().startsWith(String.fromCharCode(96).repeat(3))){
   if(code)code=null;else{const pre=el("pre");code=el("code");pre.append(code);root.append(pre);}list=null;continue;
  }
  if(code){code.append(document.createTextNode(line+"\n"));continue;}
  if(!line.trim()){list=null;continue;}
  const numbered=line.match(/^\s*(\d+)[.)]\s+(.+)$/),bullet=line.match(/^\s*[-*]\s+(.+)$/);
  if(numbered||bullet){
   const tag=numbered?"ol":"ul";
   if(!list||list.tagName.toLowerCase()!==tag){list=el(tag);if(numbered)list.start=Number(numbered[1]);root.append(list);}
   const li=el("li");inline(li,numbered?numbered[2]:bullet[1]);list.append(li);continue;
  }
  list=null;const heading=line.match(/^#{1,6}\s+(.+)$/),p=el(heading?"strong":"p");inline(p,heading?heading[1]:line);root.append(p);
 }
 return root;
}

async function renderAssistant(){
 const p=$("page"),c=panel("Student AI assistant"),log=el("div",null,"chatlog"),f=el("form");
 const status=await api("assistant");
 add(c,el("p","Ask a question about any subject, exam or everyday topic."),
  el("small",status.available?"Online AI is configured. Questions are sent to OpenAI and may incur API charges. Avoid sharing private information.":"Online AI is unavailable. Please contact the site owner."));
 
 const input=field(f,"Your question","question","","textarea",true);input.maxLength=3000;
 function answer(j,question){
  log.append(el("small",j.mode),formatAnswer(j.text));
  if(question&&j.mode==="GPT"){const save=btn("Save to doubt notebook",async()=>{await saveStudio("doubt",{question,answer:j.text,subject:"AI assistant"});save.disabled=true;notice("Saved to doubt notebook.");},"secondary");log.append(save);}
  if(j.sources?.length){const refs=el("div",null,"entry");refs.append(el("small","Sources"));for(const s of j.sources)refs.append(link(s.title,s.url),el("br"));log.append(refs);}
 }
 let lastQuestion="";for(const m of assistantHistory){if(m.role==="user"){lastQuestion=m.content;log.append(el("div",m.content,"bubble mine"));}else answer(m,lastQuestion);}
 submit(f,"Send question",async d=>{
  const question=String(d.get("question")).trim();if(!question)return;
  const prior=assistantHistory.filter(x=>x.role==="user"||x.mode==="GPT").map(x=>({role:x.role,content:x.content}));
  const messages=[...prior,{role:"user",content:question}].slice(-11);
  log.append(el("div",question,"bubble mine"));
  const pending=el("div","Thinking…","bubble");log.append(pending);log.scrollTop=log.scrollHeight;f.reset();
  try{
   if(typeof uiLanguage!=="undefined"&&uiLanguage==="ml")messages[messages.length-1]={role:"user",content:question+"\nPlease answer in Malayalam."};
   const j=await api("assistant",{messages});pending.remove();answer(j,question);
   assistantHistory.push({role:"user",content:question},{role:"assistant",content:j.text,mode:j.mode,sources:j.sources});
   assistantHistory=assistantHistory.slice(-12);
  }catch(e){pending.remove();log.append(el("div",e.message+" You can send your question again.","bubble"));input.value=question;}
  log.scrollTop=log.scrollHeight;
 });
 add(c,log,f,actions(btn("Clear conversation",()=>{assistantHistory=[];log.replaceChildren();},"secondary")));p.append(c);
}
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const dateFrom=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d,12);};
const plus=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);
let calendarDate=dateKey(new Date()),calendarView="Month",calendarRegion="Kerala",calendarExams=null;
let calendarFilters={Personal:true,Holiday:true,Observance:true,Exam:true};
const categoryClass=c=>({Holiday:"holiday",Observance:"observance",Exam:"exam",Study:"study",Leave:"leave",Celebration:"celebration",Reminder:"personal"}[c]||"personal");
function eventDates(e,day){return e.start<=day&&day<=e.end;}
function titleDate(s){return dateFrom(s).toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"});}
function showEventEditor(existing,defaultDate,refresh,defaultTime=""){
 const dlg=el("dialog",null,"calendar-dialog"),f=el("form"),e=existing||{};
 dlg.append(el("h3",existing?"Edit event":"Create event"),f);document.body.append(dlg);
 const title=field(f,"Title","title",e.title||"","text",true);title.maxLength=120;
 const category=el("select");category.name="category";
 for(const v of ["Personal","Study","Leave","Celebration","Other"]){const o=el("option",v);o.value=v;category.append(o);}
 category.value=e.category||"Personal";const cl=el("label","Type");cl.append(category);f.append(cl);
 const all=el("input");all.type="checkbox";all.checked=defaultTime?false:e.allDay!==false;
 const al=el("label",null,"check");add(al,all,el("span","All day"));f.append(al);
 const start=field(f,"Start date","start",e.originalStart||e.start||defaultDate,"date",true);
 const end=field(f,"End date","end",e.originalEnd||e.end||defaultDate,"date",true);
 const times=el("div",null,"formgrid");f.append(times);
 const st=field(times,"Start time","startTime",e.startTime||defaultTime||"09:00","time");
 const et=field(times,"End time","endTime",e.endTime||(defaultTime?String(Math.min(23,Number(defaultTime.slice(0,2))+1)).padStart(2,"0")+ (defaultTime==="23:00"?":59":":00"):"10:00"),"time");
 function toggle(){times.hidden=all.checked;st.required=et.required=!all.checked;}
 all.onchange=toggle;toggle();
 start.onchange=()=>{if(end.value<start.value)end.value=start.value;};
 const repeat=el("select");for(const [v,n] of [["none","Does not repeat"],["yearly","Every year"]]){const o=el("option",n);o.value=v;repeat.append(o);}repeat.value=e.repeat||"none";const rl=el("label","Repeat");rl.append(repeat);f.append(rl);
 const notes=field(f,"Notes","notes",e.notes||"","textarea");notes.maxLength=2000;
 const error=el("p",null,"form-error");error.setAttribute("role","alert");f.append(error);
 const save=el("button","Save event");save.type="submit";
 function close(){dlg.close();dlg.remove();}
 f.append(actions(save,btn("Cancel",close,"secondary")));
 if(existing)f.append(actions(btn("Delete event",async()=>{
  if(confirm("Delete this event?")){await api("calendar-events/"+existing.id,{},"DELETE");close();await refresh();}
 },"danger")));
 dlg.addEventListener("cancel",()=>dlg.remove());
 f.onsubmit=async ev=>{
  ev.preventDefault();save.disabled=true;error.textContent="";
  try{
   const data={title:title.value,category:category.value,start:start.value,end:end.value,allDay:all.checked,startTime:st.value,endTime:et.value,repeat:repeat.value,notes:notes.value};
   if(existing)data.id=existing.id;
   await api("calendar-events",data);close();await refresh();notice("Event saved.");
  }catch(err){error.textContent=err.message;}finally{save.disabled=false;}
 };
 dlg.showModal();title.focus();
}
async function renderCalendar(){
 const p=$("page");p.replaceChildren();const shell=panel(),toolbar=el("div",null,"calendar-toolbar"),filters=el("div",null,"calendar-filters"),body=el("div",null,"calendar-body"),status=el("small");
 shell.classList.add("calendar-shell");
 add(shell,el("h3","Student calendar"),toolbar,filters,body,status);p.append(shell);
 let sequence=0;
 function bounds(){
  const d=dateFrom(calendarDate);
  if(calendarView==="Month"){
   const first=new Date(d.getFullYear(),d.getMonth(),1,12),from=plus(first,-first.getDay());
   return [from,plus(from,41)];
  }
  if(calendarView==="Week"){const from=plus(d,-d.getDay());return [from,plus(from,6)];}
  return [d,calendarView==="Agenda"?plus(d,29):d];
 }
 function refresh(){return renderCalendar();}
 function move(n){
  const d=dateFrom(calendarDate);
  if(calendarView==="Month")calendarDate=dateKey(new Date(d.getFullYear(),d.getMonth()+n,1,12));
  else calendarDate=dateKey(plus(d,n*(calendarView==="Week"?7:calendarView==="Agenda"?30:1)));
  return refresh();
 }
 const view=el("select");view.setAttribute("aria-label","Calendar view");
 for(const n of ["Month","Week","Day","Agenda"]){const o=el("option",n);o.value=n;view.append(o);}view.value=calendarView;
 view.onchange=()=>run(async()=>{calendarView=view.value;await refresh();});
 const d=dateFrom(calendarDate),heading=el("h2",calendarView==="Month"?d.toLocaleDateString(undefined,{month:"long",year:"numeric"}):titleDate(calendarDate));
 add(toolbar,btn("Today",()=>{calendarDate=dateKey(new Date());return refresh();},"secondary"),
  btn("‹",()=>move(-1),"secondary"),btn("›",()=>move(1),"secondary"),heading,view,
  btn("+ Create",()=>showEventEditor(null,calendarDate,refresh)));
 const region=el("select");region.setAttribute("aria-label","Holiday region");
 for(const r of ["Kerala","India","None"]){const o=el("option",r+" holidays");o.value=r;region.append(o);}region.value=calendarRegion;
 region.onchange=()=>run(async()=>{calendarRegion=region.value;await refresh();});filters.append(region);
 for(const [k,label] of [["Personal","My events"],["Holiday","Holidays"],["Observance","Special days"],["Exam","Exams"]]){
  const l=el("label",null,"check"),c=el("input");c.type="checkbox";c.checked=calendarFilters[k];
  c.onchange=()=>run(async()=>{calendarFilters[k]=c.checked;await refresh();});add(l,c,el("span",label));filters.append(l);
 }
 const exportLink=el("a","Export my events to Google Calendar");exportLink.href="/api/calendar-export";filters.append(exportLink);
 body.append(empty("Loading calendar…"));
 const [from,to]=bounds();
 let data,exams;
 try{
  [data,exams]=await Promise.all([api("calendar?from="+dateKey(from)+"&to="+dateKey(to)+"&region="+calendarRegion),
   calendarExams?Promise.resolve(calendarExams):api("exam-calendar").then(x=>(calendarExams=x)).catch(()=>({events:[],status:["Exam feed unavailable"]}))]);
 }catch(err){body.replaceChildren(empty(err.message),btn("Retry",refresh,"secondary"));return;}
 if(!body.isConnected)return;
 const personal=[...data.events,...data.reminders].map(e=>({...e,kind:e.category||"Personal",personal:true}));
 const all=[...personal,...data.days,...exams.events.map(e=>({...e,kind:"Exam",detail:e.kind}))];
 function visible(e){return calendarFilters[e.personal?"Personal":e.kind]!==false;}
 function entries(day){return all.filter(e=>eventDates(e,day)&&visible(e)).sort((a,b)=>(a.startTime||"").localeCompare(b.startTime||"")||a.title.localeCompare(b.title));}
 function show(e,day){
  if(e.personal&&!e.legacy){showEventEditor(e,day,refresh);return;}
  const dlg=el("dialog",null,"calendar-dialog");document.body.append(dlg);
  add(dlg,el("h3",e.title),el("p",titleDate(day)),el("small",[e.kind,e.detail,e.tentative?"Tentative":""].filter(Boolean).join(" · ")));
  if(e.url)dlg.append(link("Open source",e.url));
  const close=()=>{dlg.close();dlg.remove();};
  if(e.legacy)dlg.append(actions(btn("Remove reminder",async()=>{if(confirm("Remove this reminder?")){await api("reminders/"+e.id,{},"DELETE");close();await refresh();}},"danger")));
  if(!e.personal)dlg.append(actions(btn("Add reminder",async()=>{await api("reminders",{title:e.title,due:day,url:e.url||""});close();await refresh();notice("Reminder saved.");},"secondary")));
  dlg.append(actions(btn("Close",close,"secondary")));dlg.addEventListener("cancel",()=>dlg.remove());dlg.showModal();
 }
 function chip(e,day){
  const b=btn((e.startTime?e.startTime+" ":"")+e.title,()=>show(e,day),"cal-chip cal-"+categoryClass(e.category||e.kind));
  b.title=e.title;return b;
 }
 body.replaceChildren();
 if(calendarView==="Week"||calendarView==="Day"){
  const days=[];for(let x=from;x<=to;x=plus(x,1))days.push(dateKey(x));
  const grid=el("div",null,"cal-time-grid "+(calendarView==="Week"?"cal-time-week":"cal-time-day"));
  grid.append(el("div","Time","cal-time-label"));
  for(const day of days)grid.append(el("div",dateFrom(day).toLocaleDateString(undefined,{weekday:"short",day:"numeric"}),"cal-time-label"));
  grid.append(el("div","All day","cal-time-label"));
  for(const day of days){
   const cell=el("div",null,"cal-time-cell");
   for(const e of entries(day).filter(e=>!e.startTime))cell.append(chip(e,day));
   grid.append(cell);
  }
  for(let h=0;h<24;h++){
   const hour=String(h).padStart(2,"0")+":00";grid.append(el("div",hour,"cal-time-label"));
   for(const day of days){
    const cell=el("div",null,"cal-time-cell");
    for(const e of entries(day).filter(e=>e.startTime&&Number(e.startTime.slice(0,2))===h))cell.append(chip(e,day));
    const addSlot=btn("+",()=>showEventEditor(null,day,refresh,hour),"cal-add-slot");addSlot.setAttribute("aria-label","Create event "+day+" "+hour);cell.append(addSlot);grid.append(cell);
   }
  }
  body.append(grid);
 }else if(calendarView==="Month"){
  const grid=el("div",null,"cal-grid");
  for(const n of ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"])grid.append(el("div",n,"cal-weekday"));
  for(let day=from;day<=to;day=plus(day,1)){
   const key=dateKey(day),cell=el("div",null,"cal-cell"+(key===dateKey(new Date())?" cal-today":"")+(calendarView==="Month"&&day.getMonth()!==d.getMonth()?" cal-outside":""));
   cell.append(btn(String(day.getDate()),()=>{calendarDate=key;calendarView="Day";return refresh();},"cal-date"));
   for(const e of entries(key))cell.append(chip(e,key));grid.append(cell);
  }
  body.append(grid);
 }else{
  for(let day=from;day<=to;day=plus(day,1)){
   const key=dateKey(day),events=entries(key);if(!events.length&&calendarView==="Agenda")continue;
   const section=el("section",null,"cal-agenda");add(section,el("h3",titleDate(key)),btn("+ Event",()=>showEventEditor(null,key,refresh),"secondary"));
   if(!events.length)section.append(empty("No events."));
   for(const e of events)section.append(chip(e,key));body.append(section);
  }
  if(!body.childElementCount)body.append(empty("No events in this period."));
 }
 status.textContent="Holidays include national dates and Kerala Gazette dates for 2026–27. Special days come from the UN list. Check official notices for changes. "+(exams.status||[]).join(" · ");
}
