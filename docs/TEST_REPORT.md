# Relatório de testes

## Etapa 001.2 — Homologação funcional e de infraestrutura

Execução em 09/12/2026 no Codex Cloud Linux, com Node.js 24.22.3, Chromium do ambiente e Docker Engine 29.9.2 rootless. Revisão candidata do runtime `a7506e7a0eb21f165fcf2bf81b761078184d240f`.

| Verificação | Resultado |
| --- | --- |
| Instalação e build | `npm ci`, ESLint, TypeScript, build e 7 testes Vitest aprovados. O Vite emitiu avisos sobre diretivas de dependências durante o build. |
| Playwright | 21 aprovados contra o Vite durante o desenvolvimento e 21 contra a imagem candidata Nginx. Nove duplicações da matriz foram intencionalmente ignoradas no projeto celular em cada rodada. |
| Fluxos demonstrativos | Empresas, estratégia, separação lógica, persistência, criação e edição, solicitação de mudanças, rejeição com motivo, aprovação, invalidação, agendamento e reagendamento em São Paulo, filtros, gráficos, estados vazios e recuperação de armazenamento inválido. |
| Navegação direta | 13 módulos responderam com HTTP 200 via Nginx, renderizaram o título e o indicador demonstrativo e passaram sem erros de console. |
| Layout | 1920 × 1080, 1366 × 768, 1280 × 720, 768 × 1024, 390 × 844 e 360 × 800. Também foram testados 1092 × 614, 910 × 512 e 683 × 384 como larguras CSS equivalentes a zoom de 125%, 150% e 200% sobre 1366 × 768. |
| Docker e Nginx | Build multi-stage, validação Compose, `nginx -t`, Nginx 1.30.9, atualização local por SHA, rollback em ensaio e endpoint saudável. UID/GID 101:101, rede dedicada, sistema de arquivos somente leitura e binding `127.0.0.1:3000` verificados. |
| Segurança | `npm audit` reportou zero vulnerabilidades conhecidas. Verificação de arquivos e padrões no histórico não encontrou chaves privadas nem tokens dos formatos pesquisados. Apenas `.env.example` está versionado entre os arquivos de ambiente. |
| Pacotes da imagem | Catálogo Alpine v3.24 comparado com as versões instaladas. A imagem anterior apresentou 75 combinações de pacote e aviso com correção mais recente. Na candidata, a comparação de 433 combinações não encontrou versões abaixo das correções listadas. O pacote Nginx 1.30.9 também foi conferido nos avisos do fornecedor. |

