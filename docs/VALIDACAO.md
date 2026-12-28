# Registro de execução e homologação — 28/12/2026

Baseline GitHub: 39a96d9afb6446fcf2c9841693e79c8fca351829. O branch main não deve receber a área profissional sem aprovação das etapas pendentes. O formulário legado em Pages contém escore proprietário e depende de scripts externos para bloquear a apresentação: prioridade de correção. O novo index público é informativo; não libera entrevista, formulário, resultados automáticos ou coleta.
 
## Fontes e decisões clínicas

- NICE NG225: https://www.nice.org.uk/guidance/ng225/chapter/Recommendations — avaliação psicossocial, não utilizar escalas/estratos para prever suicídio ou decidir alta; formulação e segurança.
- NIMH Adult Outpatient BSSA: https://www.nimh.nih.gov/research/research-conducted-at-nimh/asq-toolkit-materials/adult-outpatient/adult-outpatient-brief-suicide-safety-assessment-guide — organização da entrevista, segurança imediata e avaliação ampliada. Não reproduzimos ou adaptamos ASQ/BSSA nem C-SSRS.
- Pisani et al. (2016): https://pubmed.ncbi.nlm.nih.gov/26667005/ — síntese preventiva de vulnerabilidades, mudanças, recursos, alterações previsíveis.
- Stanley et al. (2018): https://pubmed.ncbi.nlm.nih.gov/29998307/ — plano de segurança e seguimento; componentes aqui são prompts de documentação, não reprodução de escala.
- Ministério da Saúde: https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/suicidio-prevencao/suicidio-prevencao — rede de urgência e prevenção.
- CFP/SATEPSI: https://satepsi.cfp.org.br/ — verificar classificação do recurso de apoio, condições profissionais e Res. CFP 31/2022.
- LGPD: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm; RDC Anvisa 657/2022: https://www.in.gov.br/en/web/dou/-/resolucao-de-diretoria-colegiada-rdc-n-657-de-24-de-marco-de-2022-389603457 — enquadramento regulatório depende do uso efetivo; avaliação profissional ainda necessária.
- Vercel: https://vercel.com/legal/terms — plano Hobby limitado a uso pessoal/não comercial; não implantar clínica profissional sem verificar adequação do plano e autorização.

## Escopo e ameaças

Processamento apenas em memória de página. Nenhuma transmissão de dados de entrevista; API de metadados sem conteúdo de pacientes, login/logout e arquivos servidos ao profissional após autorização. Sem gravação persistente. Acesso a app hospedado depende de verificação individual de profissional e transporte HTTPS. O código público não contém credenciais nem dados reais; a confidencialidade não depende de esconder código-fonte. Sessões expiram no servidor e são revogadas no logout; informações já carregadas não são apagadas pela expiração no servidor. Atualize, descarte ou saia; bloqueie o dispositivo e proteja os PDFs. Não é serviço de emergência.

## Evidências

- Testes locais Node: 25/25 passaram em ambiente sintético, sem dados reais. Incluem modelo, lacunas, fluxo de urgência, não mistura entre documentos, autenticação, CSP, no-store, sessão, revogação, origem, limitação de tentativas, recusa de envio e ausência de scripts externos.
- Testes E2E: CI 52395497724 concluído com sucesso, incluindo login em Chromium, sete etapas, separação de exportações, descarte, seis viewports (320–1920 px), ausência de transmissão clínica e checagem automatizada axe-core de violações sérias/críticas em três telas. Lighthouse: verificação automatizada adicionada, resultado depende da execução. A checagem axe não certifica WCAG 2.2 AA; revisão humana completa permanece necessária.
- Fotografia editorial original gerada para o projeto em 28/12/2026, sem pessoas nem elementos sensíveis; versão WebP 1000x667. Nenhum ativo de Pinterest/Pexels foi copiado.
- Revisão clínica independente, avaliação ético-regulatória aplicável, credenciamento profissional, hospedagem compatível e homologação real: pendentes.
- Rollback: preservar main neste checkpoint; em futura publicação, revert do commit de merge, sem reativar a classificação legada sem avaliação explícita.


## Adendo 2.1 — adaptação estática a GitHub Pages (candidato)

A versão 2.0 autenticada descrita acima é checkpoint histórico, não o resultado desta adaptação. A versão 2.1 utiliza somente arquivos estáticos públicos, sem autenticação, login, API, servidor, armazenamento persistente ou transmissão de respostas pela aplicação. A página avisa que qualquer pessoa pode acessar o roteiro, que não é autopreenchimento, instrumento validado, classificação de risco ou substituto da avaliação profissional. Foram removidos campos de identificação; respostas voláteis devem evitar identificadores e detalhes únicos. Não declarar garantia de confidencialidade do dispositivo, nem confundir noindex com autenticação. CSP via meta restringe scripts/estilos/imagens a recursos locais e bloqueia conexões e envio de forms; não substitui headers HTTP de servidor. Descarte e pagehide/BFCache limpam respostas e buffers de impressão. Os links de referência externos são iniciados somente pelo visitante.
Testes da arquitetura 2.1: modelo e HTTP estático executados localmente com dados fictícios (14/14). E2E e Lighthouse reprogramados para a rota Pages, a executar em CI; a evidência 2.0 autenticada não serve como homologação desta versão. Publicação e revisão clínica qualificada são decisões separadas.
