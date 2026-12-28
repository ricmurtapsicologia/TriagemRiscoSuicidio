import http from "node:http";
import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {dirname,join} from "node:path";
import {randomBytes,scryptSync,timingSafeEqual} from "node:crypto";
import {PROTOCOL} from "./_professional/model.js";
const ROOT=dirname(fileURLToPath(import.meta.url));
const ttl=30*60*1000, limiterWindow=15*60*1000;
const CSP="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; font-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; worker-src 'none'";
const staticFiles=new Map([["/assets/clinical.css",["clinical.css","text/css; charset=utf-8"]],["/assets/clinical.js",["clinical.js","text/javascript; charset=utf-8"]],["/assets/model.js",["model.js","text/javascript; charset=utf-8"]],["/assets/hero.webp",["hero.webp","image/webp"]]]);
const HASH_REGEX=/^[0-9a-f]{32}:[0-9a-f]{128}$/;
export function hashAccessCode(code,salt=randomBytes(16).toString("hex")){if(typeof code!=="string"||code.length<20||code.length>256)throw new Error("Use a credential with 20–256 characters");return salt+":"+scryptSync(code,salt,64).toString("hex");}
export function loadUsers(raw){let x;try{x=JSON.parse(raw);}catch{throw new Error("CLINICAL_USERS_JSON deve conter um objeto JSON");}if(!x||typeof x!=="object"||Array.isArray(x)||Object.keys(x).length<1||Object.keys(x).length>100)throw new Error("Configure ao menos um profissional autorizado");const entries=Object.entries(x);for(const [u,h] of entries)if(!/^[a-zA-Z0-9_.@-]{1,120}$/.test(u)||typeof h!=="string"||!HASH_REGEX.test(h))throw new Error("Credencial inválida");return new Map(entries);}
function verifyAccess(code,hash){const [salt,digest]=hash.split(":");const got=scryptSync(code,salt,64);return timingSafeEqual(got,Buffer.from(digest,"hex"));}
const loginHtml=(css,error=false)=>`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Acesso profissional | Richelmy Murta</title><link rel="stylesheet" href="/login.css"></head><body><header class="top"><div class="wide masthead"><div class="brand">Richelmy Murta <span>Psicologia Clínica</span></div></div></header><main class="wide"><section class="intro"><h1>Acesso profissional</h1><p>Área exclusiva para psicólogos clínicos autorizados.</p><div class="workcard"><form action="/auth/login" method="post" autocomplete="off"><div class="field"><label for="user">Identificação profissional</label><input id="user" name="user" type="text" maxlength="120" autocomplete="username" required></div><div class="field"><label for="code">Código de acesso</label><input id="code" name="code" type="password" maxlength="256" autocomplete="current-password" required></div>${error?'<p role="alert" class="error">Não foi possível entrar. Confira suas credenciais ou tente novamente mais tarde.</p>':''}<button type="submit" class="primary">Entrar</button></form></div><p>Não é destinado ao autopreenchimento nem a atendimento de urgência.</p></section></main></body></html>`;
function reply(res,status,body,type="text/plain; charset=utf-8",extra={}){res.writeHead(status,{"Content-Type":type,"Cache-Control":"no-store, max-age=0","Pragma":"no-cache","Content-Security-Policy":CSP,"X-Content-Type-Options":"nosniff","Referrer-Policy":"same-origin","X-Frame-Options":"DENY","Permissions-Policy":"camera=(), microphone=(), geolocation=(), payment=()","Cross-Origin-Opener-Policy":"same-origin","Cross-Origin-Resource-Policy":"same-origin",...extra});res.end(body);}
function cookie(req,name){const match=(req.headers.cookie||"").split(";").map(s=>s.trim()).find(s=>s.startsWith(name+"="));return match?.slice(name.length+1)||"";}
async function bodyForm(req){if(!/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers["content-type"]||""))throw new Error("format");let len=0;const chunks=[];for await(const chunk of req){len+=chunk.length;if(len>4096)throw new Error("size");chunks.push(chunk);}return new URLSearchParams(Buffer.concat(chunks).toString("utf8"));}
export function createClinicalServer({users,origin,now=()=>Date.now()}){
 const base=new URL(origin);if(!["http:","https:"].includes(base.protocol)||base.username||base.password||base.pathname!=="/"||base.search||base.hash)throw new Error("CLINICAL_ORIGIN inválida");if(base.protocol==="http:"&&!["127.0.0.1","localhost","[::1]"].includes(base.hostname))throw new Error("Acesso remoto exige HTTPS");if(!(users instanceof Map)||!users.size)throw new Error("Nenhum profissional autorizado");
 const secure=base.protocol==="https:";const cookieName=secure?"__Host-clinical_session":"clinical_session";const sessionCookies=(value,max)=>cookieName+"="+value+"; Path=/; HttpOnly; SameSite=Strict; Max-Age="+max+(secure?"; Secure":"");const sessions=new Map(),attempts=new Map();const dummy=hashAccessCode(randomBytes(24).toString("hex"));let globalAttempts={count:0,end:0};const cleanup=()=>{const t=now();for(const [id,s] of sessions)if(s.end<=t)sessions.delete(id);for(const [ip,a] of attempts)if(a.end<=t)attempts.delete(ip);if(globalAttempts.end<=t)globalAttempts={count:0,end:t+limiterWindow};};
 const sameOrigin=req=>req.headers.origin===base.origin&&(!req.headers["sec-fetch-site"]||req.headers["sec-fetch-site"]==="same-origin");
 return http.createServer(async(req,res)=>{
 try{
 cleanup();const url=new URL(req.url,base);if(url.origin!==base.origin||url.search||url.hash)return reply(res,400,"Solicitação inválida.");
 const method=req.method;const sid=cookie(req,cookieName);const auth=sessions.get(sid);const authenticated=Boolean(auth&&auth.end>now()&&users.has(auth.user));
 if(url.pathname==="/login.css"&&method==="GET")return reply(res,200,await readFile(join(ROOT,"_professional","clinical.css")),"text/css; charset=utf-8");
 if(url.pathname==="/auth/login"&&method==="POST"){
   if(!sameOrigin(req))return reply(res,403,"Acesso não autorizado.");
   const ip=req.socket.remoteAddress||"unknown";const a=attempts.get(ip)||{count:0,end:now()+limiterWindow};if(a.count>=8||globalAttempts.count>=40)return reply(res,429,loginHtml("",true),"text/html; charset=utf-8",{"Retry-After":"900"});a.count++;attempts.set(ip,a);globalAttempts.count++;
   const p=await bodyForm(req);const user=p.get("user")||"",code=p.get("code")||"";if(user.length>120||code.length<20||code.length>256)return reply(res,401,loginHtml("",true),"text/html; charset=utf-8");
   const existing=users.get(user);const ok=verifyAccess(code,existing||dummy);if(!existing||!ok)return reply(res,401,loginHtml("",true),"text/html; charset=utf-8");
   if(sessions.size>=1000)return reply(res,503,"Tente novamente mais tarde.");sessions.delete(sid);const id=randomBytes(32).toString("base64url");sessions.set(id,{user,end:now()+ttl});attempts.delete(ip);return reply(res,303,"","text/plain; charset=utf-8",{"Location":"/","Set-Cookie":sessionCookies(id,ttl/1000)});
 }
 if(url.pathname==="/auth/logout"&&method==="POST"){
   if(!sameOrigin(req))return reply(res,403,"Acesso não autorizado.");sessions.delete(sid);return reply(res,303,"","text/plain; charset=utf-8",{"Location":"/","Set-Cookie":sessionCookies("",0),"Clear-Site-Data":'"cache", "cookies", "storage"'});
 }
 if(method!=="GET")return reply(res,405,"Método não permitido.",undefined,{"Allow":"GET"});
 if(url.pathname==="/"){return authenticated?reply(res,200,await readFile(join(ROOT,"_professional","index.html")),"text/html; charset=utf-8"):reply(res,200,loginHtml(""),"text/html; charset=utf-8");}
 if(!authenticated)return reply(res,401,"Acesso não autorizado.");
 if(staticFiles.has(url.pathname)){const [file,type]=staticFiles.get(url.pathname);return reply(res,200,await readFile(join(ROOT,"_professional",file)),type);}
 if(url.pathname==="/api/v1/protocols/current")return reply(res,200,JSON.stringify(PROTOCOL),"application/json; charset=utf-8");
 return reply(res,404,"Recurso não encontrado.");
 }catch{return reply(res,400,"Não foi possível concluir a solicitação.");}
 });
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const origin=process.env.CLINICAL_ORIGIN||"http://127.0.0.1:8788";const users=loadUsers(process.env.CLINICAL_USERS_JSON||"");const url=new URL(origin);const host=process.env.HOST||"127.0.0.1";if(url.protocol==="http:"&&!["127.0.0.1","localhost","::1"].includes(host))throw new Error("HTTP permitido apenas em loopback");const port=Number(process.env.PORT||8788);const server=createClinicalServer({users,origin});server.listen(port,host,()=>console.log("Área profissional em execução no endereço configurado."));
}
