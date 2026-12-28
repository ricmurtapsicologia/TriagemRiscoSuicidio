import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {chromium} from "playwright";
import lighthouse from "lighthouse";
import {createClinicalServer,hashAccessCode} from "../server.mjs";
const origin="http://127.0.0.1:18871",port=19223;
const user="lighthouse.sintetico",code="credencial-sintetica-lighthouse-2026";
const server=createClinicalServer({origin,users:new Map([[user,hashAccessCode(code)]])});
await new Promise((resolve,reject)=>server.listen(18871,"127.0.0.1",resolve).once("error",reject));
const profile=await mkdtemp(join(tmpdir(),"clinical-lh-"));
let chrome,browser;
try{
 const auth=await fetch(origin+"/auth/login",{redirect:"manual",method:"POST",headers:{origin,"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams({user,code})});
 assert.equal(auth.status,303);
 const cookie=auth.headers.get("set-cookie").split(";")[0];const [name,value]=cookie.split("=");
 chrome=spawn(chromium.executablePath(),["--headless=new","--no-sandbox","--disable-dev-shm-usage","--no-first-run","--no-default-browser-check","--remote-debugging-port="+port,"--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
 for(let i=0;i<60;i++){try{if((await fetch("http://127.0.0.1:"+port+"/json/version")).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.connectOverCDP("http://127.0.0.1:"+port);
 const context=browser.contexts()[0];await context.addCookies([{name,value,url:origin,httpOnly:true,sameSite:"Strict"}]);
 for(const formFactor of ["mobile","desktop"]){
  const result=await lighthouse(origin,{port,output:"json",logLevel:"error"},{extends:"lighthouse:default",settings:{onlyCategories:["performance","accessibility","best-practices"],disableStorageReset:true,formFactor,...(formFactor==="desktop"?{screenEmulation:{mobile:false,width:1440,height:900,deviceScaleFactor:1,disabled:false}}:{}),extraHeaders:{Cookie:cookie}}});
  assert.ok(result?.lhr);assert.ok(!result.lhr.runtimeError,JSON.stringify(result.lhr.runtimeError));
  const requests=result.lhr.audits["network-requests"]?.details?.items||[];let verified=requests.some(r=>r.url===origin+"/assets/clinical.js"&&r.statusCode===200);const pages=context.pages();for(const page of pages)if(page.url().startsWith(origin)&&await page.locator("#start").count())verified=true;
  assert.ok(verified,"A auditoria precisa medir a área autenticada, não a tela de login");
  const scores=Object.fromEntries(Object.entries(result.lhr.categories).map(([k,v])=>[k,Math.round(v.score*100)]));
  console.log("LIGHTHOUSE "+formFactor+" "+JSON.stringify(scores));
  assert.ok(scores.performance>=90,"Performance abaixo de 90");
  assert.ok(scores.accessibility>=95,"Acessibilidade abaixo de 95");
  assert.ok(scores["best-practices"]>=95,"Boas práticas abaixo de 95");
 }
}finally{await browser?.close();chrome?.kill("SIGTERM");await new Promise(r=>server.close(r));await rm(profile,{recursive:true,force:true,maxRetries:3}).catch(()=>{});}
