const upscUrl='https://www.upsc.gov.in/exam-notification/';
const ntaUrl='https://nta.ac.in/Download/Notice/Notice_20261026114247.pdf';
const portals=[
 ['JEE Main','https://jeemain.nta.nic.in/'],['JEE Advanced','https://jeeadv.ac.in/'],
 ['NEET UG','https://neet.nta.nic.in/'],['NDA / NA',upscUrl],['UPSC',upscUrl],
 ['KEAM','https://cee.kerala.gov.in/KEAM/'],['KCET','https://cetonline.karnataka.gov.in/kea/'],
 ['MHT CET','https://cetcell.mahacet.org/'],['CUET','https://cuet.nta.nic.in/'],
 ['SSC','https://ssc.gov.in/'],['Banking','https://www.ibps.in/'],['Kerala PSC','https://www.keralapsc.gov.in/']
].map(([name,url])=>({name,url}));
const ntaEvents=[
 ['JEE Main 2027 · Session 1','2027-01-20','2027-01-24','Proposed exam window'],
 ['JEE Main 2027 · Session 1','2027-01-28','2027-01-28','Proposed exam day'],
 ['JEE Main 2027 · Session 2','2027-04-02','2027-04-07','Proposed exam window'],
 ['CMAT 2027','2027-02-07','2027-02-07','Proposed exam day'],
 ['CUET PG 2027','2027-03-02','2027-03-05','Proposed exam days'],
 ...[8,9,12,15,16,17,18,19,24,25,29,30,31].map(d=>['CUET PG 2027','2027-03-'+String(d).padStart(2,'0'),'2027-03-'+String(d).padStart(2,'0'),'Proposed exam day'])
].map(([title,start,end,kind])=>({title,start,end,kind,source:'NTA revised calendar · 26 Oct 2026',url:ntaUrl,tentative:true}));
const snapshot=[
 ['NDA / NA I 2027','2026-12-22','Application deadline'],['NDA / NA I 2027','2027-04-11','Exam'],
 ['NDA / NA II 2027','2027-05-12','Notification'],['NDA / NA II 2027','2027-06-01','Application deadline'],['NDA / NA II 2027','2027-09-19','Exam'],
 ['Civil Services Prelims 2027','2027-01-13','Notification'],['Civil Services Prelims 2027','2027-02-02','Application deadline'],['Civil Services Prelims 2027','2027-05-23','Exam']
].map(([title,start,kind])=>({title,start,end:start,kind,source:'UPSC annual calendar 2027',url:'https://www.upsc.gov.in/examination-calendar/',tentative:true}));
function clean(s){return s.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&#39;|&apos;/g,"'").replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();}
function iso(s){const m=s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);if(!m)return '';const v=m[3]+'-'+m[2]+'-'+m[1];return !Number.isNaN(Date.parse(v))?v:'';}
export function parseUpsc(html){
 const events=[];
 for(const r of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
  const cells=[...r[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m=>clean(m[1]));
  if(cells.length<4||!iso(cells[1])||!iso(cells[2]))continue;
  for(const [date,kind] of [[cells[1],'Notification'],[cells[2],'Exam'],[cells[4]||'','Application deadline']]){
   const start=iso(date);if(start)events.push({title:cells[0],start,end:start,kind,source:'UPSC official notifications',url:upscUrl,tentative:false});
  }
 }
 return events;
}
let cache=null;
export async function examCalendar(){
 if(cache&&Date.now()-cache.time<900000)return cache.data;
 let upsc=[],status=[],noticeUrl=ntaUrl;
 const tasks=await Promise.allSettled([
  fetch(upscUrl,{signal:AbortSignal.timeout(12000)}).then(async r=>{if(!r.ok)throw Error();return parseUpsc(await r.text());}),
  fetch('https://nta.ac.in/NoticeBoardArchive',{signal:AbortSignal.timeout(15000)}).then(async r=>{if(!r.ok)throw Error();let h=await r.text();for(const m of h.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){if(/revised examination cal(?:e|a)nder|examination calendar of the national testing agency/i.test(clean(m[1]))){const href=m[1].match(/href="([^"]+\.pdf)"/i)?.[1];if(href)return new URL(href,'https://nta.ac.in').href;}}throw Error();})
 ]);
 if(tasks[0].status==='fulfilled'&&tasks[0].value.length){upsc=tasks[0].value;status.push('UPSC notifications checked live');}
 else {upsc=snapshot;status.push('UPSC live feed unavailable · annual calendar snapshot shown');}
 if(tasks[1].status==='fulfilled'){noticeUrl=tasks[1].value;status.push(noticeUrl===ntaUrl?'NTA calendar notice checked':'New NTA calendar notice found · review dates on the notice');}
 else status.push('NTA notice could not be checked');
 const data={events:[...upsc,...(noticeUrl===ntaUrl?ntaEvents:[])],portals,status,ntaNotice:noticeUrl,checkedAt:new Date().toISOString()};
 cache={time:Date.now(),data};return data;
}