O proxy do Cloud exige CA própria. O build de validação usou uma cópia temporária do Dockerfile e segredos BuildKit durante as etapas npm e APK. O catálogo de CVEs foi consultado em 09/12/2026. O Trivy não concluiu a varredura por espaço insuficiente para a base de vulnerabilidades. A revisão alternativa usou os [avisos do Nginx](https://nginx.org/en/security_advisories.html) e o [banco Alpine](https://secdb.alpinelinux.org/v3.24/), que registra correções publicadas, com escopo diferente de um scanner completo.

O ensaio de rollback reativou uma revisão anterior no Cloud. Um teste de reativação da candidata inicial encontrou falta de espaço enquanto o scanner baixava sua base. O script manteve a versão saudável, e a operação foi reexecutada após liberar artefatos descartáveis de testes anteriores. A candidata final foi publicada na prévia Cloud. O acesso anônimo à prévia respondeu 401 e o endpoint local respondeu `ok`. A sessão autenticada do revisor no portal não foi usada no teste.

Limitações da execução. O Cloud opera sem cgroups habilitados, então CPU, RAM e PIDs foram confirmados na configuração. A aplicação real dos limites fica para a VPS. Zoom nativo em outros navegadores, dispositivos físicos, execução na VPS e validação do HTTPS e Caddy do destino não foram executados nesta etapa.

Veja [roteiro e capturas antes/depois](HOMOLOGACAO_001.md).

## Etapa 001.1 — Homologação na VPS

Execução em 09/12/2026 no Codex Cloud Linux, com Node.js 24.22.3, npm 11.19.1, Chromium do ambiente, Docker Engine 29.9.2 rootless e Compose v2.40.3. A revisão de implementação testada foi `3abd8e91f62b09ce4d235ee093ed43e1a610f5e0`. Os ajustes posteriores desta entrega são de documentação.

| Verificação | Resultado |
| --- | --- |
| `npm ci` | Aprovado com cache em diretório gravável, 196 pacotes instalados. |
| `npm run lint` e `npm exec -- tsc --noEmit` | Aprovados. |
| `npm test` | 7 testes unitários aprovados. |
| `npm run build` | Aprovado, com avisos de diretivas `use client` de dependências. |
| Playwright | 6 aprovados contra o Vite e 6 contra o Nginx, três em desktop e três em emulação de celular em cada rodada. |
| Bash e Compose | Sintaxe dos quatro scripts aprovada com `bash -n` e configuração aprovada com `docker compose config --quiet`. |
| Build da imagem | Aprovado com uma cópia temporária do Dockerfile que montou a CA do proxy do Cloud como secret do BuildKit na etapa npm. Imagem final de 61,0 MB. |
| Instalação e runtime | `deploy.sh install` iniciou a imagem construída e aguardou `healthy`. `nginx -t` aprovado. Confirmados UID 101, sistema de arquivos somente leitura, ausência de Node.js e de `node_modules` no diretório da aplicação. |
| Saúde e navegação direta | `/health` retornou `ok`. Chromium carregou `/calendario` e `/empresas/nova` de forma direta com o indicador `MODO DEMONSTRAÇÃO`. `/mark.png` retornou 200 e um arquivo ausente em `/assets/` retornou 404. |
| Porta e rede | Docker publicou `8080/tcp -> 127.0.0.1:3000`, com o container ligado à rede `marketing-hub-ia_marketing`. |
| Reinício automático | Ao sinalizar a saída do Nginx de dentro do container, o Docker incrementou `RestartCount` de 0 para 1 e o serviço voltou a `healthy`. |
| Atualização e rollback | O script trocou para uma segunda imagem local marcada com o SHA de uma revisão de teste. Rollback reativou a imagem original. Uma terceira imagem, preparada para falhar na inicialização, foi rejeitada e a versão saudável voltou automaticamente. |
| Caddy | O exemplo passou em `caddy validate` com Caddy 2.11.9 e hash gerado para o teste. |

A primeira instalação local de dependências encontrou cache sem permissão de escrita. O build Docker padrão encontrou `SELF_SIGNED_CERT_IN_CHAIN` ao consultar o npm via proxy do Cloud. A validação usou um cache gravável no host e uma CA montada apenas durante a instalação de dependências no build Docker, com verificação TLS ativa. Em um teste inicial, o Nginx não conseguiu ler o arquivo de configuração vindo de um checkout com umask restritivo. O Dockerfile fixou a permissão de cópia e a instalação foi reexecutada com sucesso.

O daemon rootless do Cloud informa `CgroupDriver=none`. A aplicação efetiva dos limites de CPU, memória e processos e a medição de consumo em situação real ficam para a VPS. A VPS, DNS, certificado público e respostas autenticadas do proxy de destino aguardam homologação. Execute [o guia de implantação](VPS_DEPLOYMENT.md) no ambiente aprovado.

## Etapa 001 — Fundação

Execução em 08/12/2026 no Codex Cloud Linux, com Node.js 24.22.3, npm 11.19.1 e Chromium do ambiente.

| Verificação                                      | Resultado                                                                     |
| ------------------------------------------------ | ----------------------------------------------------------------------------- |
| `npm ci` com o lockfile                          | Aprovado, 196 pacotes instalados                                              |
| `npm run dev` e requisições na porta 3000        | Aprovado, HTTP 200 em / e /calendario                                         |
| `npm run lint`                                   | Aprovado                                                                      |
| `npm run build` (TypeScript strict e build Vite) | Aprovado                                                                      |
| `npm test` (Vitest)                              | 7 aprovados                                                                   |
| `npm run test:e2e` (Playwright e Chromium)       | 6 aprovados, 3 em desktop e 3 em emulação de celular                          |
| Navegação e console                              | Todas as rotas acessíveis, sem erros de console nos cenários de navegação     |
| Responsividade                                   | Desktop 1440 × 1000 e perfil iPhone 13, sem rolagem horizontal na visão geral |

A suíte cobre seleção e variação de dados por empresa, cadastro, edição, busca e ativação demonstrativa, estratégia, persistência após recarga, criação e edição de conteúdo, revisão, solicitação de mudanças, aprovação, agendamento, visualizações mensal e semanal, filtros e reaprovação obrigatória após alteração. A suíte unitária cobre rejeição, datas inválidas, conversão histórica do fuso, reagendamento e escrita fora do tenant selecionado.

As primeiras rodadas falharam por cache do npm fora do diretório gravável, sintaxe JSX, descoberta cruzada de testes, exportação de ícone, favicon ausente e nomes acessíveis de campos preenchidos. Os problemas foram corrigidos e os comandos foram executados novamente. Uma reexecução encontrou um lock do Vite associado a um processo encerrado. A suíte final reutilizou o servidor Vite verificado. O build emitiu avisos sobre diretivas `use client` de dependências e gerou os arquivos com sucesso.

A suíte não cobre execução em Windows, Safari nativo ou dispositivos físicos. Auth, RLS, publicação e integrações reais serão testadas nas etapas correspondentes.

## Capturas

- [Visão geral — desktop](screenshots/dashboard-desktop.webp)
- [Visão geral — celular](screenshots/dashboard-celular.webp)
- [Calendário editorial — desktop](screenshots/calendario-desktop.webp)
- [Calendário editorial — celular](screenshots/calendario-celular.webp)
