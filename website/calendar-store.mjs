const dateRe=/^\d{4}-\d{2}-\d{2}$/;
export function validDate(s){
 if(typeof s!=='string'||!dateRe.test(s))return false;
 const d=new Date(s+'T00:00:00Z');return !Number.isNaN(+d)&&d.toISOString().slice(0,10)===s;
}
const daysBetween=(a,b)=>(Date.parse(b)-Date.parse(a))/86400000;
const shiftYear=(s,y)=>String(y)+s.slice(4);
export function validateEvent(b){
 const title=typeof b?.title==='string'?b.title.trim().slice(0,120):'';
 const start=b?.start,end=b?.end||start,allDay=b?.allDay!==false;
 const category=['Personal','Study','Leave','Celebration','Other'].includes(b?.category)?b.category:'Personal';
 const repeat=b?.repeat==='yearly'?'yearly':'none';
 const startTime=allDay?'':b?.startTime,endTime=allDay?'':b?.endTime;
 const timeOk=t=>typeof t==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t);
 if(!title||!validDate(start)||!validDate(end)||end<start||daysBetween(start,end)>365||
  (!allDay&&(!timeOk(startTime)||!timeOk(endTime)||(start===end&&endTime<=startTime))))throw Error('Enter a title and valid dates and times. Events can span up to one year.');
 if(repeat==='yearly'&&daysBetween(start,end)>31)throw Error('Yearly events can span up to 31 days.');
 return {title,start,end,allDay,startTime,endTime,category,repeat,notes:typeof b.notes==='string'?b.notes.trim().slice(0,2000):''};
}
export function occurrences(event,from,to){
 if(event.repeat!=='yearly')return event.start<=to&&event.end>=from?[event]:[];
 const span=daysBetween(event.start,event.end),out=[];
 for(let year=Number(from.slice(0,4))-1;year<=Number(to.slice(0,4));year++){
  const start=shiftYear(event.start,year);
  if(!validDate(start))continue;
  const end=new Date(Date.parse(start)+span*86400000).toISOString().slice(0,10);
  if(start>=event.start&&start<=to&&end>=from)out.push({...event,start,end,originalStart:event.start,originalEnd:event.end});
 }
 return out;
}
function escapeIcs(s){return String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');}
function compact(s){return s.replace(/-/g,'');}
export function exportCalendar(events){
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SkillProof//Student Calendar//EN','CALSCALE:GREGORIAN'];
 const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 for(const e of events){
  lines.push('BEGIN:VEVENT','UID:skillproof-'+e.uid+'-'+e.id+'@skillproof.local','DTSTAMP:'+stamp,'SUMMARY:'+escapeIcs(e.title));
  if(e.allDay){
   const next=new Date(Date.parse(e.end)+86400000).toISOString().slice(0,10);
   lines.push('DTSTART;VALUE=DATE:'+compact(e.start),'DTEND;VALUE=DATE:'+compact(next));
  }else lines.push('DTSTART:'+compact(e.start)+'T'+e.startTime.replace(':','')+'00','DTEND:'+compact(e.end)+'T'+e.endTime.replace(':','')+'00');
  if(e.notes)lines.push('DESCRIPTION:'+escapeIcs(e.notes));
  if(e.repeat==='yearly')lines.push('RRULE:FREQ=YEARLY');
  lines.push('END:VEVENT');
 }
 lines.push('END:VCALENDAR');return lines.join('\r\n')+'\r\n';
}
