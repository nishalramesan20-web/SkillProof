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
export function aiProvider(){return process.env.OPENAI_API_KEY?'OpenAI':'None';}
export function aiAvailable(){return aiProvider()!=='None';}
export async function answerStudent(messages){return answerOpenAI(messages);}
async function answerOpenAI(messages){
 const key=process.env.OPENAI_API_KEY;if(!key)throw Error('GPT is not connected.');
 const payload={model:process.env.OPENAI_MODEL||'gpt-5.4-mini',store:false,
  instructions:'You are a helpful, age-appropriate assistant for students. Answer the question directly and clearly, including general questions and study doubts. Reply in Malayalam when the student asks in Malayalam or requests Malayalam. Otherwise use English. For predictions such as passing an exam, explain uncertainty and offer practical preparation steps. For current dates or news, use official sources when available. Never invent facts or links. Protect personal information.',
  tools:[{type:'web_search'}],max_tool_calls:3,max_output_tokens:2200,input:messages};
 const request=()=>fetch('https://api.openai.com/v1/responses',{method:'POST',signal:AbortSignal.timeout(60000),
  headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(payload)});
 let r;
 try{r=await request();}
 catch{throw Error('Could not reach the GPT service. Please try again.');}
 if(!r.ok){
  if(r.status===401)throw Error('The OpenAI API key was rejected. Restart SkillProof with a valid key.');
  if(r.status===429)throw Error('OpenAI rate or usage limit reached. Check API billing and try again later.');
  throw Error('GPT could not answer. Check the API model and access, then try again.');
 }
 const j=await r.json();let text='',sources=[];
 for(const item of j.output||[])if(item.type==='message')for(const c of item.content||[])if(c.type==='output_text'){
  text+=c.text+'\n';for(const a of c.annotations||[])if(a.type==='url_citation'&&/^https?:\/\//i.test(a.url||''))sources.push({title:a.title||a.url,url:a.url});
 }
 if(!text.trim())throw Error('GPT returned no answer. Please try again.');
 return {text:text.trim(),sources:[...new Map(sources.map(s=>[s.url,s])).values()],mode:'GPT'};
}
export async function resourceAnswer(question){
 const q=question.toLowerCase(),links=examLinks.filter(([n])=>q.includes(n.toLowerCase().split(' ')[0])).map(([title,url])=>({title,url}));
 if(/\b(pass|passing|fail|failed|marks|score)\b/.test(q)&&/\b(exam|exams|test|semester|neet|jee|nda|nptel|pass|passing|fail)\b/.test(q)){
  return {mode:'Local help',text:'I can’t predict whether you will pass. Try a timed practice paper, compare your score with the pass mark, and revise the topics you miss. Tell me the exam, how many days are left and your recent practice score for a more useful plan. GPT answers need the API connection.',sources:links};
 }
 if(/\b(stress|anxious|nervous|worried)\b/.test(q)&&/\b(exam|test|study|studying)\b/.test(q)){
  return {mode:'Local help',text:'Exam nerves are common. Start with one small topic, practice a few questions and take short breaks. Get enough sleep and talk to a trusted teacher or adult if the worry feels overwhelming. Connect GPT for a more personalized conversation.',sources:[]};
 }
 let courses=[];
 if(/nptel|swayam|course|python|programming|machine learning|data science/i.test(q)){
  try{courses=await nptelCourses(question);}catch{}
 }
 let text='Online AI is not connected yet. The site owner can configure the OpenAI API key on the server. Official resource links and limited local help are available meanwhile.';
 if(courses.length)text='These courses match your search in the available NPTEL catalog. Open a course to check enrollment and certification details.';
 else if(links.length)text='Open the official exam site for its latest syllabus and notices.';
 return {mode:'Resource search',text,sources:[...courses.map(c=>({title:c.title+' · '+c.instructor,url:c.url})),...links]};
}
