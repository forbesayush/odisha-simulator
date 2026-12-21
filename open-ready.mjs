import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as wait} from 'node:timers/promises';

const folder=dirname(fileURLToPath(import.meta.url));
const check=process.argv.includes('--check');
const port=Number(process.env.ODISHA_PORT || 4173);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Choose a valid ODISHA_PORT.');
const url='http://127.0.0.1:'+port+'/';
// The Pages checkout and the extracted browser archive have different layouts.
const root=['play','_game'].find(dir=>['index.html','game.js','survival_core.wasm','hollow.js'].every(file=>existsSync(join(folder,dir,file))));
if(!root)throw Error('Extract the full browser archive or download the main branch with its play folder.');

async function ready(){
 try{
  const response=await fetch(url,{signal:AbortSignal.timeout(1200),redirect:'error'});
  return response.ok&&(await response.text()).includes('name="odisha-build" content="rust-blender"');
 }catch{return false;}
}
let server;
try{
 if(check||!await ready()){
  server=spawn(process.execPath,['serve.mjs',root],{cwd:folder,stdio:'inherit',windowsHide:true});
  let listening=false;
  for(let i=0;i<40;i++){
   await wait(125);
   if(server.exitCode!==null)break;
   if(await ready()){listening=true;break;}
  }
  if(!listening)throw Error('Cannot start the game at '+url+' Choose another ODISHA_PORT and try again.');
 }
 if(check){
  const response=await fetch(url+'hollow.js',{redirect:'error'});
  if(!response.ok||!(await response.text()).includes('The Voice at Nuanai'))throw Error('The Voice at Nuanai is missing.');
  console.log('Verified the local game in '+root);
 }else{
  console.log('Open '+url+(server?' and keep this window open while playing.':''));
  if(process.platform==='win32'){
   const browser=spawn('powershell.exe',['-NoProfile','-Command',"Start-Process '"+url+"'"],{windowsHide:true});
   browser.on('error',()=>console.warn('Open the address above in your browser.'));
  }
 }
}catch(error){
 server?.kill();
 throw error;
}finally{
 if(check)server?.kill();
}
