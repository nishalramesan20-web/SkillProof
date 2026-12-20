"use strict";
// Illustrative plans. Official university and board documents take precedence.
const studyBranches={
 "Computer Science / IT":[["Programming","Discrete mathematics"],["Data structures","Digital systems"],["Algorithms","Computer architecture"],["Operating systems","Database systems"],["Computer networks","Software engineering"],["Theory of computation","Security basics"],["Distributed systems","Electives"],["Capstone project","Professional practice"]],
 "Electronics & Communication":[["Circuit fundamentals","Engineering mathematics"],["Electronic devices","Digital logic"],["Signals and systems","Network analysis"],["Analog circuits","Microcontrollers"],["Communication systems","Control systems"],["Digital communication","Embedded systems"],["VLSI fundamentals","Electives"],["Capstone project","Professional practice"]],
 "Electrical Engineering":[["Circuit fundamentals","Engineering mathematics"],["Electrical measurements","Engineering graphics"],["Electrical machines","Network analysis"],["Power systems","Control systems"],["Power electronics","Machines and drives"],["Protection systems","Renewable energy"],["Smart grids","Electives"],["Capstone project","Professional practice"]],
 "Mechanical Engineering":[["Engineering mechanics","Mathematics"],["Engineering drawing","Materials science"],["Thermodynamics","Manufacturing processes"],["Fluid mechanics","Strength of materials"],["Machine design","Heat transfer"],["CAD and simulation","Dynamics"],["Industrial engineering","Electives"],["Capstone project","Professional practice"]],
 "Civil Engineering":[["Engineering mechanics","Engineering mathematics"],["Engineering drawing","Materials"],["Surveying","Strength of materials"],["Structural analysis","Fluid mechanics"],["Concrete structures","Geotechnical engineering"],["Transportation engineering","Environmental engineering"],["Construction management","Electives"],["Capstone project","Professional practice"]],
 "Chemical Engineering":[["Engineering mathematics","Chemistry"],["Material balances","Engineering graphics"],["Fluid flow","Chemical thermodynamics"],["Heat transfer","Mass transfer"],["Reaction engineering","Process calculations"],["Process control","Separation processes"],["Process design","Electives"],["Capstone project","Professional practice"]],
 "Other branch":[["Mathematics","Engineering foundations"],["Communication","Basic sciences"],["Core branch subjects","Laboratory practice"],["Core branch subjects","Laboratory practice"],["Advanced core topics","Mini project"],["Applied topics","Electives"],["Specialization","Project planning"],["Capstone project","Professional practice"]]
};
const boardLinks={
 "CBSE":"https://cbseacademic.nic.in/curriculum_2027.html",
 "Kerala state":"https://scert.kerala.gov.in/",
 "Tamil Nadu state":"https://textbookcorp.tn.gov.in/textbook1.php",
 "Karnataka state":"https://textbooks.karnataka.gov.in/textbooks/en",
 "Maharashtra state":"https://www.mahahsscboard.in/",
 "Other state":""
};
const schoolTopics={
 "Mathematics":["Numbers and algebra","Functions and graphs","Geometry and measurement","Probability and statistics"],
 "Physics":["Motion and forces","Energy and waves","Electricity","Light and optics"],
 "Chemistry":["Matter and atomic structure","Chemical reactions","Bonding","Organic chemistry basics"],
 "Biology":["Cells and life processes","Human biology","Genetics","Ecology"],
 "Science":["Physical science","Chemistry basics","Life science","Scientific investigations"],
 "Computer Science":["Programming basics","Data representation","Networks","Databases"],
 "Social Science":["History","Geography","Civics","Economics"],
 "Accountancy":["Accounting principles","Financial statements","Journal and ledger","Analysis"],
 "Economics":["Microeconomics","Macroeconomics","Statistics","Economic development"],
 "English":["Reading comprehension","Writing","Grammar","Literature"]
};
const exams={
 "JEE Main":{url:"https://jeemain.nta.nic.in/",topics:["Physics","Chemistry","Mathematics"]},
 "JEE Advanced":{url:"https://jeeadv.ac.in/",topics:["Physics","Chemistry","Mathematics"]},
 "NEET UG":{url:"https://neet.nta.nic.in/",topics:["Physics","Chemistry","Biology"]},
 "NDA / NA":{url:"https://upsc.gov.in/examinations/active-examinations",topics:["Mathematics","English","General ability","Current affairs"]},
 "KEAM":{url:"https://cee.kerala.gov.in/",topics:["Mathematics","Physics","Chemistry"]},
 "KCET":{url:"https://cetonline.karnataka.gov.in/kea/",topics:["Mathematics","Physics","Chemistry"]},
 "MHT CET":{url:"https://cetcell.mahacet.org/",topics:["Mathematics","Physics","Chemistry"]},
 "CUET UG":{url:"https://cuet.nta.nic.in/",topics:["Language","Domain subjects","General aptitude"]},
 "UPSC":{url:"https://upsc.gov.in/",topics:["Current affairs","General studies","Aptitude"]},
 "SSC":{url:"https://ssc.gov.in/",topics:["Quantitative aptitude","Reasoning","English","General awareness"]},
 "Banking":{url:"https://www.ibps.in/",topics:["Quantitative aptitude","Reasoning","English","Banking awareness"]},
 "State PSC (Kerala)":{url:"https://www.keralapsc.gov.in/",topics:["General knowledge","Current affairs","Aptitude","Language"]}
};
const internships={
 "Unstop":q=>"https://www.google.com/search?q="+encodeURIComponent("site:unstop.com/internships "+q),
 "Google Careers":q=>"https://www.google.com/about/careers/applications/jobs/results/?q="+encodeURIComponent(q+" intern")+"&target_level=INTERN_AND_APPRENTICE",
 "Internshala":q=>"https://www.google.com/search?q="+encodeURIComponent("site:internshala.com/internships "+q),
 "LinkedIn":q=>"https://www.linkedin.com/jobs/search/?keywords="+encodeURIComponent(q)+"&f_JT=I"
};
let learningPrefs={}, learningLoaded=false;
async function loadLearning(){if(!learningLoaded){learningPrefs=(await api("learning")).preferences||{};learningLoaded=true;}}
async function saveLearning(){await api("learning",learningPrefs);}
function choice(parent,label,options,selected,change){
 const l=el("label",label),s=el("select");for(const v of options){const o=el("option",v);o.value=v;s.append(o);}if(options.includes(selected))s.value=selected;
 l.append(s);parent.append(l);s.onchange=()=>run(async()=>{await change(s.value);});return s;
}
function checklist(parent,key,topics){
 const done=learningPrefs.done||{};learningPrefs.done=done;
 for(const t of topics){const l=el("label",null,"check"),c=el("input");c.type="checkbox";const k=key+"|"+t;c.checked=!!done[k];c.onchange=()=>run(async()=>{if(c.checked)done[k]=true;else delete done[k];await saveLearning();});add(l,c,el("span",t));parent.append(l);}
}
async function renderLearning(){
 await loadLearning();const p=$("page");p.replaceChildren();
 const c=panel("Learning hub");add(c,el("p","Choose your path to see study topics and official resources. Topic lists are suggested plans. Check your institution's current syllabus."));p.append(c);
 const mode=learningPrefs.mode||"BTech";choice(c,"Learning path",["BTech","School","Other course","Competitive exams","Internships"],mode,async v=>{learningPrefs.mode=v;await saveLearning();await renderLearning();});
 const section=panel();p.append(section);
 if(mode==="BTech"){
  const branch=learningPrefs.branch||Object.keys(studyBranches)[0],sem=String(learningPrefs.sem||1);
  choice(section,"Branch",Object.keys(studyBranches),branch,async v=>{learningPrefs.branch=v;await saveLearning();await renderLearning();});
  choice(section,"Semester",["1","2","3","4","5","6","7","8"],sem,async v=>{learningPrefs.sem=v;await saveLearning();await renderLearning();});
  const uni=el("form");field(uni,"University / regulation (optional)","university",learningPrefs.university);field(uni,"Official syllabus URL (optional)","syllabusUrl",learningPrefs.syllabusUrl,"url");
  submit(uni,"Save university details",async d=>{learningPrefs.university=d.get("university");learningPrefs.syllabusUrl=d.get("syllabusUrl");await saveLearning();notice("Saved.");});section.append(uni);
  add(section,el("h3","Suggested topics · Semester "+sem));checklist(section,"BTech|"+branch+"|"+sem,studyBranches[branch]?.[Number(sem)-1]||[]);
  section.append(el("p","Semester placement varies by university and regulation. Use the official syllabus for exact subjects."));
  if(learningPrefs.syllabusUrl)section.append(link("Your syllabus",learningPrefs.syllabusUrl),el("br"));
  section.append(link("KTU portal","https://ktu.edu.in/"));
  customTopics(section,"BTech|"+branch+"|"+sem);
 }
 if(mode==="School"){
  const board=learningPrefs.board||"CBSE",grade=learningPrefs.grade||"10",subject=learningPrefs.subject||"Mathematics";
  choice(section,"Board",Object.keys(boardLinks),board,async v=>{learningPrefs.board=v;await saveLearning();await renderLearning();});
  choice(section,"Class",["10","11","12"],grade,async v=>{learningPrefs.grade=v;await saveLearning();await renderLearning();});
  choice(section,"Subject",Object.keys(schoolTopics),subject,async v=>{learningPrefs.subject=v;await saveLearning();await renderLearning();});
  add(section,el("h3",subject+" · Class "+grade),el("small","Suggested revision topics. Exact chapters depend on board, class and stream."));
  checklist(section,"School|"+board+"|"+grade+"|"+subject,schoolTopics[subject]);
  customTopics(section,"School|"+board+"|"+grade+"|"+subject);
  if(boardLinks[board])section.append(link("Official board resources",boardLinks[board]));
  else {const f=el("form");field(f,"Official state board syllabus URL","boardUrl",learningPrefs.boardUrl,"url",true);submit(f,"Save board link",async d=>{learningPrefs.boardUrl=d.get("boardUrl");await saveLearning();notice("Saved.");});section.append(f);if(learningPrefs.boardUrl)section.append(link("Your board resources",learningPrefs.boardUrl));}
 }
 if(mode==="Other course"){
  const f=el("form");
  field(f,"Course name","courseName",learningPrefs.courseName||"","text",true).maxLength=80;
  field(f,"Semester / year","courseTerm",learningPrefs.courseTerm||"","text",true).maxLength=40;
  field(f,"Official syllabus URL","courseUrl",learningPrefs.courseUrl||"","url");
  submit(f,"Save course details",async d=>{for(const k of ["courseName","courseTerm","courseUrl"])learningPrefs[k]=d.get(k);await saveLearning();await renderLearning();notice("Saved.");});
  section.append(f);
  if(learningPrefs.courseUrl)section.append(link("Official syllabus",learningPrefs.courseUrl));
  if(learningPrefs.courseName&&learningPrefs.courseTerm)customTopics(section,"Course|"+learningPrefs.courseName+"|"+learningPrefs.courseTerm);
 }
 if(mode==="Competitive exams"){
  const exam=learningPrefs.exam||"JEE Main";choice(section,"Exam",Object.keys(exams),exam,async v=>{learningPrefs.exam=v;await saveLearning();await renderLearning();});
  customTopics(section,"Exam|"+exam);
  const e=exams[exam];add(section,el("h3","Study areas"),checklistContainer("Exam|"+exam,e.topics),link("Official exam website",e.url),el("p","Check the current official notice for eligibility, syllabus and dates."));
  const f=el("form");field(f,"Remind me on","due","","date",true);submit(f,"Save exam reminder",async d=>{await api("reminders",{title:exam,url:e.url,due:d.get("due")});notice("Reminder saved in Career guide.");});section.append(f);
 }
 if(mode==="Internships")renderInternships(section);
}
function checklistContainer(key,topics){const c=el("div");checklist(c,key,topics);return c;}
function renderInternships(section){
 const f=el("form"),q=field(f,"Role or skill","query",learningPrefs.internQuery||"Software developer","text",true),results=el("div");
 function showLinks(){results.replaceChildren();for(const [name,make] of Object.entries(internships)){const c=el("div",null,"entry");add(c,link("Search "+name,make(q.value.trim()||"student")),el("small","Opens the provider's search. Check eligibility and deadlines there."));results.append(c);}}
 submit(f,"Find opportunities",async()=>{learningPrefs.internQuery=q.value;await saveLearning();showLinks();});add(section,el("h3","Search internship providers"),f,results);showLinks();
 const tracker=panel("Saved opportunities"),form=el("form"),list=el("div");
 field(form,"Role / company","title","","text",true);field(form,"Listing URL","url","","url",true);field(form,"Application deadline (optional)","due","","date");
 function draw(){list.replaceChildren();for(const [i,x] of (learningPrefs.jobs||[]).entries()){const r=el("div",null,"entry");add(r,el("strong",x.title),link("Open listing",x.url),el("small",x.due||"No deadline saved"),actions(btn("Remove",async()=>{if(confirm("Remove this saved opportunity?")){learningPrefs.jobs.splice(i,1);await saveLearning();draw();}},"secondary")));if(x.due)r.append(btn("Set reminder",async()=>{await api("reminders",x);notice("Reminder saved.");},"secondary"));list.append(r);}}
 submit(form,"Save opportunity",async d=>{const item=Object.fromEntries(d);const u=new URL(item.url);if(!["https:","http:"].includes(u.protocol))throw Error("Use an http or https URL.");learningPrefs.jobs=[...(learningPrefs.jobs||[]),item].slice(0,100);await saveLearning();form.reset();draw();notice("Saved.");});
 add(tracker,el("small","Save a listing after checking it with the provider. Never pay a recruiter to apply."),form,list);section.append(tracker);draw();
}


function customTopics(parent,key){
 const box=el("div"),form=el("form");
 function draw(){
  box.replaceChildren();
  const topics=learningPrefs.custom?.[key]||[];
  checklist(box,"Custom|"+key,topics);
  topics.forEach((topic,i)=>box.append(btn("Remove "+topic,async()=>{
   if(!confirm("Remove this topic?"))return;
   learningPrefs.custom[key].splice(i,1);
   if(learningPrefs.done)delete learningPrefs.done["Custom|"+key+"|"+topic];
   await saveLearning();draw();
  },"secondary")));
 }
 field(form,"Add a subject or chapter from your syllabus","topic","","text",true).maxLength=100;
 submit(form,"Add topic",async d=>{
  const topic=String(d.get("topic")).trim();if(!topic)return;
  learningPrefs.custom=learningPrefs.custom||{};
  const topics=learningPrefs.custom[key]||[];
  if(topics.includes(topic))throw Error("This topic is already saved.");
  if(topics.length>=30)throw Error("This section can hold 30 topics.");
  learningPrefs.custom[key]=[...topics,topic];await saveLearning();form.reset();draw();
 });
 add(parent,el("h3","Your syllabus topics"),form,box);draw();
}