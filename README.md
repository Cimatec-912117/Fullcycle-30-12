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

Para bloquear merge, uma regra de proteção/ruleset deve exigir os dois checks:
`Seguranca local e testes` e `SonarCloud Quality Gate`. Um arquivo YAML sozinho não
configura essa regra. A opção de análise automática do Sonar deve ficar desativada
ao usar análise por CI.

O resultado do Sonar depende de análise executada, perfil e Quality Gate configurados.
Um alerta de execução dinâmica pode ser tratado como Security Hotspot e exigir revisão;
não se presume que qualquer ocorrência de eval cause reprovação automática. O bloqueio
local no-eval é independente e não deve ser apresentado como um resultado do Sonar.

## Demonstração antes e depois

A branch `feature/multivulns` contém a introdução deliberada de execução dinâmica
em `/calc`. A branch `fix/remove-eval` restaura o parser. A versão vulnerável deve
servir à análise estática e à comparação, sem publicação ou uso como serviço real.
Não foram introduzidas SQL Injection ou XSS; o defeito demonstrado é execução dinâmica.

Antes da integração na nuvem, os resultados locais não são um Quality Gate remoto.
A URL da pull request, os logs do Actions e os prints do Sonar devem ser conferidos
após a autenticação e configuração da conta pelo responsável.
