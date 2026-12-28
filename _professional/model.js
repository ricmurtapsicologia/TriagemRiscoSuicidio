export const PROTOCOL = Object.freeze({id:"roteiro-avaliacao-adultos",version:"2.0.0",population:"Adultos (18 anos ou mais)",kind:"Roteiro clínico autoral, não padronizado"});
export const STEPS = Object.freeze([
 {title:"Segurança imediata", intro:"Verifique a necessidade de agir antes de prosseguir. A avaliação profissional prevalece sobre o roteiro.",fields:[
   {key:"immediate",label:"Avaliação da necessidade de cuidado urgente",type:"select",options:["Necessita intervenção imediata","Não identificada necessidade imediata nesta avaliação","Indeterminada — investigar","Ainda não avaliada"]},
   {key:"immediateAction",label:"Providências e condições de segurança no momento",help:"Registre medidas acordadas, apoio e encaminhamento, conforme a situação."}]},
 {title:"Contexto clínico",intro:"Caracterize a avaliação sem inserir identificadores diretos do paciente.",fields:[
   {key:"caseCode",label:"Referência interna não identificável (opcional)",type:"text",max:80},{key:"date",label:"Data da avaliação",type:"date"},{key:"modality",label:"Modalidade de atendimento",type:"select",options:["Presencial","Remoto","Outro"]},{key:"professional",label:"Psicólogo responsável / CRP",type:"text",max:160},{key:"context",label:"Demanda, circunstâncias e contexto clínico atual"}]},
 {title:"Entrevista",intro:"Explore os domínios conforme a entrevista. Diferencie ausência relatada, dúvida e informação não investigada; nenhuma opção representa um escore.",domains:[
   {key:"ideation",label:"Ideação e pensamentos de morte",help:"Explore presença atual e recente, evolução e impacto subjetivo."},
   {key:"intent",label:"Intenção e aspectos de segurança",help:"Investigue intenção, capacidade de manter-se em segurança e necessidade de proteção."},
   {key:"history",label:"Histórico de comportamento suicida e autolesão",help:"Contextualize episódios anteriores, consequências clínicas, cuidados e mudanças."},
   {key:"access",label:"Condições do ambiente e acesso a situações de risco",help:"Avalie segurança ambiental e necessidade de medidas colaborativas de proteção."},
   {key:"acute",label:"Mudanças recentes e vulnerabilidades",help:"Investigue sofrimento, perdas, fatores situacionais e sintomas que interferem no cuidado."},
   {key:"protective",label:"Recursos protetores, vínculos e suporte",help:"Explore disponibilidade real de apoio, razões para viver e recursos de cuidado."}]},
 {title:"Formulação clínica",intro:"Integre as informações em uma síntese própria, orientada à prevenção. Considere divergências, incertezas e o contexto individual.",fields:[
   {key:"vulnerabilities",label:"Vulnerabilidades e histórico relevante"},
   {key:"changes",label:"Mudanças atuais em relação ao funcionamento habitual"},
   {key:"resources",label:"Recursos protetores disponíveis e suas limitações"},
   {key:"foreseeable",label:"Mudanças previsíveis e necessidades de cuidado"},
   {key:"uncertainty",label:"Incertezas, informações não obtidas e limites da avaliação"},
   {key:"formulation",label:"Síntese da formulação clínica pelo psicólogo"}]},
 {title:"Plano de segurança",intro:"Construa um plano realista e colaborativo. Evite incluir dados identificáveis; combine diretamente os contatos necessários com a pessoa.",fields:[
   {key:"warningSigns",label:"Sinais de alerta reconhecidos pela pessoa"},
   {key:"coping",label:"Estratégias individuais que podem ajudar"},
   {key:"supportDistraction",label:"Pessoas e ambientes de apoio ou distração segura"},
   {key:"askHelp",label:"Pessoas a quem recorrer e como pedir ajuda"},
   {key:"services",label:"Serviços e profissionais de referência"},
   {key:"environment",label:"Medidas acordadas de segurança ambiental"},
   {key:"reviewPlan",label:"Combinados e revisão do plano"}]},
 {title:"Conduta e acompanhamento",intro:"Documente a decisão fundamentada do profissional, não uma indicação gerada pelo roteiro.",fields:[
   {key:"decision",label:"Conduta adotada e fundamentação clínica"},
   {key:"referral",label:"Encaminhamentos, comunicação e articulação com a rede"},
   {key:"followUp",label:"Acompanhamento pactuado e prazo de reavaliação"},
   {key:"consent",label:"Informações sobre sigilo, consentimento e compartilhamentos necessários, se aplicável"}]},
 {title:"Revisão e registro",intro:"Revise o conteúdo antes de exportar. Informações não obtidas serão identificadas explicitamente."}
]);
export const STATES = ["Relatado / identificado","Não relatado nesta entrevista","Não investigado","Incerto"];
export const ALL_FIELDS = STEPS.flatMap(s=>[...(s.fields||[]),...(s.domains||[]).flatMap(d=>[{key:d.key+"Status",label:d.label},{key:d.key+"Notes",label:"Detalhes da entrevista"}])]);
const dateString = () => {const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
export const initialState = () => ({date:dateString(), ...Object.fromEntries(STEPS[2].domains.map(d=>[d.key+"Status","Não investigado"])), immediate:"Ainda não avaliada"});
export const isMissing = v=>typeof v!=="string"||v.trim()===""||["Ainda não avaliada","Não investigado","Indeterminada — investigar","Incerto"].includes(v);
export function recordGroups(state) {return STEPS.slice(0,6).map(s=>({title:s.title,rows:[...(s.fields||[]).map(f=>({label:f.label,value:state[f.key]||"Não registrado",missing:isMissing(state[f.key])})),...(s.domains||[]).flatMap(d=>[{label:d.label,value:state[d.key+"Status"]||"Não investigado",missing:isMissing(state[d.key+"Status"])},{label:"Registro clínico",value:state[d.key+"Notes"]||"Não registrado",missing:isMissing(state[d.key+"Notes"])}])]}))}
export function planRows(state) {return STEPS[4].fields.map(f=>({label:f.label,value:state[f.key]||"Não pactuado / não registrado",missing:isMissing(state[f.key])}));}
export function reviewWarnings(state) {const warnings=[];if(isMissing(state.immediate))warnings.push("A necessidade de cuidado urgente ainda não está claramente registrada.");if(state.immediate==="Necessita intervenção imediata"&&!state.immediateAction?.trim())warnings.push("A avaliação registra necessidade imediata; documente as providências adotadas, sem atrasar o atendimento.");if(!state.formulation?.trim())warnings.push("A síntese da formulação clínica não foi registrada.");if(!state.decision?.trim())warnings.push("A conduta fundamentada não foi registrada.");if(!state.followUp?.trim())warnings.push("O acompanhamento ou a reavaliação não foi registrado.");if(!state.professional?.trim())warnings.push("O profissional responsável não foi registrado.");return warnings;}
export function canPrintFinal(state, confirmed) {return Boolean(confirmed&&reviewWarnings(state).length===0);}
export const hasPlan = state => STEPS[4].fields.some(f=>!isMissing(state[f.key]));
