import {randomBytes} from "node:crypto";
import {createClinicalServer,hashAccessCode} from "./server.mjs";
const code=randomBytes(24).toString("base64url");
const origin="http://127.0.0.1:8788";
const users=new Map([["profissional",hashAccessCode(code)]]);
const server=createClinicalServer({users,origin});
server.listen(8788,"127.0.0.1",()=>{
 console.log("Área profissional local (apenas neste computador): "+origin);
 console.log("Identificação: profissional");
 console.log("Código temporário desta execução: "+code);
 console.log("Encerrar: Ctrl+C. Não compartilhe o código nem o terminal.");
});
