import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.dirname(fileURLToPath(import.meta.url));
function free(port){return new Promise(resolve=>{const s=createServer();s.once('error',()=>resolve(false));s.listen(port,'127.0.0.1',()=>s.close(()=>resolve(true)));});}
let port=Number(process.env.PORT||3000);
try{
 const first=port;while(port<=first+10&&!await free(port))port++;
 if(port>first+10)throw Error('No free local port.');
 console.log(process.env.OPENAI_API_KEY?'Online AI is configured.':'Online AI is not configured. Set OPENAI_API_KEY to enable it.');
 const app=spawn(process.execPath,[path.join(root,'server.mjs')],{cwd:root,stdio:'inherit',env:{...process.env,PORT:String(port),HOST:'127.0.0.1',SKILLPROOF_OPEN:process.env.SKILLPROOF_OPEN||'1'}});
 const stop=()=>app.kill();process.on('SIGINT',stop);process.on('SIGTERM',stop);
 app.on('error',e=>{console.error(e.message);process.exitCode=1;});
 app.on('exit',code=>{process.exitCode=code??0;});
}catch(e){console.error(e.message);process.exitCode=1;}
