import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {resolve} from "node:path";
export const PREFIX="/TriagemRiscoSuicidio/";
const root=fileURLToPath(new URL("../",import.meta.url));
const paths=new Map([["index.html","text/html; charset=utf-8"],["assets/clinical.css","text/css; charset=utf-8"],["assets/clinical.js","text/javascript; charset=utf-8"],["assets/model.js","text/javascript; charset=utf-8"],["assets/hero.webp","image/webp"]]);
export function createStaticFixture(){
 return createServer(async(req,res)=>{
  if(!["GET","HEAD"].includes(req.method)){res.writeHead(405);res.end();return;}
  const path=new URL(req.url,"http://localhost").pathname;
  if(!path.startsWith(PREFIX)){res.writeHead(404);res.end();return;}
  const key=path.slice(PREFIX.length)||"index.html";
  if(!paths.has(key)){res.writeHead(404);res.end();return;}
  try{const body=await readFile(resolve(root,key));res.writeHead(200,{"Content-Type":paths.get(key),"Content-Length":body.length,"Cache-Control":"no-store"});res.end(req.method==="HEAD"?undefined:body);}catch{res.writeHead(404);res.end();}
 });
}
