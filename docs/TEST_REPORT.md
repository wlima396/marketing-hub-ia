# Relatório de testes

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
