const examLinks=[
 ['JEE Main','https://jeemain.nta.nic.in/'],['JEE Advanced','https://jeeadv.ac.in/'],['NEET','https://neet.nta.nic.in/'],
 ['NDA','https://www.upsc.gov.in/exam-notification/'],['KEAM','https://cee.kerala.gov.in/KEAM/'],
 ['KCET','https://cetonline.karnataka.gov.in/kea/'],['MHT CET','https://cetcell.mahacet.org/'],
 ['CUET','https://cuet.nta.nic.in/'],['UPSC','https://www.upsc.gov.in/exam-notification/'],['SSC','https://ssc.gov.in/']
];
let cache=null;
export async function nptelCourses(query=''){
 if(!cache||Date.now()-cache.time>21600000){
  const r=await fetch('https://nptel.ac.in/courses',{signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error('NPTEL is unavailable.');
  const html=(await r.text()).replace(/&quot;/g,'"').replace(/&amp;/g,'&');
  const re=/\[0,"(\d{9})"\],\[0,"([^"]+)"\],\[0,"([^"]+)"\][\s\S]{0,250}?\[0,"(noc\d+_[a-z]+\d+)"\]/gi;
  const found=new Map();
  for(const m of html.matchAll(re))found.set(m[1],{title:m[2],instructor:m[3],url:'https://nptel.ac.in/courses/'+m[1]});
  if(!found.size)throw Error('NPTEL catalog could not be read.');
  cache={time:Date.now(),courses:[...found.values()]};
 }
 const words=query.toLowerCase().match(/[a-z0-9]+/g)?.filter(w=>!['nptel','course','courses','free','find','for','the','a','an','in','about','certificate','certificates','latest','upcoming'].includes(w))||[];
 const ranked=cache.courses.map(c=>({...c,score:words.filter(w=>(c.title+' '+c.instructor).toLowerCase().includes(w)).length})).filter(c=>!words.length||c.score>0).sort((a,b)=>b.score-a.score);
 return ranked.slice(0,15).map(({score,...c})=>c);
}
export function aiAvailable(){return !!process.env.OPENAI_API_KEY;}
export async function answerStudent(messages){
 const key=process.env.OPENAI_API_KEY;if(!key)throw Error('AI is not configured.');
 const r=await fetch('https://api.openai.com/v1/responses',{method:'POST',signal:AbortSignal.timeout(90000),
  headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
  body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-5.4',store:false,
   instructions:'You are a helpful student assistant. Answer general questions and explain school, university, career and exam topics clearly. For current dates, courses or eligibility, search official sources and cite them. State uncertainty. Never invent dates, links or certificates. Keep responses age appropriate and protect personal information.',
   tools:[{type:'web_search'}],max_tool_calls:3,max_output_tokens:1800,input:messages})});
 if(!r.ok)throw Error('AI service unavailable. Check the server configuration and API access.');
 const j=await r.json();let text='',sources=[];
 for(const item of j.output||[])if(item.type==='message')for(const c of item.content||[])if(c.type==='output_text'){
  text+=c.text+'\n';for(const a of c.annotations||[])if(a.type==='url_citation'&&/^https?:\/\//i.test(a.url||''))sources.push({title:a.title||a.url,url:a.url});
 }
 if(!text.trim())throw Error('The AI returned no answer. Try again.');
 return {text:text.trim(),sources:[...new Map(sources.map(s=>[s.url,s])).values()],mode:'AI'};
}
export async function resourceAnswer(question){
 const q=question.toLowerCase(),links=examLinks.filter(([n])=>q.includes(n.toLowerCase().split(' ')[0])).map(([title,url])=>({title,url}));
 let courses=[];
 if(/nptel|swayam|course|python|programming|machine learning|data science/i.test(q)){
  try{courses=await nptelCourses(question);}catch{}
 }
 let text='AI chat is not configured on this server. Here are matching official resources where available.';
 if(courses.length)text='Matching courses from the current NPTEL catalog. Open a course to check enrollment and certification details.';
 else if(links.length)text='Open the official exam site for its latest syllabus and notices.';
 return {mode:'Resource search',text,sources:[...courses.map(c=>({title:c.title+' · '+c.instructor,url:c.url})),...links,{title:'Browse NPTEL courses',url:'https://nptel.ac.in/courses'}]};
}