import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {createInterface,emitKeypressEvents} from 'node:readline';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.dirname(fileURLToPath(import.meta.url));
async function ask(prompt){
 const rl=createInterface({input:process.stdin,output:process.stdout});
 return new Promise(resolve=>rl.question(prompt,a=>{rl.close();resolve(a.trim());}));
}
async function secret(){
 if(!process.stdin.isTTY||!process.stdin.setRawMode)return '';
 process.stdout.write('Paste your OpenAI API key (hidden), then press Enter. ');
 emitKeypressEvents(process.stdin);process.stdin.setRawMode(true);process.stdin.resume();
 return new Promise(resolve=>{
  let value='';
  function onKey(s,k){
   if(k?.ctrl&&k.name==='c'){cleanup();process.exit(0);}
   if(k?.name==='return'||k?.name==='enter'){cleanup();resolve(value.trim());return;}
   if(k?.name==='backspace'){value=value.slice(0,-1);return;}
   if(s&&!k?.ctrl&&!k?.meta)value+=s;
  }
  function cleanup(){process.stdin.off('keypress',onKey);process.stdin.setRawMode(false);process.stdin.pause();process.stdout.write('\n');}
  process.stdin.on('keypress',onKey);
 });
}
async function free(port){
 return new Promise(resolve=>{const s=createServer();s.once('error',()=>resolve(false));s.listen(port,'127.0.0.1',()=>s.close(()=>resolve(true)));});
}
let key=process.env.OPENAI_API_KEY||'';
if(!key&&process.stdin.isTTY){
 console.log('SkillProof can connect to GPT using your own OpenAI API key. API usage may cost money.');
 if(/^y(es)?$/i.test(await ask('Connect GPT for this session? [y/N] '))){
  key=await secret();
  if(key&&!key.startsWith('sk-')){console.log('Key format was not recognized. Starting with limited local help.');key='';}
 }
}
let port=Number(process.env.PORT||3000);
while(port<3010&&!await free(port))port++;
if(!await free(port)){console.error('No available SkillProof port. Close another SkillProof window and try again.');process.exit(1);}
if(port!==Number(process.env.PORT||3000))console.log('Another app is using port 3000. Opening SkillProof on port '+port+'.');
const child=spawn(process.execPath,[path.join(root,'server.mjs')],{cwd:root,stdio:'inherit',env:{...process.env,PORT:String(port),OPENAI_API_KEY:key,SKILLPROOF_OPEN:'1'}});
child.on('exit',code=>{process.exitCode=code??1;});
