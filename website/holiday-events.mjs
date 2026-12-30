const unUrl='https://www.un.org/en/observances/list-days-weeks';
const keralaUrl='https://labourlawreporter.net/articles/10057922.pdf';
const kerala2026Url='https://gad.kerala.gov.in/sites/default/files/inline-files/public-holidays-2026_0.pdf';
const kerala2027=[
 ['01-02','Mannam Jayanthi'],['01-26','Republic Day'],['03-06','Maha Sivaratri'],
 ['03-10','Id-ul-Fitr'],['03-25','Maundy Thursday'],['03-26','Good Friday'],
 ['03-28','Easter'],['04-01','Bank annual closing'],['04-14','Ambedkar Jayanthi'],
 ['04-15','Vishu'],['05-01','May Day'],['05-17','Bakrid'],['06-15','Muharram'],
 ['08-02','Karkadaka Vavu'],['08-14','Milad-i-Sherif'],['08-15','Independence Day'],['08-24','Sreekrishna Jayanthi'],
 ['08-28','Ayyankali Jayanthi'],['09-11','First Onam'],['09-12','Thiruvonam'],
 ['09-13','Third Onam'],['09-14','Fourth Onam'],['09-15','Sree Narayana Guru Jayanthi'],
 ['09-22','Sree Narayana Guru Samadhi'],['10-02','Gandhi Jayanthi'],
 ['10-09','Mahanavami'],['10-10','Vijayadasami'],['10-28','Deepavali'],['12-25','Christmas']
];
const kerala2026=[
 ['01-02','Mannam Jayanthi'],['01-26','Republic Day'],['02-15','Maha Sivaratri'],
 ['03-20','Id-ul-Fitr'],['04-02','Maundy Thursday'],['04-03','Good Friday'],['04-05','Easter'],
 ['04-14','Ambedkar Jayanthi'],['04-15','Vishu'],['05-01','May Day'],['05-27','Bakrid'],
 ['06-25','Muharram'],['08-12','Karkadaka Vavu'],['08-15','Independence Day'],
 ['08-25','First Onam / Milad-i-Sherif'],['08-26','Thiruvonam'],['08-27','Third Onam'],
 ['08-28','Fourth Onam / Sree Narayana Guru Jayanthi / Ayyankali Jayanthi'],
 ['09-04','Sreekrishna Jayanthi'],['09-21','Sree Narayana Guru Samadhi'],
 ['10-02','Gandhi Jayanthi'],['10-20','Mahanavami'],['10-21','Vijayadasami'],
 ['11-08','Deepavali'],['12-25','Christmas']
];
const fixed=[
 ['01-04','World Braille Day'],['01-24','International Day of Education'],['02-02','World Wetlands Day'],
 ['02-11','International Day of Women and Girls in Science'],['02-21','International Mother Language Day'],
 ['03-03','World Wildlife Day'],['03-08','International Women’s Day'],['03-22','World Water Day'],
 ['04-02','World Autism Awareness Day'],['04-07','World Health Day'],['04-22','International Mother Earth Day'],
 ['04-23','World Book and Copyright Day'],['05-01','Labour Day'],['05-03','World Press Freedom Day'],
 ['05-22','International Day for Biological Diversity'],['06-05','World Environment Day'],
 ['06-08','World Oceans Day'],['06-21','International Day of Yoga'],['07-11','World Population Day'],
 ['07-30','International Day of Friendship'],['08-12','International Youth Day'],['09-08','International Literacy Day'],
 ['09-21','International Day of Peace'],['10-05','World Teachers’ Day'],['10-10','World Mental Health Day'],
 ['10-24','United Nations Day'],['11-14','World Diabetes Day'],['11-20','World Children’s Day'],
 ['12-01','World AIDS Day'],['12-03','International Day of Persons with Disabilities'],['12-10','Human Rights Day']
];
const indianDays=[
 ['01-12','National Youth Day','https://www.pib.gov.in/PressReleasePage.aspx?PRID=2213415'],
 ['02-28','National Science Day','https://www.pib.gov.in/PressReleasePage.aspx?PRID=2233521'],
 ['09-05','Teachers Day (India)','https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=152100'],
 ['11-14','Childrens Day (India)','https://www.india.gov.in/'],
 ['12-22','National Mathematics Day','https://www.education.gov.in/']
];
const national=[['01-26','Republic Day'],['08-15','Independence Day'],['10-02','Gandhi Jayanti']];
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const decode=s=>s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&#039;|&#39;|&apos;/g,"'").replace(/&quot;/g,'"').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
export function parseUn(html){
 const result=[];
 for(const row of html.split(/<div class="views-row views-row-/).slice(1)){
  const title=row.match(/views-field-title"[\s\S]*?<a href="([^"]+)"[^>]*>([^<]+)<\/a>/);
  const date=row.match(/class="date-display-single"[^>]*>(\d{1,2}) ([A-Z][a-z]{2})</);
  if(!title||!date||!months.includes(date[2]))continue;
  const day=String(+date[1]).padStart(2,'0'),month=String(months.indexOf(date[2])+1).padStart(2,'0');
  const url=new URL(title[1],unUrl);
  if(url.hostname!=='www.un.org')continue;
  result.push([month+'-'+day,decode(title[2]),url.href]);
 }
 return result;
}
let cache=null;
async function unDays(){
 if(cache&&Date.now()-cache.time<43200000)return cache.days;
 try{
  const r=await fetch(unUrl,{signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw Error();
  const days=parseUn(await r.text());if(days.length<20)throw Error();
  cache={time:Date.now(),days};return days;
 }catch{return fixed.map(([d,t])=>[d,t,unUrl]);}
}
export async function publicDays(first,last,region='Kerala'){
 const start=Number(first.slice(0,4)),end=Number(last.slice(0,4)),out=[];
 const un=await unDays();
 const add=(year,md,title,kind,url,detail='')=>{
  const date=year+'-'+md;
  if(date>=first&&date<=last)out.push({title,start:date,end:date,kind,url,detail});
 };
 for(let y=start;y<=end;y++){
  if(region!=='None')for(const [md,t] of national)add(y,md,t,'Holiday','https://www.india.gov.in/calendar','National holiday');
  if(region==='Kerala'&&(y===2026||y===2027)){
   for(const [md,t] of (y===2026?kerala2026:kerala2027))if(!national.some(x=>x[0]===md))add(y,md,t,'Holiday',y===2026?kerala2026Url:keralaUrl,'Kerala Gazette · '+y);
  }
  for(const [md,t,u] of indianDays)add(y,md,t,'Observance',u,'India · special day');
  if(region==='Kerala')add(y,'11-01','Kerala Piravi','Observance','https://generaleducation.kerala.gov.in/calendar','Kerala formation day');
  for(const [md,t,u] of un)add(y,md,t,'Observance',u,'UN observance');
 }
 return out;
}
