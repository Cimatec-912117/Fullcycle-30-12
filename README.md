# EduAPI Prática 10 DevSecOps

Projeto preparado para https://github.com/Cimatec-912117/Fullcycle-30-12 a partir do
material complementar específico da prática 10. O original contém `services/index.js`
e uma rota `/token`; o script de inicialização foi corrigido para esse caminho.

## Executar e validar

Requisitos: Node.js 24 e npm. Na raiz do projeto, em PowerShell:

```powershell
npm ci --ignore-scripts
npm run check
$env:SECRET_KEY = node -p "require('node:crypto').randomBytes(48).toString('base64url')"
npm start
```

O serviço escuta apenas em `127.0.0.1:3000`. `GET /calc?expr=(2%2B3)*4` retorna
`{"result":20}`; entradas fora da gramática recebem 400. `/token` permanece um
emissor público didático e não prova identidade. Não exponha este laboratório na rede.

O parser aceita números decimais, espaços, sinais unários, +, -, *, / e parênteses.
Impõe tamanho máximo de 256 caracteres, profundidade 32 e rejeita divisão por zero.
Não utiliza execução dinâmica de JavaScript. Os cálculos usam o tipo Number e não
representam uma implementação de aritmética financeira exata.

## Pipeline

`.github/workflows/sast-sonarcloud.yml` executa em push para main, pull request e
acionamento manual. O job `Seguranca local e testes` aplica três regras de análise
estática contra execução dinâmica e executa testes com cobertura. O job
`SonarCloud Quality Gate` envia uma análise real ao Sonar e aguarda o Quality Gate.
As ações estão fixadas por SHA de commits oficiais. O token do GitHub tem só leitura.

O Sonar usa `services` e `src` como aplicação, `tests` como testes e
`coverage/lcov.info` como cobertura. `SONAR_TOKEN`, `SONAR_ORG` e `SONAR_PROJECT`
devem ser cadastrados nos repository secrets; nenhum valor dessas credenciais é
incluído no código. Ausência de configuração faz o job Sonar falhar explicitamente.

Uma regra de proteção foi criada para `main`, exigindo PR, atualização com a base,
aplicação também a administradores e os dois checks:
`Seguranca local e testes` e `SonarCloud Quality Gate`. Um arquivo YAML sozinho não
configura essa regra. A opção de análise automática do Sonar ficou desativada
ao usar análise por CI.

Organização: `cimatec-912117`. Projeto: `Cimatec-912117_Fullcycle-30-12`.
Painel: https://sonarcloud.io/dashboard?id=Cimatec-912117_Fullcycle-30-12&pullRequest=1
Os três secrets foram cadastrados; o token foi inserido pelo responsável na interface
do GitHub e não integra o repositório nem o relatório.

## Demonstração antes e depois

A PR https://github.com/Cimatec-912117/Fullcycle-30-12/pull/1 registra a introdução
deliberada de execução dinâmica em `/calc` e sua correção posterior na mesma branch.
O commit `3c821f4` introduz `eval`; `8c26660` dispara a análise após a configuração;
`0e0405f` restaura o parser. A versão vulnerável deve
servir à análise estática e à comparação, sem publicação ou uso como serviço real.
Não foram introduzidas SQL Injection ou XSS; o defeito demonstrado é execução dinâmica.

A execução #3 foi reprovada pelos dois jobs:
https://github.com/Cimatec-912117/Fullcycle-30-12/actions/runs/46797191189
O Sonar identificou `jssecurity:S5334` (BLOCKER) e `javascript:S1523` (CRITICAL)
em `services/index.js:29`. O Quality Gate retornou ERROR por segurança E,
quando exigia A. O ESLint também rejeitou `eval` independentemente do Sonar.
A execução #2 da base segura foi aprovada:
https://github.com/Cimatec-912117/Fullcycle-30-12/actions/runs/46797051162
Os checks da PR mostram a nova análise da correção. O histórico preserva a falha
para comparação, sem mesclar a versão insegura na branch principal.
