import {STEPS,STATES,PROTOCOL,initialState,recordGroups,planRows,reviewWarnings,canPrintFinal,hasPlan} from "./model.js?v=2.1.0";
const $=id=>document.getElementById(id);
const el=(tag,props={},children=[])=>{const node=document.createElement(tag);for(const [key,value] of Object.entries(props)){if(key==="text")node.textContent=value;else if(key==="class")node.className=value;else if(key==="checked")node.checked=value;else node.setAttribute(key,value);}for(const child of children)node.append(child);return node;};
let state=initialState(), step=0, started=false, confirmed=false;
const change=(key,value)=>{state[key]=value;confirmed=false;};
const notify=(text,warning=false)=>{const n=$("notice");n.hidden=!text;n.textContent=text||"";n.classList.toggle("warning",warning);};
function field(f) {
 const id="field-"+f.key;const box=el("div",{class:"field"});box.append(el("label",{for:id,text:f.label}));
 if(f.help)box.append(el("p",{id:id+"-help",text:f.help}));
 let control;
 if(f.type==="select"){control=el("select",{id});control.append(el("option",{value:"",text:"Selecione"}));for(const value of f.options)control.append(el("option",{value,text:value}));}
 else if(f.type==="text"||f.type==="date"){control=el("input",{id,type:f.type,autocomplete:"off",spellcheck:"false",...(f.max?{maxlength:String(f.max)}:{})});}
 else{control=el("textarea",{id,rows:"3",maxlength:"4000",spellcheck:"false",autocomplete:"off"});}
 if(f.help)control.setAttribute("aria-describedby",id+"-help");
 control.value=state[f.key]||"";control.addEventListener("input",()=>{change(f.key,control.value);refreshSafety();});box.append(control);return box;
}
function domain(d){const section=el("section",{class:"section-box"});section.append(el("h3",{text:d.label}),el("p",{id:"help-"+d.key,class:"help",text:d.help}));const options=el("fieldset",{class:"state-picker","aria-describedby":"help-"+d.key},[el("legend",{text:"Informação clínica"})]);for(const [i,value] of STATES.entries()){const id=d.key+"-"+i;const input=el("input",{type:"radio",id,name:d.key,value,checked:(state[d.key+"Status"]||"Não investigado")===value});input.addEventListener("change",()=>{if(input.checked)change(d.key+"Status",value);});options.append(el("label",{class:"opt",for:id},[input,document.createTextNode(value)]));}section.append(options,field({key:d.key+"Notes",label:"Registro clínico complementar"}));return section;}
function refreshSafety(){const n=$("safetyState");if(!n)return;n.replaceChildren();if(state.immediate==="Necessita intervenção imediata"){n.append(el("strong",{text:"Não aguarde o preenchimento."}),el("p",{text:"Priorize as providências urgentes indicadas pela avaliação profissional. A entrevista pode ser retomada depois."}));n.hidden=false;}else if(["Ainda não avaliada","Indeterminada — investigar",""].includes(state.immediate)||!state.immediate){n.append(el("strong",{text:"Segurança ainda não definida"}),el("p",{text:"Investigue a necessidade de atendimento urgente antes de concluir o registro."}));n.hidden=false;}else{n.hidden=true;}}
function reviewBlock(group){const box=el("section",{class:"review-block"},[el("h3",{text:group.title})]);const dl=el("dl");for(const row of group.rows){dl.append(el("dt",{text:row.label}),el("dd",{class:row.missing?"missing":"",text:row.value}));}box.append(dl);return box;}
function renderReview(container){const warnings=reviewWarnings(state);
 if(warnings.length){const box=el("div",{class:"alert",role:"status"},[el("strong",{text:"Pontos pendentes de revisão"})]);const list=el("ul");for(const w of warnings)list.append(el("li",{text:w}));box.append(list);container.append(box);}
 const list=el("div",{class:"review-list"});for(const group of recordGroups(state))list.append(reviewBlock(group));container.append(list);
 const check=el("input",{type:"checkbox",id:"confirmReview",checked:confirmed});const confirmation=el("label",{for:"confirmReview",class:"confirmation"},[check,el("span",{text:"Revisei as informações, as limitações, o plano e a conduta; a decisão é de minha responsabilidade profissional."})]);container.append(confirmation);
 const actions=el("div",{class:"export-actions"});const final=el("button",{class:"primary",type:"button",text:"Imprimir registro clínico / PDF"});const draft=el("button",{class:"secondary",type:"button",text:"Exportar rascunho incompleto"});const plan=el("button",{class:"secondary",type:"button",text:"Imprimir plano de segurança / PDF"});actions.append(final,draft,plan);container.append(actions);
 const update=()=>{final.disabled=!canPrintFinal(state,confirmed);draft.disabled=!confirmed;plan.disabled=!confirmed||!hasPlan(state);};
 check.addEventListener("change",()=>{confirmed=check.checked;update();});update();
 final.addEventListener("click",()=>{if(canPrintFinal(state,confirmed))doPrint("record",false)});draft.addEventListener("click",()=>{if(confirmed)doPrint("record",true)});plan.addEventListener("click",()=>{if(confirmed&&hasPlan(state))doPrint("plan",false)});
}
function render(focus=true){const current=STEPS[step];$("stepCounter").textContent="Etapa "+(step+1)+" de "+STEPS.length;$("progress").value=step+1;const nav=$("steps");nav.replaceChildren();STEPS.forEach((s,i)=>{const b=el("button",{type:"button",text:s.title,...(i===step?{"aria-current":"step"}:{})});b.addEventListener("click",()=>go(i));nav.append(b)});
 const panel=$("stepContent");panel.replaceChildren();const heading=el("h2",{id:"stepHeading",tabindex:"-1",text:current.title});panel.append(el("div",{class:"step-header"},[heading,el("p",{text:current.intro})]));
 if(step===0){panel.append(el("div",{class:"alert",id:"safetyState","aria-live":"polite"}));}
 if(step===1){const grid=el("div",{class:"field-grid"});current.fields.slice(0,2).forEach(f=>grid.append(field(f)));panel.append(grid,field(current.fields[2]));}
 else for(const f of current.fields||[])panel.append(field(f));
 if(current.domains)for(const d of current.domains)panel.append(domain(d));
 if(step===6)renderReview(panel);
 $("back").hidden=step===0;$("next").hidden=step===6;$("next").textContent=step===5?"Revisar registro":"Continuar";refreshSafety();notify("");
 if(focus){heading.focus();heading.scrollIntoView({block:"start",behavior:"instant"});}
}
function begin(){if(started){go(0);return;}started=true;$("headerReset").hidden=false;state=initialState();step=0;confirmed=false;$("hero").hidden=true;$("intro").hidden=true;$("workspace").hidden=false;render();}
function go(index){if(!started)begin();if(!Number.isInteger(index)||index<0||index>=STEPS.length)return;step=index;render();}
function doPrint(kind,draft){document.body.classList.remove("print-record","print-plan");$("printRecord").replaceChildren();$("printPlan").replaceChildren();
 const target=kind==="record"?$("printRecord"):$("printPlan");target.append(el("h1",{text:kind==="record"?"Registro local de avaliação clínica":"Plano colaborativo de segurança"}));if(kind==="record"){target.append(el("p",{text:draft?"RASCUNHO — INCOMPLETO / NÃO FINALIZADO":"Registro revisado pelo profissional — sem identificação"}),el("p",{text:"Roteiro de apoio à entrevista, não padronizado · versão "+PROTOCOL.version}));for(const group of recordGroups(state))target.append(reviewBlock(group));if(draft){const warns=reviewWarnings(state);if(warns.length)target.append(el("p",{text:"Pontos pendentes: "+warns.join(" ")}));}}else{target.append(el("p",{text:"Plano acordado na avaliação. Revise com o profissional e atualize quando necessário. Proteja esta cópia separadamente."}));target.append(reviewBlock({title:"Meu plano de segurança",rows:planRows(state)}),el("p",{text:"Em situação de risco imediato, procure atendimento de urgência, como SAMU (192), UPA ou pronto-socorro. Este plano não substitui atendimento de emergência."}));}
 document.body.classList.add(kind==="record"?"print-record":"print-plan");window.print();
}
function clearPrint(){document.body.classList.remove("print-record","print-plan");$("printRecord").replaceChildren();$("printPlan").replaceChildren();}
window.addEventListener("afterprint",clearPrint);
function discard(focus=true){state=initialState();confirmed=false;started=false;step=0;clearPrint();$("stepContent").replaceChildren();$("steps").replaceChildren();$("notice").textContent="";$("notice").hidden=true;$("workspace").hidden=true;$("hero").hidden=false;$("intro").hidden=false;$("headerReset").hidden=true;for(const id of ["safetyDialog","resetDialog"])if($(id).open)$(id).close();if(focus)$("start").focus();}
$("start").addEventListener("click",begin);$("next").addEventListener("click",()=>go(step+1));$("back").addEventListener("click",()=>go(step-1));$("reset").addEventListener("click",()=>$("resetDialog").showModal());$("keep").addEventListener("click",()=>$("resetDialog").close());$("discard").addEventListener("click",()=>discard());$("headerReset").addEventListener("click",()=>$("resetDialog").showModal());
$("safetyOpen").addEventListener("click",()=>$("safetyDialog").showModal());$("closeSafety").addEventListener("click",()=>$("safetyDialog").close());$("gotoSafety").addEventListener("click",()=>{$("safetyDialog").close();go(0);});
// Clear volatile values on ordinary navigation and on a browser back/forward-cache restore.
window.addEventListener("pagehide",()=>{if(started)discard(false);});
window.addEventListener("pageshow",e=>{if(e.persisted)discard(false);});
window.addEventListener("beforeunload",e=>{if(started){e.preventDefault();e.returnValue="";}});
