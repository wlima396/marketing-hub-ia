# Relatório de testes — Etapa 001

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
