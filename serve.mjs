import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {dirname, extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const folder=dirname(fileURLToPath(import.meta.url));
const root=process.argv[2]?resolve(process.argv[2]):resolve(folder,'_game');
const types={'.wav':'audio/wav','.json':'application/json','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.glb':'model/gltf-binary','.jpg':'image/jpeg','.ttf':'font/ttf','.wasm':'application/wasm'};
const server=createServer(async (req,res)=>{
 try{
  const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  const file=resolve(root,'.'+(path==='/'?'/index.html':path));
  if(!file.startsWith(root+sep)||!(await stat(file)).isFile()){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});
  createReadStream(file).on('error',()=>res.destroy()).pipe(res);
 }catch{res.writeHead(404).end();}
});
const port=Number(process.env.ODISHA_PORT)||4173;
server.listen(port,'127.0.0.1',()=>console.log('Odisha · Roads of Home — http://127.0.0.1:'+port+'/'));

