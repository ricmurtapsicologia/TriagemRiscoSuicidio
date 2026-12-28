import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {chromium} from "playwright";
import lighthouse from "lighthouse";
import {createStaticFixture,PREFIX} from "./static-fixture.mjs";
const port=19223;
const server=createStaticFixture();
await new Promise((resolve,reject)=>server.listen(0,"127.0.0.1",resolve).once("error",reject));
const origin="http://127.0.0.1:"+server.address().port,base=origin+PREFIX;
let clinicalAssetResponses=0;server.on("request",(req,res)=>{if(req.url.startsWith(PREFIX+"assets/clinical.js"))res.once("finish",()=>{if(res.statusCode===200)clinicalAssetResponses++;});});
const profile=await mkdtemp(join(tmpdir(),"clinical-lh-"));
let chrome,browser;
try{
 chrome=spawn(chromium.executablePath(),["--headless=new","--no-sandbox","--disable-dev-shm-usage","--no-first-run","--no-default-browser-check","--remote-debugging-port="+port,"--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
 for(let i=0;i<60;i++){try{if((await fetch("http://127.0.0.1:"+port+"/json/version")).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.connectOverCDP("http://127.0.0.1:"+port);

 for(const formFactor of ["mobile","desktop"]){
  const previous=clinicalAssetResponses;
  const result=await lighthouse(base,{port,output:"json",logLevel:"error"},{extends:"lighthouse:default",settings:{onlyCategories:["performance","accessibility","best-practices"],disableStorageReset:true,formFactor,...(formFactor==="desktop"?{screenEmulation:{mobile:false,width:1440,height:900,deviceScaleFactor:1,disabled:false}}:{})}});
  assert.ok(result?.lhr);assert.ok(!result.lhr.runtimeError,JSON.stringify(result.lhr.runtimeError));
  assert.ok(clinicalAssetResponses>previous,"A auditoria precisa medir o roteiro Pages, não uma página de erro");
  const scores=Object.fromEntries(Object.entries(result.lhr.categories).map(([k,v])=>[k,Math.round(v.score*100)]));
  console.log("LIGHTHOUSE "+formFactor+" "+JSON.stringify(scores));
  assert.ok(scores.performance>=90,"Performance abaixo de 90");
  assert.ok(scores.accessibility>=95,"Acessibilidade abaixo de 95");
  assert.ok(scores["best-practices"]>=95,"Boas práticas abaixo de 95");
 }
}finally{await browser?.close().catch(()=>{});chrome?.kill("SIGTERM");await new Promise(r=>server.close(r));await rm(profile,{recursive:true,force:true,maxRetries:3}).catch(()=>{});}

