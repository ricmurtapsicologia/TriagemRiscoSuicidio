import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createStaticFixture,PREFIX} from "./static-fixture.mjs";
const html=await readFile(new URL("../index.html",import.meta.url),"utf8");
const css=await readFile(new URL("../assets/clinical.css",import.meta.url),"utf8");
const app=await readFile(new URL("../assets/clinical.js",import.meta.url),"utf8");
const model=await readFile(new URL("../assets/model.js",import.meta.url),"utf8");
test("Pages subpath, public/no authentication, no self-test/score",()=>{
 assert.match(html,/endereço é público e não possui controle de acesso/);
 assert.match(html,/Não é destinado ao autopreenchimento pelo paciente/);
 assert.match(html,/não prevê suicídio/);
 assert.match(html,/NICE NG225/);assert.match(html,/SAMU \(192\)/);
 assert.match(html,/\.\/assets\/clinical\.js/);assert.match(css,/url\("\.\/hero\.webp"\)/);
 assert.match(app,/from "\.\/model\.js/);assert.doesNotMatch(html,/action=|\/auth\/|<form/i);
});
test("defense-in-depth: no network APIs, no storage APIs, no data in URL",()=>{
 assert.match(html,/connect-src 'none'/);assert.match(html,/form-action 'none'/);assert.match(html,/name="referrer" content="no-referrer"/);
 for(const text of [app,model])assert.doesNotMatch(text,/\b(fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|WebSocket|EventSource|document\.cookie|location\.hash|pushState|replaceState)\b/);
 assert.doesNotMatch(html,/<script[^>]+src="https?:/);
 assert.doesNotMatch(css,/url\(["']?https?:/);
});
test("discard resets page state, DOM and print and is used by navigation lifecycle",()=>{
 assert.match(app,/function discard\(focus=true\)/);
 assert.match(app,/state=initialState\(\);confirmed=false;started=false/);
 assert.match(app,/clearPrint\(\);\$\("stepContent"\)\.replaceChildren\(\)/);
 assert.match(app,/pagehide.*discard\(false\)/);
 assert.match(app,/pageshow.*discard\(false\)/);
});
test("real public entry point and local assets respond under Pages mount",async()=>{
 const server=createStaticFixture();await new Promise((r,j)=>server.listen(0,"127.0.0.1",r).once("error",j));
 const base=new URL(PREFIX,"http://127.0.0.1:"+server.address().port);
 try{
  for(const name of ["","assets/clinical.css","assets/clinical.js","assets/model.js","assets/hero.webp"]){
   const r=await fetch(new URL(name,base));assert.equal(r.status,200,name);assert.ok((await r.arrayBuffer()).byteLength>0);
  }
  assert.equal((await fetch(new URL("auth/login",base),{method:"POST",body:"SYNTHETIC"})).status,405);
  assert.equal((await fetch(new URL("_professional/index.html",base))).status,404);
 }finally{await new Promise(r=>server.close(r));}
});
