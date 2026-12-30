import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const dir=mkdtempSync(path.join(tmpdir(),'skillproof-pwa-'));
const port=37000+Math.floor(Math.random()*5000),base='http://127.0.0.1:'+port;
const app=spawn(process.execPath,[fileURLToPath(new URL('../server.mjs',import.meta.url))],{env:{...process.env,PORT:String(port),HOST:'127.0.0.1',SKILLPROOF_OPEN:'0',SKILLPROOF_DATA_DIR:dir,OPENAI_API_KEY:''},stdio:'ignore'});
try {
 let ready=false;
 for(let i=0;i<100;i++){try{if((await fetch(base)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}
 assert.ok(ready,'server started');
 const html=await (await fetch(base)).text();assert.match(html,/rel="manifest"/);assert.match(html,/Install app/);
 const response=await fetch(base+'/manifest.webmanifest');assert.match(response.headers.get('content-type'),/manifest\+json/);
 const manifest=await response.json();assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'/');
 for(const size of [180,192,512]){
  const icon=await fetch(base+'/icon-'+size+'.png');assert.equal(icon.status,200);assert.match(icon.headers.get('content-type'),/image\/png/);
  const bytes=Buffer.from(await icon.arrayBuffer());assert.equal(bytes.readUInt32BE(16),size);assert.equal(bytes.readUInt32BE(20),size);
 }
 for(const asset of ['/sw.js','/pwa.js']){const r=await fetch(base+asset);assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/javascript/);}
 const sw=await (await fetch(base+'/sw.js')).text();assert.match(sw,/pathname.startsWith\('\/api\/'\)/);
 console.log('PASS: install manifest, icons, service worker and private API cache exclusion');
}finally{app.kill();await new Promise(r=>app.once('exit',r));rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:100});}
