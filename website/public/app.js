"use strict";
const $=id=>document.getElementById(id);
let user=null,items=[],page="Overview",register=true,chatWith=null,editing=null,publicId=new URLSearchParams(location.search).get("portfolio");
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined&&text!==null)e.textContent=text;if(cls)e.className=cls;return e;};
const add=(p,...nodes)=>{p.append(...nodes);return p;};
const btn=(text,fn,cls="")=>{const b=el("button",text,cls);b.type="button";b.onclick=()=>run(fn);return b;};
const panel=(title)=>{const p=el("section",null,"panel");if(title)add(p,el("h3",title));return p;};
const row=(...nodes)=>add(el("div",null,"row"),...nodes);
const actions=(...nodes)=>add(el("div",null,"actions"),...nodes);
const empty=t=>el("p",t,"empty");
const link=(label,href)=>{const a=el("a",label);try{const u=new URL(href,location.origin);if(["http:","https:"].includes(u.protocol)){a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";}}catch{}return a;};
function notice(t){$("notice").textContent=t;$("notice").hidden=!t;}
async function api(route,data,method){const opt={method:method||(data===undefined?"GET":"POST"),headers:{}};if(opt.method!=="GET"){opt.headers["Content-Type"]="application/json";opt.body=JSON.stringify(data||{});}let r;try{r=await fetch("/api/"+route,opt);}catch{throw Error("SkillProof server is not connected. Open Start-SkillProof.bat from the extracted folder and keep its window open.");}let j;try{j=await r.json();}catch{throw Error("Open SkillProof at http://localhost:3000 while the server window is open.");}if(!r.ok)throw Error(j.error||"Request failed");return j;}
async function run(fn){try{await fn();}catch(e){if(!$("shell").hidden)notice(e.message);else $("authError").textContent=e.message;}}
function field(form,label,name,value="",type="text",required=false){const l=el("label",label);const input=el(type==="textarea"?"textarea":"input");if(type!=="textarea")input.type=type;input.name=name;input.value=value||"";input.required=required;add(l,input);form.append(l);return input;}
function check(form,label,name,value){const l=el("label",null,"check");const c=el("input");c.type="checkbox";c.name=name;c.checked=!!value;add(l,c,el("span",label));form.append(l);}
function submit(form,label,fn){const b=el("button",label);form.append(actions(b));form.onsubmit=e=>{e.preventDefault();run(async()=>{b.disabled=true;try{await fn(new FormData(form));}finally{b.disabled=false;}});};}
async function upload(file){if(!file||!file.size)return null;if(file.size>5242880)throw Error("File must be under 5 MB.");const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(",")[1]);r.onerror=reject;r.readAsDataURL(file);});return (await api("files",{name:file.name,type:file.type,data})).id;}
function avatar(u,cls="avatar",isPublic=false){const a=el("div",null,cls);if(u.avatar){const im=el("img");im.src=(isPublic?"/api/public-file/":"/api/files/")+u.avatar;im.alt="Profile photo";a.append(im);}else a.textContent=(u.name||"S")[0].toUpperCase();return a;}
function side(){ $("sideName").textContent=user.name;const old=$("sideAvatar");const a=avatar(user);a.id="sideAvatar";old.replaceWith(a);}
const pages=["Overview","My profile","Projects","Certificates","Explore","Messages","AI assistant","News brief","Learning hub","Calendar","Study studio"];
function navigate(p){page=p;notice("");$("pageTitle").textContent=p;$("nav").replaceChildren(...pages.map((n,i)=>btn(["◈","◎","▤","◇","◉","▣","✦","▥","▤","▦","✧"][i]+"  "+n,()=>navigate(n),"navbtn"+(n===p?" active":""))));const oldPage=$("page"),freshPage=el("div");freshPage.id="page";oldPage.replaceWith(freshPage);return render();}
function start(){ $("auth").hidden=true;$("shell").hidden=false;side();return navigate("Overview");}
$("authToggle").onclick=()=>{register=!register;$("nameLabel").hidden=!register;$("authName").required=register;$("authSubmit").textContent=register?"Create account":"Sign in";$("authToggle").textContent=register?"Already have an account? Sign in":"New here? Create account";$("authError").textContent="";};
$("authName").required=true;
$("authForm").onsubmit=e=>{e.preventDefault();run(async()=>{const j=await api(register?"register":"login",{name:$("authName").value,email:$("email").value,password:$("password").value});user=j.user;$("password").value="";await start();});};
$("logout").onclick=()=>run(async()=>{await api("logout",{});user=null;items=[];chatWith=null;learningLoaded=false;learningPrefs={};assistantHistory=[];studioView="";studioGroup=0;quizState=null;plannerPreview=[];calendarDate=dateKey(new Date());calendarView="Month";calendarRegion="Kerala";calendarExams=null;calendarFilters={Personal:true,Holiday:true,Observance:true,Exam:true};$("shell").hidden=true;$("auth").hidden=false;});
function dailyFocus(){
 const ideas=[
  ["Recall without notes","Choose one topic and explain it from memory. Check your notes afterwards.","Learning hub","Open learning hub"],
  ["Practice a question","Try one exam-style question, then review the steps you found difficult.","Learning hub","Open learning hub"],
  ["Review a project","Add one clear result or screenshot to a project in your portfolio.","Projects","Open projects"],
  ["Plan your week","Check your calendar and reserve a short study session for an upcoming exam.","Calendar","Open calendar"],
  ["Explore a syllabus","Open your learning hub and choose one unit to work through today.","Learning hub","Open learning hub"],
  ["Update a certificate","Add a recently completed course or certificate to your portfolio.","Certificates","Open certificates"],
  ["Reflect on progress","Write down what you learned this week and one topic to revisit.","Learning hub","Open learning hub"]
 ];
 const now=new Date(),day=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
 const [title,description,destination,label]=ideas[day%ideas.length],card=panel(),icon=el("span","✦","focus-icon"),copy=el("div",null,"focus-copy");
 card.classList.add("daily-focus");icon.setAttribute("aria-hidden","true");
 add(copy,el("div","TODAY'S STUDY IDEA","eyebrow"),el("h3",title),el("p",description));
 add(card,icon,copy,btn(label,()=>navigate(destination),"secondary"));return card;
}
async function reloadItems(){items=(await api("entries")).entries;}
async function render(){const p=$("page");
if(page==="Overview"){await reloadItems();const hero=el("section",null,"hero");add(hero,el("div","YOUR STUDENT WORKSPACE","eyebrow"),el("h1","Welcome, "+user.name.split(" ")[0]+"."),el("p","Build a portfolio that shows your skills, projects and achievements."),actions(btn("Edit profile",()=>navigate("My profile")),btn("Explore students",()=>navigate("Explore"),"secondary")));p.append(hero,dailyFocus());
const grid=el("div",null,"grid stats-grid");for(const [n,v] of [["Skills",(user.skills||"").split(",").filter(x=>x.trim()).length],["Projects",items.filter(x=>x.kind==="project").length],["Certificates",items.filter(x=>x.kind==="certificate").length]]){const c=panel();add(c,el("small",n),el("div",v,"stat"));grid.append(c);}p.append(grid);
const privacy=panel("Portfolio visibility");add(privacy,el("p",user.public?"Public portfolio is enabled.":"Your portfolio is private. Only you can see it."),actions(btn("Privacy settings",()=>navigate("My profile"),"secondary")));if(user.public){const address=location.origin+"/?portfolio="+user.id;add(privacy,link("Open public portfolio",address),actions(btn("Copy link",async()=>{await navigator.clipboard.writeText(address);notice("Link copied.");},"secondary")));}p.append(privacy);
const alerts=panel("Your reminders");const savedReminders=(await api("reminders")).reminders;
const now=dateKey(new Date());
if(!savedReminders.length)alerts.append(empty("No reminders yet."));
for(const x of savedReminders.slice(0,5))alerts.append(el("p",x.title+" · "+x.due+(x.due<=now?" · Due":"")));
alerts.append(actions(btn("Open exam calendar",()=>navigate("Calendar"),"secondary")));p.append(alerts);
const quick=panel("Quick actions");add(quick,actions(btn("Add project",()=>{editing=null;return navigate("Projects");}),btn("Add certificate",()=>{editing=null;return navigate("Certificates");}),btn("Ask AI assistant",()=>navigate("AI assistant"),"secondary")));p.append(quick);return;}
if(page==="My profile"){const c=panel("Profile details"),f=el("form");field(f,"Full name","name",user.name,"text",true);field(f,"Headline","headline",user.headline);field(f,"College or organization","college",user.college);field(f,"About","about",user.about,"textarea");field(f,"Skills (comma separated)","skills",user.skills);field(f,"GitHub URL","github",user.github,"url");field(f,"LinkedIn URL","linkedin",user.linkedin,"url");field(f,"Personal website","website",user.website,"url");const photo=field(f,"Profile photo (PNG, JPEG, WebP)","photo","","file");photo.accept="image/png,image/jpeg,image/webp";if(user.avatar){add(c,avatar(user));check(f,"Remove current photo","removePhoto",false);}
add(f,el("h3","Privacy"));check(f,"Make portfolio public and visible in Explore","public",user.public);check(f,"Allow messages from other public profiles with chat enabled","chat",user.chat);add(f,el("small","Your profile starts private. Individual projects and certificates also need public visibility enabled."));
submit(f,"Save profile",async d=>{let avatarId=user.avatar||null;const file=d.get("photo");if(file?.size)avatarId=await upload(file);else if(d.has("removePhoto"))avatarId=null;const obj=Object.fromEntries(d);delete obj.photo;delete obj.removePhoto;obj.avatar=avatarId;obj.public=d.has("public");obj.chat=d.has("chat");user=(await api("profile",obj)).user;side();notice("Profile saved.");});add(c,f);p.append(c);return;}
if(page==="Projects"||page==="Certificates"){await reloadItems();const kind=page==="Projects"?"project":"certificate";const current=editing&&items.find(x=>x.id===editing&&x.kind===kind);const b=current?.body||{};const c=panel(current?"Edit "+kind:"Add "+kind),f=el("form");field(f,"Title","title",b.title,"text",true);
if(kind==="project"){field(f,"Description","description",b.description,"textarea",true);field(f,"Technologies","tech",b.tech);field(f,"Repository or demo URL","link",b.link,"url");}else{field(f,"Issuing organization","issuer",b.issuer,"text",true);field(f,"Issue date","date",b.date,"date",true);field(f,"Verification URL (optional)","link",b.link,"url");}
const file=field(f,kind==="certificate"?"Certificate PDF or image (up to 5 MB)":"Cover image (up to 5 MB)","upload","","file");file.accept=kind==="certificate"?"application/pdf,image/png,image/jpeg,image/webp":"image/png,image/jpeg,image/webp";
if(current?.file)check(f,"Remove existing attachment","removeFile",false);check(f,"Show on public portfolio","public",current?.public);submit(f,current?"Save changes":"Add "+kind,async d=>{let fileId=current?.file||null;if(d.get("upload")?.size)fileId=await upload(d.get("upload"));else if(d.has("removeFile"))fileId=null;const obj=Object.fromEntries(d);delete obj.upload;obj.kind=kind;obj.file=fileId;obj.public=d.has("public");if(current)obj.id=current.id;await api("entries",obj);editing=null;await navigate(page);notice("Saved.");});if(current)c.append(btn("Cancel editing",()=>{editing=null;return navigate(page);},"secondary"));add(c,f);p.append(c);
const list=panel("Your "+page.toLowerCase());const filtered=items.filter(x=>x.kind===kind);if(!filtered.length)list.append(empty("Nothing added yet."));for(const x of filtered){const e=el("div",null,"entry");add(e,el("h3",x.body.title),el("span",x.public?"Public":"Private","pill"),el("p",x.body.description||x.body.issuer||""),el("small",[x.body.tech,x.body.date].filter(Boolean).join(" · ")));if(x.body.link)e.append(link("Open link",x.body.link));if(x.file)e.append(link("View attachment","/api/files/"+x.file));add(e,actions(btn("Edit",()=>{editing=x.id;return navigate(page);},"secondary"),btn("Delete",async()=>{if(confirm("Delete this item?")){await api("entries/"+x.id,{},"DELETE");editing=null;await navigate(page);notice("Deleted.");}},"danger")));list.append(e);}p.append(list);return;}
if(page==="Explore"){const c=panel("Discover public portfolios"),f=el("form");const search=field(f,"Search name or skill","q");const results=el("div");submit(f,"Search",()=>load(search.value));async function load(q=""){const j=await api("explore?q="+encodeURIComponent(q));results.replaceChildren();if(!j.users.length)results.append(empty("No public portfolios found."));const g=el("div",null,"grid");for(const u of j.users){const card=panel();add(card,avatar(u),el("h3",u.name),el("p",u.headline||"Student"),el("small",u.skills||""),actions(btn("View portfolio",()=>showPortfolio(u.id),"secondary")));if(user.public&&user.chat&&u.chat)card.append(btn("Message",()=>openChat(u)));g.append(card);}results.append(g);}add(c,f,results);p.append(c);await load();return;}
if(page==="Messages"){const j=await api("messages");const c=panel("Conversations");if(!j.users.length)c.append(empty("Find a student in Explore to start a conversation. Both profiles must enable chat."));for(const u of j.users)c.append(btn(u.name,()=>openChat(u),"secondary"));p.append(c);if(chatWith)await chatPanel(chatWith);return;}
if(page==="Study studio"){await renderStudio();return;}
if(page==="AI assistant"){await renderAssistant();return;}
if(page==="Calendar"){await renderCalendar();return;}
if(page==="Learning hub"){await renderLearning();return;}
if(page==="News brief"){
 const c=panel("Daily headlines"),select=el("select"),list=el("div"),meta=await api("news-sources");
 for(const x of meta.sources){const o=el("option",x.name);o.value=x.id;select.append(o);}
 let sequence=0;
 async function load(){const n=++sequence;list.replaceChildren(empty("Loading headlines…"));try{
 const j=await api("news?category="+select.value);if(n!==sequence)return;list.replaceChildren();
 if(!j.items.length)list.append(empty("No matching headlines right now."));
 for(const x of j.items){const a=link(x.title,x.link);a.className="newslink";a.append(el("small",[x.source,new Date(x.date).toLocaleString()].join(" · ")));list.append(a);}
 }catch(e){if(n===sequence){list.replaceChildren(empty(e.message));const src=meta.sources.find(x=>x.id===select.value);if(src?.homepage)list.append(link("Open source website",src.homepage));}}}
 select.onchange=()=>run(load);
 add(c,el("p","Choose a source. Headlines link to the publisher or Google News. Internet is required."),select,actions(btn("Refresh",load,"secondary")),list);
 p.append(c);await load();return;
}
}
async function showPortfolio(id){const j=await api("portfolio/"+id);const p=$("page");p.replaceChildren();const c=panel();add(c,avatar(j.user,"avatar",true),el("h1",j.user.name),el("p",j.user.headline||""),el("p",j.user.college||""),el("p",j.user.about||""),el("p",j.user.skills||""));for(const [n,h] of [["GitHub",j.user.github],["LinkedIn",j.user.linkedin],["Website",j.user.website]])if(h)c.append(link(n,h),el("br"));p.append(c);for(const x of j.entries){const a=panel(x.body.title);add(a,el("small",x.kind),el("p",x.body.description||x.body.issuer||""));if(x.body.link)a.append(link("Open link",x.body.link));if(x.file)a.append(link("Attachment","/api/files/"+x.file));p.append(a);}p.prepend(actions(btn("Back to Explore",()=>navigate("Explore"),"secondary")));if(user.public&&user.chat&&j.user.chat&&id!==user.id)p.append(btn("Message",()=>openChat(j.user)));if(id!==user.id)p.append(actions(btn("Block",async()=>{if(confirm("Block this student?")){await api("block",{id});await navigate("Explore");}},"danger"),btn("Report",async()=>{const reason=prompt("Reason for report");if(reason){await api("report",{id,reason});notice("Report saved for the server operator.");}},"secondary")));}
async function openChat(u){chatWith=u;$("pageTitle").textContent="Messages";page="Messages";$("page").replaceChildren();await chatPanel(u);}
async function chatPanel(u){const c=panel("Chat with "+u.name),log=el("div",null,"chatlog"),f=el("form");async function load(){const j=await api("messages?with="+u.id);log.replaceChildren();for(const m of j.messages)log.append(el("div",m.body,"bubble"+(m.sender===user.id?" mine":"")));log.scrollTop=log.scrollHeight;}field(f,"Message","text","","textarea",true);submit(f,"Send",async d=>{await api("messages",{to:u.id,text:d.get("text")});f.reset();await load();});add(c,log,f,actions(btn("Refresh messages",load,"secondary"),btn("All conversations",()=>{chatWith=null;return navigate("Messages");},"secondary")));$("page").append(c);await load();}
async function publicView(id){const j=await api("public/"+id);$("auth").hidden=true;$("shell").hidden=false;$("logout").hidden=true;$("sideName").textContent="Public portfolio";$("sideAvatar").textContent="S";$("nav").replaceChildren();$("pageTitle").textContent="Public portfolio";const p=$("page"),c=panel();add(c,avatar(j.user,"avatar",true),el("h1",j.user.name),el("p",j.user.headline||""),el("p",j.user.college||""),el("p",j.user.about||""),el("p",j.user.skills||""));for(const [n,h] of [["GitHub",j.user.github],["LinkedIn",j.user.linkedin],["Website",j.user.website]])if(h)c.append(link(n,h),el("br"));p.append(c);for(const x of j.entries){const a=panel(x.body.title);add(a,el("small",x.kind),el("p",x.body.description||x.body.issuer||""));if(x.body.link)a.append(link("Open link",x.body.link));if(x.file)a.append(link("Attachment","/api/public-file/"+x.file));p.append(a);}}
run(async()=>{if(publicId){await publicView(Number(publicId));return;}user=(await api("me")).user;if(user)await start();});







