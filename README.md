# Avaliação do risco suicida e planejamento de segurança — versão estática 2.1

Roteiro autoral para psicólogos clínicos, adultos (18+), destinado à organização de entrevista, formulação clínica, planejamento de segurança e documentação individualizada. Não é instrumento psicométrico validado, não calcula escore ou estrato preditivo, não gera decisão de alta/conduta e não substitui avaliação profissional. Não é de autopreenchimento.

## Página pública e privacidade

GitHub Pages é público: **não há autenticação ou restrição efetiva a psicólogos**. Uma página estática não oferece credenciamento, sigilo de dispositivo nem garantia de proteção de dados. A aplicação não contém conta, servidor, API, formulário de envio, analytics, armazenamento persistente ou transmissão de respostas; utiliza apenas memória da página. O host recebe requisições HTTP dos arquivos estáticos. Não inserir qualquer informação que identifique uma pessoa, inclusive nomes, contatos, códigos, endereços ou detalhes únicos. Utilize dispositivo e ambiente privados; uma cópia impressa/PDF deve ser protegida separadamente. O navegador, extensões, sistema, impressão e backups do usuário não estão sob controle da aplicação.

## Executar e testar localmente com dados sintéticos

    npm test
    npm install --no-save --ignore-scripts playwright@1.62.1 axe-core@4.10.3 lighthouse@13.9.1
    npx playwright install --with-deps chromium
    node tests/browser.e2e.mjs
    node tests/lighthouse.mjs

O fixture dos testes é local, no loopback e no caminho /TriagemRiscoSuicidio/; sem autenticação ou tráfego clínico. Os testes de browser nunca utilizam pacientes reais. A interface exige revisão profissional das informações e lacunas antes de exportar; o rascunho é sinalizado e o plano de segurança é separado de notas clínicas. A revisão clínica qualificada, validação humana da acessibilidade e enquadramento ético/regulatório permanecem pendentes.

## Referências

NICE NG225: https://www.nice.org.uk/guidance/ng225/chapter/Recommendations — formulação e avaliação psicossocial, não usar escalas para prever suicídio ou determinar alta. NIMH, Pisani e Stanley: referências vinculadas na página. Ministério da Saúde: https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/suicidio-prevencao/suicidio-prevencao.
