# Avaliação do risco suicida e planejamento de segurança

Candidato 2.0, destinado exclusivamente a psicólogos clínicos para avaliação de adultos. Roteiro autoral de apoio à entrevista, não um teste psicológico validado ou classificador de risco. Não deve ser utilizado antes de revisão profissional e homologação.

## Uso local privado para homologação (sem dados reais)

Requisito: Node.js 20+. Não exige banco de dados, API externa ou pacote pago.

```sh
npm test
node local.mjs
```

A aplicação fica exclusivamente no loopback (127.0.0.1:8788); o terminal gera uma credencial temporária para esta execução. Só use dados sintéticos durante homologação. Encerre o processo ao terminar. Não exponha a porta e não compartilhe o código.

## Produção

O projeto de GitHub Pages é público. A página de apresentação não recebe dados clínicos; o diretório `_professional` é incluído no servidor autenticado, não deve ser distribuído pela publicação do Pages. Um repositório público permite ler o código-fonte; não há segredos, dados clínicos ou material psicométrico de uso restrito no repositório.

O servidor Node é destinado a processo duradouro, exclusivamente sob TLS validado em proxy confiável quando remoto. Configurar `CLINICAL_ORIGIN`, `HOST`, `PORT` e `CLINICAL_USERS_JSON` por meio seguro; o último é um mapa de identificadores profissionais previamente verificados para hashes scrypt, nunca códigos de acesso em claro. O código de uso deve ser criado aleatoriamente, individual, 20–256 caracteres. Revogação de credenciais implica atualizar o mapa e reiniciar o processo, invalidando as sessões. Não há autorização de massa, cadastro aberto, integração de prontuário ou envio de registros. Não usar arquitetura serverless sem adaptar sessões e limitação de tentativas. O arquivo `local.mjs` é exclusivamente para homologação local.

## Limites e plano de publicação

Não há persistência clínica no navegador ou servidor. Os dados ficam na página, e a exportação é impressão/PDF no dispositivo. Uma tela aberta e uma cópia exportada exigem proteção do dispositivo; a expiração server-side não apaga uma entrevista já carregada. Não incluir identificadores diretos de pacientes. Em produção, validar sigilo, processo de credenciamento, termos de hospedagem e TLS. A publicação clínica depende de revisão clínica especializada, homologação de acesso e testes de interface. O ambiente atual e outros rastreios não são modificados por este candidato.

Referências e matriz de evidências: `docs/VALIDACAO.md`.
