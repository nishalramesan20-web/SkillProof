"use strict";
let learningPrefs={},learningLoaded=false,studentCatalog=null;
async function loadLearning(){
 if(!learningLoaded){learningPrefs=(await api("learning")).preferences||{};learningLoaded=true;}
 if(!studentCatalog)studentCatalog=await api("student-catalog");
}
async function saveLearning(){await api("learning",learningPrefs);}
function choice(parent,label,options,selected,change){
 const l=el("label",label),s=el("select");
 for(const v of options){const o=el("option",v);o.value=v;s.append(o);}
 if(options.includes(selected))s.value=selected;
 l.append(s);parent.append(l);s.onchange=()=>run(async()=>{await change(s.value);});return s;
}
function progress(parent,key,label){
 const l=el("label",null,"check"),c=el("input");c.type="checkbox";
 const done=learningPrefs.done||{};learningPrefs.done=done;c.checked=!!done[key];
 c.onchange=()=>run(async()=>{if(c.checked)done[key]=true;else delete done[key];await saveLearning();});
 add(l,c,el("span",label));parent.append(l);
}
const examList={
 "JEE Main":{url:"https://jeemain.nta.nic.in/syllabus/",areas:["Physics","Chemistry","Mathematics"]},
 "JEE Advanced":{url:"https://jeeadv.ac.in/",areas:["Physics","Chemistry","Mathematics"]},
 "NEET UG":{url:"https://neet.nta.nic.in/",areas:["Physics","Chemistry","Biology"]},
 "NDA / NA":{url:"https://www.upsc.gov.in/exam-notification/",areas:["Mathematics","English","General Knowledge"]},
 "KEAM":{url:"https://cee.kerala.gov.in/KEAM/",areas:["Physics","Chemistry","Mathematics"]},
 "KCET":{url:"https://cetonline.karnataka.gov.in/kea/",areas:["Physics","Chemistry","Mathematics"]},
 "MHT CET":{url:"https://cetcell.mahacet.org/",areas:["Physics","Chemistry","Mathematics / Biology"]},
 "CUET UG":{url:"https://cuet.nta.nic.in/",areas:["Languages","Domain subjects","General aptitude"]},
 "UPSC":{url:"https://www.upsc.gov.in/exam-notification/",areas:["General Studies","CSAT","Optional subject for Mains"]},
 "SSC":{url:"https://ssc.gov.in/",areas:["Quantitative aptitude","Reasoning","English","General awareness"]},
 "Banking":{url:"https://www.ibps.in/",areas:["Quantitative aptitude","Reasoning","English","Banking awareness"]},
 "Kerala PSC":{url:"https://www.keralapsc.gov.in/",areas:["General knowledge","Current affairs","Aptitude","Language"]}
};
const internshipLinks={
 "Unstop":q=>"https://www.google.com/search?q="+encodeURIComponent("site:unstop.com/internships "+q),
 "Google Careers":q=>"https://www.google.com/about/careers/applications/jobs/results/?q="+encodeURIComponent(q+" intern")+"&target_level=INTERN_AND_APPRENTICE",
 "Internshala":q=>"https://www.google.com/search?q="+encodeURIComponent("site:internshala.com/internships "+q),
 "LinkedIn":q=>"https://www.linkedin.com/jobs/search/?keywords="+encodeURIComponent(q)+"&f_JT=I"
};
async function renderLearning(){
 await loadLearning();const p=$("page");p.replaceChildren();
 const top=panel("Syllabus library"),section=panel();p.append(top,section);
 add(top,el("p","Choose your course to see published subjects and units. Tick items as you study."));
 const mode=["BTech","School","Competitive exams","NPTEL courses","Internships","Other courses"].includes(learningPrefs.mode)?learningPrefs.mode:"BTech";
 const change=async(k,v)=>{learningPrefs[k]=v;await saveLearning();await renderLearning();};
 choice(top,"Learning path",["BTech","School","Competitive exams","NPTEL courses","Internships","Other courses"],mode,v=>change("mode",v));
 if(mode==="BTech"){
  const branches=studentCatalog.branches,branch=branches.find(b=>b.id===learningPrefs.branch)||branches[0],sem=Number(learningPrefs.sem)||1;
  add(section,el("h3","KTU · 2024 scheme"),el("small","APJ Abdul Kalam Technological University. Electives and first-year slots can vary."));
  choice(section,"Branch",branches.map(b=>b.name),branch.name,v=>change("branch",branches.find(b=>b.name===v).id));
  choice(section,"Semester",["1","2","3","4","5","6","7","8"],String(sem),v=>change("sem",v));
  let courses=[];
  if(sem<=2){
   const f=studentCatalog.firstYear,year=f.byBranch[branch.id][sem-1];
   courses=year.courses;
   add(section,el("small","Physics and Chemistry share a slot. Health and Wellness and Life Skills share another slot. Your college determines which is taken in each semester. Digital 101 may be completed in either semester."),
    link("First-year syllabus PDF",year.url),el("br"),link("Curriculum and slot table",f.curriculum));
  }else courses=(studentCatalog.ktu[branch.id]||[]).filter(x=>x.sem===sem);
  add(section,el("h3",sem<=2?"Semester "+sem+" subjects and shared slots":"Semester "+sem+" subjects"));
  for(const c of courses){const row=el("div",null,"entry");progress(row,"KTU24|"+branch.id+"|"+sem+"|"+(c.code||c.title),[c.code,c.title,c.elective?"Elective":""].filter(Boolean).join(" · "));row.append(link(c.page?"Open syllabus · PDF page "+c.page:"Open syllabus PDF",c.url+(c.page?"#page="+c.page:"")));section.append(row);}
  section.append(link("Other schemes and university resources","https://ktu.edu.in/academics/scheme"));
 }
 if(mode==="School"){
  const boards=["CBSE","Kerala","Tamil Nadu","Karnataka","Maharashtra","Other state"],board=boards.includes(learningPrefs.board)?learningPrefs.board:"CBSE",grade=["10","11","12"].includes(learningPrefs.grade)?learningPrefs.grade:"10";
  choice(section,"Board",boards,board,v=>change("board",v));choice(section,"Class",["10","11","12"],grade,v=>change("grade",v));
  const subjects=studentCatalog.school[board]?.[grade]||{};
  if(Object.keys(subjects).length){
   const subject=Object.hasOwn(subjects,learningPrefs.subject)?learningPrefs.subject:Object.keys(subjects)[0];
   choice(section,"Subject",Object.keys(subjects),subject,v=>change("subject",v));
   const data=subjects[subject];add(section,el("h3",subject+" · Class "+grade));
   if(data.note)section.append(el("small",data.note));
   for(const topic of data.units)progress(section,"School|"+board+"|"+grade+"|"+subject+"|"+topic,topic);
   section.append(link("Published syllabus / textbook",data.url));
  }else{
   section.append(el("p","A chapter index is not available here for this board and class. Open the board’s published textbooks below."));
  }
  if(board==="Kerala"){section.append(el("br"),link(grade==="11"?"SCERT Plus One textbooks":grade==="10"?"SCERT revised Class 10 textbooks":"SCERT higher secondary textbooks",grade==="11"?"https://scert.kerala.gov.in/hss-2026/":grade==="10"?"https://scert.kerala.gov.in/10thp2/":"https://scert.kerala.gov.in/?Itemid=104&catid=38%3Aresources&id=126%3Ahighersecondarytextbook1&option=com_content&view=article"));}
  else if(board==="CBSE")section.append(el("br"),link("All CBSE subjects and current curriculum","https://cbseacademic.nic.in/curriculum_2027.html"));
  else section.append(el("br"),link("Board resources",studentCatalog.stateLinks[board]));
 }
 if(mode==="Competitive exams"){
  const exam=Object.hasOwn(examList,learningPrefs.exam)?learningPrefs.exam:"JEE Main";
  choice(section,"Exam",Object.keys(examList),exam,v=>change("exam",v));const e=examList[exam];
  add(section,el("h3",exam+" · Study areas"),el("small","These are subject areas. The official notice contains the full syllabus."));
  for(const a of e.areas)progress(section,"Exam|"+exam+"|"+a,a);
  add(section,link("Official exam syllabus and notices",e.url),actions(btn("View exam calendar",()=>navigate("Calendar"),"secondary")));
 }
 if(mode==="NPTEL courses")renderNptel(section);
 if(mode==="Internships")renderInternshipSearch(section);
 if(mode==="Other courses")add(section,el("p","Browse published course resources."),link("NPTEL course catalog","https://nptel.ac.in/courses"),el("br"),link("SWAYAM","https://swayam.gov.in/"),el("br"),link("University grants commission","https://www.ugc.gov.in/"),el("br"),link("KTU schemes","https://ktu.edu.in/academics/scheme"));
}
function renderNptel(section){
 const f=el("form"),results=el("div");field(f,"Search NPTEL courses","query",learningPrefs.nptelQuery||"","text");
 async function search(q){results.replaceChildren(empty("Searching NPTEL…"));try{
  const j=await api("nptel?q="+encodeURIComponent(q));results.replaceChildren();
  for(const c of j.courses){const row=el("div",null,"entry");add(row,link(c.title,c.url),el("small",c.instructor));results.append(row);}
  if(!j.courses.length)results.append(empty("No match in the available catalog. Try a shorter topic."));
 }catch(e){results.replaceChildren(empty(e.message));}results.append(link("Browse NPTEL directly","https://nptel.ac.in/courses"));}
 submit(f,"Search courses",async d=>{const q=d.get("query");learningPrefs.nptelQuery=q;await saveLearning();await search(q);});
 add(section,el("h3","NPTEL course search"),f,results);run(()=>search(learningPrefs.nptelQuery||""));
}
function renderInternshipSearch(section){
 const f=el("form"),q=field(f,"Role or skill","query",learningPrefs.internQuery||"Software developer","text",true),results=el("div");
 function draw(){results.replaceChildren();for(const [n,make] of Object.entries(internshipLinks))results.append(link("Search "+n,make(q.value)),el("br"));}
 submit(f,"Find opportunities",async()=>{learningPrefs.internQuery=q.value;await saveLearning();draw();});
 add(section,el("h3","Internship searches"),f,results,el("small","Check deadlines and eligibility on the provider website."));draw();
}