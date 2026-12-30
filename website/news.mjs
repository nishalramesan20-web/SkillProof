import { Buffer } from 'node:buffer';
const feeds={
 world:{name:'BBC World',url:'https://feeds.bbci.co.uk/news/world/rss.xml'},
 india:{name:'BBC India',url:'https://feeds.bbci.co.uk/news/world/asia/india/rss.xml'},
 sport:{name:'BBC Sport',url:'https://feeds.bbci.co.uk/sport/rss.xml'},
 science:{name:'BBC Science',url:'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml'},
 express:{name:'The Indian Express',url:'https://indianexpress.com/section/india/feed/'},
 cnbc:{name:'CNBC',url:'https://www.cnbc.com/id/100003114/device/rss/rss.html'},
 google:{name:'Google News India',url:'https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en'},
 twentyfour:{name:'24 News via Google News',url:'https://news.google.com/rss/search?q=site%3Atwentyfournews.com&hl=ml&gl=IN&ceid=IN:ml',domain:'twentyfournews.com'},
 reporter:{name:'Reporter TV via Google News',url:'https://news.google.com/rss/search?q=site%3Areporterlive.com&hl=ml&gl=IN&ceid=IN:ml',domain:'reporterlive.com'},
 cricbuzz:{name:'Cricbuzz via Google News',url:'https://news.google.com/rss/search?q=site%3Acricbuzz.com&hl=en-IN&gl=IN&ceid=IN:en',domain:'cricbuzz.com'}
};
const homes={world:'https://www.bbc.com/news/world',india:'https://www.bbc.com/news/world/asia/india',sport:'https://www.bbc.com/sport',science:'https://www.bbc.com/science',express:'https://indianexpress.com/',cnbc:'https://www.cnbc.com/',google:'https://news.google.com/',twentyfour:'https://twentyfournews.com/',reporter:'https://www.reporterlive.com/',cricbuzz:'https://www.cricbuzz.com/'};
export const sources=Object.entries(feeds).map(([id,x])=>({id,name:x.name,homepage:homes[id]}));
const cache=new Map();
function decode(s){return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;|&#39;|&#x27;/gi,"'").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Math.min(+n,0x10ffff)));}
export async function getNews(id){
 if(!Object.hasOwn(feeds,id))throw Error('Unknown source.');
 const f=feeds[id],c=cache.get(id);if(c&&Date.now()-c.at<300000)return {items:c.items,source:f.name};
 const r=await fetch(f.url,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('Feed unavailable.');
 const xml=await r.text();if(xml.length>5000000)throw Error('Feed too large.');
 const items=[];
 for(const m of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/g)){
   const tag=t=>decode(m[1].match(new RegExp('<'+t+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+t+'>'))?.[1]||'').trim();
   const link=tag('link'),title=tag('title'),date=tag('pubDate');
   let linkUrl;try{linkUrl=new URL(link);}catch{continue;}
   if(linkUrl.protocol!=='https:'||!title)continue;
   const source=tag('source')||f.name;
   if(f.domain){const sourceUrl=m[1].match(/<source[^>]*\burl="([^"]+)"/)?.[1];let host='';try{host=new URL(decode(sourceUrl||'')).hostname;}catch{}if(host!==f.domain&&!host.endsWith('.'+f.domain))continue;}
   items.push({title,link,date,source});if(items.length===12)break;
 }
 cache.set(id,{at:Date.now(),items});return {items,source:f.name};
}

