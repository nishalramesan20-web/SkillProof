import {readFileSync} from 'node:fs';
const read=f=>JSON.parse(readFileSync(new URL(f,import.meta.url),'utf8'));
const ktu=read('./ktu-catalog.json'),school=read('./school-catalog.json');
const base='https://fisat.ac.in/wp-content/uploads/2022/07/B.-Tech.-2024-Scheme-Syllabus-First-Year.pdf';
const branch={CSE:['Computer Science and Engineering','A'],ECE:['Electronics and Communication Engineering','B'],EEE:['Electrical and Electronics Engineering','B'],ME:['Mechanical Engineering','C'],CE:['Civil Engineering','C']};
const core1={
 CSE:['PCCST205','Discrete Mathematics'],
 ECE:['PCECT205','Network Theory'],
 EEE:['PCEET205','Measurements and Instrumentation'],
 ME:['PCMET205','Material Science and Engineering'],
 CE:['PCCET205','Mechanics of Solids']
};
const firstSources={
 CSE:'https://bji.ac.in/documents/syllabus/cse/1STYEARSYLLABUS_KTU_GROUPA.pdf',
 ECE:'https://fisat.ac.in/wp-content/uploads/2022/06/B_Tech-KTU-2024-ECE-Syllabus.pdf',
 EEE:'https://mbits.ac.in/wp-content/uploads/2025/01/KTU_B-Tech_EEE_S2_2024_Syllabus.pdf',
 ME:'https://ce.cet.ac.in/downloads/1ST%20YEAR%20SYLLABUS_KTU_GROUP%20C.pdf',
 CE:'https://ce.cet.ac.in/downloads/1ST%20YEAR%20SYLLABUS_KTU_GROUP%20C.pdf'
};
function firstYear(branchId,sem){
 const group=branch[branchId][1],src=firstSources[branchId];
 const names=group==='A'?['Information Science','GAMAT']:group==='B'?['Electrical Science','GYMAT']:['Physical Science','GYMAT'];
 const sci=names[0],math=names[1]+(sem===1?'101':'201');
 const physics=[group==='A'?'GAPHT121':group==='B'?'GBPHT121':'GZPHT121','Physics for '+sci];
 const chem=[group==='C'?'GCCYT122':'GXCYT122','Chemistry for '+sci];
 const wellness=[['UCPWT127','Health and Wellness'],['UCHUT128','Life Skills and Professional Communication']];
 const common=[['UCEST105','Algorithmic Thinking with Python'],['UCSEM129','Digital 101']];
 let courses=[[math,'Mathematics for '+sci+'-'+sem],physics,chem,...wellness,...common];
 if(sem===1){
  if(group==='C')courses.push(['GCEST103','Engineering Mechanics'],['GCEST104','Introduction to Mechanical and Civil Engineering'],['GCESL106','Engineering Workshop']);
  else courses.push(['GMEST103','Engineering Graphics and Computer Aided Drawing'],['GXEST104','Introduction to Electrical and Electronics Engineering'],['GXESL106','Basic Electrical and Electronics Engineering Workshop']);
 }else{
  if(group==='C')courses.push(['GZEST203','Engineering Graphics and Computer Aided Drawing'],['GCEST204','Basic Electrical and Electronics Engineering'],[branchId==='CE'?'GCESL218':'GZESL208',branchId==='CE'?'Civil Engineering Drafting Lab':'Basic Electrical and Electronics Engineering Workshop']);
  else{
   courses.push(group==='B'&&branchId==='EEE'?['GBEST213','Engineering Mechanics']:['GXEST203','Foundations of Computing: From Hardware Essentials to Web Design'],['GXEST204','Programming in C'],['GXESL208','IT Workshop']);
  }
  courses.push(core1[branchId],['UCEST206','Engineering Entrepreneurship and IPR']);
 }
 return {url:src,courses:courses.map(([code,title])=>({code,title,url:src}))};
}
export function catalog(){
 return {branches:Object.entries(branch).map(([id,[name,group]])=>({id,name,group})),ktu,school,
  firstYear:{byBranch:Object.fromEntries(Object.keys(branch).map(id=>[id,[firstYear(id,1),firstYear(id,2)]])),curriculum:'https://fisat.ac.in/wp-content/uploads/2022/07/B.-Tech.-2024-Scheme-Curriculum.pdf'},
  stateLinks:{'Kerala': 'https://scert.kerala.gov.in/', 'Tamil Nadu':'https://textbookcorp.tn.gov.in/textbook1.php','Karnataka':'https://textbooks.karnataka.gov.in/textbooks/en','Maharashtra':'https://www.mahahsscboard.in/','Other state':'https://www.ncert.nic.in/'}};
}